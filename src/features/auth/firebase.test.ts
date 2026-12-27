import { expect, it, vi } from "vitest";
import { checkAccess } from "./firebase";
const user = { email: "owner@example.com", emailVerified: true };
it("未確認の場合は読み取らない", async () => {
  const probe = vi.fn();
  expect(await checkAccess({ ...user, emailVerified: false }, probe)).toContain(
    "未確認",
  );
  expect(await checkAccess({ ...user, email: null }, probe)).toContain(
    "未確認",
  );
  expect(probe).not.toHaveBeenCalled();
  expect(await checkAccess(user, probe)).toBeNull();
});
it.each(["permission-denied", "unavailable", "unauthenticated"])(
  "失敗時は %s を区別する",
  async (code) => {
    expect(await checkAccess(user, () => Promise.reject({ code }))).toContain(
      code,
    );
  },
);
