
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./admin.module.css";

type Vendor = {
  id: string;
  businessName: string | null;
  businessType: string | null;
  location: string | null;
  services: string[];
  verificationStatus: string;
  createdAt: string;
  user: {
    fullName: string;
    email: string;
    phone: string | null;
    status: string;
  };
  documents: {
    id: string;
    documentType: string;
    fileName: string;
    reviewStatus: string;
    fileSize: number | null;
  }[];
};

type DashboardStats = {
  totalVendors: number;
  activeVendors: number;
  pendingReviews: number;
  approvedVendors: number;
  rejectedVendors: number;
  notSubmitted: number;
};

type VendorTab = "ALL" | "PENDING" | "APPROVED" | "REJECTED";

const emptyStats: DashboardStats = {
  totalVendors: 0,
  activeVendors: 0,
  pendingReviews: 0,
  approvedVendors: 0,
  rejectedVendors: 0,
  notSubmitted: 0,
};

export default function AdminDashboard() {
  const router = useRouter();

  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [stats, setStats] = useState<DashboardStats>(emptyStats);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<VendorTab>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadVendors = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/vendors", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load dashboard data."
        );
      }

      setVendors(data.vendors || []);
      setStats(data.stats || emptyStats);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  const tabCounts: Record<VendorTab, number> = {
    ALL: stats.totalVendors,
    PENDING: stats.pendingReviews,
    APPROVED: stats.approvedVendors,
    REJECTED: stats.rejectedVendors,
  };

  const filteredVendors = useMemo(() => {
    const query = search.trim().toLowerCase();

    return vendors.filter((vendor) => {
      const matchesTab =
        activeTab === "ALL" ||
        vendor.verificationStatus === activeTab;

      const matchesSearch =
        !query ||
        [
          vendor.businessName,
          vendor.businessType,
          vendor.location,
          vendor.user.fullName,
          vendor.user.email,
        ].some((value) =>
          value?.toLowerCase().includes(query)
        );

      return matchesTab && matchesSearch;
    });
  }, [vendors, search, activeTab]);

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  const statistics = [
    {
      label: "Total Vendors",
      value: stats.totalVendors,
      description: "All registered businesses",
      accent: "green",
    },
    {
      label: "Active Vendors",
      value: stats.activeVendors,
      description: "Accounts currently active",
      accent: "blue",
    },
    {
      label: "Pending Reviews",
      value: stats.pendingReviews,
      description: "Awaiting verification",
      accent: "yellow",
    },
    {
      label: "Approved Vendors",
      value: stats.approvedVendors,
      description: "Successfully verified",
      accent: "green",
    },
    {
      label: "Rejected Vendors",
      value: stats.rejectedVendors,
      description: "Verification rejected",
      accent: "red",
    },
  ];

  const tabs: {
    id: VendorTab;
    label: string;
  }[] = [
    { id: "ALL", label: "All Vendors" },
    { id: "PENDING", label: "Pending" },
    { id: "APPROVED", label: "Approved" },
    { id: "REJECTED", label: "Rejected" },
  ];

  const activeTabLabel =
    tabs.find((tab) => tab.id === activeTab)?.label || "All Vendors";

  return (
    <main className={styles.dashboard}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <p className={styles.eyebrow}>ADMINISTRATION</p>
          <h1>Dashboard overview</h1>
          <p>
            Monitor your marketplace, manage vendors and review verification
            submissions.
          </p>
        </div>

        <button
          type="button"
          onClick={loadVendors}
          disabled={loading}
          className={styles.refreshButton}
        >
          <span className={styles.refreshIcon}>↻</span>
          {loading ? "Refreshing..." : "Refresh data"}
        </button>
      </header>

      {/* Statistics */}
      <section className={styles.statsSection}>
        <div className={styles.sectionIntro}>
          <div>
            <h2>Marketplace overview</h2>
            <p>Your vendor registration and verification statistics.</p>
          </div>
        </div>

        <div className={styles.stats}>
          {statistics.map((item) => (
            <article
              key={item.label}
              className={`${styles.statCard} ${styles[item.accent]}`}
            >
              <div className={styles.statTop}>
                <span>{item.label}</span>
                <span className={styles.statIndicator} />
              </div>

              <strong>
                {loading ? "—" : item.value.toLocaleString("en-NG")}
              </strong>

              <small>{item.description}</small>
            </article>
          ))}
        </div>
      </section>

      {/* Verification overview */}
      <section className={styles.overviewPanel}>
        <div className={styles.overviewHeading}>
          <div>
            <p className={styles.panelEyebrow}>VERIFICATION CENTRE</p>
            <h2>Vendor applications</h2>
            <p>
              Review business information and verify submitted vendor
              documents.
            </p>
          </div>

          <div className={styles.pendingBadge}>
            <span />
            {stats.pendingReviews.toLocaleString("en-NG")} Pending
          </div>
        </div>

        <div className={styles.queueSummary}>
          <div>
            <span className={styles.queueNumber}>
              {loading ? "—" : stats.pendingReviews}
            </span>
            <span className={styles.queueLabel}>
              Applications awaiting review
            </span>
          </div>

          <div className={styles.queueDivider} />

          <div>
            <span className={styles.queueNumber}>
              {loading ? "—" : vendors.length}
            </span>
            <span className={styles.queueLabel}>
              Applications currently listed
            </span>
          </div>

          <div className={styles.queueDivider} />

          <div>
            <span className={styles.queueNumber}>
              {loading
                ? "—"
                : vendors.filter((vendor) => vendor.documents.length > 0)
                    .length}
            </span>
            <span className={styles.queueLabel}>
              Applications with documents
            </span>
          </div>
        </div>
      </section>

      {/* Vendor management */}
      <section className={styles.content}>
        <div className={styles.contentHeader}>
          <div>
            <p className={styles.panelEyebrow}>VENDOR MANAGEMENT</p>
            <h2>{activeTabLabel}</h2>
            <p>
              Manage vendor accounts and access their verification details.
            </p>
          </div>

          <span className={styles.recordCount}>
            {loading ? "Loading..." : `${filteredVendors.length} records`}
          </span>
        </div>

        {/* Status tabs */}
        <div
          role="tablist"
          aria-label="Filter vendors by verification status"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: "14px",
            width: "100%",
            padding: "0 24px 18px",
            marginBottom: "22px",
            borderBottom: "1px solid #e5e7eb",
            boxSizing: "border-box",
          }}
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  width: "100%",
                  minWidth: 0,
                  padding: "15px 12px",
                  borderRadius: "10px",
                  border: selected
                    ? "1px solid #176b45"
                    : "1px solid #e2ebe5",
                  background: selected ? "#e3f1e9" : "#f5f8f5",
                  color: selected ? "#176b45" : "#53645a",
                  fontWeight: selected ? 700 : 500,
                  fontSize: "15px",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  boxSizing: "border-box",
                }}
              >
                {tab.label}

                <span
                  style={{
                    minWidth: "25px",
                    height: "25px",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "50%",
                    padding: "0 6px",
                    background: selected ? "#176b45" : "#e8eeea",
                    color: selected ? "#ffffff" : "#53645a",
                    fontSize: "12px",
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {loading ? "—" : tabCounts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <span className={styles.searchIcon}>⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search business, owner or email..."
              aria-label="Search vendor applications"
            />
          </div>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => setSearch("")}
          >
            Clear search
          </button>
        </div>

        {loading && (
          <div className={styles.message}>
            Loading vendor applications...
          </div>
        )}

        {error && (
          <div className={styles.error}>
            <p>{error}</p>
            <button type="button" onClick={loadVendors}>
              Try again
            </button>
          </div>
        )}

        {!loading && !error && filteredVendors.length === 0 && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>⌕</div>
            <h3>
              {search
                ? "No matching vendors found"
                : `No ${activeTabLabel.toLowerCase()} found`}
            </h3>
            <p>
              {search
                ? "Try another business name, owner name or email."
                : "Vendor applications matching this status will appear here."}
            </p>
          </div>
        )}

        {!loading && !error && filteredVendors.length > 0 && (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Business information</th>
                  <th>Business owner</th>
                  <th>Location</th>
                  <th>Documents</th>
                  <th>Date submitted</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredVendors.map((vendor) => (
                  <tr key={vendor.id}>
                    <td>
                      <div className={styles.businessCell}>
                        <strong>
                          {vendor.businessName || "Business not provided"}
                        </strong>
                        <small>
                          {vendor.businessType || "Not specified"}
                        </small>
                      </div>
                    </td>

                    <td>
                      <div className={styles.ownerCell}>
                        <strong>{vendor.user.fullName}</strong>
                        <small>{vendor.user.email}</small>
                      </div>
                    </td>

                    <td>{vendor.location || "Not provided"}</td>

                    <td>
                      <span className={styles.documentCount}>
                        {vendor.documents.length} submitted
                      </span>
                    </td>

                    <td>{formatDate(vendor.createdAt)}</td>

                    <td>
                      <span
                        className={`${styles.status} ${
                          styles[vendor.verificationStatus.toLowerCase()] || ""
                        }`}
                      >
                        <span />
                        {vendor.verificationStatus.replace("_", " ")}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className={styles.viewButton}
                        onClick={() =>
                          router.push(
                            `/dashboard/admin/vendors/${vendor.id}`
                          )
                        }
                      >
                        Review application <span>→</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className={styles.tableFooter}>
          <span>
            Showing {loading ? 0 : filteredVendors.length} of{" "}
            {loading ? 0 : vendors.length} vendors
          </span>
        </div>
      </section>
    </main>
  );
}
