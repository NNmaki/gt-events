import Flag from "./Flag";
import styles from "./PlayerList.module.css";

// All registered (approved) drivers as small cards.
// players = [{ id, name, psn_name, nationality }]
export default function PlayerList({ title, players }) {
  return (
    <section className={styles.section}>
      <h2>
        {title} <span className={styles.count}>({players.length})</span>
      </h2>
      {players.length === 0 ? (
        <p className={styles.empty}>No drivers registered yet.</p>
      ) : (
        <ul className={styles.grid}>
          {players.map((player) => (
            <li key={player.id} className={styles.card}>
              <span className={styles.name}>
                {player.name}
                <Flag code={player.nationality} />
              </span>
              <span className={styles.psn}>{player.psn_name}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
