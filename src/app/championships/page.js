import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getAllChampionships } from "@/lib/queries/championships";
import { formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import styles from "./page.module.css";

import { getSession } from "@/lib/session";

// Short date text that depends on the championship's state
function dateText(c) {
  if (c.status === "planned") return "Not started yet";
  if (c.status === "active") return `Started ${formatDateTime(c.started_at)}`;
  return `${formatDateTime(c.started_at)} – ${formatDateTime(c.ended_at)}`;
}

function ChampionshipGroup({ title, championships }) {
  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      {championships.length === 0 ? (
        <p className={styles.empty}>Nothing here yet.</p>
      ) : (
        <ul className={styles.list}>
          {championships.map((c) => (
            <li key={c.id}>
              <Link href={`/championships/${c.id}`} className={styles.item}>
                <span className={styles.itemName}>{c.name}</span>
                <span className={styles.itemMeta}>
                  {dateText(c)} · {c.tournament_count} tournaments
                </span>
                <StatusBadge status={c.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

async function ChampionshipsContent() {
  // Data is fetched on every request, not at build time
  await connection();

  const session = await getSession();

  const championships = await getAllChampionships();

  const ongoing = championships.filter((c) => c.status === "active");
  const upcoming = championships.filter((c) => c.status === "planned");
  // Query returns oldest first, so reverse to show the latest finished first
  const finished = championships
    .filter((c) => c.status === "finished")
    .reverse();

  return (
    <>
        {session && (
        <p>
          <Link href="/admin/championships/new" className={styles.create}>
            + New championship
          </Link>
        </p>
      )}
      <ChampionshipGroup title="Ongoing" championships={ongoing} />
      <ChampionshipGroup title="Upcoming" championships={upcoming} />
      <ChampionshipGroup title="Finished" championships={finished} />
    </>
  );
}

export default function ChampionshipsPage() {
  return (
    <main>
      <h1>Championships</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <ChampionshipsContent />
      </Suspense>
    </main>
  );
}
