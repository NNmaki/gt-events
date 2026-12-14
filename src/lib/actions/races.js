"use server";

import { revalidatePath } from "next/cache";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { parseLocalDate } from "@/lib/dates";
import { MIN_RACES, MAX_RACES } from "@/lib/constants";
import { isValidTrack } from "@/lib/tracks";
import { validateRegulation } from "@/lib/regulations";

// Adds a race to the end of a tournament (max 5, not to a finished tournament)
export async function addRace(formData) {
  await requireAdmin();

  const tournamentId = Number(formData.get("tournamentId"));

  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const tires = String(formData.get("tires") ?? "");
  const time = parseLocalDate(String(formData.get("scheduledAt") ?? ""));
  if (!Number.isInteger(tournamentId) || !isValidTrack(name)) return;
  if (validateRegulation(category, tires) || time === undefined) return;
  
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    // Lock the tournament so two adds cannot exceed the limit together
    const [tours] = await conn.query(
      "SELECT status FROM weekly_tournament WHERE id = :id FOR UPDATE",
      { id: tournamentId }
    );
    if (!tours[0] || tours[0].status === "finished") {
      await conn.rollback();
      return;
    }
    const [stats] = await conn.query(
      `SELECT COUNT(*) AS n, COALESCE(MAX(sort_order), 0) AS last
       FROM weekly_event WHERE weekly_tournament_id = :id`,
      { id: tournamentId }
    );
    if (Number(stats[0].n) >= MAX_RACES) {
      await conn.rollback();
      return;
    }

    await conn.query(
      `INSERT INTO weekly_event
      (weekly_tournament_id, name, sort_order, status, scheduled_at, category, tires)
      VALUES (:tid, :name, :order, 'planned', :time, :category, :tires)`,
      { tid: tournamentId, name, order: Number(stats[0].last) + 1, time, category, tires }
    );


    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }

  revalidatePath("/", "layout");
}

// Removes a race that has not started. The tournament keeps at least 3 races.
export async function removeRace(formData) {
  await requireAdmin();

  const raceId = Number(formData.get("raceId"));
  if (!Number.isInteger(raceId)) return;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [races] = await conn.query(
      "SELECT id, status, weekly_tournament_id FROM weekly_event WHERE id = :id",
      { id: raceId }
    );
    const race = races[0];
    if (!race || race.status !== "planned") {
      await conn.rollback();
      return;
    }
    const tournamentId = race.weekly_tournament_id;

    await conn.query(
      "SELECT id FROM weekly_tournament WHERE id = :id FOR UPDATE",
      { id: tournamentId }
    );
    const [rest] = await conn.query(
      `SELECT id FROM weekly_event
       WHERE weekly_tournament_id = :tid ORDER BY sort_order`,
      { tid: tournamentId }
    );
    if (rest.length <= MIN_RACES) {
      await conn.rollback();
      return;
    }

    await conn.query("DELETE FROM weekly_event WHERE id = :id AND status = 'planned'", {
      id: raceId,
    });

    // Close the gap in the running order (ascending, so no clashes)
    const remaining = rest.filter((r) => r.id !== raceId);
    for (let i = 0; i < remaining.length; i++) {
      await conn.query("UPDATE weekly_event SET sort_order = :o WHERE id = :id", {
        o: i + 1,
        id: remaining[i].id,
      });
    }
    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }

  revalidatePath("/", "layout");
}

// Changes the track, time and regulation settings of a race (any status).
// The time may be left blank.
export async function updateRace(prevState, formData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const tires = String(formData.get("tires") ?? "");
  if (!Number.isInteger(id)) return { error: "Invalid request." };
  if (!isValidTrack(name)) return { error: "Select a track from the list." };
  const regulationError = validateRegulation(category, tires);
  if (regulationError) return { error: regulationError };
  const scheduledAt = parseLocalDate(String(formData.get("scheduledAt") ?? ""));
  if (scheduledAt === undefined) return { error: "Invalid date and time." };

  const [result] = await pool.query(
    `UPDATE weekly_event
     SET name = :name, scheduled_at = :scheduledAt, category = :category, tires = :tires
     WHERE id = :id`,
    { name, scheduledAt, category, tires, id }
  );
  if (result.affectedRows === 0) return { error: "Race not found." };

  revalidatePath("/", "layout");
  return { saved: true };
}