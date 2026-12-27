"use client";
import { AuthButton } from "../auth-button/AuthButton";
import s from "./Login.module.css";
export default function Login() {
  return (
    <section className={s.login}>
      <h1 className={s.login__title}>トレーニング記録</h1>
      <AuthButton />
    </section>
  );
}
