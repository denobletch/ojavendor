"use client";

import Link from "next/link";
import styles from "./support.module.css";

const categories = [
  {
    id: "using-ojavendor",
    icon: "♙",
    title: "Using OjaVendor",
    description: "Accounts, requests and saved businesses",
  },
  {
    id: "vendor-help",
    icon: "▱",
    title: "Vendor help",
    description: "Applications, jobs and profile management",
  },
  {
    id: "payments-promotion",
    icon: "☆",
    title: "Payments & promotion",
    description: "Campaigns, billing and refunds",
  },
  {
    id: "trust-safety",
    icon: "♢",
    title: "Trust & safety",
    description: "Reporting, reviews and appeals",
  },
];

export default function SupportPage() {
  return (
    <div className={styles.supportPage}>
      <div className={styles.pageHeader}>
        <span className={styles.eyebrow}>HELP CENTRE</span>

        <h1>How can we help?</h1>

        <p>
          Find quick answers or contact the OjaVendor support team.
        </p>
      </div>

      <div className={styles.searchBox}>
        <span className={styles.searchIcon}>⌕</span>

        <input
          type="text"
          placeholder="Search help articles"
        />
      </div>

      <div className={styles.categoryGrid}>
        {categories.map((category) => (
          <div
            className={styles.categoryCard}
            key={category.id}
          >
            <div className={styles.categoryIcon}>
              {category.icon}
            </div>

            <h2>{category.title}</h2>

            <p>{category.description}</p>

            <Link
              href={`/dashboard/vendor/support/${category.id}`}
              className={styles.articleLink}
            >
              Browse articles
              <span>→</span>
            </Link>
          </div>
        ))}
      </div>

      <section className={styles.contactCard}>
        <div>
          <h2>Still need help?</h2>

          <p>
            Our support team usually replies within one business day.
          </p>
        </div>

        <a
          href="mailto:support@ojavendor.com"
          className={styles.contactButton}
        >
          Contact support
        </a>
      </section>
    </div>
  );
}