import Link from "next/link";
import { formatDateTime } from "@/lib/format";
import StatusBadge from "./StatusBadge";
import styles from "./TournamentList.module.css";

// A titled list of tournaments. Set showChampionship to also show
// which championship each tournament belongs to.
export default function TournamentList({
  title,
  tournaments,
  showChampionship = false,
}) {
  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      {tournaments.length === 0 ? (
        <p className={styles.empty}>Nothing here yet.</p>
      ) : (
        <ul className={styles.list}>
          {tournaments.map((t) => (
            <li key={t.id}>
              <Link href={`/tournaments/${t.id}`} className={styles.item}>
                <span className={styles.itemName}>
                  {t.name}
                  {showChampionship && (
                    <span className={styles.championship}>
                      {t.championship_name}
                    </span>
                  )}
                </span>
                <span className={styles.itemMeta}>
                  {formatDateTime(t.scheduled_at)} · {t.event_count} races
                </span>
                <StatusBadge status={t.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
