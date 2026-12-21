import Link from "next/link";
import { featuredBusinesses } from "@/data/marketplace";
import { formatNaira } from "@/lib/format-currency";
import styles from "./home.module.css";

export default function Businesses() {
  return (
    <section className={styles.businessSection} aria-labelledby="businesses-title">
      <div className="home-content home-section">
        <div className="home-section-intro">
          <p className="home-eyebrow">Good people, great work</p>
          <h2 className="home-section-title" id="businesses-title">
            Find businesses near you
          </h2>
          <p className="home-section-text">
            Meet reliable local professionals, reviewed by customers in your
            community.
          </p>
        </div>
        <div className={styles.businessGrid}>
          {featuredBusinesses.map((business) => (
            <article className={styles.businessCard} key={business.name}>
              <div
                className={`${styles.businessVisual} ${
                  business.accent === "yellow"
                    ? styles.businessVisualYellow
                    : business.accent === "orange"
                      ? styles.businessVisualOrange
                      : ""
                }`}
                aria-hidden="true"
              >
                <span
                  className={`${styles.businessInitials} ${
                    business.accent === "yellow"
                      ? styles.businessInitialsYellow
                      : business.accent === "orange"
                        ? styles.businessInitialsOrange
                        : ""
                  }`}
                >
                  {business.initials}
                </span>
              </div>
              <div className={styles.businessBody}>
                <div className={styles.businessTopline}>
                  <div>
                    <h3 className={styles.businessName}>{business.name}</h3>
                    <p className={styles.businessService}>{business.service}</p>
                  </div>
                  {business.verified && (
                    <span className={styles.verified}>Verified</span>
                  )}
                </div>
                <p className={styles.businessLocation}>{business.location}</p>
                <div className={styles.businessMeta}>
                  <span className={styles.rating} aria-label={`${business.rating} out of 5 stars`}>
                    ★ {business.rating} ({business.reviewCount})
                  </span>
                  <span className={styles.price}>
                    From {formatNaira(business.priceFrom)}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
        <Link className={styles.textLink} href="/vendors">
          Explore all businesses <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
