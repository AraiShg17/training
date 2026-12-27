import { doc, getDocFromServer, getFirestore } from "firebase/firestore";
import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithCredential,
  signOut,
  type User,
} from "firebase/auth";
export const mock =
  process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_E2E === "1";
const config = {
  projectId: "home-items-app",
  authDomain: "home-items-app.firebaseapp.com",
  messagingSenderId: "714015956955",
  apiKey: "AIzaSyAo7JvRGWfFiqnKS-7MhYGFYZi6uBGdAMA",
  appId: "1:714015956955:web:55cec2e8257f82a1e4d1fe",
};
export const configured = !!(config.apiKey && config.appId);
export const app = () =>
  getApps().find((a) => a.name === "training") ??
  initializeApp(config, "training");
export type Account = Pick<User, "uid" | "displayName" | "email">;
export function watch(
  fn: (u: Account | null | undefined, denied?: string) => void,
) {
  if (mock) {
    const refresh = () =>
      sessionStorage.login === "other"
        ? fn(null, "利用権限がありません。")
        : fn(
            sessionStorage.login
              ? {
                  uid: "test",
                  displayName: "テスト",
                  email: "test@example.com",
                }
              : null,
          );
    refresh();
    window.addEventListener("account", refresh);
    return () => window.removeEventListener("account", refresh);
  }
  if (!configured) {
    fn(null);
    return;
  }
  const auth = getAuth(app());
  let version = 0;
  const unsubscribe = onAuthStateChanged(auth, async (user) => {
    const current = ++version;
    if (!user) {
      fn(null);
      return;
    }
    fn(undefined);
    const failure = await checkAccess(user, () =>
      getDocFromServer(
        doc(getFirestore(app(), "training"), "trainingConfig", "owner"),
      ),
    );
    if (current !== version || auth.currentUser !== user) return;
    if (!failure) {
      fn(user);
      return;
    }
    fn(null, failure);
    await signOut(auth).catch(() => {});
  });
  return () => {
    version++;
    unsubscribe();
  };
}
// A successful server read proves the rule allowed access, even for an absent document.
export async function checkAccess(
  user: Pick<User, "emailVerified" | "email">,
  probe: () => Promise<unknown>,
) {
  if (!user.emailVerified || !user.email)
    return "Googleアカウントのメールアドレスが未確認です。";
  try {
    await probe();
    return null;
  } catch (error) {
    const code =
      error &&
      typeof error === "object" &&
      "code" in error &&
      typeof error.code === "string"
        ? error.code
        : "unknown";
    if (code === "permission-denied")
      return `利用権限が拒否されました（permission-denied）。選択したアカウントは ${user.email} です。training の公開済みルールを確認してください。`;
    if (code === "unavailable" || code === "deadline-exceeded")
      return `Firestore に接続できません（${code}）。通信環境を確認して再試行してください。`;
    return `Firestore の権限確認に失敗しました（${code}）。`;
  }
}
export async function authenticate(idToken?: string) {
  if (mock) {
    sessionStorage.login = "1";
    window.dispatchEvent(new Event("account"));
    return;
  }
  if (!idToken) throw new Error("Missing Google ID token");
  await signInWithCredential(
    getAuth(app()),
    GoogleAuthProvider.credential(idToken),
  );
}
