
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./requests.module.css";

type RequestStatus =
  | "new"
  | "in-progress"
  | "completed"
  | "rejected"
  | "cancelled";

type ApiRequestStatus =
  | "NEW"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

type VendorRequest = {
  id: string;
  serviceName: string;
  description: string;
  preferredDate: string | null;
  preferredTime: string | null;
  location: string;
  status: ApiRequestStatus;
  createdAt: string;
  customer: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    profileImage: string | null;
  };
};

type RequestCounts = Record<ApiRequestStatus, number>;

const tabs: { id: RequestStatus; label: string }[] = [
  { id: "new", label: "New Requests" },
  { id: "in-progress", label: "In Progress" },
  { id: "completed", label: "Completed" },
  { id: "rejected", label: "Rejected" },
  { id: "cancelled", label: "Cancelled" },
];

const statusMap: Record<RequestStatus, ApiRequestStatus> = {
  new: "NEW",
  "in-progress": "IN_PROGRESS",
  completed: "COMPLETED",
  rejected: "REJECTED",
  cancelled: "CANCELLED",
};

const emptyCounts: RequestCounts = {
  NEW: 0,
  IN_PROGRESS: 0,
  COMPLETED: 0,
  REJECTED: 0,
  CANCELLED: 0,
};

function getCustomerInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function getRequestNumber(id: string) {
  return `REQ-${id.slice(-8).toUpperCase()}`;
}

function getPreferredTime(request: VendorRequest) {
  if (request.preferredTime) {
    return request.preferredTime;
  }

  if (request.preferredDate) {
    return new Date(request.preferredDate).toLocaleDateString(
      "en-NG",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  }

  return "Not specified";
}

function getStatusLabel(status: ApiRequestStatus) {
  const labels: Record<ApiRequestStatus, string> = {
    NEW: "NEW REQUEST",
    IN_PROGRESS: "IN PROGRESS",
    COMPLETED: "COMPLETED",
    REJECTED: "REJECTED",
    CANCELLED: "CANCELLED",
  };

  return labels[status];
}

export default function RequestsPage() {
  const [activeTab, setActiveTab] = useState<RequestStatus>("new");

  const [requests, setRequests] = useState<VendorRequest[]>([]);
  const [counts, setCounts] = useState<RequestCounts>(emptyCounts);

  const [loadingRequests, setLoadingRequests] = useState(true);
  const [requestsError, setRequestsError] = useState("");

  const [acceptingRequests, setAcceptingRequests] = useState(true);
  const [loadingAvailability, setLoadingAvailability] = useState(true);
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");

  // Load actual requests from the database whenever the selected tab changes.
  useEffect(() => {
    const controller = new AbortController();

    async function loadRequests() {
      try {
        setLoadingRequests(true);
        setRequestsError("");

        const params = new URLSearchParams({
          status: statusMap[activeTab],
          page: "1",
          limit: "50",
        });

        const response = await fetch(
          `/api/vendor/requests?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to load service requests."
          );
        }

        setRequests(result.requests ?? []);
        setCounts({
          ...emptyCounts,
          ...(result.counts ?? {}),
        });
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setRequestsError(
          error instanceof Error
            ? error.message
            : "Unable to load service requests."
        );

        setRequests([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoadingRequests(false);
        }
      }
    }

    loadRequests();

    return () => controller.abort();
  }, [activeTab]);

  // Load availability from the existing vendor profile API.
  useEffect(() => {
    async function loadAvailability() {
      try {
        setAvailabilityError("");

        const response = await fetch("/api/vendor/profile", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to load request availability."
          );
        }

        setAcceptingRequests(
          result.profile?.acceptingNewRequests ?? true
        );
      } catch (error) {
        setAvailabilityError(
          error instanceof Error
            ? error.message
            : "Unable to load request availability."
        );
      } finally {
        setLoadingAvailability(false);
      }
    }

    loadAvailability();
  }, []);

  // Update availability through the same API used by the Overview page.
  async function toggleAvailability() {
    if (loadingAvailability || savingAvailability) return;

    const nextValue = !acceptingRequests;

    try {
      setSavingAvailability(true);
      setAvailabilityError("");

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
          result.message || "Unable to update request availability."
        );
      }

      const savedValue =
        result.profile?.acceptingNewRequests ?? nextValue;

      setAcceptingRequests(savedValue);

      localStorage.setItem(
        "ojavendor-vendor-availability",
        String(savedValue)
      );

      window.dispatchEvent(
        new Event("ojavendor-availability-change")
      );
    } catch (error) {
      setAvailabilityError(
        error instanceof Error
          ? error.message
          : "Unable to update request availability."
      );
    } finally {
      setSavingAvailability(false);
    }
  }

  const getTabCount = (status: RequestStatus) =>
    counts[statusMap[status]];

  return (
    <div className={styles.requestsPage}>
      {/* Request availability banner */}
      <div className={styles.requestBanner}>
        <div className={styles.requestInfo}>
          <span
            className={styles.statusDot}
            style={{
              backgroundColor: acceptingRequests
                ? "#16a34a"
                : "#9ca3af",
            }}
          />

          <div>
            <strong>
              {acceptingRequests
                ? "Accepting new requests"
                : "Not accepting requests"}
            </strong>

            <span>
              {acceptingRequests
                ? "Customers can currently send your business new service requests."
                : "Your business is currently unavailable for new requests."}
            </span>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={acceptingRequests}
          aria-label="Toggle request availability"
          disabled={loadingAvailability || savingAvailability}
          onClick={toggleAvailability}
          className={`${styles.toggle} ${
            acceptingRequests ? styles.toggleOn : ""
          }`}
        >
          <span />
        </button>
      </div>

      {availabilityError && (
        <div role="alert" className={styles.emptyState}>
          {availabilityError}
        </div>
      )}

      {/* Page heading */}
      <div className={styles.pageHeader}>
        <h1>Requests &amp; jobs</h1>

        <p>
          Review new work, manage active jobs and keep a complete request
          history.
        </p>
      </div>

      {/* Request status tabs */}
      <div className={styles.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`${styles.tab} ${
              activeTab === tab.id ? styles.activeTab : ""
            }`}
          >
            <span>{tab.label}</span>
            <span className={styles.tabCount}>
              {getTabCount(tab.id)}
            </span>
          </button>
        ))}
      </div>

      {/* Database-connected request list */}
      <div className={styles.requestList}>
        {loadingRequests ? (
          <div className={styles.emptyState}>
            <strong>Loading requests...</strong>
            <span>Please wait while we retrieve your requests.</span>
          </div>
        ) : requestsError ? (
          <div role="alert" className={styles.emptyState}>
            <strong>Unable to load requests</strong>
            <span>{requestsError}</span>
          </div>
        ) : requests.length === 0 ? (
          <div className={styles.emptyState}>
            <strong>No requests here</strong>
            <span>
              There are currently no requests in this category.
            </span>
          </div>
        ) : (
          requests.map((request) => (
            <div className={styles.requestCard} key={request.id}>
              <div className={styles.customerBlock}>
                <div className={styles.customerAvatar}>
                  {getCustomerInitials(
                    request.customer?.fullName ?? "Customer"
                  )}
                </div>

                <div className={styles.serviceBlock}>
                  <span className={styles.statusLabel}>
                    {getStatusLabel(request.status)}
                  </span>

                  <strong>{request.serviceName}</strong>

                  <span>
                    {request.customer?.fullName ?? "Customer"} ·{" "}
                    {getRequestNumber(request.id)}
                  </span>
                </div>
              </div>

              <div className={styles.requestMeta}>
                <div className={styles.metaItem}>
                  <span className={styles.metaIcon}>◷</span>

                  <div>
                    <small>Preferred time</small>
                    <strong>{getPreferredTime(request)}</strong>
                  </div>
                </div>

                <div className={styles.metaItem}>
                  <span className={styles.metaIcon}>⌖</span>

                  <div>
                    <small>Location</small>
                    <strong>{request.location || "Not specified"}</strong>
                  </div>
                </div>
              </div>

              <Link
                href={`/dashboard/vendor/requests/${request.id}`}
                className={styles.viewButton}
              >
                View details
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
