"use client";

import { useState } from "react";
import styles from "./dashboard.module.css";

export default function VendorDashboard() {
  const [acceptingRequests, setAcceptingRequests] = useState(true);

  return (
<div className={styles.content}>
      {/* REQUEST STATUS */}
      <div className={styles.requestBanner}>
        <div className={styles.requestInfo}>
          <div className={styles.statusDot}>
            <span />
          </div>

          <div>
            <strong>Accepting new requests</strong>
            <p>
              Customers can currently send PrimeFix new service requests.
            </p>
          </div>
        </div>

        <button
          className={`${styles.toggle} ${
            acceptingRequests ? styles.toggleOn : ""
          }`}
          onClick={() => setAcceptingRequests(!acceptingRequests)}
          aria-label="Toggle accepting requests"
        >
          <span />
        </button>
      </div>

      {/* PAGE HEADING */}
      <div className={styles.pageHeading}>
        <div>
          <h1>Good morning, PrimeFix</h1>
          <p>
            Hereâ€™s whatâ€™s happening with your business today.
          </p>
        </div>

        <button className={styles.addService}>
          Add a service
        </button>
      </div>

      {/* PROFILE STATUS */}
      <section className={styles.profileStatus}>
        <div className={styles.profileStatusText}>
          <span className={styles.eyebrow}>
            PROFILE STATUS
          </span>

          <h2>
            Your profile is live and verified
          </h2>

          <p>
            Complete two remaining actions to help more customers choose you.
          </p>
        </div>

        <div className={styles.profileStrength}>
          <strong>82%</strong>
          <span>Profile strength</span>
        </div>
      </section>

      {/* AVAILABILITY */}
      <section className={styles.availability}>
        <div className={styles.availabilityInfo}>
          <div className={styles.availableDot}>
            <span />
          </div>

          <div>
            <strong>Available for new work</strong>
            <span>
              Control whether customers can send new requests.
            </span>
          </div>
        </div>

        <button className={styles.inactiveButton}>
          Set inactive
        </button>
      </section>

      {/* STATS */}
      <section className={styles.statsGrid}>
        <StatCard
          icon="â–£"
          value="3"
          label="New requests"
        />

        <StatCard
          icon="â™™"
          value="8"
          label="Profile views this week"
        />

        <StatCard
          icon="â˜†"
          value="4.9"
          label="Average rating"
        />

        <StatCard
          icon="â—·"
          value="92%"
          label="Response rate"
        />
      </section>

      {/* LOWER DASHBOARD */}
<div className={styles.dashboardGrid}>

  {/* SERVICE REQUESTS */}
  <section>
    <div className={styles.sectionHeader}>
      <h2>New service requests</h2>

      <button>
        View all â†’
      </button>
    </div>

    <div className={styles.requestsCard}>
      <div className={styles.emptyRequests}>
  <div className={styles.emptyRequestsIcon}>
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"

    >
      <path d="M21 11.5a8.5 8.5 0 0 1-12.2 7.6L3 21l1.9-5.8A8.5 8.5 0 1 1 21 11.5Z" />
      <path d="M8 12h8" />
      <path d="M12 8v8" />
    </svg>
  </div>

  <h3>No open enquiries yet</h3>

  <p>
    New customer enquiries will appear here when customers
    contact your business.
  </p>
</div>
    </div>
  </section>


        {/* REQUIRED ACTIONS */}
        <aside>
          <div className={styles.sectionHeader}>
            <h2>Required actions</h2>
          </div>

          <div className={styles.actionCard}>
            <div className={styles.actionIcon}>
              âŠž
            </div>

            <div>
              <strong>Add more work photos</strong>

              <p>
                Profiles with 6+ photos get more enquiries.
              </p>

              <button>
                Add photos â†’
              </button>
            </div>
          </div>

          <div className={styles.actionCard}>
            <div className={styles.actionIcon}>
              âš™
            </div>

            <div>
              <strong>Add service prices</strong>

              <p>
                Help customers know what to expect.
              </p>

              <button>
                Update services â†’
              </button>
            </div>
          </div>

          {/* PROMOTION */}
          <div className={styles.promotionCard}>
            <span>
              PROMOTE YOUR BUSINESS
            </span>

            <h3>
              Reach more ready-to-hire customers.
            </h3>

            <button>
              See promotion options â†’
            </button>
          </div>
        </aside>

      </div>
    </div>
  );
}


/* =========================
   STAT CARD
========================= */

function StatCard({
  icon,
  value,
  label,
}: {
  icon: string;
  value: string;
  label: string;
}) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statIcon}>
        {icon}
      </div>

      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}


/* =========================
   SERVICE REQUEST
========================= */

function ServiceRequest({
  initials,
  title,
  details,
}: {
  initials: string;
  title: string;
  details: string;
}) {
  return (
    <div className={styles.requestRow}>
      <div className={styles.requestAvatar}>
        {initials}
      </div>

      <div className={styles.requestDetails}>
        <strong>{title}</strong>
        <span>{details}</span>
      </div>

      <span className={styles.newBadge}>
        NEW
      </span>

      <button className={styles.viewDetails}>
        View details
      </button>
    </div>
  );
}
