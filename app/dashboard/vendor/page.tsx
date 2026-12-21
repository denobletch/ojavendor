
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import styles from "../dashboard.module.css";
import overviewStyles from "./overview/overview.module.css";
import { useVendorAvailability } from "./use-vendor-availability";

type RequestItem = {
  id: string;
  initials: string;
  title: string;
  customerName: string;
  details: string;
};

type ServiceRequestItem = {
  id: string;
  serviceName: string;
  status: string;
  createdAt: string;
  customer: {
    id: string;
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
  recentEnquiries: {
    id: string;
    serviceName: string | null;
    createdAt: string;
    updatedAt: string;
    customer: {
      fullName: string;
    };
  }[];
  recentRequests: ServiceRequestItem[];
};

export default function VendorDashboard() {
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [error, setError] = useState("");
  const { setAvailability } = useVendorAvailability();

  const [selectedRequest, setSelectedRequest] =
    useState<RequestItem | null>(null);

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

  const acceptingRequests =
    overview?.acceptingNewRequests ?? true;

  const businessName =
    overview?.businessName || "Your business";

  // RECENT ENQUIRIES
  const requests: RequestItem[] =
    overview?.recentEnquiries.map((enquiry) => {
      const customerName = enquiry.customer.fullName;

      return {
        id: enquiry.id,
        initials: getInitials(customerName),
        title: enquiry.serviceName || "New service enquiry",
        customerName,
        details: `${customerName} · Received ${formatDate(
          enquiry.createdAt
        )}`,
      };
    }) ?? [];

  // NEW SERVICE REQUESTS
  const newServiceRequests = overview?.recentRequests ?? [];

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

      setAvailability(nextValue);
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

  const verificationTitle = (() => {
    switch (overview?.verificationStatus) {
      case "APPROVED":
        return "Your profile is verified";
      case "PENDING":
        return "Your profile is under review";
      case "REJECTED":
        return "Your verification needs attention";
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
      <div className={overviewStyles.overviewPage}>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className={overviewStyles.overviewPage}>
      {/* REQUEST STATUS */}
      <div className={styles.requestBanner}>
        <div className={styles.requestInfo}>
          <div
            className={`${styles.statusDot} ${
              !acceptingRequests ? styles.statusDotOff : ""
            }`}
          >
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
                ? `Customers can currently send ${businessName} new service requests.`
                : `Customers cannot currently send ${businessName} new service requests.`}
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
        <p role="alert">
          {error}{" "}
          <button type="button" onClick={loadOverview}>
            Retry
          </button>
        </p>
      )}

      {/* PAGE HEADING */}
      <div className={styles.pageHeading}>
        <div>
          <h1>Welcome back, {businessName}</h1>

          <p>
            Here’s what’s happening with your business today.
          </p>
        </div>

        <Link
          href="/dashboard/vendor/services/add"
          className={styles.addService}
        >
          Add a service
        </Link>
      </div>

      {/* PROFILE STATUS */}
      <section className={styles.profileStatus}>
        <div className={styles.profileStatusText}>
          <span className={styles.eyebrow}>
            PROFILE STATUS
          </span>

          <h2>{verificationTitle}</h2>

          <p>{verificationDescription}</p>
        </div>

        <div className={styles.profileStrength}>
          <strong>{overview?.profileStrength ?? 0}%</strong>

          <span>Profile strength</span>
        </div>
      </section>

      {/* STATS */}
      <section className={styles.statsGrid}>
        <StatCard
          icon="▣"
          value={String(overview?.openEnquiries ?? 0)}
          label="Open enquiries"
        />

        <StatCard
          icon="▤"
          value={String(overview?.newRequests ?? 0)}
          label="New service requests"
        />

        <StatCard
          icon="♙"
          value={String(overview?.activeServices ?? 0)}
          label="Active services"
        />

        <StatCard
          icon="✓"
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
          icon="◷"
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

            <Link href="/dashboard/vendor/enquiries">
              View all →
            </Link>
          </div>

          <div className={styles.requestsCard}>
            {requests.length > 0 ? (
              requests.map((request) => (
                <ServiceRequest
                  key={request.id}
                  request={request}
                  onViewDetails={() =>
                    setSelectedRequest(request)
                  }
                />
              ))
            ) : (
              <div className={styles.emptyRequests}>
                <h3>No open enquiries yet</h3>

                <p>
                  New customer enquiries will appear here when
                  customers contact your business.
                </p>
              </div>
            )}
          </div>

          {/* NEW SERVICE REQUESTS */}
          <div className={styles.sectionHeader}>
            <h2>New service requests</h2>

            <Link href="/dashboard/vendor/requests">
              View all →
            </Link>
          </div>

          <div className={styles.requestsCard}>
            {newServiceRequests.length > 0 ? (
              newServiceRequests.map((request) => (
                <ServiceRequest
                  key={request.id}
                  request={{
                    id: request.id,
                    initials: getInitials(
                      request.customer.fullName
                    ),
                    title: request.serviceName,
                    customerName: request.customer.fullName,
                    details: `${request.customer.fullName} · Received ${formatDate(
                      request.createdAt
                    )}`,
                  }}
                  badge="NEW"
                  onViewDetails={() => {
                    window.location.href =
                      "/dashboard/vendor/requests";
                  }}
                />
              ))
            ) : (
              <div className={styles.emptyRequests}>
                <h3>No new service requests yet</h3>

                <p>
                  New customer service requests will appear here
                  when customers request your services.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* REQUIRED ACTIONS */}
        <aside>
          <div className={styles.sectionHeader}>
            <h2>Required actions</h2>
          </div>

          <div className={styles.actionCard}>
            <div className={styles.actionIcon}>⊞</div>

            <div>
              <strong>Complete your business profile</strong>

              <p>
                Add your business information to help customers
                understand your services.
              </p>

              <Link href="/dashboard/vendor/business-profile">
                Update profile →
              </Link>
            </div>
          </div>

          <div className={styles.actionCard}>
            <div className={styles.actionIcon}>⚙</div>

            <div>
              <strong>Manage your services</strong>

              <p>
                Keep your service listings and prices up to date.
              </p>

              <Link href="/dashboard/vendor/services">
                Update services →
              </Link>
            </div>
          </div>

          <div className={styles.promotionCard}>
            <span>PROMOTE YOUR BUSINESS</span>

            <h3>
              Reach more ready-to-hire customers.
            </h3>

            <Link href="/dashboard/vendor/promote">
              See promotion options →
            </Link>
          </div>
        </aside>
      </div>

      {/* ENQUIRY DETAILS MODAL */}
      {selectedRequest && (
        <div
          className={styles.requestModalOverlay}
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className={styles.requestModal}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.requestModalHeader}>
              <div>
                <span className={styles.eyebrow}>
                  SERVICE ENQUIRY
                </span>

                <h2>{selectedRequest.title}</h2>
              </div>

              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setSelectedRequest(null)}
                aria-label="Close request details"
              >
                ×
              </button>
            </div>

            <div className={styles.requestModalBody}>
              <div className={styles.modalAvatar}>
                {selectedRequest.initials}
              </div>

              <div className={styles.modalRequestInfo}>
                <strong>{selectedRequest.customerName}</strong>

                <span>{selectedRequest.details}</span>
              </div>
            </div>

            <div className={styles.requestModalDetails}>
              <div>
                <span>Customer</span>
                <strong>{selectedRequest.customerName}</strong>
              </div>

              <div>
                <span>Service</span>
                <strong>{selectedRequest.title}</strong>
              </div>

              <div>
                <span>Received</span>
                <strong>
                  {selectedRequest.details.split("Received ")[1]}
                </strong>
              </div>
            </div>

            <div className={styles.requestModalFooter}>
              <button
                type="button"
                className={styles.modalCancel}
                onClick={() => setSelectedRequest(null)}
              >
                Close
              </button>

              <Link
                href="/dashboard/vendor/enquiries"
                className={styles.modalViewAll}
              >
                Open enquiries
              </Link>
            </div>
          </div>
        </div>
      )}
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
  request,
  badge = "OPEN",
  onViewDetails,
}: {
  request: RequestItem;
  badge?: string;
  onViewDetails: () => void;
}) {
  return (
    <div className={styles.requestRow}>
      <div className={styles.requestAvatar}>
        {request.initials}
      </div>

      <div className={styles.requestDetails}>
        <strong>{request.title}</strong>
        <span>{request.details}</span>
      </div>

      <span className={styles.newBadge}>{badge}</span>

      <button
        type="button"
        className={styles.viewDetails}
        onClick={onViewDetails}
      >
        View details
      </button>
    </div>
  );
}
