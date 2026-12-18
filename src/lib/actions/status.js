"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import {
  applyTransition,
  TransitionError,
  ENTITIES,
  ACTION_NAMES,
} from "@/lib/transitions";
import { after } from "next/server";
import { sendTournamentSummary } from "@/lib/notify";

// Server Actions are public endpoints, so the session is checked here
// and all input is validated again
export async function changeStatus(prevState, formData) {
  await requireAdmin();

  const entity = String(formData.get("entity"));
  const action = String(formData.get("action"));
  const id = Number(formData.get("id"));

  if (
    !ENTITIES.includes(entity) ||
    !ACTION_NAMES.includes(action) ||
    !Number.isInteger(id)
  ) {
    return { error: "Invalid request." };
  }

  try {
    await applyTransition(entity, id, action);
  } catch (error) {
    if (error instanceof TransitionError) return { error: error.message };
    throw error;
  }

  // A finished tournament sends its summary to subscribers.
  // after() runs once the response has been sent, so the admin does not wait.
  if (
    entity === "tournament" &&
    action === "finish" &&
    process.env.SEND_SUMMARY_EMAILS === "true"
  ) {
    after(async () => {
      try {
        const result = await sendTournamentSummary(id);
        console.log(`Summary email for tournament ${id}:`, result);
      } catch (error) {
        console.error(`Summary email for tournament ${id} failed:`, error);
      }
    });
  }


  revalidatePath("/", "layout");
  return { error: null };
}
