"use client";
import { ExerciseField } from "../exercise-field/ExerciseField";
import { Disclosure } from "../../../components/disclosure/Disclosure";
import { EntryRow } from "../entry-row/EntryRow";
import { useState } from "react";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useTracker } from "../context";
import { series } from "../service";
import { periods } from "../../../constants/workout";
import s from "./Graph.module.css";
export default function Graph() {
  const { data, today } = useTracker(),
    [selected, setName] = useState(""),
    [months, setMonths] = useState(3);
  const name = selected || data.names[0],
    points = series(data.rows, name, months, today);
  return (
    <>
      <h1 className="visually-hidden">グラフ</h1>
      <section className={s.graph}>
        <ExerciseField
          names={data.names}
          value={name ?? ""}
          onChange={setName}
        />
        <div className={s.graph__periods} role="radiogroup" aria-label="期間">
          {periods.map((m) => (
            <label className={s.graph__period} key={m}>
              <input
                type="radio"
                name="period"
                value={m}
                checked={months === m}
                onChange={() => setMonths(m)}
                className={s.graph__radio}
              />
              {m === 12 ? "1年" : m ? m + "ヶ月" : "全期間"}
            </label>
          ))}
          <span aria-hidden className={s.graph__highlight} />
        </div>
        {!points.length ? (
          <p>この期間の記録はありません</p>
        ) : (
          <>
            <p>kg</p>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={points} margin={{ right: 24, left: -12 }}>
                <CartesianGrid
                  vertical={false}
                  stroke="var(--color-chart-grid)"
                />
                <XAxis
                  tick={{ fill: "var(--color-text-secondary)", fontSize: 12 }}
                  dataKey="time"
                  type="number"
                  domain={["dataMin", "dataMax"]}
                  ticks={points.map((p) => p.time)}
                  tickFormatter={(v) =>
                    new Date(v).toISOString().slice(5, 10).replace("-", "/")
                  }
                  minTickGap={22}
                />
                <YAxis
                  tick={{ fill: "var(--color-text-secondary)", fontSize: 12 }}
                />
                <Tooltip
                  content={({ payload }) => {
                    const r = payload?.[0]?.payload;
                    return r ? (
                      <section className={s.graph__tooltip}>
                        {r.date}
                        <br />
                        {r.kg} kg{r.assisted && "・補助あり"}
                      </section>
                    ) : null;
                  }}
                />
                <Line
                  dataKey="kg"
                  stroke="var(--color-chart-line)"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
            <div className={s.graph__data}>
              <Disclosure label="記録一覧">
                {points.map((row) => (
                  <EntryRow key={row.date} row={{ ...row, name: row.date }} />
                ))}
              </Disclosure>
            </div>
          </>
        )}
      </section>
    </>
  );
}
