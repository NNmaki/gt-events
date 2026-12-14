"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { MIN_RACES, MAX_RACES } from "@/lib/constants";
import { parseLocalDate } from "@/lib/dates";

// "2026-01-19T18:00" (datetime-local) -> Date in the server's timezone.
// Returns null for blank input and undefined for an invalid value.
// export async function parseLocalDate(raw) {
//   if (!raw) return null;
//   const date = new Date(raw);
//   return Number.isNaN(date.getTime()) ? undefined : date;
// }

// Creates a tournament and its races in one transaction.
// Server Actions are public endpoints, so the session is checked here.
export async function createTournament(prevState, formData) {
  await requireAdmin();

  const championshipId = Number(formData.get("championshipId"));
  const name = String(formData.get("name") ?? "").trim();
  if (!Number.isInteger(championshipId)) return { error: "Invalid request." };
  if (name.length < 2 || name.length > 100) {
    return { error: "Tournament name must be 2-100 characters." };
  }

  const scheduledAt = await parseLocalDate(String(formData.get("scheduledAt") ?? ""));
  if (!scheduledAt) return { error: "Give the tournament a valid date and time." };

  // Rows with a blank name are ignored; the row order is the running order
  const names = formData.getAll("raceName").map((v) => String(v).trim());
  const times = formData.getAll("raceTime").map(String);
  const races = [];
  for (let i = 0; i < names.length; i++) {
    if (names[i] === "") continue;
    if (names[i].length > 100) return { error: "Race names can be at most 100 characters." };
    const time = await parseLocalDate(times[i]);
    if (time === undefined) return { error: "A race has an invalid time." };
    races.push({ name: names[i], time });
  }
  if (races.length < MIN_RACES || races.length > MAX_RACES) {
    return { error: `A tournament needs ${MIN_RACES}-${MAX_RACES} races.` };
  }

  let tournamentId;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [champs] = await conn.query(
      "SELECT status FROM championship WHERE id = :id FOR UPDATE",
      { id: championshipId }
    );
    if (!champs[0]) {
      await conn.rollback();
      return { error: "Championship not found." };
    }
    if (champs[0].status === "finished") {
      await conn.rollback();
      return { error: "Cannot add tournaments to a finished championship." };
    }

    const [result] = await conn.query(
      `INSERT INTO weekly_tournament (championship_id, name, status, scheduled_at)
       VALUES (:cid, :name, 'planned', :scheduledAt)`,
      { cid: championshipId, name, scheduledAt }
    );
    tournamentId = result.insertId;

    for (let i = 0; i < races.length; i++) {
      await conn.query(
        `INSERT INTO weekly_event (weekly_tournament_id, name, sort_order, status, scheduled_at)
         VALUES (:tid, :name, :order, 'planned', :time)`,
        { tid: tournamentId, name: races[i].name, order: i + 1, time: races[i].time }
      );
    }
    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }

  revalidatePath("/", "layout");
  redirect(`/tournaments/${tournamentId}`);
}


// Changes the name and the scheduled time of a tournament (any status)
export async function updateTournament(prevState, formData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim();
  if (!Number.isInteger(id)) return { error: "Invalid request." };
  if (name.length < 2 || name.length > 100) {
    return { error: "Tournament name must be 2-100 characters." };
  }
  const scheduledAt = parseLocalDate(String(formData.get("scheduledAt") ?? ""));
  if (!scheduledAt) return { error: "Give the tournament a valid date and time." };

  const [result] = await pool.query(
    "UPDATE weekly_tournament SET name = :name, scheduled_at = :scheduledAt WHERE id = :id",
    { name, scheduledAt, id }
  );
  if (result.affectedRows === 0) return { error: "Tournament not found." };

  revalidatePath("/", "layout");
  return { saved: true };
}