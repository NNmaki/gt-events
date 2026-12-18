import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/session";
import { getSubscribers } from "@/lib/queries/subscribers";
import { deleteSubscriber } from "@/lib/actions/subscribers";
import styles from "./page.module.css";

const STATUS_LABELS = {
  confirmed: "Confirmed",
  pending: "Waiting for confirmation",
  unsubscribed: "Unsubscribed",
};

async function SubscriberList() {
  await connection();
  await requireAdmin(); // redirects to /login if not signed in

  const subscribers = await getSubscribers();
  const confirmed = subscribers.filter((s) => s.status === "confirmed").length;

  if (subscribers.length === 0) {
    return <p className={styles.empty}>No subscribers yet.</p>;
  }

  return (
    <>
      <p className={styles.empty}>{confirmed} confirmed subscriber(s).</p>
      <ul className={styles.list}>
        {subscribers.map((s) => (
          <li key={s.id} className={styles.item}>
            <div className={styles.info}>
              <strong>{s.email}</strong>
              <span className={styles.meta}>{STATUS_LABELS[s.status]}</span>
            </div>
            <form action={deleteSubscriber}>
              <input type="hidden" name="id" value={s.id} />
              <button type="submit" className={styles.remove}>
                Delete
              </button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function AdminSubscribersPage() {
  return (
    <main>
      <h1>Subscribers</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <SubscriberList />
      </Suspense>
    </main>
  );
}
