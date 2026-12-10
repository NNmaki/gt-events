import "server-only";
import { pool } from "@/lib/db";

// Thrown when a transition breaks a rule; the message is shown to the admin
export class TransitionError extends Error {}
const fail = (message) => {
  throw new TransitionError(message);
};

// Whitelist: table names are never taken from user input
const TABLES = {
  championship: "championship",
  tournament: "weekly_tournament",
  race: "weekly_event",
};

// What each action does to the status and the timestamps
const ACTIONS = {
  start: { from: "planned", to: "active" },
  finish: { from: "active", to: "finished" },
  reopen: { from: "finished", to: "active" },
};

export const ENTITIES = Object.keys(TABLES);
export const ACTION_NAMES = Object.keys(ACTIONS);

async function count(conn, sql, params) {
  const [rows] = await conn.query(sql, params);
  return Number(rows[0].n);
}

// Starting and reopening share the same checks: only one can be ongoing
const rules = {
  championship: {
    async start(conn, row) {
      const others = await count(
        conn,
        "SELECT COUNT(*) AS n FROM championship WHERE status = 'active' AND id <> :id",
        { id: row.id }
      );
      if (others > 0) fail("Another championship is already ongoing.");
    },
    async finish(conn, row) {
      const open = await count(
        conn,
        "SELECT COUNT(*) AS n FROM weekly_tournament WHERE championship_id = :id AND status <> 'finished'",
        { id: row.id }
      );
      if (open > 0) fail("All tournaments must be finished first.");
    },
  },

  tournament: {
    async start(conn, row) {
      const [champ] = await conn.query(
        "SELECT status FROM championship WHERE id = :id",
        { id: row.championship_id }
      );
      if (champ[0]?.status !== "active") {
        fail("The championship must be ongoing first.");
      }
      const races = await count(
        conn,
        "SELECT COUNT(*) AS n FROM weekly_event WHERE weekly_tournament_id = :id",
        { id: row.id }
      );
      if (races < 3 || races > 5) {
        fail(`A tournament needs 3-5 races to start (this one has ${races}).`);
      }
      const others = await count(
        conn,
        "SELECT COUNT(*) AS n FROM weekly_tournament WHERE championship_id = :cid AND status = 'active' AND id <> :id",
        { cid: row.championship_id, id: row.id }
      );
      if (others > 0) fail("Another tournament is already ongoing.");
    },
    async finish(conn, row) {
      const open = await count(
        conn,
        "SELECT COUNT(*) AS n FROM weekly_event WHERE weekly_tournament_id = :id AND status <> 'finished'",
        { id: row.id }
      );
      if (open > 0) fail("All races must be finished first.");
    },
  },

  race: {
    async start(conn, row) {
      const [tour] = await conn.query(
        "SELECT status FROM weekly_tournament WHERE id = :id",
        { id: row.weekly_tournament_id }
      );
      if (tour[0]?.status !== "active") {
        fail("The tournament must be ongoing first.");
      }
      const others = await count(
        conn,
        "SELECT COUNT(*) AS n FROM weekly_event WHERE weekly_tournament_id = :tid AND status = 'active' AND id <> :id",
        { tid: row.weekly_tournament_id, id: row.id }
      );
      if (others > 0) fail("Another race in this tournament is already ongoing.");
    },
    // Finishing a race needs no extra checks (results are optional)
  },
};

// Reopening has the same requirements as starting
for (const entity of Object.values(rules)) {
  if (entity.start) entity.reopen = entity.start;
}

// Applies one status change inside a transaction
export async function applyTransition(entity, id, action) {
  const table = TABLES[entity];
  const step = ACTIONS[action];
  if (!table || !step) fail("Unknown action.");

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Lock the row so two clicks cannot race each other
    const [rows] = await conn.query(
      `SELECT * FROM ${table} WHERE id = :id FOR UPDATE`,
      { id }
    );
    const row = rows[0];
    if (!row) fail("Not found.");
    if (row.status !== step.from) {
      fail("The status has changed. Refresh the page and try again.");
    }

    await rules[entity][action]?.(conn, row);

    // Dates are passed from JS so they use the same timezone as when read back
    const now = new Date();
    if (action === "start") {
      await conn.query(
        `UPDATE ${table} SET status = 'active', started_at = :now WHERE id = :id`,
        { now, id }
      );
    } else if (action === "finish") {
      await conn.query(
        `UPDATE ${table} SET status = 'finished', ended_at = :now WHERE id = :id`,
        { now, id }
      );
    } else {
      // Reopen: back to ongoing, the end time is cleared
      await conn.query(
        `UPDATE ${table} SET status = 'active', ended_at = NULL WHERE id = :id`,
        { id }
      );
    }

    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}
