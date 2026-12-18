import { pool } from "@/lib/db";

// How many confirmed subscribers there are and how many have already
// received the summary of this tournament
export async function getSummaryStats(tournamentId) {
  const [rows] = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM subscriber WHERE status = 'confirmed') AS confirmed,
       (SELECT COUNT(*) FROM summary_delivery
         WHERE weekly_tournament_id = :tid) AS delivered`,
    { tid: tournamentId }
  );
  return {
    confirmed: Number(rows[0].confirmed),
    delivered: Number(rows[0].delivered),
  };
}

// All subscribers for the admin list (confirmed first)
export async function getSubscribers() {
  const [rows] = await pool.query(
    `SELECT id, email, status, created_at, confirmed_at
     FROM subscriber
     ORDER BY FIELD(status, 'confirmed', 'pending', 'unsubscribed'), email`
  );
  return rows;
}
