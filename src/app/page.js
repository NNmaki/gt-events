import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  getActiveChampionship,
  getStandings,
  getChampionshipTournaments,
} from "@/lib/queries/championships";
import { formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import StandingsTable from "@/components/StandingsTable";
import TournamentList from "@/components/TournamentList";
import styles from "./page.module.css";

// Number of drivers shown in the standings preview
const TOP_COUNT = 5;

async function HomeContent() {
  // Data is fetched on every request, not at build time
  await connection();

  const championship = await getActiveChampionship();

  if (!championship) {
    return (
      <p className={styles.empty}>
        There is no ongoing championship right now.{" "}
        <Link href="/championships" className={styles.inlineLink}>
          Browse all championships
        </Link>
      </p>
    );
  }

  // Run the independent queries in parallel
  const [standings, tournaments] = await Promise.all([
    getStandings(championship.id),
    getChampionshipTournaments(championship.id),
  ]);

  const ongoing = tournaments.filter((t) => t.status === "active");
  // Tournaments come in schedule order, so the first planned one is the next
  const next = tournaments.filter((t) => t.status === "planned").slice(0, 1);

  return (
    <>
      <Link href={`/championships/${championship.id}`} className={styles.hero}>
        <div className={styles.heroTop}>
          <StatusBadge status={championship.status} />
          <span className={styles.heroMeta}>
            Started {formatDateTime(championship.started_at)}
          </span>
        </div>
        <h2 className={styles.heroTitle}>{championship.name}</h2>
        <span className={styles.heroCta}>View full championship →</span>
      </Link>

      <section className={styles.section}>
        <h2>Top {TOP_COUNT}</h2>
        <StandingsTable standings={standings.slice(0, TOP_COUNT)} />
        <p className={styles.more}>
          <Link
            href={`/championships/${championship.id}`}
            className={styles.inlineLink}
          >
            Full standings
          </Link>
        </p>
      </section>

      <TournamentList title="Ongoing tournament" tournaments={ongoing} />
      <TournamentList title="Next tournament" tournaments={next} />
    </>
  );
}

// export default function HomePage() {
//   return (
//     <main>
//       <h1>GT Events</h1>
//       <Suspense fallback={<p>Loading...</p>}>
//         <HomeContent />
//       </Suspense>
//     </main>
//   );
// }

export default function HomePage() {
  return (
    <>
      {/* Fixed background: stays in place while the page scrolls */}
      <div className={styles.backdrop} aria-hidden="true" />
      <main>
        <h1 className="sr-only">FIN GT-Events</h1>
        {/* Empty space that lets the banner (and its logo) show through */}
        <div className={styles.bannerSpace} />
        <Suspense fallback={<p>Loading...</p>}>
          <HomeContent />
        </Suspense>
      </main>
    </>
  );
}