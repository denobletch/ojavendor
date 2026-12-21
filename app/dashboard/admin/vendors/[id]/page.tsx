
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "./vendor-details.module.css";

type VendorDocument = {
  id: string;
  documentType: string;
  fileName: string;
  resourceType: string | null;
  format: string | null;
  fileSize: number | null;
  reviewStatus: string;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

type Vendor = {
  id: string;
  businessName: string | null;
  businessType: string | null;
  yearsInBusiness: string | null;
  businessDescription: string | null;
  services: string[];
  serviceModes: string[];
  location: string | null;
  startingPrice: string | null;
  availability: string | null;
  customerPolicy: string | null;
  verificationStatus: string;
  verificationNote: string | null;
  user: {
    fullName: string;
    email: string;
    phone: string | null;
  };
  documents: VendorDocument[];
};

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatFileSize(size: number | null) {
  if (!size) return "Size unavailable";
  return `${(size / 1024 / 1024).toFixed(2)} MB`;
}

export default function AdminVendorDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const vendorId = params.id;

  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [note, setNote] = useState("");
  const [action, setAction] = useState<
    "APPROVED" | "REJECTED" | null
  >(null);
  const [message, setMessage] = useState("");

  const loadVendor = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/admin/vendors/${vendorId}`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load vendor details."
        );
      }

      setVendor(data.vendor);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  useEffect(() => {
    loadVendor();
  }, [loadVendor]);

  async function reviewVendor() {
    if (!action) return;

    if (action === "REJECTED" && !note.trim()) {
      setMessage(
        "Please enter a reason for rejecting this vendor."
      );
      return;
    }

    try {
      setBusyId("vendor");
      setMessage("");

      const response = await fetch(
        `/api/admin/vendors/${vendorId}/verification`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: action,
            note: note.trim() || undefined,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Vendor review failed."
        );
      }

      setMessage(data.message);
      setAction(null);
      setNote("");

      await loadVendor();
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Vendor review failed."
      );
    } finally {
      setBusyId("");
    }
  }

  if (loading) {
    return (
      <div className={styles.state}>
        Loading vendor details...
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <div className={styles.state}>
        <p>{error || "Vendor not found."}</p>

        <button
          onClick={() => router.back()}
          className={styles.secondaryButton}
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <main className={styles.page}>
      <button
        className={styles.backButton}
        onClick={() => router.push("/dashboard/admin")}
      >
        ← Back to Dashboard
      </button>

      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>
            VENDOR VERIFICATION
          </p>

          <h1>
            {vendor.businessName || "Business details"}
          </h1>

          <p>
            Review business information and submitted documents.
          </p>
        </div>

        <span className={styles.status}>
          {formatLabel(vendor.verificationStatus)}
        </span>
      </header>

      {message && (
        <div className={styles.message}>
          {message}
        </div>
      )}

      <section className={styles.section}>
        <h2>Business Information</h2>

        <div className={styles.detailsGrid}>
          <div>
            <span>Business name</span>
            <strong>
              {vendor.businessName || "Not provided"}
            </strong>
          </div>

          <div>
            <span>Business type</span>
            <strong>
              {vendor.businessType || "Not provided"}
            </strong>
          </div>

          <div>
            <span>Years in business</span>
            <strong>
              {vendor.yearsInBusiness || "Not provided"}
            </strong>
          </div>

          <div>
            <span>Location</span>
            <strong>
              {vendor.location || "Not provided"}
            </strong>
          </div>

          <div>
            <span>Starting price</span>
            <strong>
              {vendor.startingPrice || "Not provided"}
            </strong>
          </div>

          <div>
            <span>Availability</span>
            <strong>
              {vendor.availability || "Not provided"}
            </strong>
          </div>
        </div>

        <div className={styles.description}>
          <span>Business description</span>
          <p>
            {vendor.businessDescription ||
              "No description provided."}
          </p>
        </div>

        <div className={styles.description}>
          <span>Services</span>
          <p>
            {vendor.services.length
              ? vendor.services.join(", ")
              : "No services listed."}
          </p>
        </div>

        <div className={styles.description}>
          <span>Service modes</span>
          <p>
            {vendor.serviceModes.length
              ? vendor.serviceModes.join(", ")
              : "Not provided"}
          </p>
        </div>

        <div className={styles.description}>
          <span>Customer policy</span>
          <p>
            {vendor.customerPolicy || "Not provided."}
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <h2>Vendor Information</h2>

        <div className={styles.detailsGrid}>
          <div>
            <span>Full name</span>
            <strong>{vendor.user.fullName}</strong>
          </div>

          <div>
            <span>Email</span>
            <strong>{vendor.user.email}</strong>
          </div>

          <div>
            <span>Phone</span>
            <strong>
              {vendor.user.phone || "Not provided"}
            </strong>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Verification Documents</h2>
            <p>
              Inspect all submitted documents before making
              your final application decision.
            </p>
          </div>

          <span>
            {vendor.documents.length} document(s)
          </span>
        </div>

        {vendor.documents.length === 0 ? (
          <p className={styles.empty}>
            No documents have been uploaded.
          </p>
        ) : (
          <div className={styles.documents}>
            {vendor.documents.map((document) => (
              <article
                key={document.id}
                className={styles.document}
              >
                <div className={styles.documentInfo}>
                  <h3>
                    {formatLabel(document.documentType)}
                  </h3>

                  <p>{document.fileName}</p>

                  <small>
                    {formatFileSize(document.fileSize)}
                  </small>

                  <p>
                    Document status:{" "}
                    <strong>
                      {formatLabel(document.reviewStatus)}
                    </strong>
                  </p>

                  {document.reviewNote && (
                    <p className={styles.reviewNote}>
                      Review note: {document.reviewNote}
                    </p>
                  )}
                </div>

                <div className={styles.documentActions}>
                  <a
                    href={`/api/admin/documents/${document.id}/view`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.secondaryButton}
                  >
                    View Document
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className={styles.section}>
        <h2>Final Verification Decision</h2>

        <p className={styles.helper}>
          Review the business information and all submitted
          documents carefully. You can approve or reject the
          entire vendor application. You may also change a
          previous decision. Government ID and Proof of Address
          must be uploaded before approval. CAC is optional.
        </p>

        {vendor.verificationNote && (
          <p className={styles.reviewNote}>
            Previous review note: {vendor.verificationNote}
          </p>
        )}

        <p className={styles.message}>
          Current application status:{" "}
          {formatLabel(vendor.verificationStatus)}
        </p>

        <div className={styles.finalActions}>
          <button
            onClick={() => {
              setAction("APPROVED");
              setNote("");
              setMessage("");
            }}
            className={styles.approveButton}
            disabled={busyId === "vendor"}
          >
            Approve Application
          </button>

          <button
            onClick={() => {
              setAction("REJECTED");
              setNote("");
              setMessage("");
            }}
            className={styles.rejectButton}
            disabled={busyId === "vendor"}
          >
            Reject Application
          </button>
        </div>

        {action && (
          <div className={styles.reviewForm}>
            <h3>
              {action === "APPROVED"
                ? "Confirm application approval"
                : "Reject vendor application"}
            </h3>

            <label htmlFor="review-note">
              {action === "REJECTED"
                ? "Reason for rejection"
                : "Optional review note"}
            </label>

            <textarea
              id="review-note"
              value={note}
              onChange={(event) =>
                setNote(event.target.value)
              }
              placeholder="Enter your review note..."
              rows={4}
            />

            <div className={styles.finalActions}>
              <button
                onClick={reviewVendor}
                disabled={busyId === "vendor"}
                className={
                  action === "APPROVED"
                    ? styles.approveButton
                    : styles.rejectButton
                }
              >
                {busyId === "vendor"
                  ? "Submitting..."
                  : "Confirm Decision"}
              </button>

              <button
                onClick={() => {
                  setAction(null);
                  setNote("");
                  setMessage("");
                }}
                className={styles.secondaryButton}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
