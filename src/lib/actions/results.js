"use server";

import { revalidatePath } from "next/cache";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

// Replaces all results of one race. The order of the "driver" fields
// is the finishing order: the first one is position 1.
// Server Actions are public endpoints, so the session is checked here.
export async function saveEventResults(prevState, formData) {
  await requireAdmin();

  const eventId = Number(formData.get("eventId"));
  if (!Number.isInteger(eventId)) return { error: "Invalid request." };

  // Blank rows are ignored
  const driverIds = formData
    .getAll("driver")
    .map(String)
    .filter((value) => value !== "")
    .map(Number);

  if (!driverIds.every((id) => Number.isInteger(id) && id > 0)) {
    return { error: "Invalid driver." };
  }
  if (new Set(driverIds).size !== driverIds.length) {
    return { error: "The same driver cannot appear twice." };
  }
  if (driverIds.length > 50) {
    return { error: "Too many drivers." };
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Lock the race row so two saves cannot overlap
    const [events] = await conn.query(
      "SELECT id, status, weekly_tournament_id FROM weekly_event WHERE id = :id FOR UPDATE",
      { id: eventId }
    );
    const event = events[0];
    if (!event) {
      await conn.rollback();
      return { error: "Race not found." };
    }
    if (event.status === "planned") {
      await conn.rollback();
      return { error: "Start the race before entering results." };
    }

    await conn.query(
      "DELETE FROM event_result WHERE weekly_event_id = :eid",
      { eid: eventId }
    );

    for (let i = 0; i < driverIds.length; i++) {
      await conn.query(
        `INSERT INTO event_result (weekly_event_id, participant_id, position)
         VALUES (:eid, :pid, :pos)`,
        { eid: eventId, pid: driverIds[i], pos: i + 1 }
      );
      // Taking part in a race also enters the driver in the tournament,
      // which gives the participation point. Existing entries are kept.
      await conn.query(
        `INSERT IGNORE INTO tournament_entry (weekly_tournament_id, participant_id)
         VALUES (:tid, :pid)`,
        { tid: event.weekly_tournament_id, pid: driverIds[i] }
      );
    }

    await conn.commit();
  } catch (error) {
    await conn.rollback();
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return { error: "Unknown driver selected." };
    }
    throw error;
  } finally {
    conn.release();
  }

  revalidatePath("/", "layout");
  return { error: null, saved: true };
}
