import { useState, useEffect } from "react";
import {
  watch,
  authenticate,
  mock,
  configured,
  type Account,
} from "./firebase";
export function useAccount() {
  const [user, setUser] = useState<Account | null>();
  const [denied, setDenied] = useState<string>();
  useEffect(
    () =>
      watch((account, rejected) => {
        setUser(account);
        if (rejected || account) setDenied(rejected);
      }),
    [],
  );
  return { user, denied };
}
export function useLogin() {
  const [state, set] = useState("idle");
  async function run(idToken?: string) {
    if (state === "busy") return;
    set("busy");
    try {
      await authenticate(idToken);
      set("idle");
    } catch {
      set("error");
    }
  }
  return { run, state, available: mock || configured };
}
