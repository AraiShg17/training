import { MAX_WEIGHT, MAX_NAME } from "../../constants/workout";
export type Entry = {
  date: string;
  name: string;
  kg: number;
  assisted: boolean;
};
export type Data = { names: string[]; rows: Entry[] };
export const empty: Data = { names: [], rows: [] };
export const normalize = (s: string) => s.trim().normalize("NFC");
export const dateKey = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export const pretty = (s: string) =>
  new Date(s + "T12:00")
    .toLocaleDateString("ja-JP", { dateStyle: "full" })
    .replace(/(.)曜日$/, "（$1）");
export const id = (r: Entry) =>
  r.date + "_ex_" + encodeURIComponent(normalize(r.name));
export function valid(name: string, w: string) {
  return (
    !!normalize(name) && normalize(name).length <= MAX_NAME && validWeight(w)
  );
}
export function validWeight(w: string) {
  return (
    /^\d+(\.\d{1,2})?$/.test(w) && Number(w) > 0 && Number(w) <= MAX_WEIGHT
  );
}
export function step(w: string, direction: -1 | 1) {
  if (w !== "" && w !== "0" && !validWeight(w)) return w;
  const kg = Number(w);
  // 10 kg は上に進むと 15 kg、下に戻ると 8 kg。
  const light = direction === 1 ? kg < 10 : kg <= 10;
  const interval = light ? 2 : 5;
  const index =
    direction === 1
      ? Math.floor(kg / interval) + 1
      : Math.ceil(kg / interval) - 1;
  const next = index * interval;
  return next < 2 || next > MAX_WEIGHT ? w : String(next);
}
export function update(data: Data, r: Entry, remove = false): Data {
  const rows = data.rows.filter((x) => id(x) !== id(r));
  if (remove) return { ...data, rows };
  return {
    names: [r.name, ...data.names.filter((n) => n !== r.name)],
    rows: [r, ...rows].sort((a, b) => b.date.localeCompare(a.date)),
  };
}
export function group(rows: Entry[]) {
  const groups = new Map<string, Entry[]>();
  for (const r of rows) groups.set(r.date, [...(groups.get(r.date) ?? []), r]);
  return [...groups].sort(([a], [b]) => b.localeCompare(a));
}
export function series(
  rows: Entry[],
  name: string,
  months: number,
  today: string,
) {
  const start = new Date(today + "T12:00"),
    day = start.getDate();
  start.setDate(1);
  start.setMonth(start.getMonth() - months);
  start.setDate(
    Math.min(
      day,
      new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate(),
    ),
  );
  return rows
    .filter(
      (r) =>
        r.name === name &&
        (!months || r.date >= dateKey(start)) &&
        r.date <= today,
    )
    .map((r) => ({ ...r, time: Date.parse(r.date) }))
    .sort((a, b) => a.time - b.time);
}
