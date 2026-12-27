"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAccount } from "../../features/auth/useAuth";
import Link from "next/link";
import { ClipboardPen, ChartNoAxesCombined, History } from "lucide-react";
import type { Account } from "../../features/auth/firebase";
import { useWorkout } from "../../features/workout/useWorkout";
import s from "./Tracker.module.css";
import { Context } from "../../features/workout/context";
const tabs = [
  ["/", "記録", ClipboardPen],
  ["/graph", "グラフ", ChartNoAxesCombined],
  ["/history", "履歴", History],
] as const;
function Session({
  path,
  user,
  children,
}: {
  path: string;
  user: Account;
  children: React.ReactNode;
}) {
  const value = useWorkout(user.uid);
  return (
    <Context.Provider value={value}>
      {value.state === "loading" ? (
        <p role="status">読み込み中…</p>
      ) : value.state === "failed" ? (
        <p role="alert">
          記録を取得できません。
          <button onClick={() => location.reload()}>再試行</button>
        </p>
      ) : (
        children
      )}
      <nav className={s.tracker__nav} aria-label="メイン">
        {tabs.map(([href, label, Icon]) => (
          <Link
            className={s.tracker__link}
            key={href}
            href={href}
            aria-current={href === path ? "page" : undefined}
          >
            <Icon size={22} />
            {label}
          </Link>
        ))}
      </nav>
    </Context.Provider>
  );
}
export default function Tracker({ children }: { children: React.ReactNode }) {
  const { user, denied } = useAccount(),
    path = usePathname().replace(/\/$/, "") || "/",
    router = useRouter();
  useEffect(() => {
    if (user === null && path !== "/login") router.replace("/login");
    if (user && path === "/login") router.replace("/");
  }, [user, path, router]);
  return (
    <main className={s.tracker}>
      {user && path !== "/login" ? (
        <Session path={path} key={user.uid} user={user}>
          {children}
        </Session>
      ) : user === null && path === "/login" ? (
        <>
          {denied && <p role="alert">{denied}</p>}
          {children}
        </>
      ) : (
        <p role="status">読み込み中…</p>
      )}
    </main>
  );
}
