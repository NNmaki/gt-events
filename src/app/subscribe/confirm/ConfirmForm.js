"use client";

import { useActionState } from "react";
import { confirmSubscription } from "../actions";
import styles from "@/components/forms.module.css";

export default function ConfirmForm({ token }) {
  const [state, formAction, pending] = useActionState(confirmSubscription, null);

  if (state?.done) {
    return (
      <p className={styles.notice}>
        You are subscribed. You will get an email after each weekend
        tournament.
      </p>
    );
  }

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="token" value={token} />
      <p>Press the button to confirm your subscription.</p>
      {state?.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
      <div className={styles.actions}>
        <button
          type="submit"
          disabled={pending || !token}
          className={styles.primary}
        >
          {pending ? "Confirming..." : "Confirm subscription"}
        </button>
      </div>
    </form>
  );
}
