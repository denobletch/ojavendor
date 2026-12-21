
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import CustomerSidebar from "../customerSidebar";
import {
  Search,
  CalendarDays,
  MapPin,
  ArrowRight,
  CircleHelp,
  Bell,
} from "lucide-react";

type RequestStatus =
  | "NEW"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

type ServiceRequest = {
  id: string;
  serviceName: string;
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
  vendorProfile: {
    id: string;
    businessName: string | null;
    location: string | null;
    user: {
      fullName: string;
    };
  };
  service: {
    id: string;
    name: string;
  } | null;
};

type Tab = "All" | RequestStatus;

const tabs: { id: Tab; label: string }[] = [
  { id: "All", label: "All Requests" },
  { id: "NEW", label: "New" },
  { id: "IN_PROGRESS", label: "In Progress" },
  { id: "COMPLETED", label: "Completed" },
  { id: "REJECTED", label: "Rejected" },
  { id: "CANCELLED", label: "Cancelled" },
];

const statusLabels: Record<RequestStatus, string> = {
  NEW: "NEW REQUEST",
  IN_PROGRESS: "IN PROGRESS",
  COMPLETED: "COMPLETED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
};

function formatDate(value: string | null) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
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

function getStatusClass(status: RequestStatus) {
  switch (status) {
    case "NEW":
      return "statusNew";
    case "IN_PROGRESS":
      return "statusProgress";
    case "COMPLETED":
      return "statusCompleted";
    case "REJECTED":
      return "statusRejected";
    case "CANCELLED":
      return "statusCancelled";
    default:
      return "";
  }
}

export default function RequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadRequests() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/customer/requests", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load your requests.");
      }

      setRequests(data.requests || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading your requests."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  const filteredRequests = useMemo(() => {
    if (activeTab === "All") return requests;

    return requests.filter((request) => request.status === activeTab);
  }, [requests, activeTab]);

  const countFor = (tab: Tab) => {
    if (tab === "All") return requests.length;

    return requests.filter((request) => request.status === tab).length;
  };

  return (
    <main className="requestsPage">
      <CustomerSidebar />

      <section className="mainArea">

        {/* TOP NAVIGATION */}

        
<header
  className="topbar"
  style={{
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: "66px",
    width: "100%",
    padding: "0 32px",
    boxSizing: "border-box",
  }}
>
  <div
    className="topSearch"
    style={{
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      gap: "10px",
    }}
  >
    <Search size={17} />
    <span>Search OjaVendor</span>
  </div>

  <div
    className="topRight"
    style={{
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-end",
      gap: "24px",
      marginLeft: "auto",
    }}
  >
    <Link
      href="/dashboard/customer/enquiries"
      className="topHelp"
      style={{
        display: "inline-flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        whiteSpace: "nowrap",
        textDecoration: "none",
        lineHeight: 1,
      }}
    >
      <CircleHelp size={19} style={{ display: "block", flexShrink: 0 }} />
      <span style={{ display: "inline-block", lineHeight: 1 }}>
        Help &amp; support
      </span>
    </Link>

    <Link
      href="/dashboard/customer/enquiries"
      className="topNotification"
      aria-label="View enquiry notifications"
      style={{
        display: "inline-flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        width: "38px",
        height: "38px",
        flexShrink: 0,
      }}
    >
      <Bell size={21} style={{ display: "block" }} />
    </Link>
  </div>
</header>


        <div className="content">
          {/* PAGE HEADER */}
          <div className="pageHeader">
            <div>
              <h1>My requests</h1>
              <p>
                Track your service requests from submission to completion.
              </p>
            </div>

            <Link
              href="/dashboard/customer/services"
              className="primaryButton"
            >
              Find a service
            </Link>
          </div>

          {/* REQUEST STATUS TABS */}
          <div className="tabs" role="tablist" aria-label="Request status">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`tab ${active ? "active" : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                  role="tab"
                  aria-selected={active}
                >
                  <span>{tab.label}</span>
                  <span className="tabCount">{countFor(tab.id)}</span>
                </button>
              );
            })}
          </div>

          {/* REQUEST LIST */}
          <div className="requestList">
            {loading && (
              <div className="emptyState">
                <p>Loading your service requests...</p>
              </div>
            )}

            {!loading && error && (
              <div className="emptyState">
                <h2>Unable to load requests</h2>
                <p>{error}</p>

                <button
                  type="button"
                  className="primaryButton"
                  onClick={loadRequests}
                >
                  Try again
                </button>
              </div>
            )}

            {!loading &&
              !error &&
              filteredRequests.map((request) => {
                const vendorName =
                  request.vendorProfile.businessName ||
                  request.vendorProfile.user.fullName ||
                  "Service provider";

                return (
                  <article className="requestCard" key={request.id}>
                    {/* VENDOR AVATAR */}
                    <div className="requestAvatar">
                      {getInitials(vendorName)}
                    </div>

                    {/* VENDOR AND SERVICE */}
                    <div className="requestMain">
                      <span
                        className={`statusBadge ${getStatusClass(
                          request.status
                        )}`}
                      >
                        {statusLabels[request.status]}
                      </span>

                      <h2>{request.serviceName}</h2>
                      <p>{vendorName}</p>
                    </div>

                    {/* PREFERRED DATE */}
                    <div className="requestMeta">
                      <div className="metaLabel">
                        <CalendarDays
                          size={13}
                          aria-hidden="true"
                        />
                        <span>Preferred date</span>
                      </div>

                      <strong>
                        {formatDate(request.preferredDate)}
                      </strong>

                      {request.preferredTime && (
                        <strong>{request.preferredTime}</strong>
                      )}
                    </div>

                    {/* SERVICE LOCATION */}
                    <div className="requestMeta locationMeta">
                      <div className="metaLabel">
                        <MapPin
                          size={13}
                          aria-hidden="true"
                        />
                        <span>Service location</span>
                      </div>

                      <strong>{request.location}</strong>
                    </div>

                    {/* REFERENCE */}
                    <div className="requestReference">
                      <span>Reference</span>
                      <strong>
                        REQ-{request.id.slice(-8).toUpperCase()}
                      </strong>
                    </div>

                    {/* VIEW REQUEST */}
                    <button
                      type="button"
                      className="viewRequestButton"
                      onClick={() => {
                        window.location.href = `/dashboard/customer/requests/${encodeURIComponent(
                          request.id
                        )}`;
                      }}
                    >
                      <span>View request details</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>

                    {/* REJECTION OR CANCELLATION REASON */}
                    {(request.status === "REJECTED" &&
                      request.rejectionReason) ||
                    (request.status === "CANCELLED" &&
                      request.cancellationReason) ? (
                      <div className="requestReason">
                        <strong>
                          {request.status === "REJECTED"
                            ? "Vendor's reason"
                            : "Cancellation reason"}
                        </strong>

                        <p>
                          {request.rejectionReason ||
                            request.cancellationReason}
                        </p>
                      </div>
                    ) : null}
                  </article>
                );
              })}

            {!loading &&
              !error &&
              filteredRequests.length === 0 && (
                <div className="emptyState">
                  <h2>
                    {activeTab === "All"
                      ? "No service requests yet"
                      : `No ${tabs
                          .find((tab) => tab.id === activeTab)
                          ?.label.toLowerCase()} requests`}
                  </h2>

                  <p>
                    {activeTab === "All"
                      ? "When you submit a service request, it will appear here."
                      : "Your requests in this status will appear here."}
                  </p>

                  <Link
                    href="/dashboard/customer/services"
                    className="primaryButton"
                  >
                    Find a service
                  </Link>
                </div>
              )}
          </div>
        </div>
      </section>

      <style jsx>{`
        .requestsPage {
          min-height: 100vh;
          background: #f8f9f5;
          color: #17352d;
          font-family: Arial, sans-serif;
        }

        .mainArea {
          margin-left: 235px;
          min-height: 100vh;
          min-width: 0;
        }

        /* TOP NAVIGATION */
        .topbar {
          width: 100%;
          height: 66px;
          padding: 0 32px;
          box-sizing: border-box;
          background: #ffffff;
          border-bottom: 1px solid #e3e6e1;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .topSearch {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #59645f;
          font-size: 13px;
          white-space: nowrap;
        }

        .topSearch svg {
          display: block;
          width: 17px;
          height: 17px;
          flex-shrink: 0;
        }

        .topSearch span {
          line-height: 1;
        }

        .topRight {
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: flex-end;
          gap: 24px;
          margin-left: auto;
        }

        .topHelp {
          display: inline-flex;
          flex-direction: row;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #52635c;
          font-size: 13px;
          line-height: 1;
          text-decoration: none;
          white-space: nowrap;
        }

        .topHelp svg {
          display: block;
          width: 19px;
          height: 19px;
          flex-shrink: 0;
        }

        .topNotification {
          width: 38px;
          height: 38px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 50%;
          background: #f5f7f4;
          color: #17352d;
          text-decoration: none;
        }

        .topNotification svg {
          display: block;
          width: 21px;
          height: 21px;
        }

        /* PAGE CONTENT */
        .content {
          padding: 34px 40px 70px;
        }

        .pageHeader {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 28px;
        }

        h1,
        h2,
        p {
          margin: 0;
        }

        h1 {
          font-size: 32px;
          line-height: 1.1;
          font-weight: 500;
          letter-spacing: -1px;
        }

        .pageHeader p {
          margin-top: 7px;
          color: #777f7b;
          font-size: 12px;
        }

        .primaryButton {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 40px;
          padding: 0 18px;
          border: 0;
          border-radius: 5px;
          background: #064f42;
          color: #ffffff;
          text-decoration: none;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .primaryButton:hover {
          opacity: 0.9;
        }

        /* REQUEST TABS */
        .tabs {
          display: flex;
          align-items: flex-end;
          gap: 24px;
          border-bottom: 1px solid #e0e3df;
          margin-bottom: 16px;
          overflow-x: auto;
        }

        .tab {
          border: 0;
          background: transparent;
          padding: 0 0 12px;
          color: #69736e;
          font: inherit;
          font-size: 9px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .tab.active {
          color: #17483d;
          font-weight: 700;
          border-bottom: 2px solid #17483d;
          margin-bottom: -1px;
        }

        .tabCount {
          min-width: 17px;
          height: 17px;
          padding: 0 4px;
          box-sizing: border-box;
          border-radius: 50%;
          background: #eef0ed;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 8px;
          color: #727b77;
        }

        /* REQUEST LIST */
        .requestList {
          display: flex;
          flex-direction: column;
          gap: 9px;
          width: 100%;
        }

        /* REQUEST CARD GRID */
        .requestCard {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;
          background: #ffffff;
          border: 1px solid #e2e5e1;
          display: grid;
          grid-template-columns:
            42px
            minmax(160px, 1.6fr)
            minmax(125px, 0.9fr)
            minmax(145px, 1fr)
            minmax(105px, 0.8fr)
            180px;
          align-items: center;
          column-gap: 12px;
          row-gap: 12px;
          padding: 20px 18px;
        }

        .requestAvatar {
          width: 42px;
          height: 42px;
          box-sizing: border-box;
          border-radius: 5px;
          background: #07594b;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
          flex-shrink: 0;
        }

        /* VENDOR DETAILS */
        .requestMain {
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
        }

        .statusBadge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: fit-content;
          padding: 4px 7px;
          box-sizing: border-box;
          font-size: 7px;
          line-height: 1.2;
          font-weight: 700;
          margin-bottom: 7px;
        }

        .statusNew {
          background: #fff1cf;
          color: #8c6910;
        }

        .statusProgress {
          background: #e5efff;
          color: #245b9c;
        }

        .statusCompleted {
          background: #e3f4e9;
          color: #247443;
        }

        .statusRejected,
        .statusCancelled {
          background: #eceeeb;
          color: #6f7773;
        }

        .requestMain h2 {
          font-size: 12px;
          line-height: 1.4;
          font-weight: 600;
          color: #1b312b;
          overflow-wrap: anywhere;
        }

        .requestMain p {
          margin-top: 5px;
          color: #858d89;
          font-size: 9px;
          line-height: 1.4;
        }

        .requestMain .requestDescription {
          color: #626e68;
          line-height: 1.5;
          margin-top: 9px;
          overflow-wrap: anywhere;
        }

        /* DATE AND LOCATION */
        .requestMeta {
          min-width: 0;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          gap: 5px;
        }

        .metaLabel {
          width: 100%;
          min-width: 0;
          display: grid;
          grid-template-columns: 14px minmax(0, 1fr);
          align-items: center;
          justify-content: start;
          column-gap: 5px;
          color: #8b928f;
          font-size: 8px;
          line-height: 1.3;
          margin: 0 0 3px;
        }

        .metaLabel svg {
          display: block;
          width: 13px;
          height: 13px;
          flex: none;
          margin: 0;
          justify-self: center;
          align-self: center;
        }

        .metaLabel span {
          display: block;
          min-width: 0;
          line-height: 1.3;
          white-space: normal;
        }

        .requestMeta strong,
        .requestReference strong {
          display: block;
          max-width: 100%;
          color: #25352f;
          font-size: 9px;
          font-weight: 700;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .requestMeta strong + strong {
          margin-top: 2px;
        }

        /* REFERENCE */
        .requestReference {
          min-width: 0;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          gap: 7px;
        }

        .requestReference span {
          display: block;
          color: #8b928f;
          font-size: 8px;
          line-height: 1.3;
        }

        /* VIEW REQUEST BUTTON */
        .viewRequestButton {
          width: 100%;
          min-width: 0;
          height: 44px;
          box-sizing: border-box;
          padding: 0 12px;
          justify-self: end;
          align-self: center;
          display: inline-flex;
          flex-direction: row;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: #07594b;
          color: #ffffff !important;
          border: none;
          border-radius: 7px;
          font-size: 12px;
          font-weight: 700;
          text-decoration: none !important;
          white-space: nowrap;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .viewRequestButton span {
          display: inline-block;
          line-height: 1;
        }

        .viewRequestButton svg {
          display: block;
          width: 15px;
          height: 15px;
          flex: 0 0 15px;
          margin: 0;
        }

        .viewRequestButton:hover {
          background: #06483d;
          color: #ffffff !important;
        }

        /* REJECTION OR CANCELLATION REASON */
        .requestReason {
          grid-column: 2 / -1;
          padding: 12px;
          background: #f8f9f5;
          border-left: 3px solid #d5a43a;
        }

        .requestReason strong {
          font-size: 9px;
        }

        .requestReason p {
          margin-top: 5px;
          color: #69736e;
          font-size: 10px;
          line-height: 1.5;
        }

        /* EMPTY STATE */
        .emptyState {
          padding: 55px 20px;
          text-align: center;
          background: #ffffff;
          border: 1px solid #e2e5e1;
        }

        .emptyState h2 {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 8px;
        }

        .emptyState p {
          margin: 8px 0 18px;
          color: #777f7b;
          font-size: 11px;
        }

        /* SMALL DESKTOP / TABLET */
        @media (max-width: 1250px) {
          .content {
            padding-left: 28px;
            padding-right: 28px;
          }

          .requestCard {
            grid-template-columns:
              42px
              minmax(140px, 1.4fr)
              minmax(115px, 0.9fr)
              minmax(125px, 1fr)
              minmax(100px, 0.8fr)
              165px;
            column-gap: 9px;
            padding: 18px 14px;
          }

          .viewRequestButton {
            font-size: 11px;
          }
        }

        /* TABLET */
        @media (max-width: 1050px) {
          .requestCard {
            grid-template-columns: 42px minmax(0, 1fr) minmax(130px, 1fr);
            column-gap: 14px;
            row-gap: 16px;
          }

          .requestAvatar {
            grid-row: 1;
          }

          .requestMain {
            grid-column: 2 / -1;
          }

          .requestMeta,
          .requestReference {
            grid-column: auto;
            grid-row: auto;
          }

          .viewRequestButton {
            grid-column: 2 / -1;
            justify-self: start;
            width: 180px;
          }

          .requestReason {
            grid-column: 2 / -1;
          }
        }

        /* MOBILE */
        @media (max-width: 850px) {
          .mainArea {
            margin-left: 0;
          }

          .content {
            padding: 24px 16px 50px;
          }

          .topbar {
            padding: 0 16px;
          }

          .topRight {
            gap: 14px;
          }

          .requestCard {
            grid-template-columns: 42px minmax(0, 1fr);
            gap: 14px 12px;
            padding: 16px;
          }

          .requestAvatar {
            grid-column: 1;
            grid-row: 1;
          }

          .requestMain {
            grid-column: 2;
            grid-row: 1;
          }

          .requestMeta,
          .requestReference {
            grid-column: 2;
          }

          .viewRequestButton {
            grid-column: 2;
            justify-self: start;
            width: 180px;
          }

          .requestReason {
            grid-column: 2;
          }

          .pageHeader {
            gap: 15px;
            flex-wrap: wrap;
          }
        }

        /* SMALL MOBILE */
        @media (max-width: 480px) {
          h1 {
            font-size: 26px;
          }

          .topRight {
            gap: 10px;
          }

          .topHelp span {
            display: none;
          }

          .requestCard {
            padding: 14px;
          }

          .viewRequestButton {
            width: 170px;
            height: 40px;
            font-size: 11px;
          }
        }
      `}</style>
    </main>
  );
}
