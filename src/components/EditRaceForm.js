"use client";

import { startTransition, useActionState } from "react";
import { updateRace } from "@/lib/actions/races";
import TrackSelect from "./TrackSelect";
import RegulationFields from "./RegulationFields";
import styles from "./forms.module.css";

// Admin-only form for the track, time and regulation settings of a race
export default function EditRaceForm({ race }) {
  const [state, formAction, pending] = useActionState(updateRace, null);

  // Submitting by hand keeps the typed values after an error or a save
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <details className={styles.details}>
      <summary>Edit race</summary>
      <form onSubmit={handleSubmit} className={styles.form}>
        <input type="hidden" name="id" value={race.id} />
        <label className={styles.label}>
          Track
          <TrackSelect name="name" defaultValue={race.name} />
        </label>
        <label className={styles.label}>
          Date and time (optional)
          <input
            name="scheduledAt"
            type="datetime-local"
            defaultValue={race.scheduledAt}
            className={styles.input}
          />
        </label>
        <div className={styles.regRow}>
          <RegulationFields category={race.category} tires={race.tires} />
        </div>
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
