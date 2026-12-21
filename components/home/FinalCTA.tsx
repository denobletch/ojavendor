import Link from "next/link";
import styles from "./home.module.css";

export default function FinalCTA() {
  return (
    <section className={styles.finalCta} aria-labelledby="final-cta-title">
      <div className={styles.finalCtaInner}>
        <p className={styles.eyebrow}>Make today a little easier</p>
        <h2 className={styles.finalCtaTitle} id="final-cta-title">
          The right help is closer than you think.
        </h2>
        <p className={styles.finalCtaText}>
          Find a local professional for your next task and get things moving.
        </p>
        <Link className={styles.buttonDark} href="/services">
          Explore services
        </Link>
      </div>
    </section>
  );
}
