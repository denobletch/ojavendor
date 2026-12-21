
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import styles from "./service-detail.module.css";

type VendorService = {
  id: string;
  name: string;
  category: string;
  description: string;
  pricingModel: "STARTING_PRICE" | "FIXED_PRICE" | "QUOTE_REQUIRED";
  price: string | number | null;
  serviceArea: string | null;
  availability: string | null;
  additionalInfo: string | null;
  imageUrls: string[];
  status: "ACTIVE" | "INACTIVE";
};

function formatPrice(service: VendorService) {
  if (service.pricingModel === "QUOTE_REQUIRED" || service.price === null) {
    return "Quote required";
  }

  const amount = Number(service.price);

  if (!Number.isFinite(amount)) return "Price unavailable";

  const formatted = `₦${amount.toLocaleString("en-NG")}`;

  return service.pricingModel === "STARTING_PRICE"
    ? `From ${formatted}`
    : formatted;
}

export default function ServiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const serviceId = String(params.serviceId);

  const [service, setService] = useState<VendorService | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadService() {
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

        const foundService = (data.services || []).find(
          (item: VendorService) => item.id === serviceId
        );

        if (!foundService) {
          throw new Error("Service not found.");
        }

        if (isMounted) setService(foundService);
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load service details."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadService();

    return () => {
      isMounted = false;
    };
  }, [serviceId]);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to remove "${service?.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      const response = await fetch(
        `/api/vendor/services/${encodeURIComponent(serviceId)}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove this service.");
      }

      router.push("/dashboard/vendor/services");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while removing this service."
      );
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className={styles.detailPage}>
        <div className={styles.serviceCard}>
          <p>Loading service details...</p>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className={styles.detailPage}>
        <div className={styles.pageHeader}>
          <div>
            <h1>Service details</h1>
            <p>Unable to display this service.</p>
          </div>

          <Link
            href="/dashboard/vendor/services"
            className={styles.backButton}
          >
            Back to services
          </Link>
        </div>

        <div className={styles.serviceCard}>
          <p style={{ color: "#b42318", fontSize: "13px" }}>
            {error || "Service not found."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.detailPage}>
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
          <h1>{service.name}</h1>
          <p>{service.category} · Physical</p>
        </div>

        <Link
          href="/dashboard/vendor/services"
          className={styles.backButton}
        >
          Back to services
        </Link>
      </div>

      {/* SERVICE CARD */}
      <div className={styles.serviceCard}>
        {service.imageUrls.length > 0 ? (
          <img
            src={service.imageUrls[0]}
            alt={service.name}
            className={styles.serviceImage}
          />
        ) : (
          <div
            className={styles.serviceImage}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#f1f3ef",
              color: "#777",
              fontSize: "13px",
            }}
          >
            No service image uploaded
          </div>
        )}

        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label>Service name</label>
            <div className={styles.fieldValue}>{service.name}</div>
          </div>

          <div className={styles.field}>
            <label>Category</label>
            <div className={styles.fieldValue}>{service.category}</div>
          </div>

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label>Description</label>
            <div className={styles.descriptionValue}>
              {service.description}
            </div>
          </div>

          <div className={styles.field}>
            <label>Service type</label>
            <div className={styles.fieldValue}>Physical</div>
          </div>

          <div className={styles.field}>
            <label>Price</label>
            <div className={styles.fieldValue}>
              {formatPrice(service)}
            </div>
          </div>

          <div className={styles.field}>
            <label>Service area</label>
            <div className={styles.fieldValue}>
              {service.serviceArea || "Not specified"}
            </div>
          </div>

          <div className={styles.field}>
            <label>Availability</label>
            <div className={styles.fieldValue}>
              {service.availability || "Not specified"}
            </div>
          </div>

          {service.additionalInfo && (
            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label>Additional information</label>
              <div className={styles.descriptionValue}>
                {service.additionalInfo}
              </div>
            </div>
          )}

          <div className={styles.field}>
            <label>Service status</label>
            <div className={styles.fieldValue}>{service.status}</div>
          </div>
        </div>

        {error && (
          <p style={{ color: "#b42318", fontSize: "12px" }}>
            {error}
          </p>
        )}

        {/* ACTIONS */}
        <div className={styles.cardFooter}>
          <button
            type="button"
            className={styles.removeButton}
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? "Removing..." : "Remove service"}
          </button>

          <Link
            href={`/dashboard/vendor/services/${serviceId}/edit`}
            className={styles.editButton}
          >
            Edit service
          </Link>
        </div>
      </div>
    </div>
  );
}
