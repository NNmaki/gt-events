import { STATIC_SETTINGS } from "@/lib/room-settings";
import styles from "./RaceSettings.module.css";

// Shows the race's regulation settings (from the database) and the
// fixed room settings. Labels are light, values are yellow.
// Without category/tires (e.g. on the Guides page) they show "Varies per race".

export default function RaceSettings({
  category = "Varies per race",
  tires = "Varies per race",
}) {
  const groups = [
    {
      title: "Regulation Settings",
      items: [
        { label: "Category", value: category },
        { label: "Usable Tires", value: tires },
      ],
    },
    ...STATIC_SETTINGS,
  ];

  return (
    <div>
      <div className={styles.grid}>
        {groups.map((group) => (
          <section key={group.title} className={styles.card}>
            <h3 className={styles.title}>{group.title}</h3>
            <dl className={styles.list}>
              {group.items.map((item) => (
                <div key={item.label} className={styles.item}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <p className={styles.note}>
        All other room settings not mentioned here are left at default.
      </p>
    </div>
  );
}