import Script from "next/script";
import { useRef, useState } from "react";
import { mock } from "../firebase";
import { useLogin } from "../useAuth";
import s from "./AuthButton.module.css";

interface GoogleIdentity {
  initialize(options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
  }): void;
  renderButton(
    element: HTMLElement,
    options: {
      type: "standard";
      locale: string;
      size: "large";
    },
  ): void;
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleIdentity } };
  }
}

export function AuthButton() {
  const { available, state, run } = useLogin();
  const container = useRef<HTMLDivElement>(null);
  const [loadError, setLoadError] = useState(false);
  function showButton() {
    const identity = window.google?.accounts?.id;
    if (!identity || !container.current) {
      setLoadError(true);
      return;
    }
    identity.initialize({
      client_id:
        "714015956955-6eenmquc7ifsnipe9ner90c2a83tiudj.apps.googleusercontent.com",
      callback: ({ credential }) => void run(credential),
    });
    identity.renderButton(container.current, {
      type: "standard",
      locale: "ja",
      size: "large",
    });
  }

  if (!available) return <p>Firebase の Web アプリ設定が必要です。</p>;
  return (
    <>
      {mock ? (
        <button
          className={s["auth-button"]}
          disabled={state === "busy"}
          onClick={() => void run()}
        >
          Googleでログイン
        </button>
      ) : (
        <>
          <div ref={container} />
          <Script
            src="https://accounts.google.com/gsi/client"
            onReady={showButton}
            onError={() => setLoadError(true)}
          />
        </>
      )}
      {loadError && (
        <p role="alert">
          Google ログインを読み込めませんでした。
          <button onClick={() => location.reload()}>再読み込み</button>
        </p>
      )}
      {state === "error" && (
        <p role="alert">認証に失敗しました。再試行してください。</p>
      )}
    </>
  );
}
