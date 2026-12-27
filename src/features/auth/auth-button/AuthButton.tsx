import { useLogin } from "../useAuth";
import s from "./AuthButton.module.css";
export function AuthButton() {
  const { available, state, run } = useLogin();
  if (!available) return <p>Firebase の Web アプリ設定が必要です。</p>;
  return (
    <>
      <button
        className={s["auth-button"]}
        disabled={state === "busy"}
        onClick={run}
      >
        {state === "busy" ? "認証中…" : "Googleでログイン"}
      </button>
      {state === "error" && (
        <p role="alert">認証に失敗しました。再試行してください。</p>
      )}
    </>
  );
}
