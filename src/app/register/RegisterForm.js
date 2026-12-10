"use client";

import { useActionState } from "react";
import { registerDriver } from "./actions";
import styles from "./page.module.css";

export default function RegisterForm({ countries }) {
  const [state, formAction, pending] = useActionState(registerDriver, null);

  if (state?.saved) {
    return (
      <p className={styles.success}>
        Thanks! Your registration was received. An admin will approve it before
        you can be added to a tournament.
      </p>
    );
  }

  return (
    <form action={formAction} className={styles.form}>
      <label className={styles.label}>
        Driver name
        <input
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={60}
          defaultValue={state?.values?.name ?? ""}
          className={styles.input}
        />
      </label>

      <label className={styles.label}>
        PSN ID
        <input
          name="psn"
          type="text"
          required
          minLength={3}
          maxLength={16}
          defaultValue={state?.values?.psn ?? ""}
          className={styles.input}
        />
      </label>

      <label className={styles.label}>
        Nationality
        <select
          name="nationality"
          required
          defaultValue={state?.values?.nationality ?? ""}
          className={styles.input}
        >
          <option value="">Select country...</option>
          {countries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.label}>
        Registration code
        <input
          name="code"
          type="password"
          required
          autoComplete="off"
          className={styles.input}
        />
      </label>

      {/* Honeypot: hidden from people, bots tend to fill it */}
      <div className={styles.hidden} aria-hidden="true">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state?.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={styles.button}>
        {pending ? "Sending..." : "Register"}
      </button>
    </form>
  );
}
