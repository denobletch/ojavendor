
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./services.module.css";

type VendorService = {
  id: string;
  name: string;
  category: string;
  description: string;
  pricingModel: "STARTING_PRICE" | "FIXED_PRICE" | "QUOTE_REQUIRED";
  price: string | number | null;
  serviceArea: string | null;
  availability: string | null;
  status: "ACTIVE" | "INACTIVE";
  imageUrls: string[];
  createdAt: string;
};

function formatPrice(service: VendorService) {
  if (service.pricingModel === "QUOTE_REQUIRED" || service.price === null) {
    return "Quote required";
  }

  const amount = Number(service.price);

  if (!Number.isFinite(amount)) {
    return "Price unavailable";
  }

  const formatted = `₦${amount.toLocaleString("en-NG")}`;

  return service.pricingModel === "STARTING_PRICE"
    ? `From ${formatted}`
    : formatted;
}

export default function ServicesPage() {
  const [services, setServices] = useState<VendorService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadServices() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/vendor/services", {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load your services.");
        }

        if (isMounted) {
          setServices(data.services || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading your services."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadServices();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className={styles.servicesPage}>
      {/* REQUEST STATUS */}
      <div className={styles.requestBanner}>
        <div className={styles.requestInfo}>
          <span className={styles.statusDot}></span>

          <div>
            <strong>Accepting new requests</strong>
            <span>
              Customers can currently send your business new service requests.
            </span>
          </div>
        </div>

        <div className={styles.toggle}>
          <span></span>
        </div>
      </div>

      {/* PAGE HEADER */}
      <div className={styles.pageHeader}>
        <div>
          <h1>Services</h1>
          <p>Describe what you offer and set helpful pricing guidance.</p>
        </div>

        <Link
          href="/dashboard/vendor/services/add"
          className={styles.addButton}
        >
          Add service
        </Link>
      </div>

      {/* SERVICES TABLE */}
      <div className={styles.tableWrapper}>
        <div className={styles.tableHeader}>
          <span>Service</span>
          <span>Service area</span>
          <span>Price</span>
          <span>Status</span>
          <span></span>
        </div>

        {loading && (
          <div className={styles.serviceRow}>
            <div className={styles.serviceInfo}>
              <strong>Loading services...</strong>
              <span>Please wait while we retrieve your services.</span>
            </div>
          </div>
        )}

        {!loading && error && (
          <div className={styles.serviceRow}>
            <div className={styles.serviceInfo}>
              <strong>Unable to load services</strong>
              <span>{error}</span>
            </div>
          </div>
        )}

        {!loading && !error && services.length === 0 && (
          <div className={styles.serviceRow}>
            <div className={styles.serviceInfo}>
              <strong>No services added yet</strong>
              <span>
                Add your first service to start showcasing what your business
                offers.
              </span>
            </div>

            <Link
              href="/dashboard/vendor/services/add"
              className={styles.viewLink}
            >
              Add service
            </Link>
          </div>
        )}

        {!loading &&
          !error &&
          services.map((service) => (
            <div className={styles.serviceRow} key={service.id}>
              <div className={styles.serviceInfo}>
                <strong>{service.name}</strong>
                <span>{service.description}</span>
              </div>

              <div>{service.serviceArea || "Not specified"}</div>

              <div>{formatPrice(service)}</div>

              <div>
                <span
                  className={
                    service.status === "ACTIVE"
                      ? styles.activeStatus
                      : styles.inactiveStatus || styles.activeStatus
                  }
                >
                  {service.status}
                </span>
              </div>

              <Link
                href={`/dashboard/vendor/services/${service.id}`}
                className={styles.viewLink}
              >
                View
              </Link>
            </div>
          ))}
      </div>
    </div>
  );
}
