"use client";

import { useActionState } from "react";
import { changeStatus } from "@/lib/actions/status";
import styles from "./StatusButton.module.css";

// Which action is offered in each status
const BUTTONS = {
  planned: { action: "start", label: "Start" },
  active: { action: "finish", label: "Finish" },
  finished: { action: "reopen", label: "Reopen" },
};

const NAMES = {
  championship: "championship",
  tournament: "tournament",
  race: "race",
};

// Admin-only button that moves an item to its next status
export default function StatusButton({ entity, id, status }) {
  const [state, formAction, pending] = useActionState(changeStatus, null);
  const button = BUTTONS[status];
  if (!button) return null;

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="entity" value={entity} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="action" value={button.action} />
      <button
        type="submit"
        disabled={pending}
        className={`${styles.button} ${styles[button.action]}`}
      >
        {pending ? "Working..." : `${button.label} ${NAMES[entity]}`}
      </button>
      {state?.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
    </form>
  );
}
