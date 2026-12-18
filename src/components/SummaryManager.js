"use client";

import { useActionState } from "react";
import { sendSummary } from "@/lib/actions/summary";
import styles from "./forms.module.css";

// Admin-only: send the weekend summary email of a finished tournament.
// delivered = subscribers who already received it, confirmed = all subscribers.
export default function SummaryManager({ tournamentId, delivered, confirmed }) {
  const [state, formAction, pending] = useActionState(sendSummary, null);

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="tournamentId" value={tournamentId} />
      <p className={styles.muted}>
        {delivered} of {confirmed} subscribers have received this summary. It is
        sent automatically when the tournament is finished. Use the button to
        send it to those who have not received it yet.
      </p>
      <label className={styles.consent}>
        <input name="resendAll" type="checkbox" />
        <span>Also send again to everyone who already received it (use after correcting results)</span>
      </label>
      {state?.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
      {state?.message && !pending && <p className={styles.ok}>{state.message}</p>}
      <div className={styles.actions}>
        <button type="submit" disabled={pending} className={styles.primary}>
          {pending ? "Sending..." : "Send summary"}
        </button>
      </div>
    </form>
  );
}
