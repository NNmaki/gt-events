"use client";

import { startTransition, useActionState } from "react";
import { createChampionship } from "@/lib/actions/championships";
import { EVENT_SLOTS, TOURNAMENT_SLOTS } from "@/lib/constants";
import styles from "./forms.module.css";

// defaults = { event: {1: 5, ...}, tournament: {...} }, taken from the latest championship
export default function ChampionshipForm({ defaults }) {
  const [state, formAction, pending] = useActionState(createChampionship, null);

  // Submitting by hand keeps the typed values after an error
  // (form actions would clear the fields)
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
          defaultValue={defaults[scope][position] ?? ""}
          className={styles.input}
        />
      </label>
    ));
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <label className={styles.label}>
        Championship name
        <input
          name="name"
          type="text"
          required
          minLength={3}
          maxLength={100}
          placeholder="March2026 Championship"
          className={styles.input}
        />
      </label>

      <label className={styles.label}>
        Participation points per tournament
        <input
          name="participation"
          type="number"
          min="0"
          max="100"
          step="1"
          required
          defaultValue={1}
          className={styles.input}
        />
      </label>

      <fieldset className={styles.fieldset}>
        <legend>Race points by position (blank = no points)</legend>
        <div className={styles.slots}>{slots("event", EVENT_SLOTS)}</div>
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend>Tournament placement points (blank = no points)</legend>
        <div className={styles.slots}>{slots("tournament", TOURNAMENT_SLOTS)}</div>
      </fieldset>

      {state?.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
      <div className={styles.actions}>
        <button type="submit" disabled={pending} className={styles.primary}>
          {pending ? "Creating..." : "Create championship"}
        </button>
      </div>
    </form>
  );
}
