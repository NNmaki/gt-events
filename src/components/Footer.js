import Link from "next/link";
import { Suspense } from "react";
import AdminLinks from "./AdminLinks";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span>FIN GT Events — a practice project</span>
        <Link href="/register" className={styles.admin}>
          Register as a driver
        </Link>
        {/* Small admin entry point, not part of the main navigation */}
        <Suspense
          fallback={
            <Link href="/login" className={styles.admin}>
              Admin
            </Link>
          }
        >
          <AdminLinks />
        </Suspense>
      </div>
    </footer>
  );
}
