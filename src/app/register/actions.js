"use server";

import crypto from "node:crypto";
import { getCountries } from "@/lib/countries";
import {
  createPendingParticipant,
  countPendingParticipants,
} from "@/lib/queries/participants";

const MAX_PENDING = 30;
// PSN IDs: 3-16 characters, start with a letter, then letters, digits, - or _
const PSN_PATTERN = /^[A-Za-z][A-Za-z0-9_-]{2,15}$/;

// Compares two strings without leaking where they differ
function sameSecret(a, b) {
  const x = crypto.createHash("sha256").update(a).digest();
  const y = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(x, y);
}

// Public endpoint: anyone can call it, so everything is validated here.
// The driver is saved as "pending" and an admin must approve it.
export async function registerDriver(prevState, formData) {
  // Honeypot: real users never see this field. Pretend success to bots.
  if (String(formData.get("website") ?? "") !== "") return { saved: true };

  const values = {
    name: String(formData.get("name") ?? "").trim(),
    psn: String(formData.get("psn") ?? "").trim(),
    nationality: String(formData.get("nationality") ?? ""),
  };
  const code = String(formData.get("code") ?? "");

  const expected = process.env.REGISTRATION_CODE;
  if (!expected) return { error: "Registration is currently closed.", values };
  if (!sameSecret(code, expected)) {
    return { error: "Invalid registration code.", values };
  }

  if (values.name.length < 2 || values.name.length > 60) {
    return { error: "Name must be 2-60 characters.", values };
  }
  if (!PSN_PATTERN.test(values.psn)) {
    return {
      error:
        "PSN ID must be 3-16 characters, start with a letter and contain only letters, numbers, - or _.",
      values,
    };
  }
  if (!getCountries().some((c) => c.code === values.nationality)) {
    return { error: "Please select a nationality.", values };
  }

  if ((await countPendingParticipants()) >= MAX_PENDING) {
    return {
      error: "The registration queue is full. Please try again later.",
      values,
    };
  }

  try {
    await createPendingParticipant({
      name: values.name,
      psnName: values.psn,
      nationality: values.nationality,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return { error: "That PSN ID is already registered.", values };
    }
    throw error;
  }

  return { saved: true };
}
