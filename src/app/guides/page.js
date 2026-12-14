import Link from "next/link";
import styles from "./page.module.css";

export const metadata = { title: "Guides – FIN GT-Events" };

export default function GuidesPage() {
  return (
    <main>
      <h1>Guides</h1>

      <section className={styles.card}>
        <h2>How it works</h2>
        <p>
          A championship lasts about two months and is made of weekly
          tournaments. Each tournament has 3-5 races. Every race has its own
          track and regulation settings (category and usable tires), which are
          shown on the race page.
        </p>
      </section>

      <section className={styles.card}>
        <h2>Scoring</h2>
        <ul>
          <li>
            Drivers get points from their finishing position in every race.
          </li>
          <li>
            Everyone entered in a tournament gets a participation point.
          </li>
          <li>
            When a tournament is finished, its top finishers get extra
            placement points for the championship.
          </li>
          <li>
            Ties are decided by race wins first, then by tournament wins.
          </li>
        </ul>
        <p className={styles.note}>
          The exact points are set separately for each championship. Check the
          bonus column on a tournament page for the current values.
        </p>
      </section>

      <section className={styles.card}>
        <h2>How to join</h2>
        <ol>
          <li>
            Ask the organiser for the registration code.
          </li>
          <li>
            Fill in the{" "}
            <Link href="/register" className={styles.link}>
              registration form
            </Link>{" "}
            with your name, PSN ID and nationality.
          </li>
          <li>
            An admin approves your registration and enters you in the
            tournaments.
          </li>
        </ol>
      </section>
    </main>
  );
}
