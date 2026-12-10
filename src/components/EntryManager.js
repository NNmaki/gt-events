import { addEntries, removeEntry } from "@/lib/actions/entries";
import styles from "./EntryManager.module.css";

// Admin-only: enter drivers in a tournament or remove them.
// entries = current entries (with result_count), candidates = drivers
// that can still be added.
export default function EntryManager({ tournamentId, entries, candidates }) {
  return (
    <div className={styles.wrapper}>
      <div>
        <h3>Entered ({entries.length})</h3>
        {entries.length === 0 ? (
          <p className={styles.empty}>Nobody entered yet.</p>
        ) : (
          <ul className={styles.list}>
            {entries.map((driver) => (
              <li key={driver.id} className={styles.row}>
                <span className={styles.name}>
                  {driver.name}
                  <span className={styles.muted}> {driver.psn_name}</span>
                </span>
                {driver.result_count > 0 ? (
                  <span className={styles.muted}>
                    {driver.result_count} race result
                    {driver.result_count === 1 ? "" : "s"}
                  </span>
                ) : (
                  <form action={removeEntry}>
                    <input type="hidden" name="tournamentId" value={tournamentId} />
                    <input type="hidden" name="driverId" value={driver.id} />
                    <button type="submit" className={styles.remove}>
                      Remove
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3>Add drivers</h3>
        {candidates.length === 0 ? (
          <p className={styles.empty}>All approved drivers are already entered.</p>
        ) : (
          <form action={addEntries} className={styles.addForm}>
            <input type="hidden" name="tournamentId" value={tournamentId} />
            <ul className={styles.checks}>
              {candidates.map((driver) => (
                <li key={driver.id}>
                  <label className={styles.check}>
                    <input type="checkbox" name="driver" value={driver.id} />
                    {driver.name}
                    <span className={styles.muted}> {driver.psn_name}</span>
                  </label>
                </li>
              ))}
            </ul>
            <button type="submit" className={styles.add}>
              Add selected
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
