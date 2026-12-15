import Link from "next/link";
import { formatDateTime } from "@/lib/format";
import StatusBadge from "./StatusBadge";
import TrackName from "./TrackName";
import styles from "./RaceList.module.css";

// A titled list of races. Each row links to the race page.
// races = rows from getNextEvents / getLastEvents
export default function RaceList({ title, races, emptyText = "Nothing here yet." }) {
  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      {races.length === 0 ? (
        <p className={styles.empty}>{emptyText}</p>
      ) : (
        <ul className={styles.list}>
          {races.map((race) => (
            <li key={race.id}>
              <Link href={`/races/${race.id}`} className={styles.item}>
                <span className={styles.date}>
                  {formatDateTime(race.scheduled_at)}
                </span>
                <span className={styles.name}>
                  <TrackName name={race.name} />
                  <span className={styles.sub}>
                    {race.tournament_name} · Race {race.sort_order} ·{" "}
                    {race.category} · {race.tires}
                  </span>
                </span>
                <span className={styles.winner}>
                  {race.winner_name ? `Winner: ${race.winner_name}` : ""}
                </span>
                <StatusBadge status={race.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
