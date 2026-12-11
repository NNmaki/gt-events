import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/session";
import { getLatestScoringRules } from "@/lib/queries/championships";
import ChampionshipForm from "@/components/ChampionshipForm";
import styles from "@/components/forms.module.css";

async function NewChampionship() {
  await connection();
  await requireAdmin(); // redirects to /login if not signed in

  const defaults = await getLatestScoringRules();
  return <ChampionshipForm defaults={defaults} />;
}

export default function NewChampionshipPage() {
  return (
    <main className={styles.main}>
      <h1>New championship</h1>
      <p className={styles.intro}>
        The scoring is copied from the latest championship. It cannot be edited
        after creation yet, so check it before saving.
      </p>
      <Suspense fallback={<p>Loading...</p>}>
        <NewChampionship />
      </Suspense>
    </main>
  );
}
