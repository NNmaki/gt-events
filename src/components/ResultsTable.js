import Flag from "./Flag";
import styles from "./ResultsTable.module.css";

// Race results styled like the Gran Turismo results screen.
// rows = [{ position, id, name, psn_name, nationality, points }]
export default function ResultsTable({ rows }) {
  return (
    <div className={styles.table} role="table" aria-label="Race results">
      <div className={`${styles.row} ${styles.head}`} role="row">
        <span role="columnheader">Pos</span>
        <span role="columnheader">Driver</span>
        <span role="columnheader" className={styles.psnCol}>
          PSN
        </span>
        <span role="columnheader" className={styles.points}>
          Points
        </span>
      </div>

      {rows.map((row) => (
        <div key={row.id} className={styles.row} role="row">
          <span className={styles.position} role="cell">
            {row.position}
          </span>
          <span
            className={`${styles.driver} ${row.position === 1 ? styles.winner : ""}`}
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
          <span className={styles.points} role="cell">
            {row.points}
          </span>
        </div>
      ))}
    </div>
  );
}
