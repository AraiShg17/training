import type { ReactNode } from "react";
import s from "./Disclosure.module.css";

export function Disclosure({
  label,
  children,
  open = false,
}: {
  label: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details className={s.disclosure} open={open}>
      <summary className={s.disclosure__heading}>{label}</summary>
      <div className={s.disclosure__body}>{children}</div>
    </details>
  );
}
