"use server";

import { revalidatePath } from "next/cache";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

// Removes a subscriber completely (e.g. when somebody asks for it)
export async function deleteSubscriber(formData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  await pool.query("DELETE FROM subscriber WHERE id = :id", { id });
  revalidatePath("/", "layout");
}
