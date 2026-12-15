"use client";

import { startTransition, useActionState, useState } from "react";
import { createTournament } from "@/lib/actions/tournaments";
import { MIN_RACES, MAX_RACES } from "@/lib/constants";
import styles from "./forms.module.css";

import TrackSelect from "./TrackSelect";
import RegulationFields from "./RegulationFields";

export default function TournamentForm({ championshipId }) {
  const [state, formAction, pending] = useActionState(createTournament, null);
  const [raceCount, setRaceCount] = useState(MIN_RACES);

  // Submitting by hand keeps the typed values after an error
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <input type="hidden" name="championshipId" value={championshipId} />

      <label className={styles.label}>
        Tournament name
        <input
          name="name"
          type="text"
          required
          maxLength={100}
          placeholder="Weekly Tournament 5th"
          className={styles.input}
        />
      </label>

      <label className={styles.label}>
        Date and time
        <input
          name="scheduledAt"
          type="datetime-local"
          required
          className={styles.input}
        />
      </label>

      <label className={styles.label}>
        Banner (optional, JPEG, PNG or WebP, max 5 MB)
        <input
          name="banner"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className={styles.input}
        />
      </label>

      <fieldset className={styles.fieldset}>
        <legend>
          Races ({MIN_RACES}-{MAX_RACES}), in running order
        </legend>

        {Array.from({ length: raceCount }, (_, i) => (
          <div key={i} className={styles.raceCard}>
            <span className={styles.muted}>Race {i + 1}</span>
            <TrackSelect name="raceName" />
            <input name="raceTime" type="datetime-local" className={styles.input} />
            <div className={styles.regRow}>
              <RegulationFields categoryName="raceCategory" tiresName="raceTires" />
            </div>
          </div>
        ))}


        <div className={styles.actions}>
          <button
            type="button"
            onClick={() => setRaceCount(raceCount + 1)}
            disabled={raceCount >= MAX_RACES}
            className={styles.secondary}
          >
            + Add race
          </button>
          <button
            type="button"
            onClick={() => setRaceCount(raceCount - 1)}
            disabled={raceCount <= MIN_RACES}
            className={styles.secondary}
          >
            Remove last
          </button>
        </div>
      </fieldset>

      {state?.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
      <div className={styles.actions}>
        <button type="submit" disabled={pending} className={styles.primary}>
          {pending ? "Creating..." : "Create tournament"}
        </button>
      </div>
    </form>
  );
}
