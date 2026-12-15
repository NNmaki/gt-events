import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getEvent, getEventResults } from "@/lib/queries/events";
import { formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import styles from "./page.module.css";
import { getSession } from "@/lib/session";
import StatusButton from "@/components/StatusButton";
import { getAllParticipants } from "@/lib/queries/participants";
import ResultsForm from "@/components/ResultsForm";
// import { updateRace } from "@/lib/actions/races";
import { toLocalInput } from "@/lib/dates";
// import EditNameTimeForm from "@/components/EditNameTimeForm";
import EditRaceForm from "@/components/EditRaceForm";
import Flag from "@/components/Flag";
import ResultsTable from "@/components/ResultsTable";
import Image from "next/image";
import RaceSettings from "@/components/RaceSettings";
import TrackName from "@/components/TrackName"

async function RaceContent({ params }) {
  // Data is fetched on every request, not at build time
  await connection();

  const session = await getSession();

  const { id } = await params;
  const eventId = Number(id);
  if (!Number.isInteger(eventId)) notFound();

  const event = await getEvent(eventId);
  if (!event) notFound();

  // const results = await getEventResults(eventId);

  const results = await getEventResults(eventId);
  const participants = session ? await getAllParticipants() : [];



  return (
    <>

      <p className={styles.breadcrumb}>
        <Link href={`/championships/${event.championship_id}`}>
          {event.championship_name}
        </Link>
        {" / "}
        <Link href={`/tournaments/${event.tournament_id}`}>
          {event.tournament_name}
        </Link>
      </p>

      {/* Title block in the style of the game's results screen */}
      <header className={styles.raceHeader}>
        <Image
          src="/images/fin_gt_events_logo_header.webp"
          alt=""
          width={415}
          height={100}
          className={styles.raceLogo}
        />
        <div className={styles.raceTitle}>
          <h1>{event.tournament_name}</h1>
          <p className={styles.track}>
            <TrackName name={event.name} />
          </p>
          <p className={styles.meta}>
            Race {event.sort_order} · {formatDateTime(event.scheduled_at)}
          </p>
        </div>
        <StatusBadge status={event.status} />
      </header>

      {session && (
        <StatusButton entity="race" id={event.id} status={event.status} />
      )}

      <section className={styles.section}>
        <h2>Race Settings</h2>
        <RaceSettings category={event.category} tires={event.tires} />
      </section>

      <section className={styles.section}>
        <h2>Results</h2>
        {results.length === 0 ? (
          <p className={styles.empty}>No results yet.</p>
        ) : (
          <ResultsTable rows={results} />
        )}
      </section>

      {session && (
      <section className={styles.section}>
        <h2>Edit results</h2>
        {event.status === "planned" ? (
          <p className={styles.empty}>Start the race to enter results.</p>
        ) : (
          <ResultsForm
            eventId={event.id}
            participants={participants}
            initial={results.map((r) => r.id)}
          />
        )}
      </section>
      )}

      {session && (
      <section className={styles.section}>
        <h2>Manage race</h2>
        <EditRaceForm
            race={{
              id: event.id,
              name: event.name,
              scheduledAt: toLocalInput(event.scheduled_at),
              category: event.category,
              tires: event.tires,
            }}
        />
        </section>
      )}

    </>
  );
}

export default function RacePage({ params }) {
  return (
    <main>
      <Suspense fallback={<p>Loading...</p>}>
        <RaceContent params={params} />
      </Suspense>
    </main>
  );
}
