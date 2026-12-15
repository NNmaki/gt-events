"use server";

import { revalidatePath } from "next/cache";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { processBanner } from "@/lib/banner";

// Adds or replaces the banner of a tournament.
// Server Actions are public endpoints, so the session is checked here.
export async function uploadBanner(prevState, formData) {
  await requireAdmin();

  const tournamentId = Number(formData.get("tournamentId"));
  if (!Number.isInteger(tournamentId)) return { error: "Invalid request." };

  const result = await processBanner(formData.get("banner"));
  if (result.none) return { error: "Choose an image first." };
  if (result.error) return { error: result.error };

  try {
    await pool.query(
      `INSERT INTO tournament_banner (weekly_tournament_id, image)
       VALUES (:tid, :image) AS new
       ON DUPLICATE KEY UPDATE image = new.image`,
      { tid: tournamentId, image: result.buffer }
    );
  } catch (error) {
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return { error: "Tournament not found." };
    }
    throw error;
  }

  revalidatePath("/", "layout");
  return { saved: true };
}

export async function removeBanner(formData) {
  await requireAdmin();

  const tournamentId = Number(formData.get("tournamentId"));
  if (!Number.isInteger(tournamentId)) return;

  await pool.query(
    "DELETE FROM tournament_banner WHERE weekly_tournament_id = :tid",
    { tid: tournamentId }
  );
  revalidatePath("/", "layout");
}
