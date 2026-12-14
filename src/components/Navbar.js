import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import NavLinks, { NavLinksFallback } from "./NavLinks";
import styles from "./Navbar.module.css";

export default function Navbar() {
  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Main navigation">
        <Link href="/" className={styles.brand}>
          {/* Transparent logo; priority loads it first since it is above the fold */}
          <Image
            src="/images/fin_gt_events_logo_header.webp"
            alt="FIN GT-Events, home"
            width={415}
            height={100}
            priority
            className={styles.logo}
          />
        </Link>
        <Suspense fallback={<NavLinksFallback />}>
          <NavLinks />
        </Suspense>
      </nav>
    </header>
  );
}
