import { expect, it } from "vitest";
import {
  normalize,
  step,
  valid,
  update,
  empty,
  group,
  series,
} from "./service";
it("前後の空白と小数", () => {
  expect(normalize("　腹筋 ")).toBe("腹筋");
  expect(step("22.25", 1)).toBe("25");
  expect(step("3", -1)).toBe("2");
  expect(valid("腹筋", "2.25")).toBe(true);
  for (const w of ["", "-1", "0", "1.333", "Infinity", "1001"])
    expect(valid("腹筋", w)).toBe(false);
});
it("後から軽い重量を記録しても同日同種目だけ置換", () => {
  const r = { date: "2026-03-31", name: "A", kg: 50, assisted: true };
  let d = update(empty, r);
  d = update(d, { ...r, name: "B" });
  d = update(d, { ...r, date: "2026-02-28" });
  d = update(d, { ...r, kg: 25, assisted: false });
  expect(group(d.rows).map(([date, rs]) => [date, rs.length])).toEqual([
    [r.date, 2],
    ["2026-02-28", 1],
  ]);
  expect(series(d.rows, "A", 1, r.date).map((x) => [x.kg, x.assisted])).toEqual(
    [
      [50, true],
      [25, false],
    ],
  );
  expect(update(d, r, true).rows).toHaveLength(2);
});

it("2〜10 kgは2刻み、以降は5刻みで往復する", () => {
  const values = ["2", "4", "6", "8", "10", "15", "20", "25", "30", "35", "40"];
  expect(step("", 1)).toBe("2");
  for (const [i, value] of values.entries()) {
    expect(step(value, -1)).toBe(values[i - 1] ?? "2");
    expect(step(value, 1)).toBe(values[i + 1] ?? "45");
  }
  expect(step("9.5", 1)).toBe("10");
  expect(step("12.5", -1)).toBe("10");
  expect(step("999.99", 1)).toBe("1000");
  expect(step("1000", 1)).toBe("1000");
  expect(step("1000", -1)).toBe("995");
});
