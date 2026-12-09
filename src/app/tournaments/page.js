import { Suspense } from "react";
import { connection } from "next/server";
import { getAllTournaments } from "@/lib/queries/tournaments";
import TournamentList from "@/components/TournamentList";

async function TournamentsContent() {
  // Data is fetched on every request, not at build time
  await connection();

  const tournaments = await getAllTournaments();

  const ongoing = tournaments.filter((t) => t.status === "active");
  const upcoming = tournaments.filter((t) => t.status === "planned");
  // Query returns oldest first, so reverse to show the latest finished first
  const finished = tournaments
    .filter((t) => t.status === "finished")
    .reverse();

  return (
    <>
      <TournamentList title="Ongoing" tournaments={ongoing} showChampionship />
      <TournamentList title="Upcoming" tournaments={upcoming} showChampionship />
      <TournamentList title="Finished" tournaments={finished} showChampionship />
    </>
  );
}

export default function TournamentsPage() {
  return (
    <main>
      <h1>Weekly Tournaments</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <TournamentsContent />
      </Suspense>
    </main>
  );
}
