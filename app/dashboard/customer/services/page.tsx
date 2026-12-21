
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, MapPin, BadgeCheck, Heart } from "lucide-react";
import CustomerSidebar from "../customerSidebar";
import "./services-responsive.css";
import CustomerTopbar from "../customerTopbar";

type VendorService = {
  id: string;
  name: string;
  category: string;
  description: string;
  pricingModel: "STARTING_PRICE" | "FIXED_PRICE" | "QUOTE_REQUIRED";
  price: string | null;
  serviceArea: string | null;
  availability: string | null;
  imageUrls: string[];
};

type Business = {
  id: string;
  name: string;
  category: string;
  description: string;
  location: string;
  image: string;
  serviceCount: number;
  serviceNames: string[];
  services: VendorService[];
};

function formatPrice(service: VendorService) {
  if (service.pricingModel === "QUOTE_REQUIRED" || !service.price) {
    return "Quote required";
  }

  const amount = Number(service.price);

  if (!Number.isFinite(amount)) return "Price unavailable";

  const formatted = `₦${amount.toLocaleString("en-NG")}`;

  return service.pricingModel === "STARTING_PRICE"
    ? `From ${formatted}`
    : formatted;
}

export default function CustomerServicesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [searchService, setSearchService] = useState("");
  const [location, setLocation] = useState("");
  const [serviceType, setServiceType] = useState("All");
  const [locationFilter, setLocationFilter] = useState("All Nigeria");
  const [ratingFilter, setRatingFilter] = useState("Any rating");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [savedBusinesses, setSavedBusinesses] = useState<string[]>([]);
  const [savingBusinesses, setSavingBusinesses] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("Recommended");

  // Load marketplace businesses.
  useEffect(() => {
    let isMounted = true;

    async function loadBusinesses() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/marketplace/services", {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load marketplace businesses."
          );
        }

        if (isMounted) {
          setBusinesses(data.businesses || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading the marketplace."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadBusinesses();

    return () => {
      isMounted = false;
    };
  }, []);

  // Load saved businesses from the customer's database account.
  useEffect(() => {
    let isMounted = true;

    async function loadSavedBusinesses() {
      try {
        const response = await fetch("/api/customer/saved-businesses", {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load saved businesses."
          );
        }

        if (isMounted) {
          const savedIds = (data.businesses || []).map(
            (business: { id: string }) => business.id
          );

          setSavedBusinesses(savedIds);
        }
      } catch (error) {
        console.error("LOAD SAVED BUSINESSES ERROR:", error);
      }
    }

    loadSavedBusinesses();

    return () => {
      isMounted = false;
    };
  }, []);

  // Save or remove a business through the database API.
  const toggleSaved = async (businessId: string) => {
    if (savingBusinesses.includes(businessId)) return;

    const isSaved = savedBusinesses.includes(businessId);

    setSavingBusinesses((current) => [...current, businessId]);

    try {
      const response = await fetch("/api/customer/saved-businesses", {
        method: isSaved ? "DELETE" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vendorProfileId: businessId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to update saved business."
        );
      }

      setSavedBusinesses((current) => {
        if (isSaved) {
          return current.filter((id) => id !== businessId);
        }

        return current.includes(businessId)
          ? current
          : [...current, businessId];
      });
    } catch (error) {
      console.error("TOGGLE SAVED BUSINESS ERROR:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSavingBusinesses((current) =>
        current.filter((id) => id !== businessId)
      );
    }
  };

  // Build available location options from actual vendor locations
  // and service areas returned by the marketplace API.
  const locationOptions = useMemo(() => {
    const locations = businesses.flatMap((business) => [
      business.location,
      ...business.services.map((service) => service.serviceArea || ""),
    ]);

    return Array.from(
      new Set(
        locations
          .map((item) => item.trim())
          .filter(Boolean)
      )
    ).sort((a, b) => a.localeCompare(b));
  }, [businesses]);

  // Filter and sort businesses.
  const filteredBusinesses = useMemo(() => {
    const search = searchService.trim().toLowerCase();
    const selectedLocation = location.trim().toLowerCase();
    const selectedFilter = locationFilter.trim().toLowerCase();

    let results = businesses.filter((business) => {
      const businessLocation = (business.location || "").toLowerCase();

      const serviceText = business.services
        .map(
          (service) =>
            `${service.name} ${service.category} ${service.description}`
        )
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !search ||
        business.name.toLowerCase().includes(search) ||
        business.category.toLowerCase().includes(search) ||
        business.description.toLowerCase().includes(search) ||
        serviceText.includes(search);

      // Virtual services are not currently supported by OjaVendor.
      const matchesType =
        serviceType === "All" || serviceType === "Physical";

      // Match both the business location and its service areas.
      const matchesLocation =
        locationFilter === "All Nigeria" ||
        businessLocation.includes(selectedFilter) ||
        business.services.some((service) =>
          (service.serviceArea || "")
            .toLowerCase()
            .includes(selectedFilter)
        );

      // The main search location field also checks vendor service areas.
      const matchesSearchLocation =
        !selectedLocation ||
        businessLocation.includes(selectedLocation) ||
        business.services.some((service) =>
          (service.serviceArea || "")
            .toLowerCase()
            .includes(selectedLocation)
        );

      // Ratings are not yet available in the database.
      const matchesRating = ratingFilter === "Any rating";

      // The marketplace API already returns approved vendors only.
      const matchesVerified = verifiedOnly ? true : true;

      return (
        matchesSearch &&
        matchesType &&
        matchesLocation &&
        matchesSearchLocation &&
        matchesRating &&
        matchesVerified
      );
    });

    if (sortBy === "Most reviewed") {
      results = [...results].sort(
        (a, b) => b.serviceCount - a.serviceCount
      );
    }

    return results;
  }, [
    businesses,
    searchService,
    location,
    serviceType,
    locationFilter,
    ratingFilter,
    verifiedOnly,
    sortBy,
  ]);

  const getBusinessLink = (business: Business) =>
    `/dashboard/customer/services/${encodeURIComponent(business.id)}`;

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f8f9f5",
        color: "#17352d",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <CustomerSidebar />

      <div
        style={{
          marginLeft: "250px",
          minHeight: "100vh",
        }}
      >
        {/* SHARED CUSTOMER TOP BAR */}
<CustomerTopbar />

        {/* PAGE CONTENT */}
        <section
          style={{
            padding: "105px 42px 60px",
            maxWidth: "1400px",
            margin: "0 auto",
            boxSizing: "border-box",
          }}
        >
          {/* PAGE HEADING */}
          <div style={{ marginBottom: "32px" }}>
            <div
              style={{
                color: "#b08a00",
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "2px",
                marginBottom: "8px",
              }}
            >
              MARKETPLACE
            </div>

            <h1
              style={{
                margin: 0,
                fontSize: "30px",
                lineHeight: 1.15,
                fontWeight: 500,
                letterSpacing: "-1px",
                color: "#17352d",
              }}
            >
              Find a service provider
            </h1>

            <p
              style={{
                margin: "10px 0 0",
                color: "#777",
                fontSize: "13px",
              }}
            >
              Compare trusted businesses, services and availability.
            </p>
          </div>

          {/* SEARCH BAR */}
          <div
            style={{
              minHeight: "66px",
              background: "#ffffff",
              border: "1px solid #dfe3df",
              display: "flex",
              alignItems: "center",
              marginBottom: "25px",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                flex: 1,
                minHeight: "64px",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "0 25px",
                boxSizing: "border-box",
              }}
            >
              <Search size={21} color="#17352d" strokeWidth={1.8} />

              <input
                type="text"
                value={searchService}
                onChange={(event) => setSearchService(event.target.value)}
                placeholder={'Try "plumber" or "logo designer"'}
                style={{
                  width: "100%",
                  border: 0,
                  outline: "none",
                  fontSize: "12px",
                  color: "#17352d",
                  background: "transparent",
                }}
              />
            </div>

            {/* LOCATION */}
            <div
              style={{
                width: "280px",
                height: "42px",
                borderLeft: "1px solid #dfe3df",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "0 20px",
                boxSizing: "border-box",
                color: "#777",
                fontSize: "12px",
              }}
            >
              <MapPin size={18} color="#17352d" strokeWidth={1.8} />

              <input
                type="text"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Enter city, state or area"
                style={{
                  border: 0,
                  outline: "none",
                  width: "100%",
                  fontSize: "12px",
                  color: "#777",
                  background: "transparent",
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setSearchService(searchService.trim());
                setLocation(location.trim());
              }}
              style={{
                marginRight: "12px",
                width: "80px",
                height: "44px",
                border: 0,
                borderRadius: "5px",
                background: "#075646",
                color: "#ffffff",
                fontSize: "11px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Search
            </button>
          </div>

          {/* RESULTS AREA */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "215px minmax(0, 1fr)",
              gap: "26px",
              alignItems: "start",
            }}
          >
            {/* FILTERS */}
            <aside
              style={{
                background: "#ffffff",
                border: "1px solid #dfe3df",
                padding: "22px 20px",
                boxSizing: "border-box",
              }}
            >
              <h2
                style={{
                  margin: "0 0 30px",
                  fontSize: "15px",
                  fontWeight: 600,
                  color: "#17352d",
                }}
              >
                Filter results
              </h2>

              {/* SERVICE TYPE */}
              <div style={{ marginBottom: "25px" }}>
                <div
                  style={{
                    fontSize: "10px",
                    fontWeight: 700,
                    marginBottom: "10px",
                  }}
                >
                  Service type
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    border: "1px solid #d9ddd9",
                  }}
                >
                  {["All", "Physical", "Virtual"].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setServiceType(type)}
                      style={{
                        height: "32px",
                        border: 0,
                        borderRight:
                          type !== "Virtual"
                            ? "1px solid #d9ddd9"
                            : "none",
                        background:
                          serviceType === type ? "#075646" : "#ffffff",
                        color: serviceType === type ? "#ffffff" : "#555",
                        fontSize: "9px",
                        cursor: "pointer",
                      }}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* LOCATION */}
              <div style={{ marginBottom: "25px" }}>
                <div
                  style={{
                    fontSize: "10px",
                    fontWeight: 700,
                    marginBottom: "10px",
                  }}
                >
                  Location
                </div>

                <select
                  value={locationFilter}
                  onChange={(event) => setLocationFilter(event.target.value)}
                  style={{
                    width: "100%",
                    height: "38px",
                    border: "1px solid #d9ddd9",
                    background: "#ffffff",
                    padding: "0 10px",
                    fontSize: "10px",
                    color: "#555",
                    outline: "none",
                  }}
                >
                  <option value="All Nigeria">All Nigeria</option>

                  {locationOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* RATING */}
              <div style={{ marginBottom: "25px" }}>
                <div
                  style={{
                    fontSize: "10px",
                    fontWeight: 700,
                    marginBottom: "10px",
                  }}
                >
                  Minimum rating
                </div>

                <select
                  value={ratingFilter}
                  onChange={(event) => setRatingFilter(event.target.value)}
                  style={{
                    width: "100%",
                    height: "38px",
                    border: "1px solid #d9ddd9",
                    background: "#ffffff",
                    padding: "0 10px",
                    fontSize: "10px",
                    color: "#555",
                    outline: "none",
                  }}
                >
                  <option>Any rating</option>
                  <option disabled>4.5+ rating (reviews coming soon)</option>
                  <option disabled>4.0+ rating (reviews coming soon)</option>
                </select>
              </div>

              {/* VERIFIED */}
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "10px",
                  color: "#555",
                  cursor: "pointer",
                  marginBottom: "24px",
                }}
              >
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(event) => setVerifiedOnly(event.target.checked)}
                  style={{
                    width: "14px",
                    height: "14px",
                    margin: 0,
                  }}
                />
                Verified businesses only
              </label>

              <button
                type="button"
                onClick={() => {
                  setServiceType("All");
                  setLocationFilter("All Nigeria");
                  setRatingFilter("Any rating");
                  setVerifiedOnly(false);
                  setSearchService("");
                  setLocation("");
                  setSortBy("Recommended");
                }}
                style={{
                  border: 0,
                  padding: 0,
                  background: "transparent",
                  color: "#17483d",
                  textDecoration: "underline",
                  fontSize: "10px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Clear all filters
              </button>
            </aside>

            {/* PROVIDER RESULTS */}
            <div>
              {/* RESULTS HEADER */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "12px",
                }}
              >
                <div style={{ fontSize: "10px", color: "#555" }}>
                  <strong style={{ color: "#17352d" }}>
                    {loading ? "..." : filteredBusinesses.length}
                  </strong>{" "}
                  providers for your search
                </div>

                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  style={{
                    width: "140px",
                    height: "38px",
                    border: "1px solid #dfe3df",
                    background: "#ffffff",
                    padding: "0 10px",
                    fontSize: "10px",
                    color: "#555",
                    outline: "none",
                  }}
                >
                  <option>Recommended</option>
                  <option>Highest rated</option>
                  <option>Most reviewed</option>
                </select>
              </div>

              {/* CARDS */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                {loading && (
                  <div
                    style={{
                      background: "#ffffff",
                      border: "1px solid #dfe3df",
                      padding: "35px 20px",
                      textAlign: "center",
                      color: "#777",
                      fontSize: "12px",
                    }}
                  >
                    Loading service providers...
                  </div>
                )}

                {!loading && error && (
                  <div
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e8caca",
                      padding: "35px 20px",
                      textAlign: "center",
                      color: "#a33",
                      fontSize: "12px",
                    }}
                  >
                    {error}
                    <div style={{ marginTop: "12px" }}>
                      <button
                        type="button"
                        onClick={() => window.location.reload()}
                        style={{
                          border: 0,
                          background: "#075646",
                          color: "#fff",
                          padding: "10px 18px",
                          cursor: "pointer",
                        }}
                      >
                        Try again
                      </button>
                    </div>
                  </div>
                )}

                {!loading &&
                  !error &&
                  filteredBusinesses.map((business) => (
                    <div
                      key={business.id}
                      style={{
                        background: "#ffffff",
                        border: "1px solid #dfe3df",
                        minHeight: "174px",
                        padding: "12px",
                        display: "flex",
                        gap: "16px",
                        boxSizing: "border-box",
                      }}
                    >
                      {/* IMAGE */}
                      <Link
                        href={getBusinessLink(business)}
                        style={{
                          width: "142px",
                          height: "142px",
                          flexShrink: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          overflow: "hidden",
                          background: "#eef2ed",
                          color: "#075646",
                          textDecoration: "none",
                          fontSize: "12px",
                        }}
                      >
                        {business.image ? (
                          <img
                            src={business.image}
                            alt={business.name}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              display: "block",
                            }}
                          />
                        ) : (
                          <span>No image available</span>
                        )}
                      </Link>

                      {/* INFORMATION */}
                      <div
                        style={{
                          flex: 1,
                          minWidth: 0,
                          padding: "2px 0",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              color: "#267760",
                              fontSize: "9px",
                              fontWeight: 700,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                          >
                            <BadgeCheck size={13} />
                            VERIFIED
                          </span>
                        </div>

                        <Link
                          href={getBusinessLink(business)}
                          style={{
                            textDecoration: "none",
                            color: "#17352d",
                          }}
                        >
                          <h3
                            style={{
                              margin: "0 0 7px",
                              fontSize: "18px",
                              fontWeight: 500,
                            }}
                          >
                            {business.name}
                          </h3>
                        </Link>

                        <p
                          style={{
                            margin: "0 0 8px",
                            color: "#777",
                            fontSize: "10px",
                          }}
                        >
                          {business.category}
                        </p>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "18px",
                            flexWrap: "wrap",
                            color: "#777",
                            fontSize: "9px",
                            marginBottom: "9px",
                          }}
                        >
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "5px",
                            }}
                          >
                            <MapPin size={13} />
                            {business.location}
                          </span>

                          <span>
                            {business.serviceCount}{" "}
                            {business.serviceCount === 1
                              ? "service"
                              : "services"}
                          </span>
                        </div>

                        <p
                          style={{
                            color: "#777",
                            fontSize: "10px",
                            lineHeight: 1.5,
                            margin: "0 0 8px",
                          }}
                        >
                          {business.description}
                        </p>

                        <div
                          style={{
                            color: "#555",
                            fontSize: "9px",
                            lineHeight: 1.7,
                          }}
                        >
                          {business.services.slice(0, 3).map((service) => (
                            <div key={service.id}>
                              <strong style={{ color: "#17352d" }}>
                                {service.name}
                              </strong>
                              {" — "}
                              {formatPrice(service)}
                            </div>
                          ))}

                          {business.serviceCount > 3 && (
                            <span>
                              +{business.serviceCount - 3} more services
                            </span>
                          )}
                        </div>
                      </div>

                      {/* ACTIONS */}
                      <div
                        style={{
                          width: "130px",
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "flex-end",
                          gap: "8px",
                          paddingTop: "1px",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => toggleSaved(business.id)}
                          disabled={savingBusinesses.includes(business.id)}
                          style={{
                            width: "40px",
                            height: "40px",
                            border: "1px solid #dfe3df",
                            background: "#ffffff",
                            color: savedBusinesses.includes(business.id)
                              ? "#075646"
                              : "#17352d",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: savingBusinesses.includes(business.id)
                              ? "not-allowed"
                              : "pointer",
                            opacity: savingBusinesses.includes(business.id)
                              ? 0.5
                              : 1,
                          }}
                          aria-label={
                            savedBusinesses.includes(business.id)
                              ? `Remove ${business.name} from saved businesses`
                              : `Save ${business.name}`
                          }
                        >
                          <Heart
                            size={17}
                            fill={
                              savedBusinesses.includes(business.id)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>

                        <Link
                          href={getBusinessLink(business)}
                          style={{
                            width: "92px",
                            height: "40px",
                            border: "1px solid #dfe3df",
                            background: "#ffffff",
                            color: "#17352d",
                            textDecoration: "none",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "10px",
                            boxSizing: "border-box",
                          }}
                        >
                          View profile
                        </Link>
                      </div>
                    </div>
                  ))}

                {!loading && !error && filteredBusinesses.length === 0 && (
                  <div
                    style={{
                      background: "#ffffff",
                      border: "1px solid #dfe3df",
                      padding: "50px 20px",
                      textAlign: "center",
                      color: "#777",
                      fontSize: "12px",
                    }}
                  >
                    {businesses.length === 0
                      ? "No approved businesses with active services are available yet."
                      : "No service providers match your search."}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
