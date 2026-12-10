"use client";

import { useActionState, useState } from "react";
import { saveEventResults } from "@/lib/actions/results";
import styles from "./ResultsForm.module.css";

// Admin-only form for entering the finishing order of a race.
// initial = driver ids in the current finishing order.
export default function ResultsForm({ eventId, participants, initial }) {
  // One select per row; the row order is the finishing order
  const [rows, setRows] = useState(
    initial.length > 0 ? initial.map(String) : [""]
  );
  const [state, formAction, pending] = useActionState(saveEventResults, null);

  const update = (index, value) =>
    setRows(rows.map((row, i) => (i === index ? value : row)));

  const remove = (index) => setRows(rows.filter((_, i) => i !== index));

  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    setRows(next);
  };

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="eventId" value={eventId} />

      <ol className={styles.rows}>
        {rows.map((value, index) => (
          <li key={index} className={styles.row}>
            <span className={styles.position}>{index + 1}.</span>
            <select
              name="driver"
              value={value}
              onChange={(e) => update(index, e.target.value)}
              className={styles.select}
            >
              <option value="">Select driver...</option>
              {participants.map((p) => (
                <option
                  key={p.id}
                  value={p.id}
                  // A driver can only be chosen once
                  disabled={rows.some((r, i) => i !== index && r === String(p.id))}
                >
                  {p.name} ({p.psn_name})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => move(index, -1)}
              disabled={index === 0}
              className={styles.small}
              aria-label="Move up"
            >
              ↑
            </button>
            <button
              type="button"
              onClick={() => move(index, 1)}
              disabled={index === rows.length - 1}
              className={styles.small}
              aria-label="Move down"
            >
              ↓
            </button>
            <button
              type="button"
              onClick={() => remove(index)}
              className={styles.small}
              aria-label="Remove row"
            >
              ✕
            </button>
          </li>
        ))}
      </ol>

      <div className={styles.actions}>
        <button
          type="button"
          onClick={() => setRows([...rows, ""])}
          disabled={rows.length >= participants.length}
          className={styles.secondary}
        >
          + Add driver
        </button>
        <button type="submit" disabled={pending} className={styles.primary}>
          {pending ? "Saving..." : "Save results"}
        </button>
        {state?.saved && !pending && <span className={styles.ok}>Results saved.</span>}
        {state?.error && (
          <span role="alert" className={styles.error}>
            {state.error}
          </span>
        )}
      </div>
    </form>
  );
}
