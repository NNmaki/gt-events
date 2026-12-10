"use client";

import { useActionState } from "react";
import { login } from "./actions";
import styles from "./page.module.css";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, null);

  return (
    <form action={formAction} className={styles.form}>
      <label className={styles.label}>
        Username
        <input
          name="username"
          type="text"
          autoComplete="username"
          required
          className={styles.input}
        />
      </label>
      <label className={styles.label}>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={styles.input}
        />
      </label>
      {state?.error && <p className={styles.error}>{state.error}</p>}
      <button type="submit" disabled={pending} className={styles.button}>
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
