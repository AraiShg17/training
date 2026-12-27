"use client";
import { useRef } from "react";
import { Minus, Plus, Ellipsis, Check } from "lucide-react";
import { ExerciseField } from "../exercise-field/ExerciseField";
import { type Entry } from "../service";
import { EntryRow } from "../entry-row/EntryRow";
import { useRecord } from "./useRecord";
import s from "./Record.module.css";
export default function RecordPage() {
  const r = useRecord();
  const field = useRef<HTMLInputElement>(null);
  function adjust(d: -1 | 1) {
    const next = d === 1 ? r.heavier : r.lighter;
    return (
      <button
        type="button"
        className={s.record__step}
        disabled={next === r.weight}
        aria-label={d === 1 ? "重量を増やす" : "重量を減らす"}
        onClick={() => r.changeWeight(next)}
      >
        {d === 1 ? <Plus /> : <Minus />}
      </button>
    );
  }
  function edit(row: Entry) {
    r.select(row.name, row);
    field.current?.focus();
    field.current?.select();
  }
  return (
    <div className={s.record}>
      <h1 className="visually-hidden">トレーニング記録</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void r.submit();
        }}
      >
        <fieldset className={s.record__fields} disabled={r.busy}>
          <div className={s.record__heading}>
            <label htmlFor="exercise">種目</label>
          </div>
          <ExerciseField
            id="exercise"
            allowCreate
            names={r.names}
            value={r.name}
            onChange={r.select}
          />
          <div className={s.record__heading}>
            <label htmlFor="weight">重量</label>
          </div>
          <div className={s.record__weight}>
            {adjust(-1)}
            <div className={s.record__amount}>
              <input
                data-long={r.weight.length > 5}
                id="weight"
                ref={field}
                className={s.record__number}
                inputMode="decimal"
                placeholder="0"
                required
                aria-invalid={r.invalid}
                aria-describedby={r.invalid ? "weight-error" : undefined}
                value={r.weight}
                onChange={(e) => r.changeWeight(e.target.value)}
              />
              <span className={s.record__unit}>kg</span>
            </div>
            {adjust(1)}
          </div>
          {r.invalid && (
            <p id="weight-error" role="alert">
              0.01〜1000 kgの範囲で小数第2位まで入力してください。
            </p>
          )}
          <div className={s.record__buttons}>
            <button
              type="button"
              className={s.record__assist}
              aria-label="補助"
              aria-pressed={r.assist}
              onClick={() => r.changeAssist(!r.assist)}
            >
              {r.assist && <Check size="1em" aria-hidden="true" />}
              {r.assist ? "補助あり" : "補助なし"}
            </button>
            <button
              className={s.record__save}
              type="submit"
              disabled={!r.ok || r.busy}
            >
              {r.busy ? "保存中…" : r.overwriting ? "上書き記録" : "記録"}
            </button>
          </div>
        </fieldset>
      </form>
      {r.failed ? (
        <p role="alert">保存または削除に失敗しました。再試行してください。</p>
      ) : (
        <output className={s.record__status}>{r.message}</output>
      )}
      <h2 className={s.record__today}>今日の記録</h2>
      {!r.rows.length && <p>記録なし</p>}
      {r.rows.map((row) => (
        <EntryRow key={row.name} row={row}>
          <details
            className={s.record__actions}
            onBlur={(e) => {
              if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
                e.currentTarget.open = false;
            }}
            name="record-actions"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.currentTarget.open = false;
                e.currentTarget.querySelector("summary")?.focus();
              }
            }}
          >
            <summary
              className={s.record__more}
              aria-label={row.name + "の操作"}
            >
              <Ellipsis />
            </summary>
            <div className={s.record__options}>
              <button
                disabled={r.busy}
                aria-label={row.name + "を編集"}
                onClick={(e) => {
                  e.currentTarget.closest("details")!.open = false;
                  edit(row);
                }}
              >
                編集
              </button>
              <button
                disabled={r.busy}
                className={s.record__delete}
                aria-label={row.name + "を削除"}
                onClick={(e) => {
                  if (confirm(row.name + " の記録を削除しますか？")) {
                    e.currentTarget.closest("details")!.open = false;
                    void r.remove(row);
                  }
                }}
              >
                削除
              </button>
            </div>
          </details>
        </EntryRow>
      ))}
    </div>
  );
}
