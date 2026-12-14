"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { EVENT_SLOTS, TOURNAMENT_SLOTS } from "@/lib/constants";
import { parseScoringRules } from "@/lib/scoring-form";

// Creates a championship in the "planned" state together with its scoring rules.
// Server Actions are public endpoints, so the session is checked here.
export async function createChampionship(prevState, formData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const participation = Number(formData.get("participation"));

  if (name.length < 3 || name.length > 100) {
    return { error: "Name must be 3-100 characters." };
  }
  if (!Number.isInteger(participation) || participation < 0 || participation > 100) {
    return { error: "Participation points must be a whole number from 0 to 100." };
  }

  // Blank fields mean "no points for this position"
  const rules = [];
  const scopes = [
    ["event", EVENT_SLOTS],
    ["tournament", TOURNAMENT_SLOTS],
  ];
  for (const [scope, slots] of scopes) {
    for (let position = 1; position <= slots; position++) {
      const raw = String(formData.get(`${scope}_${position}`) ?? "").trim();
      if (raw === "") continue;
      const points = Number(raw);
      if (!Number.isInteger(points) || points < 0 || points > 1000) {
        return { error: "Points must be whole numbers from 0 to 1000." };
      }
      rules.push({ scope, position, points });
    }
  }
  if (!rules.some((r) => r.scope === "event")) {
    return { error: "Give points to at least the winner of a race." };
  }

  let championshipId;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO championship (name, status, participation_points)
       VALUES (:name, 'planned', :participation)`,
      { name, participation }
    );
    championshipId = result.insertId;

    for (const rule of rules) {
      await conn.query(
        `INSERT INTO scoring_rule (championship_id, scope, position, points)
         VALUES (:cid, :scope, :position, :points)`,
        { cid: championshipId, ...rule }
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
  redirect(`/championships/${championshipId}`);
}


// Renames a championship. While it is still "planned", the participation
// points and the scoring can be changed too. Server Actions are public
// endpoints, so the session is checked here.
export async function updateChampionship(prevState, formData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim();
  if (!Number.isInteger(id)) return { error: "Invalid request." };
  if (name.length < 3 || name.length > 100) {
    return { error: "Name must be 3-100 characters." };
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      "SELECT status FROM championship WHERE id = :id FOR UPDATE",
      { id }
    );
    if (!rows[0]) {
      await conn.rollback();
      return { error: "Championship not found." };
    }

    if (rows[0].status === "planned") {
      const participation = Number(formData.get("participation"));
      if (!Number.isInteger(participation) || participation < 0 || participation > 100) {
        await conn.rollback();
        return { error: "Participation points must be a whole number from 0 to 100." };
      }
      const parsed = parseScoringRules(formData);
      if (parsed.error) {
        await conn.rollback();
        return { error: parsed.error };
      }

      await conn.query(
        "UPDATE championship SET name = :name, participation_points = :participation WHERE id = :id",
        { name, participation, id }
      );
      // Replace all rules at once
      await conn.query("DELETE FROM scoring_rule WHERE championship_id = :id", { id });
      for (const rule of parsed.rules) {
        await conn.query(
          `INSERT INTO scoring_rule (championship_id, scope, position, points)
           VALUES (:id, :scope, :position, :points)`,
          { id, ...rule }
        );
      }
    } else {
      // Started championship: only the name can change
      await conn.query("UPDATE championship SET name = :name WHERE id = :id", {
        name,
        id,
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
  return { saved: true };
}
