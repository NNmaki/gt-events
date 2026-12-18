"use client";

import { useActionState } from "react";
import { unsubscribe } from "../actions";
import styles from "@/components/forms.module.css";

export default function UnsubscribeForm({ token }) {
  const [state, formAction, pending] = useActionState(unsubscribe, null);

  if (state?.done) {
    return (
      <p className={styles.notice}>
        You are unsubscribed and will not receive any more emails.
      </p>
    );
  }

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="token" value={token} />
      <p>Press the button to stop receiving result emails.</p>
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
          {pending ? "Working..." : "Unsubscribe"}
        </button>
      </div>
    </form>
  );
}
