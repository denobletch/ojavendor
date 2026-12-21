
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChangeEvent,
  FormEvent,
  useState,
} from "react";
import styles from "./add-service.module.css";

type SelectedImage = {
  file: File;
  preview: string;
};

type PricingModel =
  | "STARTING_PRICE"
  | "FIXED_PRICE"
  | "QUOTE_REQUIRED";

export default function AddServicePage() {
  const router = useRouter();

  const [images, setImages] = useState<SelectedImage[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Plumbing");
  const [description, setDescription] = useState("");
  const [pricingModel, setPricingModel] =
    useState<PricingModel>("STARTING_PRICE");
  const [price, setPrice] = useState("");
  const [serviceArea, setServiceArea] = useState("");
  const [availability, setAvailability] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleImageUpload = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    const remainingSlots = 8 - images.length;

    if (remainingSlots <= 0) {
      setError("You can upload a maximum of 8 images.");
      event.target.value = "";
      return;
    }

    const selectedFiles = files.slice(0, remainingSlots);

    const invalidFile = selectedFiles.find(
      (file) =>
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    );

    if (invalidFile) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    const oversizedFile = selectedFiles.find(
      (file) => file.size > 5 * 1024 * 1024
    );

    if (oversizedFile) {
      setError("Each image must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    const newImages = selectedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((current) => [...current, ...newImages]);
    setError("");
    event.target.value = "";
  };

  const removeImage = (index: number) => {
    setImages((current) => {
      const imageToRemove = current[index];

      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.preview);
      }

      return current.filter(
        (_, imageIndex) => imageIndex !== index
      );
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Please enter a valid service name.");
      return;
    }

    if (description.trim().length < 10) {
      setError("Please provide a description of at least 10 characters.");
      return;
    }

    if (
      pricingModel !== "QUOTE_REQUIRED" &&
      (!price || !Number.isFinite(Number(price)) || Number(price) <= 0)
    ) {
      setError("Please enter a valid service price.");
      return;
    }

    if (
      pricingModel === "QUOTE_REQUIRED" &&
      price.trim() !== ""
    ) {
      setError("Remove the price when selecting Quote required.");
      return;
    }

    const formData = new FormData();

    formData.append("name", name.trim());
    formData.append("category", category);
    formData.append("description", description.trim());
    formData.append("pricingModel", pricingModel);
    formData.append("serviceArea", serviceArea.trim());
    formData.append("availability", availability.trim());
    formData.append("additionalInfo", additionalInfo.trim());

    if (pricingModel !== "QUOTE_REQUIRED") {
      formData.append("price", price);
    }

    images.forEach((image) => {
      formData.append("images", image.file);
    });

    try {
      setLoading(true);

      const response = await fetch("/api/vendor/services", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(
          result.message || "Unable to save your service. Please try again."
        );
        return;
      }

      setSuccess("Your service has been added successfully.");

      images.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });

      setTimeout(() => {
        router.push("/dashboard/vendor/services");
        router.refresh();
      }, 1000);
    } catch (err) {
      console.error("Add service error:", err);
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.addPage}>
      {/* REQUEST STATUS */}
      <div className={styles.requestBanner}>
        <div className={styles.requestInfo}>
          <span className={styles.statusDot}></span>

          <div>
            <strong>Manage your service requests</strong>

            <span>
              Keep your services updated so customers can find and contact you.
            </span>
          </div>
        </div>
      </div>

      {/* PAGE HEADER */}
      <div className={styles.pageHeader}>
        <div>
          <h1>Add a service</h1>

          <p>
            Give customers enough information to understand and request this
            service.
          </p>
        </div>
      </div>

      {/* FORM */}
      <form className={styles.formCard} onSubmit={handleSubmit}>
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label htmlFor="service-name">Service name</label>

            <input
              id="service-name"
              type="text"
              placeholder="e.g. Emergency plumbing"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={100}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="service-category">Category</label>

            <select
              id="service-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              required
            >
              <option value="Plumbing">Plumbing</option>
              <option value="Electrical">Electrical</option>
              <option value="Carpentry">Carpentry</option>
              <option value="Cleaning">Cleaning</option>
              <option value="Mechanic">Mechanic</option>
            </select>
          </div>

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label htmlFor="service-description">Description</label>

            <textarea
              id="service-description"
              placeholder="Describe what is included, what customers should expect and any limitations."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={3000}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="service-type">Service type</label>

            <select id="service-type" value="PHYSICAL" disabled>
              <option value="PHYSICAL">Physical / in-person</option>
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="pricing-model">Pricing model</label>

            <select
              id="pricing-model"
              value={pricingModel}
              onChange={(event) => {
                const value = event.target.value as PricingModel;
                setPricingModel(value);

                if (value === "QUOTE_REQUIRED") {
                  setPrice("");
                }
              }}
              required
            >
              <option value="STARTING_PRICE">Starting price</option>
              <option value="QUOTE_REQUIRED">Quote required</option>
              <option value="FIXED_PRICE">Fixed price</option>
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="service-price">
              {pricingModel === "FIXED_PRICE"
                ? "Fixed price (₦)"
                : "Starting price (₦)"}
            </label>

            <input
              id="service-price"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="e.g. 15000"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              disabled={pricingModel === "QUOTE_REQUIRED"}
              required={pricingModel !== "QUOTE_REQUIRED"}
            />

            {pricingModel === "QUOTE_REQUIRED" && (
              <small>Customers will need to request a quote.</small>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="service-area">Service area</label>

            <input
              id="service-area"
              type="text"
              placeholder="e.g. Lekki, Victoria Island, Ikoyi"
              value={serviceArea}
              onChange={(event) => setServiceArea(event.target.value)}
              maxLength={255}
            />
          </div>

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label htmlFor="service-availability">Availability</label>

            <input
              id="service-availability"
              type="text"
              placeholder="e.g. Monday–Saturday · 8am–6pm"
              value={availability}
              onChange={(event) => setAvailability(event.target.value)}
              maxLength={255}
            />
          </div>

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label htmlFor="additional-information">
              Additional information
            </label>

            <textarea
              id="additional-information"
              placeholder="Materials, lead time, customer preparation or cancellation terms."
              value={additionalInfo}
              onChange={(event) => setAdditionalInfo(event.target.value)}
              maxLength={2000}
            />
          </div>
        </div>

        {/* IMAGE UPLOAD */}
        <div className={styles.imageUpload}>
          <input
            id="service-images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleImageUpload}
            className={styles.fileInput}
          />

          <label
            htmlFor="service-images"
            className={styles.uploadContent}
          >
            <div className={styles.uploadIcon}>↥</div>

            <strong>Add service images</strong>

            <span>
              Upload up to 8 clear JPG, PNG or WEBP images
            </span>

            <div className={styles.uploadArea}>
              Click to choose images
            </div>
          </label>

          {/* SELECTED IMAGE PREVIEWS */}
          {images.length > 0 && (
            <div className={styles.imageGrid}>
              {images.map((image, index) => (
                <div
                  className={styles.imagePreview}
                  key={`${image.file.name}-${index}`}
                >
                  <img
                    src={image.preview}
                    alt={image.file.name}
                  />

                  <div className={styles.imageInfo}>
                    <span>{image.file.name}</span>

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <span className={styles.imageCount}>
            {images.length}/8 images selected
          </span>
        </div>

        {/* FEEDBACK */}
        {error && (
          <p
            role="alert"
            style={{
              color: "#dc2626",
              fontSize: "14px",
              marginTop: "16px",
            }}
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            style={{
              color: "#15803d",
              fontSize: "14px",
              marginTop: "16px",
            }}
          >
            {success}
          </p>
        )}

        {/* ACTIONS */}
        <div className={styles.cardFooter}>
          <Link
            href="/dashboard/vendor/services"
            className={styles.cancelButton}
          >
            Cancel
          </Link>

          <button
            type="submit"
            className={styles.saveButton}
            disabled={loading}
          >
            {loading ? "Saving service..." : "Save service"}
          </button>
        </div>
      </form>
    </div>
  );
}
