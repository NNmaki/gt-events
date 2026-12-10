import { pool } from "@/lib/db";

// Returns the admin with this username (including password hash) or null
export async function getAdminByUsername(username) {
  const [rows] = await pool.query(
    "SELECT id, username, password_hash FROM admin_user WHERE username = :username",
    { username }
  );
  return rows[0] ?? null;
}
