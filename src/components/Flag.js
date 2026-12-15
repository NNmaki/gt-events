import styles from "./Flag.module.css";

// Turns a code like "FI" into a country name ("Finland")
const regionNames = new Intl.DisplayNames(["en"], {
  type: "region",
  fallback: "code",
});

// Small flag for an ISO 3166-1 alpha-2 country code.
// before = put the flag in front of text (margin on the right instead of the left)
export default function Flag({ code, before = false }) {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return null;

  let name = code;
  try {
    name = regionNames.of(code.toUpperCase());
  } catch {
    // Keep the code as the label
  }

  return (
    <span
      className={`fi fi-${code.toLowerCase()} ${styles.flag} ${before ? styles.before : ""}`}
      role="img"
      aria-label={name}
      title={name}
    />
  );
}
