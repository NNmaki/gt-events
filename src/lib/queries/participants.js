import { pool } from "@/lib/db";

// Approved drivers for the dropdowns, as plain objects (safe for client components)
export async function getAllParticipants() {
  const [rows] = await pool.query(
    "SELECT id, name, psn_name FROM participant WHERE status = 'approved' ORDER BY name"
  );
  return rows.map((p) => ({ id: p.id, name: p.name, psn_name: p.psn_name }));
}

// Drivers waiting for admin approval, oldest first
export async function getPendingParticipants() {
  const [rows] = await pool.query(
    `SELECT id, name, psn_name, nationality, created_at
     FROM participant WHERE status = 'pending'
     ORDER BY created_at, id`
  );
  return rows;
}

export async function countPendingParticipants() {
  const [rows] = await pool.query(
    "SELECT COUNT(*) AS n FROM participant WHERE status = 'pending'"
  );
  return Number(rows[0].n);
}

// Public registration: always created as pending
export async function createPendingParticipant({ name, psnName, nationality }) {
  await pool.query(
    `INSERT INTO participant (name, psn_name, nationality, status)
     VALUES (:name, :psnName, :nationality, 'pending')`,
    { name, psnName, nationality }
  );
}


// All approved drivers for the public driver list
export async function getRegisteredParticipants() {
  const [rows] = await pool.query(
    `SELECT id, name, psn_name, nationality
     FROM participant WHERE status = 'approved'
     ORDER BY name`
  );
  return rows;
}
