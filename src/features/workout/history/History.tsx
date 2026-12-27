"use client";
import { useTracker } from "../context";
import { group, pretty } from "../service";
import { Disclosure } from "../../../components/disclosure/Disclosure";
import { EntryRow } from "../entry-row/EntryRow";
import s from "./History.module.css";
export default function History() {
  const { data } = useTracker();
  return (
    <>
      <h1 className="visually-hidden">トレーニング履歴</h1>
      {!data.rows.length && <p>まだ記録がありません</p>}
      {group(data.rows).map(([date, rows], i) => (
        <div className={s.history} key={date}>
          <Disclosure label={pretty(date)} open={!i}>
            {rows.map((r) => (
              <EntryRow key={r.name} row={r} />
            ))}
          </Disclosure>
        </div>
      ))}
    </>
  );
}
