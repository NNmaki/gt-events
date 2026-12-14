import { addRace, removeRace } from "@/lib/actions/races";
import { MIN_RACES, MAX_RACES } from "@/lib/constants";
import styles from "./forms.module.css";

import TrackSelect from "./TrackSelect";
import RegulationFields from "./RegulationFields";

// Admin-only: add races to a tournament or remove races that have not started.
// events = current races of the tournament.
export default function RaceManager({ tournamentId, tournamentStatus, events }) {
  const canAdd = tournamentStatus !== "finished" && events.length < MAX_RACES;
  const canRemove = events.length > MIN_RACES;

  return (
    <div>
      <ul className={styles.list}>
        {events.map((event) => (
          <li key={event.id} className={styles.listRow}>
            <span className={styles.grow}>
              {event.sort_order}. {event.name}
              
              {event.tournament_name} · Race {event.sort_order} · {event.category} · {event.tires}
            </span>
            {event.status === "planned" && canRemove ? (
              <form action={removeRace}>
                <input type="hidden" name="raceId" value={event.id} />
                <button type="submit" className={styles.secondary}>
                  Remove
                </button>
              </form>
            ) : (
              <span className={styles.muted}>
                {event.status === "planned" ? "minimum reached" : "has started"}
              </span>
            )}
          </li>
        ))}
      </ul>

      {canAdd ? (
        <form action={addRace} className={styles.form}>
          <input type="hidden" name="tournamentId" value={tournamentId} />
          
          <label className={styles.label}>
            Track
            <TrackSelect name="name" />
          </label>
          <RegulationFields />


          <label className={styles.label}>
            Time (optional)
            <input name="scheduledAt" type="datetime-local" className={styles.input} />
          </label>
          <div className={styles.actions}>
            <button type="submit" className={styles.primary}>
              Add race
            </button>
          </div>
        </form>
      ) : (
        <p className={styles.muted}>
          {tournamentStatus === "finished"
            ? "Reopen the tournament to add races."
            : `A tournament has at most ${MAX_RACES} races.`}
        </p>
      )}
    </div>
  );
}
