"use client";

import { startTransition, useActionState } from "react";
import { updateChampionship } from "@/lib/actions/championships";
import { EVENT_SLOTS, TOURNAMENT_SLOTS } from "@/lib/constants";
import styles from "./forms.module.css";

// Admin-only. The scoring part is only shown while the championship is planned.
// rules = { event: {1: 5, ...}, tournament: {...} }
export default function EditChampionshipForm({ championship, rules }) {
  const [state, formAction, pending] = useActionState(updateChampionship, null);
  const editable = championship.status === "planned";

  // Submitting by hand keeps the typed values after an error or a save
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  function slots(scope, count) {
    return Array.from({ length: count }, (_, i) => i + 1).map((position) => (
      <label key={position} className={styles.slot}>
        <span>{position}.</span>
        <input
          name={`${scope}_${position}`}
          type="number"
          min="0"
          max="1000"
          step="1"
          defaultValue={rules[scope][position] ?? ""}
          className={styles.input}
        />
      </label>
    ));
  }

  return (
    <details className={styles.details}>
      <summary>Edit championship</summary>
      <form onSubmit={handleSubmit} className={styles.form}>
        <input type="hidden" name="id" value={championship.id} />

        <label className={styles.label}>
          Championship name
          <input
            name="name"
            type="text"
            required
            minLength={3}
            maxLength={100}
            defaultValue={championship.name}
            className={styles.input}
          />
        </label>

        {editable ? (
          <>
            <label className={styles.label}>
              Participation points per tournament
              <input
                name="participation"
                type="number"
                min="0"
                max="100"
                step="1"
                required
                defaultValue={championship.participation_points}
                className={styles.input}
              />
            </label>

            <fieldset className={styles.fieldset}>
              <legend>Race points by position (blank = no points)</legend>
              <div className={styles.slots}>{slots("event", EVENT_SLOTS)}</div>
            </fieldset>

            <fieldset className={styles.fieldset}>
              <legend>Tournament placement points (blank = no points)</legend>
              <div className={styles.slots}>
                {slots("tournament", TOURNAMENT_SLOTS)}
              </div>
            </fieldset>
          </>
        ) : (
          <p className={styles.muted}>
            Scoring is locked because the championship has started.
          </p>
        )}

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
