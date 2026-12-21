
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import CustomerSidebar from "../../customerSidebar";
import styles from "./request-detail.module.css";

type RequestStatus =
  | "NEW"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

type Attachment = {
  id: string;
  url: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  createdAt: string;
};

type ServiceRequest = {
  id: string;
  serviceName?: string;
  description: string;
  customerNotes: string | null;
  preferredDate: string | null;
  preferredTime: string | null;
  location: string;
  status: RequestStatus;
  rejectionReason: string | null;
  cancellationReason: string | null;
  createdAt: string;
  updatedAt: string;
  attachments: Attachment[];
  service: {
    id: string;
    name: string;
    category?: string;
    description?: string;
  } | null;
  vendorProfile: {
    id: string;
    businessName: string | null;
    businessDescription?: string | null;
    location: string | null;
    verificationStatus?: string;
    acceptingNewRequests?: boolean;
    user: {
      fullName: string;
    };
  };
};

const statusLabels: Record<RequestStatus, string> = {
  NEW: "New request",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
};

function formatDate(value: string | null | undefined) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "V"
  );
}

function formatFileSize(size: number) {
  if (size < 1024 * 1024) {
    return `${Math.max(1, Math.round(size / 1024))} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function RequestDetailsPage() {
  const params = useParams<{ requestId: string }>();
  const requestId = params.requestId;

  const [serviceRequest, setServiceRequest] =
    useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRequest = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/customer/requests/${encodeURIComponent(requestId)}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success || !data.request) {
        throw new Error(
          data.message || "Unable to load this service request."
        );
      }

      setServiceRequest(data.request);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading this request."
      );
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    if (requestId) {
      loadRequest();
    }
  }, [requestId, loadRequest]);

  if (loading) {
    return (
      <div className={styles.page}>
        <CustomerSidebar />
        <main className={styles.main}>
          <div className={styles.loadingState}>
            Loading service request details...
          </div>
        </main>
      </div>
    );
  }

  if (error || !serviceRequest) {
    return (
      <div className={styles.page}>
        <CustomerSidebar />
        <main className={styles.main}>
          <div className={styles.errorState}>
            <h1>Request unavailable</h1>
            <p>{error || "This service request could not be found."}</p>
            <Link
              href="/dashboard/customer/requests"
              className={styles.primaryButton}
            >
              Back to my requests
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const vendorName =
    serviceRequest.vendorProfile.businessName ||
    serviceRequest.vendorProfile.user.fullName;

  const serviceName =
    serviceRequest.serviceName ||
    serviceRequest.service?.name ||
    "Service request";

  const statusClass = `status${serviceRequest.status
    .toLowerCase()
    .replace("_", "")}`;

  const reason =
    serviceRequest.status === "REJECTED"
      ? serviceRequest.rejectionReason
      : serviceRequest.status === "CANCELLED"
        ? serviceRequest.cancellationReason
        : null;

  const reference = `REQ-${serviceRequest.id
    .slice(-8)
    .toUpperCase()}`;

  return (
    <div className={styles.page}>
      <CustomerSidebar />

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.search}>
            <span className={styles.searchIcon}>⌕</span>
            <span>Search OjaVendor</span>
          </div>

          <div className={styles.topbarRight}>
            <span>Help &amp; support</span>
            <div className={styles.profileAvatar}>CU</div>
          </div>
        </header>

        <div className={styles.content}>
          <div className={styles.breadcrumb}>
            <Link href="/dashboard/customer/requests">
              My requests
            </Link>
            <span>/</span>
            <span>Request details</span>
          </div>

          <div className={styles.pageHeader}>
            <div>
              <span className={styles.eyebrow}>SERVICE REQUEST</span>
              <h1>{serviceName}</h1>
              <p>
                Reference: <strong>{reference}</strong>
                <span className={styles.headerDot}>·</span>
                Submitted {formatDate(serviceRequest.createdAt)}
              </p>
            </div>

            <Link
              href="/dashboard/customer/requests"
              className={styles.backButton}
            >
              ← Back to requests
            </Link>
          </div>

          <div className={styles.layout}>
            <div className={styles.primaryColumn}>
              <section className={styles.card}>
                <div className={styles.cardHeader}>
                  <div>
                    <span className={styles.eyebrow}>
                      REQUEST INFORMATION
                    </span>
                    <h2>Request details</h2>
                  </div>

                  <span
                    className={`${styles.statusBadge} ${styles[statusClass]}`}
                  >
                    {statusLabels[serviceRequest.status]}
                  </span>
                </div>

                <p className={styles.description}>
                  {serviceRequest.description}
                </p>

                <div className={styles.divider} />

                <div className={styles.detailsGrid}>
                  <div className={styles.detailItem}>
                    <span>Requested service</span>
                    <strong>{serviceName}</strong>
                  </div>

                  <div className={styles.detailItem}>
                    <span>Preferred date</span>
                    <strong>
                      {formatDate(serviceRequest.preferredDate)}
                    </strong>
                  </div>

                  <div className={styles.detailItem}>
                    <span>Preferred time</span>
                    <strong>
                      {serviceRequest.preferredTime || "Not specified"}
                    </strong>
                  </div>

                  <div className={styles.detailItem}>
                    <span>Service location</span>
                    <strong>{serviceRequest.location}</strong>
                  </div>

                  <div className={styles.detailItem}>
                    <span>Request submitted</span>
                    <strong>
                      {formatDateTime(serviceRequest.createdAt)}
                    </strong>
                  </div>

                  <div className={styles.detailItem}>
                    <span>Last updated</span>
                    <strong>
                      {formatDateTime(serviceRequest.updatedAt)}
                    </strong>
                  </div>
                </div>

                {serviceRequest.customerNotes && (
                  <>
                    <div className={styles.divider} />
                    <div className={styles.notes}>
                      <h3>Additional notes</h3>
                      <p>{serviceRequest.customerNotes}</p>
                    </div>
                  </>
                )}

                {reason && (
                  <>
                    <div className={styles.divider} />
                    <div className={styles.reason}>
                      <strong>
                        {serviceRequest.status === "REJECTED"
                          ? "Vendor's reason"
                          : "Cancellation reason"}
                      </strong>
                      <p>{reason}</p>
                    </div>
                  </>
                )}
              </section>

              <section className={styles.card}>
                <div className={styles.sectionHeading}>
                  <div>
                    <span className={styles.eyebrow}>
                      UPLOADED FILES
                    </span>
                    <h2>Request attachments</h2>
                  </div>
                  <span className={styles.count}>
                    {serviceRequest.attachments?.length || 0} files
                  </span>
                </div>

                {serviceRequest.attachments?.length > 0 ? (
                  <div className={styles.attachmentGrid}>
                    {serviceRequest.attachments.map((attachment) => (
                      <a
                        key={attachment.id}
                        href={attachment.url}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.attachment}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={attachment.url}
                          alt={attachment.fileName || "Request attachment"}
                        />
                        <div className={styles.attachmentInfo}>
                          <strong>{attachment.fileName}</strong>
                          <span>{formatFileSize(attachment.fileSize)}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className={styles.mutedText}>
                    No photos or files were attached to this request.
                  </p>
                )}
              </section>

              <section className={styles.card}>
                <div className={styles.sectionHeading}>
                  <div>
                    <span className={styles.eyebrow}>
                      REQUEST PROGRESS
                    </span>
                    <h2>Status overview</h2>
                  </div>
                </div>

                <div className={styles.timeline}>
                  <div className={styles.timelineItem}>
                    <span className={styles.timelineMarker}>✓</span>
                    <div>
                      <strong>Request submitted</strong>
                      <span>
                        {formatDateTime(serviceRequest.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className={styles.timelineItem}>
                    <span
                      className={`${styles.timelineMarker} ${
                        serviceRequest.status === "NEW"
                          ? styles.pendingMarker
                          : ""
                      }`}
                    >
                      {serviceRequest.status === "NEW" ? "2" : "✓"}
                    </span>
                    <div>
                      <strong>
                        {serviceRequest.status === "NEW"
                          ? "Awaiting vendor response"
                          : statusLabels[serviceRequest.status]}
                      </strong>
                      <span>
                        {serviceRequest.status === "NEW"
                          ? "Your request is awaiting review."
                          : `Last updated ${formatDateTime(
                              serviceRequest.updatedAt
                            )}`}
                      </span>
                    </div>
                  </div>
                </div>

                <p className={styles.timelineNote}>
                  This overview shows the request submission and its current
                  status. Detailed status-change history is not available
                  here.
                </p>
              </section>
            </div>

            <aside className={styles.sideColumn}>
              <section className={styles.card}>
                <span className={styles.eyebrow}>SERVICE PROVIDER</span>
                <h2 className={styles.vendorTitle}>Business details</h2>

                <div className={styles.vendorProfile}>
                  <div className={styles.vendorAvatar}>
                    {getInitials(vendorName)}
                  </div>

                  <div className={styles.vendorIdentity}>
                    <strong>{vendorName}</strong>
                    {serviceRequest.vendorProfile.verificationStatus ===
                      "APPROVED" && (
                      <span className={styles.verified}>
                        ✓ Verified business
                      </span>
                    )}
                  </div>
                </div>

                <div className={styles.vendorMeta}>
                  <span>Business location</span>
                  <strong>
                    {serviceRequest.vendorProfile.location ||
                      "Not specified"}
                  </strong>
                </div>

                {serviceRequest.vendorProfile.businessDescription && (
                  <p className={styles.vendorDescription}>
                    {serviceRequest.vendorProfile.businessDescription}
                  </p>
                )}

                <Link
                  href={`/dashboard/customer/services/${encodeURIComponent(
                    serviceRequest.vendorProfile.id
                  )}`}
                  className={styles.primaryButton}
                >
                  View business profile
                </Link>
              </section>

              <section className={styles.helpCard}>
                <h3>Need help with this request?</h3>
                <p>
                  You can visit the business profile to find out more about
                  the service provider.
                </p>
                <Link href="/dashboard/customer/requests">
                  Return to my requests
                </Link>
              </section>

              <div className={styles.referenceCard}>
                <span>REQUEST REFERENCE</span>
                <strong>{reference}</strong>
                <p>Keep this reference for future enquiries about this request.</p>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
