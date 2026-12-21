
"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "./service-edit.module.css";

type VendorService = {
  id: string;
  name: string;
  category: string;
  description: string;
  pricingModel: "STARTING_PRICE" | "FIXED_PRICE" | "QUOTE_REQUIRED";
  price: string | null;
  serviceArea: string | null;
  availability: string | null;
  additionalInfo: string | null;
  imageUrls: string[];
};

export default function EditServicePage() {
  const params = useParams();
  const router = useRouter();
  const serviceId = String(params.serviceId);

  const [service, setService] = useState<VendorService | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Plumbing");
  const [description, setDescription] = useState("");

  const [pricingModel, setPricingModel] = useState<
    "STARTING_PRICE" | "FIXED_PRICE" | "QUOTE_REQUIRED"
  >("STARTING_PRICE");

  const [price, setPrice] = useState("");
  const [serviceArea, setServiceArea] = useState("");
  const [availability, setAvailability] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load the actual service from the database.
  useEffect(() => {
    let isMounted = true;

    async function loadService() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/vendor/services/${encodeURIComponent(serviceId)}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load service.");
        }

        const item: VendorService = data.service;

        if (!isMounted) return;

        setService(item);
        setName(item.name);
        setCategory(item.category);
        setDescription(item.description);
        setPricingModel(item.pricingModel);
        setPrice(item.price ?? "");
        setServiceArea(item.serviceArea ?? "");
        setAvailability(item.availability ?? "");
        setAdditionalInfo(item.additionalInfo ?? "");
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load this service."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    if (serviceId) {
      loadService();
    }

    return () => {
      isMounted = false;
    };
  }, [serviceId]);

  // Save updated service details.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Enter a valid service name.");
      return;
    }

    if (description.trim().length < 10) {
      setError("Your service description must be at least 10 characters.");
      return;
    }

    if (pricingModel !== "QUOTE_REQUIRED") {
      const amount = Number(price);

      if (!price.trim() || !Number.isFinite(amount) || amount <= 0) {
        setError("Enter a valid price greater than zero.");
        return;
      }
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("name", name.trim());
      formData.append("category", category);
      formData.append("description", description.trim());
      formData.append("pricingModel", pricingModel);

      formData.append(
        "price",
        pricingModel === "QUOTE_REQUIRED" ? "" : price.trim()
      );

      formData.append("serviceArea", serviceArea.trim());
      formData.append("availability", availability.trim());
      formData.append("additionalInfo", additionalInfo.trim());

      // Preserve all existing images since the gallery is no longer displayed.
      formData.append(
        "existingImages",
        JSON.stringify(service?.imageUrls || [])
      );

      const response = await fetch(
        `/api/vendor/services/${encodeURIComponent(serviceId)}`,
        {
          method: "PUT",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update service.");
      }

      router.push(`/dashboard/vendor/services/${serviceId}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.editPage}>
        <div className={styles.formCard}>
          <p>Loading service details...</p>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className={styles.editPage}>
        <div className={styles.formCard}>
          <p>{error || "Service not found."}</p>

          <Link
            href="/dashboard/vendor/services"
            className={styles.cancelButton}
          >
            Back to services
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.editPage}>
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
          href={`/dashboard/vendor/services/${serviceId}`}
          className={styles.backButton}
        >
          Back to service
        </Link>
      </div>

      {/* EDIT FORM */}
      <form className={styles.formCard} onSubmit={handleSubmit}>
        {/* MAIN SERVICE IMAGE */}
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
            }}
          >
            No service image uploaded
          </div>
        )}

        {/* SERVICE INFORMATION */}
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label>Service name</label>

            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className={styles.field}>
            <label>Category</label>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              required
            >
              <option>Plumbing</option>
              <option>Electrical</option>
              <option>Carpentry</option>
              <option>Cleaning</option>
              <option>Mechanic</option>
              <option>Painting</option>
              <option>Installation</option>
              <option>Other</option>
            </select>
          </div>

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label>Description</label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
              minLength={10}
            />
          </div>

          <div className={styles.field}>
            <label>Service type</label>

            <input type="text" value="Physical" disabled />
          </div>

          <div className={styles.field}>
            <label>Pricing model</label>

            <select
              value={pricingModel}
              onChange={(event) =>
                setPricingModel(
                  event.target.value as
                    | "STARTING_PRICE"
                    | "FIXED_PRICE"
                    | "QUOTE_REQUIRED"
                )
              }
            >
              <option value="STARTING_PRICE">Starting price</option>
              <option value="FIXED_PRICE">Fixed price</option>
              <option value="QUOTE_REQUIRED">Quote required</option>
            </select>
          </div>

          {pricingModel !== "QUOTE_REQUIRED" && (
            <div className={styles.field}>
              <label>Price (₦)</label>

              <input
                type="number"
                min="1"
                step="0.01"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                required
              />
            </div>
          )}

          <div className={styles.field}>
            <label>Service area</label>

            <input
              type="text"
              value={serviceArea}
              onChange={(event) => setServiceArea(event.target.value)}
              placeholder="e.g. Lekki, Victoria Island"
            />
          </div>

          <div className={styles.field}>
            <label>Availability</label>

            <input
              type="text"
              value={availability}
              onChange={(event) => setAvailability(event.target.value)}
              placeholder="e.g. Monday - Saturday"
            />
          </div>

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label>Additional information</label>

            <textarea
              value={additionalInfo}
              onChange={(event) => setAdditionalInfo(event.target.value)}
              placeholder="Add any other helpful information about this service."
            />
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <p style={{ color: "#b42318", fontSize: "12px" }}>
            {error}
          </p>
        )}

        {/* FOOTER */}
        <div className={styles.cardFooter}>
          <Link
            href={`/dashboard/vendor/services/${serviceId}`}
            className={styles.cancelButton}
          >
            Cancel
          </Link>

          <button
            type="submit"
            className={styles.saveButton}
            disabled={saving}
          >
            {saving ? "Saving changes..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
