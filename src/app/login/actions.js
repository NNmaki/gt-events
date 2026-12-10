"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { getAdminByUsername } from "@/lib/queries/admins";
import { createSession, destroySession } from "@/lib/session";

// Compared against when the username does not exist, so a wrong username
// takes as long as a wrong password and does not reveal which accounts exist
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

export async function login(prevState, formData) {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const admin = await getAdminByUsername(username);
  const valid = await bcrypt.compare(
    password,
    admin?.password_hash ?? DUMMY_HASH
  );

  if (!admin || !valid) {
    return { error: "Invalid username or password." };
  }

  await createSession(admin);
  redirect("/");
}

export async function logout() {
  await destroySession();
  redirect("/");
}
