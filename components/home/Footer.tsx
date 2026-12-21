import Link from "next/link";
import styles from "./home.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <p>© {new Date().getFullYear()} OjaVendor. Made for local business.</p>
        <nav className={styles.footerLinks} aria-label="Footer navigation">
          <Link href="/services">Services</Link>
          <Link href="/vendors">Businesses</Link>
          <Link href="/vendor-dashboard">For vendors</Link>
        </nav>
      </div>
    </footer>
  );
}
