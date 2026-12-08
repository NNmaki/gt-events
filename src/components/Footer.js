import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span>GT Events — a practice project</span>
        {/* Small admin entry point, not part of the main navigation */}
        <Link href="/login" className={styles.admin}>
          Admin
        </Link>
      </div>
    </footer>
  );
}
