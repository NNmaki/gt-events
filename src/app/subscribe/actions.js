"use server";

import crypto from "node:crypto";
import { pool } from "@/lib/db";
import { sameSecret } from "@/lib/secret";
import { sendMail, siteUrl } from "@/lib/mail";
import { confirmationEmail } from "@/lib/emails";

const MAX_PENDING = 50;
const RESEND_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOKEN_PATTERN = /^[a-f0-9]{64}$/;

const newToken = () => crypto.randomBytes(32).toString("hex");

// Public endpoint: anyone can call it, so everything is validated here.
// The answer is the same whether or not the address is already subscribed.
export async function subscribe(prevState, formData) {
  // Honeypot: real users never see this field. Pretend success to bots.
  if (String(formData.get("website") ?? "") !== "") return { sent: true };

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const code = String(formData.get("code") ?? "");

  const expected = process.env.REGISTRATION_CODE;
  if (!expected) return { error: "Subscriptions are currently closed.", email };
  if (!sameSecret(code, expected)) return { error: "Invalid code.", email };
  if (formData.get("consent") !== "on") {
    return { error: "Please accept the terms to subscribe.", email };
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { error: "Enter a valid email address.", email };
  }

  const [rows] = await pool.query(
    "SELECT id, status, last_confirmation_sent_at FROM subscriber WHERE email = :email",
    { email }
  );
  const existing = rows[0];

  // Already subscribed: do nothing, say nothing
  if (existing?.status === "confirmed") return { sent: true };

  // Confirmation already sent recently: do not send another one
  if (
    existing?.status === "pending" &&
    existing.last_confirmation_sent_at &&
    Date.now() - existing.last_confirmation_sent_at.getTime() < RESEND_COOLDOWN_MS
  ) {
    return { sent: true };
  }

  // Limit the number of waiting confirmations
  if (!existing || existing.status === "unsubscribed") {
    const [counts] = await pool.query(
      "SELECT COUNT(*) AS n FROM subscriber WHERE status = 'pending'"
    );
    if (Number(counts[0].n) >= MAX_PENDING) {
      return { error: "Too many pending subscriptions. Try again later.", email };
    }
  }

  const confirmToken = newToken();
  if (!existing) {
    try {
      await pool.query(
        `INSERT INTO subscriber (email, confirm_token, unsubscribe_token)
         VALUES (:email, :confirmToken, :unsubscribeToken)`,
        { email, confirmToken, unsubscribeToken: newToken() }
      );
    } catch (error) {
      // Two submissions at the same moment: the other one wins
      if (error.code === "ER_DUP_ENTRY") return { sent: true };
      throw error;
    }
  } else {
    // Pending (old link expires) or unsubscribed (subscribing again)
    await pool.query(
      `UPDATE subscriber
       SET status = 'pending', confirm_token = :confirmToken, unsubscribed_at = NULL
       WHERE id = :id`,
      { confirmToken, id: existing.id }
    );
  }

  try {
    const mail = confirmationEmail(
      `${siteUrl()}/subscribe/confirm?token=${confirmToken}`
    );
    await sendMail({ to: email, ...mail });
    await pool.query(
      "UPDATE subscriber SET last_confirmation_sent_at = :now WHERE email = :email",
      { now: new Date(), email }
    );
  } catch (error) {
    console.error("Could not send the confirmation email:", error);
    return {
      error: "The confirmation email could not be sent. Please try again later.",
      email,
    };
  }

  return { sent: true };
}

// Called from the confirmation page when the button is pressed
export async function confirmSubscription(prevState, formData) {
  const token = String(formData.get("token") ?? "");
  if (!TOKEN_PATTERN.test(token)) return { error: "This link is not valid." };

  const [result] = await pool.query(
    `UPDATE subscriber
     SET status = 'confirmed', confirm_token = NULL, confirmed_at = :now
     WHERE confirm_token = :token AND status = 'pending'`,
    { now: new Date(), token }
  );
  if (result.affectedRows === 0) {
    return { error: "This link is invalid or has already been used." };
  }
  return { done: true };
}

// Called from the unsubscribe page when the button is pressed
export async function unsubscribe(prevState, formData) {
  const token = String(formData.get("token") ?? "");
  if (!TOKEN_PATTERN.test(token)) return { error: "This link is not valid." };

  const [result] = await pool.query(
    `UPDATE subscriber
     SET status = 'unsubscribed', confirm_token = NULL, unsubscribed_at = :now
     WHERE unsubscribe_token = :token`,
    { now: new Date(), token }
  );
  if (result.affectedRows === 0) return { error: "This link is not valid." };
  return { done: true };
}
