import { useState } from "react";
import { useTracker } from "../context";
import { normalize, valid, validWeight, step, type Entry } from "../service";
export function useRecord() {
  const { data, today, save, state, draft, setDraft } = useTracker();
  const { name, weight, assist } = draft;
  const [message, setMessage] = useState("");
  const rows = data.rows.filter((r) => r.date === today),
    busy = state === "saving";
  function select(value: string, edit?: Entry) {
    const name = normalize(value);
    setDraft({
      name,
      weight: data.rows.find((r) => r.name === name)?.kg.toString() ?? "",
      assist: edit?.assisted ?? false,
    });
    setMessage("");
  }
  const ok = valid(name, weight);

  function changeWeight(value: string) {
    setDraft({ ...draft, weight: value });
    setMessage("");
  }
  function changeAssist(value: boolean) {
    setDraft({ ...draft, assist: value });
    setMessage("");
  }
  async function submit() {
    if (
      ok &&
      !busy &&
      (await save({ name, date: today, kg: Number(weight), assisted: assist }))
    ) {
      setDraft((current) => ({ ...current, assist: false }));
      setMessage("記録しました");
    }
  }
  async function remove(row: Entry) {
    if (await save(row, true)) setMessage("削除しました");
  }
  return {
    rows,
    names: data.names,
    weight,
    assist,
    message,
    overwriting: rows.some((row) => row.name === name),
    name,
    busy,
    ok,
    select,
    submit,
    remove,
    changeWeight,
    changeAssist,
    invalid: !!weight && !validWeight(weight),
    lighter: step(weight, -1),
    heavier: step(weight, 1),
    failed: state === "error",
  };
}
