import {
  collection,
  getFirestore,
  doc,
  runTransaction,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";
import { app, mock } from "../auth/firebase";
import { empty, id, update, valid, type Entry, type Data } from "./service";
function paths(uid: string) {
  const db = getFirestore(app(), "training");
  const root = doc(db, "trainingUsers", uid);
  return {
    db,
    tags: collection(root, "exercises"),
    records: collection(root, "workoutRecords"),
  };
}
export async function load(uid: string): Promise<Data> {
  if (mock) return JSON.parse(sessionStorage.records ?? "null") ?? empty;
  const { tags, records } = paths(uid);
  const [a, b] = await Promise.all([
    getDocs(query(tags, orderBy("lastUsedAt", "desc"))),
    getDocs(query(records, orderBy("updatedAt", "desc"))),
  ]);
  const names = new Map(a.docs.map((d) => [d.id, String(d.data().name)]));
  return {
    names: [...names.values()],
    rows: b.docs
      .map((d) => {
        const { exerciseId, date, kg, assisted } = d.data();
        const name = names.get(exerciseId);
        if (!name) throw Error("Unknown exercise");
        return { date, kg, assisted, name };
      })
      .sort((x, y) => y.date.localeCompare(x.date)),
  };
}
export async function write(uid: string, r: Entry, remove = false) {
  if (!remove && !valid(r.name, String(r.kg))) throw Error("Invalid record");
  if (mock) {
    sessionStorage.records = JSON.stringify(update(await load(uid), r, remove));
    return;
  }
  const { db, tags, records } = paths(uid);
  const exerciseId = "ex_" + encodeURIComponent(r.name);
  const tag = doc(tags, exerciseId),
    record = doc(records, id(r));
  await runTransaction(db, async (tx) => {
    if (remove) {
      tx.delete(record);
      return;
    }
    const a = await tx.get(tag),
      b = await tx.get(record),
      now = serverTimestamp();
    tx.set(tag, {
      name: r.name,
      lastUsedAt: now,
      createdAt: a.data()?.createdAt ?? now,
    });
    tx.set(record, {
      exerciseId,
      date: r.date,
      kg: r.kg,
      assisted: r.assisted,
      createdAt: b.data()?.createdAt ?? now,
      updatedAt: now,
    });
  });
}
