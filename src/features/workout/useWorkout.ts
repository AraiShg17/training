import { useState, useEffect } from "react";
import { empty, dateKey, update, type Entry } from "./service";
import { load, write } from "./repository";
export function useWorkout(uid: string) {
  // タブ移動中も入力を保持し、アカウント切り替え時に破棄する。
  const [draft, setDraft] = useState({ name: "", weight: "", assist: false });
  const [data, setData] = useState(empty),
    [state, setState] = useState("loading"),
    [today, setToday] = useState(() => dateKey());
  useEffect(() => {
    let active = true;
    load(uid).then(
      (d) => {
        if (active) {
          setData(d);
          setState("ready");
        }
      },
      () => {
        if (active) setState("failed");
      },
    );
    const timer = setInterval(() => setToday(dateKey()), 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [uid]);
  async function save(r: Entry, remove = false) {
    if (state === "saving") return false;
    if (r.date !== dateKey()) {
      setToday(dateKey());
      return false;
    }
    setState("saving");
    try {
      await write(uid, r, remove);
      setData((d) => update(d, r, remove));
      setState("ready");
      return true;
    } catch {
      setState("error");
      return false;
    }
  }
  return { data, state, today, save, draft, setDraft };
}
