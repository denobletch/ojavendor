
"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "./overview.module.css";

type Enquiry = {
  id: string;
  serviceName: string | null;
  createdAt: string;
  updatedAt: string;
  customer: {
    fullName: string;
  };
};

type OverviewData = {
  businessName: string | null;
  ownerName: string;
  verificationStatus: string;
  acceptingNewRequests: boolean;
  profileStrength: number;
  openEnquiries: number;
  activeServices: number;
  newRequests: number;
recentRequests: VendorServiceRequest[];
  recentEnquiries: Enquiry[];
};

type VendorServiceRequest = {
  id: string;
  serviceName: string;
  status: string;
  createdAt: string;
  customer: {
    id: string;
    fullName: string;
  };
};

export default function OverviewPage() {
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/vendor/overview", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to load your dashboard."
        );
      }

      setOverview(result.overview);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const acceptingRequests = overview?.acceptingNewRequests ?? true;

  async function toggleAvailability() {
    if (!overview || savingAvailability) return;

    const nextValue = !overview.acceptingNewRequests;

    try {
      setSavingAvailability(true);
      setError("");

      const response = await fetch("/api/vendor/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          acceptingNewRequests: nextValue,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to update availability."
        );
      }

      setOverview((current) =>
        current
          ? {
              ...current,
              acceptingNewRequests:
                result.profile.acceptingNewRequests,
            }
          : current
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update availability."
      );
    } finally {
      setSavingAvailability(false);
    }
  }

  const businessName =
    overview?.businessName || "Your business";

  const verificationLabel = (() => {
    switch (overview?.verificationStatus) {
      case "APPROVED":
        return "Your profile is verified";

      case "PENDING":
        return "Your profile is under review";

      case "REJECTED":
        return "Your profile needs attention";

      default:
        return "Complete your business verification";
    }
  })();

  const verificationDescription = (() => {
    switch (overview?.verificationStatus) {
      case "APPROVED":
        return "Your business verification has been approved.";

      case "PENDING":
        return "Your submitted documents are awaiting review.";

      case "REJECTED":
        return "Review your verification status and update your documents.";

      default:
        return "Submit your required documents to complete verification.";
    }
  })();

  if (loading) {
    return (
      <div className={styles.overviewPage}>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className={styles.overviewPage}>
      {/* REQUEST STATUS */}
      <div className={styles.requestBanner}>
        <div className={styles.requestInfo}>
          <div className={styles.statusDot}>
            <span />
          </div>

          <div>
            <strong>
              {acceptingRequests
                ? "Accepting new requests"
                : "Not accepting new requests"}
            </strong>

            <p>
              {acceptingRequests
                ? "Customers can currently send your business new service enquiries."
                : "Customers cannot currently send your business new service enquiries."}
            </p>
          </div>
        </div>

        <button
          type="button"
          className={`${styles.toggle} ${
            acceptingRequests ? styles.toggleOn : ""
          }`}
          onClick={toggleAvailability}
          disabled={savingAvailability}
          aria-label="Toggle accepting new requests"
          aria-pressed={acceptingRequests}
        >
          <span />
        </button>
      </div>

      {error && (
        <div role="alert" className={styles.formError}>
          {error}
          <button type="button" onClick={loadOverview}>
            Retry
          </button>
        </div>
      )}

      {/* MOBILE ADD SERVICE BUTTON */}
      <button
        type="button"
        className={`${styles.addService} ${styles.mobileAddService}`}
        onClick={() =>
          (window.location.href = "/dashboard/vendor/services")
        }
      >
        Add a service
      </button>

      {/* PAGE HEADING */}
      <div className={styles.pageHeading}>
        <div>
          <h1>Welcome back, {businessName}</h1>
          <p>Hereâ€™s whatâ€™s happening with your business today.</p>
        </div>

        <button
          type="button"
          className={`${styles.addService} ${styles.desktopAddService}`}
          onClick={() =>
            (window.location.href = "/dashboard/vendor/services")
          }
        >
          Add a service
        </button>
      </div>

      {/* PROFILE STATUS */}
      <section className={styles.profileStatus}>
        <div className={styles.profileStatusText}>
          <span className={styles.eyebrow}>PROFILE STATUS</span>

          <h2>{verificationLabel}</h2>

          <p>{verificationDescription}</p>
        </div>

        <div className={styles.profileStrength}>
          <strong>{overview?.profileStrength ?? 0}%</strong>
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
            <strong>
              {acceptingRequests
                ? "Available for new work"
                : "Currently unavailable"}
            </strong>

            <span>
              Control whether customers can send new requests.
            </span>
          </div>
        </div>

        <button
          type="button"
          className={styles.inactiveButton}
          onClick={toggleAvailability}
          disabled={savingAvailability}
        >
          {savingAvailability
            ? "Updating..."
            : acceptingRequests
              ? "Set inactive"
              : "Set active"}
        </button>
      </section>

      {/* STATS */}
      <section className={styles.statsGrid}>
        <StatCard
          icon="â–£"
          value={String(overview?.openEnquiries ?? 0)}
          label="Open enquiries"
        />
<StatCard
  icon="â–¤"
  value={String(overview?.newRequests ?? 0)}
  label="New service requests"
/>
        <StatCard
          icon="â™™"
          value={String(overview?.activeServices ?? 0)}
          label="Active services"

        />

        <StatCard
          icon="âœ“"
          value={
            overview?.verificationStatus === "APPROVED"
              ? "Verified"
              : overview?.verificationStatus === "PENDING"
                ? "Pending"
                : overview?.verificationStatus === "REJECTED"
                  ? "Review"
                  : "Incomplete"
          }
          label="Verification status"
        />

        <StatCard
          icon="â—·"
          value={acceptingRequests ? "Active" : "Inactive"}
          label="Request availability"
        />
      </section>

      {/* LOWER DASHBOARD */}
<div className={styles.dashboardGrid}>
  <section>
    {/* RECENT ENQUIRIES */}
    <div className={styles.sectionHeader}>
      <h2>Recent enquiries</h2>

      <button
        type="button"
        onClick={() =>
          (window.location.href = "/dashboard/vendor/enquiries")
        }
      >
        View all â†’
      </button>
    </div>

    <div className={styles.requestsCard}>
      {overview?.recentEnquiries.length ? (
        overview.recentEnquiries.map((enquiry) => (
          <ServiceRequest
            key={enquiry.id}
            initials={getInitials(enquiry.customer.fullName)}
            title={enquiry.serviceName || "New service enquiry"}
            details={`${enquiry.customer.fullName} Â· Received ${formatDate(
              enquiry.createdAt
            )}`}
            onView={() =>
              (window.location.href = `/dashboard/vendor/enquiries/${enquiry.id}`)
            }
          />
        ))
      ) : (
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
      )}
    </div>

    {/* NEW SERVICE REQUESTS */}
    <div className={styles.sectionHeader}>
      <h2>New service requests</h2>

      <button
        type="button"
        onClick={() =>
          (window.location.href = "/dashboard/vendor/requests")
        }
      >
        View all â†’
      </button>
    </div>

    <div className={styles.requestsCard}>
      {overview?.recentRequests.length ? (
        overview.recentRequests.map((request) => (
          <ServiceRequest
            key={request.id}
            initials={getInitials(request.customer.fullName)}
            title={request.serviceName}
            details={`${request.customer.fullName} Â· Received ${formatDate(
              request.createdAt
            )}`}
            badge="NEW"
            onView={() =>
              (window.location.href = "/dashboard/vendor/requests")
            }
          />
        ))
      ) : (
        <div className={styles.emptyRequests}>
          <h3>No new service requests yet</h3>

          <p>
            New customer service requests will appear here when
            customers request your services.
          </p>
        </div>
      )}
    </div>
  </section>

  <aside>
    <div className={styles.sectionHeader}>
      <h2>Required actions</h2>
    </div>

    {/* KEEP YOUR EXISTING REQUIRED ACTIONS CONTENT HERE */}


          <div className={styles.actionCard}>
            <div className={styles.actionIcon}>âŠž</div>

            <div>
              <strong>Complete your business profile</strong>
              <p>
                Add your business information to help customers understand
                your services.
              </p>

              <button
                type="button"
                onClick={() =>
                  (window.location.href =
                    "/dashboard/vendor/business-profile")
                }
              >
                Update profile â†’
              </button>
            </div>
          </div>

          <div className={styles.actionCard}>
            <div className={styles.actionIcon}>âš™</div>

            <div>
              <strong>Manage your services</strong>
              <p>
                Keep your service listings and pricing up to date.
              </p>

              <button
                type="button"
                onClick={() =>
                  (window.location.href =
                    "/dashboard/vendor/services")
                }
              >
                Update services â†’
              </button>
            </div>
          </div>

          <div className={styles.promotionCard}>
            <span>PROMOTE YOUR BUSINESS</span>

            <h3>Reach more ready-to-hire customers.</h3>

            <button
              type="button"
              onClick={() =>
                (window.location.href =
                  "/dashboard/vendor/promote")
              }
            >
              See promotion options â†’
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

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
      <div className={styles.statIcon}>{icon}</div>

      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

function ServiceRequest({
  initials,
  title,
  details,
  badge = "NEW",
  onView,
}: {
  initials: string;
  title: string;
  details: string;
  badge?: string;
  onView: () => void;
}) {
  return (
    <div className={styles.requestRow}>
      <div className={styles.requestAvatar}>{initials}</div>

      <div className={styles.requestDetails}>
        <strong>{title}</strong>
        <span>{details}</span>
      </div>

<span className={styles.newBadge}>{badge}</span>
      <button
        type="button"
        className={styles.viewDetails}
        onClick={onView}
      >
        View details
      </button>
    </div>
  );
}
