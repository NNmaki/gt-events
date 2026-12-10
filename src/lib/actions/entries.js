"use server";

import { revalidatePath } from "next/cache";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

// Enters the selected drivers in a tournament.
// Server Actions are public endpoints, so the session is checked here.
export async function addEntries(formData) {
  await requireAdmin();

  const tournamentId = Number(formData.get("tournamentId"));
  if (!Number.isInteger(tournamentId)) return;

  const driverIds = formData
    .getAll("driver")
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0)
    .slice(0, 100);

  for (const driverId of driverIds) {
    // The join makes sure the tournament exists; only approved drivers
    // can be entered; IGNORE skips drivers who are already entered
    await pool.query(
      `INSERT IGNORE INTO tournament_entry (weekly_tournament_id, participant_id)
       SELECT wt.id, p.id
       FROM weekly_tournament wt
       JOIN participant p ON p.id = :pid AND p.status = 'approved'
       WHERE wt.id = :tid`,
      { tid: tournamentId, pid: driverId }
    );
  }

  revalidatePath("/", "layout");
}

// Removes a driver from a tournament, unless the driver has race results in it
export async function removeEntry(formData) {
  await requireAdmin();

  const tournamentId = Number(formData.get("tournamentId"));
  const driverId = Number(formData.get("driverId"));
  if (!Number.isInteger(tournamentId) || !Number.isInteger(driverId)) return;

  await pool.query(
    `DELETE FROM tournament_entry
     WHERE weekly_tournament_id = :tid AND participant_id = :pid
       AND NOT EXISTS (
         SELECT 1
         FROM event_result er
         JOIN weekly_event we ON we.id = er.weekly_event_id
         WHERE we.weekly_tournament_id = :tid AND er.participant_id = :pid
       )`,
    { tid: tournamentId, pid: driverId }
  );

  revalidatePath("/", "layout");
}
