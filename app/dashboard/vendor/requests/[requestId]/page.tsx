
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import styles from "./request-detail.module.css";

type RequestStatus =
  | "NEW"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

type RequestAttachment = {
  id: string;
  url: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  createdAt: string;
};

type VendorRequest = {
  id: string;
  serviceName: string;
  description: string;
  customerNotes: string | null;
  preferredDate: string | null;
  preferredTime: string | null;
  location: string;
  status: RequestStatus;
  createdAt: string;
  acceptedAt: string | null;
  completedAt: string | null;
  rejectionReason: string | null;
  cancellationReason: string | null;
  attachments: RequestAttachment[];
  customer: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    profileImage: string | null;
  };
  service?: {
    id: string;
    name: string;
    category?: string;
    pricingModel?: string;
    price?: number | null;
  } | null;
};

const statusLabel: Record<RequestStatus, string> = {
  NEW: "NEW REQUESTS",
  IN_PROGRESS: "IN PROGRESS",
  COMPLETED: "COMPLETED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
};

export default function RequestDetailPage() {
  const params = useParams<{ requestId: string }>();
  const requestId = String(params.requestId);

  const [request, setRequest] = useState<VendorRequest | null>(null);
  const [acceptingRequests, setAcceptingRequests] = useState(true);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const fetchRequest = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/vendor/requests/${encodeURIComponent(requestId)}`,
        {
          method: "GET",
          cache: "no-store",
          signal,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load this request.");
      }

      setRequest(data.request);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading this request."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [requestId]);

  useEffect(() => {
    const controller = new AbortController();

    fetchRequest(controller.signal);

    return () => controller.abort();
  }, [fetchRequest]);

  // Get the vendor's current request availability.
  useEffect(() => {
    const controller = new AbortController();

    async function fetchAvailability() {
      try {
        const response = await fetch("/api/vendor/profile", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) return;

        const data = await response.json();

        setAcceptingRequests(
          data.profile?.acceptingNewRequests ?? true
        );
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Unable to load request availability.");
      }
    }

    fetchAvailability();

    return () => controller.abort();
  }, []);

  const updateStatus = async (newStatus: RequestStatus) => {
    if (actionLoading) return;

    try {
      setActionLoading(true);
      setError("");
      setActionMessage("");

      const response = await fetch(
        `/api/vendor/requests/${encodeURIComponent(requestId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update request status.");
      }

      setRequest(data.request);

      // Notify dashboard components that request counts may have changed.
      window.dispatchEvent(
        new CustomEvent("ojavendor-requests-updated")
      );

      setActionMessage(
        newStatus === "IN_PROGRESS"
          ? "Request accepted and moved to In Progress."
          : newStatus === "COMPLETED"
            ? "Job marked as completed."
            : newStatus === "REJECTED"
              ? "Request rejected."
              : "Request cancelled."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating this request."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const getCustomerInitials = (name: string) => {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  };

  const formatDate = (date: string | null) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getPreferredDateTime = (item: VendorRequest) => {
    const date = formatDate(item.preferredDate);

    if (date && item.preferredTime) {
      return `${date} · ${item.preferredTime}`;
    }

    if (date) return date;
    if (item.preferredTime) return item.preferredTime;

    return "Not specified";
  };

  const getRequestNumber = (id: string) => {
    return `REQ-${id.slice(-8).toUpperCase()}`;
  };

  const formatFileSize = (size: number) => {
    if (!Number.isFinite(size) || size < 0) return "Size unavailable";

    if (size < 1024 * 1024) {
      return `${Math.max(1, Math.round(size / 1024))} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  const isImage = (mimeType: string) => {
    return mimeType.toLowerCase().startsWith("image/");
  };

  if (loading) {
    return (
      <div className={styles.detailPage}>
        <div className={styles.requestCard}>
          <p>Loading request details...</p>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className={styles.detailPage}>
        <div className={styles.requestCard}>
          <h2>{error ? "Unable to load request" : "Request not found"}</h2>
          <p>{error || "This request may no longer exist."}</p>

          <Link
            href="/dashboard/vendor/requests"
            className={styles.backButton}
          >
            Back to requests
          </Link>
        </div>
      </div>
    );
  }

  const status = request.status;
  const customerName = request.customer?.fullName || "Customer";
  const phone = request.customer?.phone;
  const email = request.customer?.email;
  const whatsappPhone = phone?.replace(/\D/g, "");
  const attachments = request.attachments ?? [];

  return (
    <div className={styles.detailPage}>
      {/* Request availability banner */}
      <div className={styles.requestBanner}>
        <div className={styles.requestInfo}>
          <span
            className={styles.statusDot}
            style={{
              backgroundColor: acceptingRequests ? "#22a06b" : "#d97706",
            }}
          />

          <div>
            <strong>
              {acceptingRequests
                ? "Accepting new requests"
                : "Not accepting new requests"}
            </strong>

            <span>
              {acceptingRequests
                ? "Customers can currently send your business new service requests."
                : "Your business is currently not accepting new service requests."}
            </span>
          </div>
        </div>

        <div className={styles.toggle}>
          <span />
        </div>
      </div>

      {/* Page heading */}
      <div className={styles.pageHeader}>
        <div>
          <h1>{request.serviceName}</h1>
          <p>Request {getRequestNumber(request.id)}</p>
        </div>

        <Link
          href="/dashboard/vendor/requests"
          className={styles.backButton}
        >
          Back to requests
        </Link>
      </div>

      {/* Status messages */}
      {actionMessage && (
        <div
          className={
            status === "REJECTED" || status === "CANCELLED"
              ? styles.warningBanner
              : styles.successBanner
          }
        >
          <span>✓</span>
          <strong>{actionMessage}</strong>
        </div>
      )}

      {error && (
        <div className={styles.warningBanner}>
          <span>!</span>
          <strong>{error}</strong>
        </div>
      )}

      <div className={styles.contentGrid}>
        {/* Main request */}
        <div className={styles.requestCard}>
          <span
            className={`${styles.statusLabel} ${
              status === "COMPLETED"
                ? styles.completedLabel
                : status === "IN_PROGRESS"
                  ? styles.inProgressLabel
                  : ""
            }`}
          >
            {statusLabel[status]}
          </span>

          <h2>Service request</h2>

          <p className={styles.description}>
            {request.description}
          </p>

          <div className={styles.divider} />

          <div className={styles.requestDetails}>
            <div className={styles.detailItem}>
              <span>Requested service</span>
              <strong>{request.serviceName}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>Preferred date &amp; time</span>
              <strong>{getPreferredDateTime(request)}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>Service location</span>
              <strong>{request.location}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>Customer notes</span>
              <strong>
                {request.customerNotes || "No additional notes provided."}
              </strong>
            </div>
          </div>

          {/* Customer uploaded attachments */}
          <div className={styles.divider} />

          <section>
            <h3>Customer attachments</h3>

            <p>
              Photos and files uploaded by the customer with this request.
            </p>

            {attachments.length === 0 ? (
              <p>No photos or files were attached to this request.</p>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
                  gap: "14px",
                  marginTop: "16px",
                }}
              >
                {attachments.map((attachment) => (
                  <a
                    key={attachment.id}
                    href={attachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Open ${attachment.fileName}`}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      padding: "10px",
                      border: "1px solid #e5e7eb",
                      borderRadius: "10px",
                      textDecoration: "none",
                      color: "inherit",
                      minWidth: 0,
                    }}
                  >
                    {isImage(attachment.mimeType) ? (
                      <img
                        src={attachment.url}
                        alt={attachment.fileName}
                        loading="lazy"
                        style={{
                          width: "100%",
                          height: "125px",
                          objectFit: "cover",
                          borderRadius: "7px",
                          backgroundColor: "#f3f4f6",
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "100%",
                          height: "125px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          borderRadius: "7px",
                          backgroundColor: "#f3f4f6",
                          fontSize: "32px",
                        }}
                      >
                        📄
                      </div>
                    )}

                    <strong
                      style={{
                        fontSize: "13px",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {attachment.fileName}
                    </strong>

                    <span style={{ fontSize: "12px", color: "#6b7280" }}>
                      {formatFileSize(attachment.fileSize)}
                    </span>

                    <span
                      style={{
                        fontSize: "12px",
                        color: "#176b4d",
                        fontWeight: 600,
                      }}
                    >
                      Open file ↗
                    </span>
                  </a>
                ))}
              </div>
            )}
          </section>

          <div className={styles.divider} />

          {/* New request actions */}
          {status === "NEW" && (
            <div className={styles.actionRow}>
              <button
                type="button"
                className={styles.rejectButton}
                disabled={actionLoading}
                onClick={() => {
                  if (
                    window.confirm(
                      "Are you sure you want to reject this request?"
                    )
                  ) {
                    updateStatus("REJECTED");
                  }
                }}
              >
                {actionLoading ? "Please wait..." : "Reject request"}
              </button>

              <button
                type="button"
                className={styles.acceptButton}
                disabled={actionLoading}
                onClick={() => updateStatus("IN_PROGRESS")}
              >
                {actionLoading ? "Please wait..." : "Accept request"}
              </button>
            </div>
          )}

          {/* In-progress actions */}
          {status === "IN_PROGRESS" && (
            <div className={styles.actionRow}>
              <button
                type="button"
                className={styles.rejectButton}
                disabled={actionLoading}
                onClick={() => {
                  if (
                    window.confirm(
                      "Are you sure you want to cancel this request?"
                    )
                  ) {
                    updateStatus("CANCELLED");
                  }
                }}
              >
                {actionLoading ? "Please wait..." : "Cancel request"}
              </button>

              <button
                type="button"
                className={styles.acceptButton}
                disabled={actionLoading}
                onClick={() => updateStatus("COMPLETED")}
              >
                {actionLoading
                  ? "Please wait..."
                  : "Mark work completed"}
              </button>
            </div>
          )}
        </div>

        {/* Customer */}
        <aside className={styles.rightColumn}>
          <div className={styles.customerCard}>
            <div className={styles.customerAvatar}>
              {getCustomerInitials(customerName)}
            </div>

            <h3>{customerName}</h3>

            <p>Customer details</p>

            <strong>
              {phone || "Phone number not provided"}
            </strong>

            {email && (
              <p style={{ overflowWrap: "anywhere" }}>
                {email}
              </p>
            )}

            {phone && whatsappPhone && (
              <a
                href={`https://wa.me/${whatsappPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.messageButton}
              >
                Message customer
              </a>
            )}

            {phone && (
              <a
                href={`tel:${phone}`}
                className={styles.callButton}
              >
                Call customer
              </a>
            )}
          </div>

          <div className={styles.statusCard}>
            <h3>Request status</h3>
            <p>Status of this customer request.</p>

            <span
              className={`${styles.sideStatus} ${
                status === "COMPLETED"
                  ? styles.sideCompleted
                  : status === "IN_PROGRESS"
                    ? styles.sideInProgress
                    : ""
              }`}
            >
              {statusLabel[status]}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
