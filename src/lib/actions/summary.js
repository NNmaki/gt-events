"use server";

import { requireAdmin } from "@/lib/session";
import { sendTournamentSummary } from "@/lib/notify";
import { revalidatePath } from "next/cache";

// Sends the summary of a finished tournament right now.
// Server Actions are public endpoints, so the session is checked here.
export async function sendSummary(prevState, formData) {
  await requireAdmin();

  const tournamentId = Number(formData.get("tournamentId"));
  if (!Number.isInteger(tournamentId)) return { error: "Invalid request." };
  const resendAll = formData.get("resendAll") === "on";

  const result = await sendTournamentSummary(tournamentId, { resendAll });
  if (result.skipped) return { error: result.skipped };

  revalidatePath("/", "layout");
  const failedText = result.failed ? `, ${result.failed} failed` : "";
  return { message: `Sent to ${result.sent} subscriber(s)${failedText}.` };
}
