import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/session";
import { getPendingParticipants } from "@/lib/queries/participants";
import {
  approveParticipant,
  rejectParticipant,
} from "@/lib/actions/participants";
import { formatDateTime } from "@/lib/format";
import styles from "./page.module.css";

async function PendingList() {
  await connection();
  await requireAdmin(); // redirects to /login if not signed in

  const pending = await getPendingParticipants();

  if (pending.length === 0) {
    return <p className={styles.empty}>No drivers waiting for approval.</p>;
  }

  return (
    <ul className={styles.list}>
      {pending.map((p) => (
        <li key={p.id} className={styles.item}>
          <div className={styles.info}>
            <strong>{p.name}</strong>
            <span className={styles.meta}>
              {p.psn_name} · {p.nationality} · {formatDateTime(p.created_at)}
            </span>
          </div>
          <form action={approveParticipant}>
            <input type="hidden" name="id" value={p.id} />
            <button type="submit" className={styles.approve}>Approve</button>
          </form>
          <form action={rejectParticipant}>
            <input type="hidden" name="id" value={p.id} />
            <button type="submit" className={styles.reject}>Reject</button>
          </form>
        </li>
      ))}
    </ul>
  );
}

export default function AdminParticipantsPage() {
  return (
    <main>
      <h1>Driver registrations</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <PendingList />
      </Suspense>
    </main>
  );
}
