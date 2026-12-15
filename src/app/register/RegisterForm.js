"use client";

import { useActionState, useState } from "react";
import { registerDriver } from "./actions";
import styles from "./page.module.css";

export default function RegisterForm({ countries }) {
  const [state, formAction, pending] = useActionState(registerDriver, null);
  // The Register button stays disabled until consent is given
  const [consent, setConsent] = useState(false);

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

      <label className={styles.consent}>
        <input
          name="consent"
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />
        <span>
          I consent to my driver name and PSN ID being published on this
          website, for example in driver lists, race results and standings. I
          can ask the organiser to remove them at any time.
        </span>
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
      <button
        type="submit"
        disabled={pending || !consent}
        className={styles.button}
      >
        {pending ? "Sending..." : "Register"}
      </button>
    </form>
  );
}
