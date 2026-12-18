"use client";

import { useActionState, useState } from "react";
import { subscribe } from "./actions";
import styles from "@/components/forms.module.css";

export default function SubscribeForm() {
  const [state, formAction, pending] = useActionState(subscribe, null);
  // The button stays disabled until the terms are accepted
  const [consent, setConsent] = useState(false);

  if (state?.sent) {
    return (
      <p className={styles.notice}>
        Thanks! If this address is not already subscribed, we sent a
        confirmation link to it. Check your inbox (and the spam folder). The
        subscription starts when you confirm it.
      </p>
    );
  }

  return (
    <form action={formAction} className={styles.form}>
      <label className={styles.label}>
        Email address
        <input
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          defaultValue={state?.email ?? ""}
          className={styles.input}
        />
      </label>

      <label className={styles.label}>
        Code from the organiser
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
          I agree to receive one email after each weekend tournament with the
          results. My email address is only used for this, and I can unsubscribe
          at any time with the link in every email.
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
      <div className={styles.actions}>
        <button
          type="submit"
          disabled={pending || !consent}
          className={styles.primary}
        >
          {pending ? "Sending..." : "Subscribe"}
        </button>
      </div>
    </form>
  );
}
