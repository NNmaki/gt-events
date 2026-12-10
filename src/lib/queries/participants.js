import { pool } from "@/lib/db";

// All drivers for the dropdowns, as plain objects (safe to pass to client components)
export async function getAllParticipants() {
  const [rows] = await pool.query(
    "SELECT id, name, psn_name FROM participant ORDER BY name"
  );
  return rows.map((p) => ({ id: p.id, name: p.name, psn_name: p.psn_name }));
}
