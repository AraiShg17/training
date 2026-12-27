import type { Entry } from "../service";
import s from "./EntryRow.module.css";
export function EntryRow({
  row,
  children,
}: {
  row: Entry;
  children?: React.ReactNode;
}) {
  return (
    <article className={s["entry-row"]}>
      <div className={s["entry-row__name"]}>
        {row.name}
        {row.assisted && (
          <small className={s["entry-row__badge"]}>補助あり</small>
        )}
      </div>
      <strong className={s["entry-row__value"]}>
        {row.kg} <span className={s["entry-row__unit"]}>kg</span>
      </strong>
      {children}
    </article>
  );
}
