import { statusLabel } from "@/lib/status";
import styles from "./StatusBadge.module.css";

// Small pill showing UPCOMING / ONGOING / FINISHED
export default function StatusBadge({ status }) {
  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      {statusLabel(status)}
    </span>
  );
}
