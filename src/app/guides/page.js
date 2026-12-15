import Link from "next/link";
import RaceSettings from "@/components/RaceSettings";
import styles from "./page.module.css";

export const metadata = { title: "Rules & Information – FIN GT-Events" };

// Points shown in the guide. The real points are set per championship,
// so update these if the usual scoring changes.
const RACE_POINTS = [
  { pos: 1, points: 5 },
  { pos: 2, points: 4 },
  { pos: 3, points: 3 },
  { pos: 4, points: 2 },
  { pos: 5, points: 1 },
];

const TOURNAMENT_POINTS = [
  { pos: 1, points: 5 },
  { pos: 2, points: 3 },
  { pos: 3, points: 1 },
];

const FORMATS = [
  {
    title: "Championships",
    href: "/championships",
    text: [
      "Longer-running competitions, typically lasting around 1-2 months.",
      "Each championship consists of several Weekly Tournaments. Drivers earn points from their finishing positions in both races and tournaments.",
      "The driver with the most points at the end is crowned the Champion.",
    ],
  },
  {
    title: "Weekly Tournaments",
    href: "/tournaments",
    text: [
      "Our regular race nights, usually held on Saturday evenings.",
      "Each tournament consists of 3-5 individual races on different tracks.",
      "Drivers earn points from their overall tournament result, which count towards the championship standings.",
    ],
  },
  {
    title: "Races",
    href: "/races",
    text: [
      "Individual competitions held as part of a Weekly Tournament.",
      "Each race takes place on a specific track and has its own finishing order and results.",
      "Drivers earn points according to their finishing position.",
    ],
  },
];

const JOIN_STEPS = [
  {
    title: "Register as a driver",
    text: "Fill in the registration form with your name, PSN ID and nationality.",
  },
  {
    title: "Wait for approval",
    text: "An administrator reviews and approves your registration. Once approved, you are added to the tournaments.",
  },
  {
    title: "Join the race lobby",
    text: "The room lobby opens about 10 minutes before qualifying begins. There is no separate practice session before qualifying.",
  },
];

// Position / points table with the light position square used elsewhere
function PointsTable({ title, rows, note }) {
  return (
    <div className={styles.pointsBlock}>
      <h3>{title}</h3>
      <div className={styles.table} role="table" aria-label={title}>
        <div className={`${styles.tRow} ${styles.tHead}`} role="row">
          <span role="columnheader">Pos</span>
          <span role="columnheader" className={styles.num}>
            Points
          </span>
        </div>
        {rows.map((row) => (
          <div key={row.pos} className={styles.tRow} role="row">
            <span className={styles.position} role="cell">
              {row.pos}
            </span>
            <span className={`${styles.num} ${styles.points}`} role="cell">
              {row.points}
            </span>
          </div>
        ))}
      </div>
      <p className={styles.note}>{note}</p>
    </div>
  );
}

export default function GuidesPage() {
  return (
    <main>
      <h1>Rules &amp; Information</h1>
      <p className={styles.intro}>
        Welcome to our racing community! This platform is a hobby project for
        managing and tracking our friendly sim racing competitions. All races
        are held on Gran Turismo 7.
      </p>

      {/* 1. Competition formats */}
      <section className={styles.section}>
        <h2>Competition Formats</h2>
        <p className={styles.lead}>
          Our competitions are divided into three levels.
        </p>
        <div className={styles.cards}>
          {FORMATS.map((format, index) => (
            <article key={format.title} className={styles.card}>
              <span className={styles.step}>{index + 1}</span>
              <h3>{format.title}</h3>
              {format.text.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <Link href={format.href} className={styles.cardLink}>
                View {format.title.toLowerCase()} →
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* 2. Scoring */}
      <section className={styles.section}>
        <h2>Scoring System</h2>
        <p className={styles.lead}>
          Points are awarded at two levels: individual races and weekly
          tournaments.
        </p>

        <div className={styles.twoCols}>
          <PointsTable
            title="Race Points"
            rows={RACE_POINTS}
            note="Drivers finishing outside the top five do not receive race points."
          />
          <PointsTable
            title="Weekly Tournament Points"
            rows={TOURNAMENT_POINTS}
            note="Drivers finishing outside the top three do not receive tournament placement points."
          />
        </div>

        <div className={styles.twoCols}>
          <article className={styles.card}>
            <h3>Participation Bonus</h3>
            <p className={styles.bonus}>+1 point</p>
            <p>
              Every driver who takes part in a Weekly Tournament automatically
              earns one bonus point. To qualify, your car must be on the
              starting grid of the first race of that tournament.
            </p>
          </article>

          <article className={styles.card}>
            <h3>Championship Standings</h3>
            <p>
              All points from races, tournament results and participation
              bonuses add up to the championship standings. The driver with the
              highest total wins the title.
            </p>
            <p className={styles.subhead}>Tie-breakers</p>
            <ol>
              <li>
                Drivers with equal points are ranked by their total number of
                race victories.
              </li>
              <li>
                If the victories are also equal, the title is shared between the
                tied drivers.
              </li>
            </ol>
          </article>
        </div>
      </section>

      {/* 3. Regulations: same cards as on the race pages */}
      <section className={styles.section}>
        <h2>Race Regulations</h2>
        <p className={styles.lead}>
          Category and tires change from race to race, so always check the race
          page before joining. The other room and race settings are the same in
          every race.
        </p>
        <RaceSettings />
      </section>

      {/* 4. How to join */}
      <section className={styles.section}>
        <h2>How to Join</h2>
        <div className={styles.cards}>
          {JOIN_STEPS.map((step, index) => (
            <article key={step.title} className={styles.card}>
              <span className={styles.step}>{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              {index === 0 && (
                <Link href="/register" className={styles.cardLink}>
                  Go to registration →
                </Link>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className={`${styles.card} ${styles.closing}`}>
        <h2>Ready to race?</h2>
        <p>
          Register as a driver, show up on race night and get your car on the
          starting grid. We take care of the results, scoring and championship
          standings. Good luck, have fun and enjoy the racing. See you on the
          track!
        </p>
      </section>
    </main>
  );
}
