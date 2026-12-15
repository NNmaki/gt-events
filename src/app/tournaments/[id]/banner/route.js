import { connection } from "next/server";
import { pool } from "@/lib/db";

// Public: serves the stored banner of a tournament as a WebP image
export async function GET(request, { params }) {
  // Always read from the database at request time
  await connection();

  const { id } = await params;
  const tournamentId = Number(id);
  if (!Number.isInteger(tournamentId)) {
    return new Response("Not found", { status: 404 });
  }

  const [rows] = await pool.query(
    "SELECT image FROM tournament_banner WHERE weekly_tournament_id = :id",
    { id: tournamentId }
  );
  if (!rows[0]) return new Response("Not found", { status: 404 });

  // The page adds ?v=<timestamp>, so a changed banner gets a new URL
  // and the old one can be cached for a long time
  const versioned = new URL(request.url).searchParams.has("v");

  return new Response(rows[0].image, {
    headers: {
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": versioned
        ? "public, max-age=31536000, immutable"
        : "public, max-age=60",
    },
  });
}
