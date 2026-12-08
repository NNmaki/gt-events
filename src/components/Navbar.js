import Link from "next/link";
import styles from "./Navbar.module.css";

// Main navigation links, shown on every page
const links = [
  { href: "/", label: "Home" },
  { href: "/championships", label: "Championships" },
  { href: "/tournaments", label: "Weekly Tournaments" },
  { href: "/races", label: "Races" },
  { href: "/guides", label: "Guides" },
];

export default function Navbar() {
  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Main navigation">
        <Link href="/" className={styles.brand}>
          GT Events
        </Link>
        <ul className={styles.links}>
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={styles.link}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
