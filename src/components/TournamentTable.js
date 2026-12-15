import Flag from "./Flag";
import styles from "./TournamentTable.module.css";

// Tournament standings, styled like the race results screen.
// rows = [{ position, id, name, psn_name, nationality, event_wins, total_points, bonus_points }]
export default function TournamentTable({ rows }) {
  return (
    <div className={styles.table} role="table" aria-label="Tournament standings">
      <div className={`${styles.row} ${styles.head}`} role="row">
        <span role="columnheader">Pos</span>
        <span role="columnheader">Driver</span>
        <span role="columnheader" className={`${styles.psn} ${styles.psnHead}`}>
          PSN
        </span>
        <span role="columnheader" className={`${styles.num} ${styles.wins}`}>
          Race wins
        </span>
        <span role="columnheader" className={styles.num}>
          Points
        </span>
        <span role="columnheader" className={styles.num}>
          Bonus
        </span>
      </div>

      {rows.map((row) => (
        <div key={row.id} className={styles.row} role="row">
          <span className={styles.position} role="cell">
            {row.position}
          </span>
          <span
            className={`${styles.driver} ${row.position === 1 ? styles.leader : ""}`}
            role="cell"
          >
            <span className={styles.name}>{row.name}</span>
            <span className={styles.flagCell}>
              <Flag code={row.nationality} />
            </span>
          </span>
          <span className={styles.psn} role="cell">
            {row.psn_name}
          </span>
          <span className={`${styles.num} ${styles.wins}`} role="cell">
            {row.event_wins}
          </span>
          <span className={`${styles.num} ${styles.points}`} role="cell">
            {row.total_points}
          </span>
          <span className={styles.num} role="cell">
            {row.bonus_points}
          </span>
        </div>
      ))}
    </div>
  );
}
