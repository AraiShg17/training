import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { it, vi, expect } from "vitest";
import RecordPage from "./Record";
import { useWorkout } from "../useWorkout";
import { write } from "../repository";
vi.mock("../context", () => ({ useTracker: () => useWorkout("test") }));
vi.mock("../repository", () => ({
  load: async () => ({
    names: ["ベンチ"],
    rows: [{ date: "2026-01-01", name: "ベンチ", kg: 25, assisted: false }],
  }),
  write: vi.fn(),
}));
it("保存失敗時は入力を保持して再試行できる", async () => {
  vi.mocked(write)
    .mockRejectedValueOnce(Error())
    .mockResolvedValueOnce(undefined);
  const { container } = render(<RecordPage />);
  const hidePopover = vi.fn();
  // jsdom では Popover API が未実装。
  const panel = container.querySelector<HTMLElement>("[popover]")!;
  panel.hidePopover = hidePopover;
  fireEvent.click(screen.getByRole("button", { name: "種目を選択" }));
  fireEvent.click(await screen.findByLabelText("ベンチ"));
  expect(hidePopover).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByLabelText("重量を増やす"));
  const toggle = screen.getByRole("button", { name: "補助あり" });
  fireEvent.click(toggle);
  fireEvent.click(screen.getByText("記録"));
  await screen.findByRole("alert");
  expect(toggle.getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByLabelText<HTMLInputElement>("重量").value).toBe("30");
  fireEvent.click(screen.getByText("記録"));
  await waitFor(() =>
    expect(toggle.getAttribute("aria-pressed")).toBe("false"),
  );
  expect(write).toHaveBeenCalledTimes(2);
});
