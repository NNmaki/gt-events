"use server";

import { revalidatePath } from "next/cache";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

// Both actions only touch drivers that are still pending
export async function approveParticipant(formData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  await pool.query(
    "UPDATE participant SET status = 'approved' WHERE id = :id AND status = 'pending'",
    { id }
  );
  revalidatePath("/", "layout");
}

export async function rejectParticipant(formData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  await pool.query(
    "DELETE FROM participant WHERE id = :id AND status = 'pending'",
    { id }
  );
  revalidatePath("/", "layout");
}
