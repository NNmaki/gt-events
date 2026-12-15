import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getAllEvents } from "@/lib/queries/events";
import { formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import styles from "./page.module.css";
import TrackName from "@/components/TrackName"

async function RacesContent() {
  // Data is fetched on every request, not at build time
  await connection();

  const events = await getAllEvents();

  if (events.length === 0) {
    return <p className={styles.empty}>No races yet.</p>;
  }

  return (
    <ul className={styles.list}>
      {events.map((event) => (
        <li key={event.id}>
          <Link href={`/races/${event.id}`} className={styles.item}>
            <span className={styles.date}>
              {formatDateTime(event.scheduled_at)}
            </span>
            <span className={styles.itemName}>
              <TrackName name={event.name} />
              <span className={styles.tournament}>
                {event.tournament_name} · Race {event.sort_order} · {event.category} · {event.tires}
              </span>
            </span>
            <span className={styles.itemMeta}>
              {event.winner_name ? `Winner: ${event.winner_name}` : ""}
            </span>
            <StatusBadge status={event.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function RacesPage() {
  return (
    <main>
      <h1>Races</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <RacesContent />
      </Suspense>
    </main>
  );
}
