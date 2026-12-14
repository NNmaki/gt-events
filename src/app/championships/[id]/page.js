// import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import {
  getChampionship,
  getStandings,
  getChampionshipTournaments,
} from "@/lib/queries/championships";
// import { formatDateTime } from "@/lib/format";
import StandingsTable from "@/components/StandingsTable";
import StatusBadge from "@/components/StatusBadge";
import styles from "./page.module.css";

// Lisataan importti tournamentilisto komponentista
import TournamentList from "@/components/TournamentList";

import { getSession } from "@/lib/session";
import StatusButton from "@/components/StatusButton";
import TournamentForm from "@/components/TournamentForm";

import { getScoringRules } from "@/lib/queries/championships";
import EditChampionshipForm from "@/components/EditChampionshipForm";




// Poistettu testifunktio

// Tournament list as a simple section; used for both groups below
// function TournamentList({ title, tournaments }) {
//   return (
//     <section className={styles.section}>
//       <h2>{title}</h2>
//       {tournaments.length === 0 ? (
//         <p className={styles.empty}>Nothing here yet.</p>
//       ) : (
//         <ul className={styles.list}>
//           {tournaments.map((t) => (
//             <li key={t.id}>
//               <Link href={`/tournaments/${t.id}`} className={styles.item}>
//                 <span className={styles.itemName}>{t.name}</span>
//                 <span className={styles.itemMeta}>
//                   {formatDateTime(t.scheduled_at)} · {t.event_count} races
//                 </span>
//                 <StatusBadge status={t.status} />
//               </Link>
//             </li>
//           ))}
//         </ul>
//       )}
//     </section>
//   );
// }

async function ChampionshipContent({ params }) {
  // Data is fetched on every request, not at build time
  await connection();

  const session = await getSession();

  const { id } = await params;
  const championshipId = Number(id);
  if (!Number.isInteger(championshipId)) notFound();

  const championship = await getChampionship(championshipId);
  if (!championship) notFound();

  const rules = session ? await getScoringRules(championshipId) : null;

  // Run the independent queries in parallel
  const [standings, tournaments] = await Promise.all([
    getStandings(championshipId),
    getChampionshipTournaments(championshipId),
  ]);

  const upcoming = tournaments.filter((t) => t.status !== "finished");
  const finished = tournaments.filter((t) => t.status === "finished");

  return (
    <>
      <div className={styles.titleRow}>
        <h1>{championship.name}</h1>
        <StatusBadge status={championship.status} />
      </div>

      {session && (
      <StatusButton
          entity="championship"
          id={championship.id}
          status={championship.status}
        />
      )}

      <section className={styles.section}>
        <h2>Standings</h2>
        <StandingsTable standings={standings} />
      </section>

      <TournamentList title="Upcoming and ongoing tournaments" tournaments={upcoming} />
      {session && championship.status !== "finished" && (
        <section className={styles.section}>
          <h2>Add tournament</h2>
          <TournamentForm championshipId={championship.id} />
        </section>
      )}
      <TournamentList title="Finished tournaments" tournaments={finished} />
        {session && championship.status !== "finished" && (
        <section className={styles.section}>
          <h2>Add tournament</h2>
          <TournamentForm championshipId={championship.id} />
        </section>
      )}
      {session && (
        <section className={styles.section}>
          <h2>Manage championship</h2>
          <EditChampionshipForm championship={championship} rules={rules} />
        </section>
      )}
    </>
  );
}

export default function ChampionshipPage({ params }) {
  return (
    <main>
      <Suspense fallback={<p>Loading...</p>}>
        <ChampionshipContent params={params} />
      </Suspense>
    </main>
  );
}
