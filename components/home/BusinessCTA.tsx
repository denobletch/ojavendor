import Link from "next/link";
import styles from "./home.module.css";

export default function BusinessCTA() {
  return (
    <section className="home-content" aria-labelledby="business-cta-title">
      <div className={styles.businessCta}>
        <div>
          <p className="home-eyebrow">Grow with OjaVendor</p>
          <h2 className={styles.businessCtaTitle} id="business-cta-title">
            Your next customer is looking for you.
          </h2>
          <p className={styles.businessCtaText}>
            Put your business in front of people nearby who are ready to hire.
            Build trust and grow at your pace.
          </p>
          <Link className={styles.buttonLight} href="/vendor-dashboard">
            List your business
          </Link>
        </div>
        <div className={styles.ctaStats} aria-label="OjaVendor marketplace highlights">
          <div className={styles.ctaStat}>
            <strong>Local</strong>
            <span>Customers in your community</span>
          </div>
          <div className={styles.ctaStat}>
            <strong>Trusted</strong>
            <span>Profiles built around your work</span>
          </div>
        </div>
      </div>
    </section>
  );
}
