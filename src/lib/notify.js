import "server-only";
import { pool } from "@/lib/db";
import { sendMail, siteUrl } from "@/lib/mail";
import { loadSummary, renderSummary } from "@/lib/summary";

// Pause between emails so the SMTP server is not flooded
const DELAY_MS = 300;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Sends the weekend summary of a finished tournament to every confirmed
// subscriber who has not received it yet. With resendAll, everybody gets
// it again (use after correcting results).
// Returns { sent, failed } or { skipped: "reason" }.
export async function sendTournamentSummary(tournamentId, { resendAll = false } = {}) {
  // The lock belongs to one connection, so keep the same one throughout
  const conn = await pool.getConnection();
  const lockName = `gt_summary_${tournamentId}`;
  try {
    const [lock] = await conn.query("SELECT GET_LOCK(:name, 0) AS got", {
      name: lockName,
    });
    if (Number(lock[0].got) !== 1) {
      return { skipped: "A send for this tournament is already running." };
    }

    try {
      const data = await loadSummary(tournamentId);
      if (!data) return { skipped: "Tournament not found." };
      if (data.tournament.status !== "finished") {
        return { skipped: "The tournament is not finished." };
      }
      if (data.races.length === 0) {
        return { skipped: "The tournament has no race results." };
      }

      if (resendAll) {
        await conn.query(
          "DELETE FROM summary_delivery WHERE weekly_tournament_id = :tid",
          { tid: tournamentId }
        );
      }

      const [subscribers] = await conn.query(
        `SELECT s.id, s.email, s.unsubscribe_token
         FROM subscriber s
         WHERE s.status = 'confirmed'
           AND NOT EXISTS (
             SELECT 1 FROM summary_delivery d
             WHERE d.weekly_tournament_id = :tid AND d.subscriber_id = s.id
           )`,
        { tid: tournamentId }
      );

      console.log(`Summary for tournament ${tournamentId}: ${subscribers.length} recipient(s)`);

      let sent = 0;
      let failed = 0;
      for (const subscriber of subscribers) {
        const unsubscribeUrl = `${siteUrl()}/subscribe/unsubscribe?token=${subscriber.unsubscribe_token}`;
        try {
          const mail = renderSummary(data, unsubscribeUrl);
          
        
        // await sendMail({ to: subscriber.email, ...mail, unsubscribeUrl });

          // await sendMail({ to: subscriber.email, subject: mail.subject, text: mail.text });

        await sendMail({ to: subscriber.email, subject: mail.subject, text: mail.text, html: mail.html });


          // Only a successful send is recorded, so failures can be retried
          await conn.query(
            `INSERT IGNORE INTO summary_delivery (weekly_tournament_id, subscriber_id)
             VALUES (:tid, :sid)`,
            { tid: tournamentId, sid: subscriber.id }
          );
          sent++;
        } catch (error) {
          console.error(`Summary email to subscriber ${subscriber.id} failed:`, error);
          failed++;
        }
        await sleep(DELAY_MS);
      }
      return { sent, failed };
    } finally {
      await conn.query("SELECT RELEASE_LOCK(:name)", { name: lockName });
    }
  } finally {
    conn.release();
  }
}
