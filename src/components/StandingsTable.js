import Flag from "./Flag";
import styles from "./StandingsTable.module.css";

// Championship standings, styled like the race results screen.
// Expects rows already sorted by the query.
export default function StandingsTable({ standings }) {
  if (standings.length === 0) {
    return <p className={styles.empty}>No results yet.</p>;
  }

  return (
    <div className={styles.table} role="table" aria-label="Championship standings">
      <div className={`${styles.row} ${styles.head}`} role="row">
        <span role="columnheader">Pos</span>
        <span role="columnheader">Driver</span>
        <span role="columnheader" className={`${styles.psn} ${styles.psnHead}`}>
          PSN
        </span>
        <span role="columnheader" className={styles.num}>
          Race wins
        </span>
        <span role="columnheader" className={`${styles.num} ${styles.tourWins}`}>
          Tourn. wins
        </span>
        <span role="columnheader" className={styles.num}>
          Points
        </span>
      </div>

      {standings.map((row, index) => (
        <div key={row.id} className={styles.row} role="row">
          <span className={styles.position} role="cell">
            {index + 1}
          </span>
          <span
            className={`${styles.driver} ${index === 0 ? styles.leader : ""}`}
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
          <span className={styles.num} role="cell">
            {row.event_wins}
          </span>
          <span className={`${styles.num} ${styles.tourWins}`} role="cell">
            {row.tournament_wins}
          </span>
          <span className={`${styles.num} ${styles.points}`} role="cell">
            {row.total_points}
          </span>
        </div>
      ))}
    </div>
  );
}
