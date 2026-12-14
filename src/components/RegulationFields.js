import {
  CATEGORIES,
  TIRES,
  DEFAULT_CATEGORY,
  DEFAULT_TIRES,
} from "@/lib/regulations";
import styles from "./forms.module.css";

// Category and usable tires dropdowns for a race.
// The field names are props because the tournament form has one set per race.
export default function RegulationFields({
  categoryName = "category",
  tiresName = "tires",
  category = DEFAULT_CATEGORY,
  tires = DEFAULT_TIRES,
}) {
  return (
    <>
      <label className={styles.label}>
        Category
        <select
          name={categoryName}
          defaultValue={category}
          required
          className={styles.input}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.label}>
        Usable Tires
        <select
          name={tiresName}
          defaultValue={tires}
          required
          className={styles.input}
        >
          {TIRES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
