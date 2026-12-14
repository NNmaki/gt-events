"use client";

import { startTransition, useActionState } from "react";
import styles from "./forms.module.css";

// Admin-only form for a name and a time. Used for tournaments and races.
// action = the Server Action to call, scheduledAt = "YYYY-MM-DDTHH:mm" or "".
export default function EditNameTimeForm({
  action,
  id,
  name,
  scheduledAt,
  timeRequired = false,
}) {
  const [state, formAction, pending] = useActionState(action, null);

  // Submitting by hand keeps the typed values after an error or a save
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <details className={styles.details}>
      <summary>Edit name and time</summary>
      <form onSubmit={handleSubmit} className={styles.form}>
        <input type="hidden" name="id" value={id} />
        <label className={styles.label}>
          Name
          <input
            name="name"
            type="text"
            required
            maxLength={100}
            defaultValue={name}
            className={styles.input}
          />
        </label>
        <label className={styles.label}>
          Date and time
          <input
            name="scheduledAt"
            type="datetime-local"
            required={timeRequired}
            defaultValue={scheduledAt}
            className={styles.input}
          />
        </label>
        {state?.error && (
          <p role="alert" className={styles.error}>
            {state.error}
          </p>
        )}
        <div className={styles.actions}>
          <button type="submit" disabled={pending} className={styles.primary}>
            {pending ? "Saving..." : "Save changes"}
          </button>
          {state?.saved && !pending && <span className={styles.ok}>Saved.</span>}
        </div>
      </form>
    </details>
  );
}
