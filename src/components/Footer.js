import Link from "next/link";
import { Suspense } from "react";
import AdminLinks from "./AdminLinks";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <span>FIN GT-Events</span>
          <Link href="/register" className={styles.link}>
            Register as a driver
          </Link>
          <Link href="/subscribe" className={styles.link}>
            Subscribe to results
          </Link>
          {/* Small admin entry point, not part of the main navigation */}
          <Suspense
            fallback={
              <Link href="/login" className={styles.link}>
                Admin
              </Link>
            }
          >
            <AdminLinks />
          </Suspense>
        </div>

        <div className={styles.bottom}>
          <span>
            Copyright © 2026{" "}
            <a
              href="https://nnmaki.com/"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.link}
            >
              Niko Nmaki
            </a>
          </span>
          <a
            href="https://github.com/NNmaki/gt-events/"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
