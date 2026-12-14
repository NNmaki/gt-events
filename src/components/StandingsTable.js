import styles from "./StandingsTable.module.css";
import Flag from "@/components/Flag";

// Championship standings. Expects rows already sorted by the query.
export default function StandingsTable({ standings }) {
  if (standings.length === 0) {
    return <p className={styles.empty}>No results yet.</p>;
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Pos</th>
            <th>Driver</th>
            <th>PSN</th>
            <th className={styles.num}>Event wins</th>
            <th className={styles.num}>Tournament wins</th>
            <th className={styles.num}>Points</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((row, index) => (
            <tr key={row.id}>
              <td>{index + 1}</td>
              <td>
                {row.name}
                <Flag code={row.nationality} />
              </td>
              <td className={styles.muted}>{row.psn_name}</td>
              <td className={styles.num}>{row.event_wins}</td>
              <td className={styles.num}>{row.tournament_wins}</td>
              <td className={`${styles.num} ${styles.points}`}>
                {row.total_points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
