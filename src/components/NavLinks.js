"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

// Main navigation links, shown on every page
const links = [
  { href: "/", label: "Home" },
  { href: "/championships", label: "Championships" },
  { href: "/tournaments", label: "Weekly Tournaments" },
  { href: "/races", label: "Races" },
  { href: "/guides", label: "Guides" },
];

function isActive(pathname, href) {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

// The list itself; pathname is null while the current page is unknown
function NavList({ pathname }) {
  return (
    <ul className={styles.links}>
      {links.map((link) => {
        const active = isActive(pathname, link.href);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              className={`${styles.link} ${active ? styles.active : ""}`}
              aria-current={active ? "page" : undefined}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function NavLinks() {
  return <NavList pathname={usePathname()} />;
}

// Shown for a moment before the current page is known
export function NavLinksFallback() {
  return <NavList pathname={null} />;
}
