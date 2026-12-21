import Link from "next/link";
import styles from "./home.module.css";

const navLinks = [
  { label: "Explore services", href: "/services" },
  { label: "Find vendors", href: "/vendors" },
  { label: "How it works", href: "/#how-it-works" },
];

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link className={styles.brand} href="/" aria-label="OjaVendor home">
          <span className={styles.brandMark} aria-hidden="true">
            OV
          </span>
          OjaVendor
        </Link>
        <nav className={styles.nav} aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link href={link.href} key={link.label}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className={styles.headerActions}>
          <Link href="/dashboard">Sign in</Link>
          <Link className={styles.headerButton} href="/vendor-dashboard">
            Join as a vendor
          </Link>
        </div>
        <details className={styles.mobileMenu}>
          <summary aria-label="Open navigation menu">Menu</summary>
          <nav className={styles.mobileNav} aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <Link href={link.href} key={link.label}>
                {link.label}
              </Link>
            ))}
            <Link href="/dashboard">Sign in</Link>
            <Link href="/vendor-dashboard">Join as a vendor</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
