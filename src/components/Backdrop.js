import styles from "./Backdrop.module.css";

// Fixed full-screen background picture that does not move while scrolling.
// image = path under /public, e.g. "/images/example.webp"
export default function Backdrop({ image }) {
  return (
    <div
      className={styles.backdrop}
      style={{ "--backdrop-image": `url("${image}")` }}
      aria-hidden="true"
    />
  );
}
