
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  ClipboardList,
  Clock3,
  CheckCircle2,
  BriefcaseBusiness,
  ArrowRight,
  ArrowUpRight,
  MessageSquare,
  Bell,
  CircleHelp,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import CustomerSidebar from "./customerSidebar";
import "./customer-dashboard.css";

type Enquiry = {
  id: string;
  serviceName: string | null;
  status: "OPEN" | "CLOSED";
  createdAt: string;
  updatedAt: string;
  lastMessageAt: string | null;
  vendorProfile: {
    id: string;
    businessName: string | null;
    location: string | null;
    user?: {
      fullName: string;
    };
  };
};

type Business = {
  id: string;
  name: string;
  businessDescription: string | null;
  businessType: string | null;
  categories: string[];
  category: string;
  description: string;
  location: string;
  image: string;
  serviceCount: number;
  serviceNames: string[];
};

type EnquiriesResponse = {
  success: boolean;
  currentUserId?: string;
  enquiries?: Enquiry[];
  message?: string;
};

type MarketplaceResponse = {
  success: boolean;
  businesses?: Business[];
  message?: string;
};

export default function CustomerDashboard() {
  const [searchService, setSearchService] = useState("");
  const [customerName] = useState("there");
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const [enquiriesResponse, marketplaceResponse] =
          await Promise.all([
            fetch("/api/enquiries", {
              method: "GET",
              cache: "no-store",
            }),
            fetch("/api/marketplace/services", {
              method: "GET",
              cache: "no-store",
            }),
          ]);

        const enquiriesData: EnquiriesResponse =
          await enquiriesResponse.json();

        const marketplaceData: MarketplaceResponse =
          await marketplaceResponse.json();

        if (!enquiriesResponse.ok || !enquiriesData.success) {
          throw new Error(
            enquiriesData.message || "Unable to load your enquiries."
          );
        }

        if (!marketplaceResponse.ok || !marketplaceData.success) {
          throw new Error(
            marketplaceData.message ||
              "Unable to load recommended businesses."
          );
        }

        if (!isMounted) return;

        setEnquiries(enquiriesData.enquiries || []);
        setBusinesses(marketplaceData.businesses || []);

        // The current enquiries endpoint returns the user ID,
        // not the customer's full name.
        // Customer name can be connected when the profile endpoint is available.
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading your dashboard."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const openEnquiries = useMemo(
    () => enquiries.filter((enquiry) => enquiry.status === "OPEN"),
    [enquiries]
  );

  const closedEnquiries = useMemo(
    () => enquiries.filter((enquiry) => enquiry.status === "CLOSED"),
    [enquiries]
  );

  const latestOpenEnquiry = openEnquiries[0] || null;

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = searchService.trim();

    window.location.href = query
      ? `/dashboard/customer/services?search=${encodeURIComponent(query)}`
      : "/dashboard/customer/services";
  };

  const firstName = customerName.split(" ")[0];

  return (
    <main
      className="customerDashboardPage"
      style={{
        minHeight: "100vh",
        background: "#f8f9f5",
        color: "#17352d",
        fontFamily: "Arial, sans-serif",
      }}
    >
            {/* TOP BAR */}
      <header
        className="customerDashboardTopbar"
        style={{
          height: "70px",
          background: "#ffffff",
          borderBottom: "1px solid #e7e9e4",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 36px",
          marginLeft: "250px",
          boxSizing: "border-box",
        }}
      >
        {/* Search */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            color: "#777",
            fontSize: "13px",
          }}
        >
          <Search size={18} strokeWidth={1.8} />
          <span>Search OjaVendor</span>
        </div>

        {/* Help and Notifications */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "26px",
            fontSize: "13px",
          }}
        >
          <Link
            href="/dashboard/customer/enquiries"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "#52635c",
              textDecoration: "none",
            }}
          >
            <CircleHelp size={18} strokeWidth={1.8} />
            <span>Help &amp; support</span>
          </Link>

          <Link
            href="/dashboard/customer/enquiries"
            aria-label="View enquiry notifications"
            title="Enquiry notifications"
            style={{
              width: "38px",
              height: "38px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#17352d",
              background: "#f5f7f4",
              borderRadius: "50%",
              textDecoration: "none",
            }}
          >
            <Bell size={19} strokeWidth={1.8} />
          </Link>
        </div>
      </header>

      {/* CUSTOMER SIDEBAR */}
      <CustomerSidebar />

      {/* CONTENT */}
      <section
        className="customerDashboardContent"
        style={{
          marginLeft: "250px",
          padding: "42px",
          boxSizing: "border-box",
        }}
      >
        {/* PAGE HEADING */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "30px",
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: "34px",
                fontWeight: 500,
                letterSpacing: "-1.5px",
              }}
            >
              Welcome back, {firstName}
            </h1>

            <p
              style={{
                margin: "8px 0 0",
                fontSize: "13px",
                color: "#777",
              }}
            >
              What would you like to get done today?
            </p>
          </div>

          <Link
            href="/dashboard/customer/services"
            style={{
              background: "#064f42",
              color: "#ffffff",
              textDecoration: "none",
              padding: "14px 20px",
              borderRadius: "5px",
              fontSize: "12px",
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: "9px",
            }}
          >
            <Search size={15} />
            Find a service
          </Link>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div
            role="alert"
            style={{
              background: "#fff0ed",
              border: "1px solid #f0c5bd",
              color: "#a33b2b",
              padding: "14px 16px",
              marginBottom: "20px",
              fontSize: "12px",
            }}
          >
            {error}
          </div>
        )}

        {/* SEARCH HERO */}
        <section
          className="customerSearchHero"
          style={{
            background: "#074d40",
            borderRadius: "6px",
            padding: "30px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "30px",
            marginBottom: "22px",
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                color: "#ffffff",
                fontSize: "24px",
                fontWeight: 500,
              }}
            >
              Find trusted help near you
            </h2>

            <p
              style={{
                margin: "8px 0 0",
                color: "#d7e4df",
                fontSize: "11px",
              }}
            >
              Search thousands of verified service providers across Nigeria.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            style={{
              width: "520px",
              background: "#ffffff",
              borderRadius: "5px",
              padding: "6px",
              display: "flex",
              alignItems: "center",
            }}
          >
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                gap: "9px",
                padding: "0 12px",
              }}
            >
              <Search size={16} color="#777" />

              <input
                value={searchService}
                onChange={(event) => setSearchService(event.target.value)}
                placeholder="What service do you need?"
                style={{
                  border: 0,
                  outline: 0,
                  width: "100%",
                  fontSize: "11px",
                }}
              />
            </div>

            <div
              style={{
                width: "1px",
                height: "34px",
                background: "#e4e4e4",
              }}
            />

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "7px",
                padding: "0 12px",
                fontSize: "11px",
                whiteSpace: "nowrap",
              }}
            >
              <MapPin size={15} color="#777" />
              Nigeria
            </div>

            <button
              type="submit"
              style={{
                border: 0,
                background: "#064f42",
                color: "#ffffff",
                borderRadius: "5px",
                padding: "12px 20px",
                fontSize: "11px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Search
            </button>
          </form>
        </section>

        {/* STATS */}
        <div
          className="customerStatsGrid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "14px",
            marginBottom: "34px",
          }}
        >
          <StatCard
            icon={ClipboardList}
            number={loading ? "—" : String(enquiries.length)}
            label="Total enquiries"
          />

          <StatCard
            icon={Clock3}
            number={loading ? "—" : String(openEnquiries.length)}
            label="Open enquiries"
          />

          <StatCard
            icon={CheckCircle2}
            number={loading ? "—" : String(closedEnquiries.length)}
            label="Closed enquiries"
          />
        </div>

        {/* LATEST OPEN ENQUIRY */}
        <section className="customerLatestEnquirySection">
          <div className="customerLatestEnquiryHeading">
            <h2>Your latest enquiry</h2>

            <Link href="/dashboard/customer/requests">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="customerLatestEnquiryEmpty">
              Loading your enquiries...
            </div>
          ) : latestOpenEnquiry ? (
            <div className="latestEnquiryCard">
              <div className="latestEnquiryMain">
                <div className="latestEnquiryAvatar">
                  {(
                    latestOpenEnquiry.vendorProfile.businessName ||
                    latestOpenEnquiry.vendorProfile.user?.fullName ||
                    "B"
                  )
                    .slice(0, 2)
                    .toUpperCase()}
                </div>

                <div className="latestEnquiryInfo">
                  <span className="latestEnquiryStatus">OPEN</span>

                  <div className="latestEnquiryService">
                    {latestOpenEnquiry.serviceName || "Service enquiry"}
                  </div>

                  <div className="latestEnquiryBusiness">
                    {latestOpenEnquiry.vendorProfile.businessName ||
                      latestOpenEnquiry.vendorProfile.user?.fullName ||
                      "Service provider"}
                    {" · "}
                    {new Date(
                      latestOpenEnquiry.createdAt
                    ).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="latestEnquiryMeta">
                <div className="latestEnquiryMetaItem">
                  <span>Location</span>
                  <strong>
                    {latestOpenEnquiry.vendorProfile.location ||
                      "Location not specified"}
                  </strong>
                </div>

                <div className="latestEnquiryMetaItem">
                  <span>Last updated</span>
                  <strong>
                    {new Date(
                      latestOpenEnquiry.updatedAt
                    ).toLocaleDateString()}
                  </strong>
                </div>
              </div>

              <Link
                href="/dashboard/customer/requests"
                className="latestEnquiryButton"
              >
                View enquiry
              </Link>
            </div>
          ) : (
            <div className="customerLatestEnquiryEmpty">
              <div className="customerLatestEnquiryEmptyIcon">
                <MessageSquare size={25} strokeWidth={1.6} />
              </div>

              <h3>No open enquiries yet</h3>

              <p>
                Find a trusted service provider and start your first enquiry.
              </p>

              <Link href="/dashboard/customer/services">
                Find a service
              </Link>
            </div>
          )}
        </section>

        {/* RECOMMENDED BUSINESSES */}
        <section>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: "18px",
                fontWeight: 600,
              }}
            >
              Recommended near you
            </h2>

            <Link
              href="/dashboard/customer/services"
              style={{
                color: "#333",
                textDecoration: "none",
                fontSize: "11px",
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
              }}
            >
              Explore all <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #e3e5e0",
                padding: "25px",
                fontSize: "12px",
                color: "#777",
              }}
            >
              Loading businesses...
            </div>
          ) : businesses.length > 0 ? (
            <div
              className="customerBusinessesGrid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "18px",
              }}
            >
              {businesses.slice(0, 4).map((business) => (
                <BusinessCard key={business.id} business={business} />
              ))}
            </div>
          ) : (
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #e3e5e0",
                padding: "28px",
                textAlign: "center",
                fontSize: "12px",
                color: "#777",
              }}
            >
              No verified businesses with active services are available yet.
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

function StatCard({
  icon: Icon,
  number,
  label,
}: {
  icon: LucideIcon;
  number: string;
  label: string;
}) {
  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e3e5e0",
        padding: "20px",
        display: "flex",
        alignItems: "center",
        gap: "16px",
      }}
    >
      <div
        style={{
          width: "40px",
          height: "40px",
          background: "#edf5f1",
          color: "#074d40",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon size={20} strokeWidth={1.8} />
      </div>

      <div>
        <div
          style={{
            fontSize: "21px",
            fontWeight: 600,
          }}
        >
          {number}
        </div>

        <div
          style={{
            fontSize: "10px",
            color: "#777",
          }}
        >
          {label}
        </div>
      </div>
    </div>
  );
}

function BusinessCard({ business }: { business: Business }) {
  const image = business.image;

  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e1e4df",
        borderRadius: "5px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          height: "160px",
          position: "relative",
          overflow: "hidden",
          background: "#edf5f1",
        }}
      >
        {image ? (
          <img
            src={image}
            alt={business.name}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#074d40",
              fontSize: "13px",
            }}
          >
            {business.name}
          </div>
        )}

        <span
          style={{
            position: "absolute",
            top: "12px",
            left: "12px",
            background: "#e4f3eb",
            color: "#21745e",
            padding: "6px 9px",
            fontSize: "8px",
            fontWeight: 700,
          }}
        >
          VERIFIED
        </span>
      </div>

      <div style={{ padding: "16px 18px 18px" }}>
        <h3
          style={{
            margin: 0,
            fontSize: "14px",
            fontWeight: 600,
          }}
        >
          {business.name}
        </h3>

        <div
          style={{
            marginTop: "8px",
            fontSize: "9px",
            color: "#21745e",
            fontWeight: 700,
          }}
        >
          {business.serviceCount}{" "}
          {business.serviceCount === 1 ? "SERVICE" : "SERVICES"} AVAILABLE
        </div>

        <p
          style={{
            margin: "12px 0 0",
            fontSize: "10px",
            color: "#777",
          }}
        >
          {business.category || business.businessType || "General services"}
        </p>

        <p
          style={{
            margin: "10px 0 16px",
            fontSize: "10px",
            color: "#777",
            display: "flex",
            alignItems: "center",
            gap: "5px",
          }}
        >
          <MapPin size={13} />
          {business.location}
        </p>

        <Link
          href={`/dashboard/customer/services/${business.id}`}
          style={{
            width: "100%",
            height: "38px",
            border: "1px solid #e0e3de",
            background: "#ffffff",
            fontSize: "10px",
            fontWeight: 600,
            color: "#17352d",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "7px",
            textDecoration: "none",
            boxSizing: "border-box",
          }}
        >
          View business
          <ArrowUpRight size={13} />
        </Link>
      </div>
    </div>
  );
}
