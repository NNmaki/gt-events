import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import {
  getTournament,
  getTournamentEvents,
  getTournamentResults,
  getTournamentEntries,
} from "@/lib/queries/tournaments";
import { formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import styles from "./page.module.css";

import { getSession } from "@/lib/session";
import StatusButton from "@/components/StatusButton";

import { getEntryCandidates } from "@/lib/queries/tournaments";
import EntryManager from "@/components/EntryManager";

import RaceManager from "@/components/RaceManager";

import { updateTournament } from "@/lib/actions/tournaments";
import { toLocalInput } from "@/lib/dates";
import EditNameTimeForm from "@/components/EditNameTimeForm";
import Flag from "@/components/Flag";

async function TournamentContent({ params }) {
  // Data is fetched on every request, not at build time
  await connection();

  const session = await getSession();

  const { id } = await params;
  const tournamentId = Number(id);
  if (!Number.isInteger(tournamentId)) notFound();

  const tournament = await getTournament(tournamentId);
  if (!tournament) notFound();

  // Run the independent queries in parallel
  const [events, results, entries] = await Promise.all([
    getTournamentEvents(tournamentId),
    getTournamentResults(tournamentId, tournament.championship_id),
    getTournamentEntries(tournamentId),
  ]);

  const candidates = session ? await getEntryCandidates(tournamentId) : [];

  return (
    <>
      <p className={styles.breadcrumb}>
        <Link href={`/championships/${tournament.championship_id}`}>
          {tournament.championship_name}
        </Link>
      </p>

      <div className={styles.titleRow}>
        <h1>{tournament.name}</h1>
        <StatusBadge status={tournament.status} />
      </div>

      {session && (
        <StatusButton
          entity="tournament"
          id={tournament.id}
          status={tournament.status}
        />
      )}
      
      <p className={styles.meta}>{formatDateTime(tournament.scheduled_at)}</p>

      <section className={styles.section}>
        <h2>Races</h2>
        <ul className={styles.list}>
          {events.map((event) => (
            <li key={event.id}>
              <Link href={`/races/${event.id}`} className={styles.item}>
                <span className={styles.order}>{event.sort_order}</span>
                <span className={styles.itemName}>{event.name}</span>
                <span className={styles.itemMeta}>
                  {event.category} · {event.tires}
                </span>
                <span className={styles.itemMeta}>
                  {event.winner_name
                    ? `Winner: ${event.winner_name}`
                    : formatDateTime(event.scheduled_at)}
                </span>
                <StatusBadge status={event.status} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* <section className={styles.section}>
        <h2>Tournament result</h2>
        {results.length === 0 ? (
          <p className={styles.empty}>No results yet.</p>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Pos</th>
                  <th>Driver</th>
                  <th className={styles.num}>Points</th>
                </tr>
              </thead>
              <tbody>
                {results.map((row) => (
                  <tr key={row.id}>
                    <td>{row.position}</td>
                    <td>
                      {row.name}{" "}
                      <span className={styles.muted}>{row.nationality}</span>
                    </td>
                    <td className={styles.num}>{row.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section> */}


            <section className={styles.section}>
        <h2>Tournament standings</h2>
        {results.length === 0 ? (
          <p className={styles.empty}>No results yet.</p>
        ) : (
          <>
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Pos</th>
                    <th>Driver</th>
                    <th className={styles.num}>Race wins</th>
                    <th className={styles.num}>Points</th>
                    <th className={styles.num}>Bonus</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((row) => (
                    <tr key={row.id}>
                      <td>{row.position}</td>
                      <td>                      
                        {row.name}
                        <Flag code={row.nationality} />
                      </td>
                      <td className={styles.num}>{row.event_wins}</td>
                      <td className={styles.num}>{row.total_points}</td>
                      <td className={styles.num}>{row.bonus_points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={styles.note}>
              Points include the participation point. Bonus points go to the
              championship when the tournament is finished.
            </p>
          </>
        )}
      </section>




      <section className={styles.section}>
        <h2>Entered drivers ({entries.length})</h2>
        {entries.length === 0 ? (
          <p className={styles.empty}>No drivers entered yet.</p>
        ) : (
          <ul className={styles.chips}>
            {entries.map((driver) => (
              <li key={driver.id} className={styles.chip}>
                {driver.name}
              </li>
            ))}
          </ul>
        )}
      </section>

      {session && (
      <section className={styles.section}>
          <h2>Manage entries</h2>
          <EntryManager
            tournamentId={tournament.id}
            entries={entries}
            candidates={candidates}
          />
       </section>
      )}

      {session && (
        <section className={styles.section}>
          <h2>Manage tournament</h2>
          <EditNameTimeForm
            action={updateTournament}
            id={tournament.id}
            name={tournament.name}
            scheduledAt={toLocalInput(tournament.scheduled_at)}
            timeRequired
          />
        </section>
      )}


      {session && (
        <section className={styles.section}>
          <h2>Manage races</h2>
          <RaceManager
            tournamentId={tournament.id}
            tournamentStatus={tournament.status}
            events={events}
          />
        </section>
      )}



    </>
  );
}

export default function TournamentPage({ params }) {
  return (
    <main>
      <Suspense fallback={<p>Loading...</p>}>
        <TournamentContent params={params} />
      </Suspense>
    </main>
  );
}
