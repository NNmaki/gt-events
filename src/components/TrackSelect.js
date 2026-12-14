import { TRACK_GROUPS } from "@/lib/tracks";
import styles from "./forms.module.css";

// Dropdown of all tracks, grouped by venue
export default function TrackSelect({ name, defaultValue = "", required = true }) {
  return (
    <select
      name={name}
      defaultValue={defaultValue}
      required={required}
      className={styles.input}
    >
      <option value="">Select track...</option>
      {TRACK_GROUPS.map((group) => (
        <optgroup key={group.venue} label={group.venue}>
          {group.layouts.map((layout) => (
            <option key={layout} value={layout}>
              {layout}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}
