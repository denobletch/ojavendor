
"use client";

import {
  ChangeEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import styles from "./verification.module.css";

type DocumentType =
  | "GOVERNMENT_ID"
  | "CAC_DOCUMENT"
  | "PROOF_OF_ADDRESS"
  | "WORK_SAMPLE";

type DocumentStatus = "approved" | "pending" | "rejected";

type ApiDocument = {
  id: string;
  documentType: DocumentType;
  fileName: string;
  fileSize: number | null;
  reviewStatus: "PENDING" | "APPROVED" | "REJECTED";
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

type VerificationDocument = {
  id: string;
  documentType: DocumentType;
  name: string;
  fileName: string;
  description: string;
  status: DocumentStatus;
};

type VendorInfo = {
  verificationStatus?: "NOT_SUBMITTED" | "PENDING" | "APPROVED" | "REJECTED";
  verificationNote?: string | null;
};

const documentNames: Record<DocumentType, string> = {
  GOVERNMENT_ID: "Government-issued ID",
  CAC_DOCUMENT: "CAC business registration",
  PROOF_OF_ADDRESS: "Proof of business address",
  WORK_SAMPLE: "Work sample",
};

const documentDescriptions: Record<DocumentType, string> = {
  GOVERNMENT_ID: "A valid government-issued identification document.",
  CAC_DOCUMENT: "Your business registration document, if available.",
  PROOF_OF_ADDRESS: "A recent utility bill or bank statement showing your business address.",
  WORK_SAMPLE: "Supporting evidence of your previous work.",
};

const documentTypes: DocumentType[] = [
  "GOVERNMENT_ID",
  "CAC_DOCUMENT",
  "PROOF_OF_ADDRESS",
];

function mapDocument(document: ApiDocument): VerificationDocument {
  const status: DocumentStatus =
    document.reviewStatus === "APPROVED"
      ? "approved"
      : document.reviewStatus === "REJECTED"
      ? "rejected"
      : "pending";

  return {
    id: document.id,
    documentType: document.documentType,
    name: documentNames[document.documentType],
    fileName: document.fileName,
    description:
      document.reviewNote || documentDescriptions[document.documentType],
    status,
  };
}

export default function VerificationPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [documents, setDocuments] = useState<VerificationDocument[]>([]);
  const [selectedDocumentType, setSelectedDocumentType] =
    useState<DocumentType>("GOVERNMENT_ID");
  const [uploadingFor, setUploadingFor] = useState<DocumentType | null>(null);
  const [showUploadMessage, setShowUploadMessage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [vendorInfo, setVendorInfo] = useState<VendorInfo>({});

  const loadDocuments = useCallback(async () => {
    try {
      setErrorMessage("");

      const response = await fetch("/api/vendor/documents", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load verification documents.");
      }

      const apiDocuments: ApiDocument[] = Array.isArray(result.documents)
        ? result.documents
        : [];

      // Keep the latest upload for each document type in the vendor view.
      const latestDocuments = new Map<DocumentType, ApiDocument>();

      apiDocuments.forEach((item) => {
        if (!latestDocuments.has(item.documentType)) {
          latestDocuments.set(item.documentType, item);
        }
      });

      setDocuments(
        Array.from(latestDocuments.values()).map(mapDocument)
      );

      if (result.vendor) {
        setVendorInfo(result.vendor);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while loading your documents."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const governmentIdUploaded = documents.some(
    (item) => item.documentType === "GOVERNMENT_ID"
  );

  const proofOfAddressUploaded = documents.some(
    (item) => item.documentType === "PROOF_OF_ADDRESS"
  );

  const uploadedRequiredCount =
    Number(governmentIdUploaded) + Number(proofOfAddressUploaded);

  const totalChecks = 2;

  const progress = Math.round(
    (uploadedRequiredCount / totalChecks) * 100
  );

  const hasDocuments = documents.length > 0;

  const verificationComplete =
    vendorInfo.verificationStatus === "APPROVED";

  const verificationMessage = useMemo(() => {
    if (vendorInfo.verificationStatus === "APPROVED") {
      return "Your vendor verification application has been approved.";
    }

    if (vendorInfo.verificationStatus === "REJECTED") {
      return (
        vendorInfo.verificationNote ||
        "Your application needs attention. Review the feedback and upload updated documents."
      );
    }

    if (vendorInfo.verificationStatus === "PENDING") {
      return "Your verification application is awaiting an administrator's decision.";
    }

    if (!hasDocuments) {
      return "Upload your required documents to begin verification.";
    }

    if (uploadedRequiredCount < totalChecks) {
      return "Upload the remaining required document to complete your submission.";
    }

    return "Your required documents have been uploaded.";
  }, [
    vendorInfo,
    hasDocuments,
    uploadedRequiredCount,
    totalChecks,
  ]);

  const handleUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const documentType = uploadingFor || selectedDocumentType;

    setUploading(true);
    setErrorMessage("");
    setShowUploadMessage(false);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("documentType", documentType);

      const response = await fetch("/api/vendor/documents", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Document upload failed.");
      }

      setShowUploadMessage(true);
      setUploadingFor(null);

      await loadDocuments();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to upload your document. Please try again."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const openUpload = (documentType: DocumentType) => {
    setSelectedDocumentType(documentType);
    setUploadingFor(documentType);
    fileInputRef.current?.click();
  };

  const handleReplace = (documentType: DocumentType) => {
    openUpload(documentType);
  };

  const getStatusLabel = (status: DocumentStatus) => {
    if (status === "approved") return "APPROVED";
    if (status === "rejected") return "REJECTED";
    return "UPLOADED";
  };

  const getApplicationStatus = () => {
    if (verificationComplete) return "Approved";
    if (vendorInfo.verificationStatus === "REJECTED") return "Rejected";
    if (vendorInfo.verificationStatus === "PENDING") return "Under review";
    return "Not submitted";
  };

  return (
    <div className={styles.verificationPage}>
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
        <h1>Verification</h1>

        <p>
          Your verification helps customers hire with confidence.
        </p>
      </div>

      {/* VERIFICATION SUMMARY */}

      <section className={styles.summaryCard}>
        <div className={styles.summaryIcon}>✦</div>

        <div className={styles.summaryContent}>
          <span className={styles.summaryEyebrow}>
            IDENTITY &amp; BUSINESS CHECKS
          </span>

          <h2>
            {uploadedRequiredCount} of {totalChecks} required documents uploaded
          </h2>

          <p>{verificationMessage}</p>

          <p>
            Application status: <strong>{getApplicationStatus()}</strong>
          </p>
        </div>

        <div className={styles.progressCircle}>
          <div>
            <strong>{progress}%</strong>
            <span>uploaded</span>
          </div>
        </div>
      </section>

      {/* PROMOTION NOTICE */}

      <div className={styles.promotionNotice}>
        <span className={styles.noticeIcon}>✦</span>

        <div>
          <strong>Verification is earned, not purchased.</strong>

          <p>
            Paid promotion never changes verification status,
            review outcomes or approval priority.
          </p>
        </div>
      </div>

      {/* DOCUMENTS */}

      <section className={styles.documentsCard}>
        <div className={styles.documentsHeader}>
          <div>
            <h2>Verification documents</h2>

            <p>
              Government ID and Proof of Address are required.
              CAC registration is optional.
            </p>
          </div>

          <button
            type="button"
            className={styles.addButton}
            onClick={() => openUpload(selectedDocumentType)}
            disabled={uploading || verificationComplete}
          >
            <span>＋</span>
            Add document
          </button>
        </div>

        <div style={{ marginBottom: "16px" }}>
          <label
            htmlFor="verification-document-type"
            style={{
              display: "block",
              marginBottom: "8px",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            Document type
          </label>

          <select
            id="verification-document-type"
            value={selectedDocumentType}
            onChange={(event) =>
              setSelectedDocumentType(event.target.value as DocumentType)
            }
            disabled={uploading || verificationComplete}
            style={{
              width: "100%",
              maxWidth: "340px",
              padding: "12px",
              border: "1px solid #dedede",
              borderRadius: "8px",
              background: "#fff",
              fontSize: "14px",
            }}
          >
            {documentTypes.map((type) => (
              <option key={type} value={type}>
                {documentNames[type]}
                {type === "CAC_DOCUMENT" ? " (Optional)" : ""}
              </option>
            ))}
          </select>
        </div>

        <input
          ref={fileInputRef}
          id="verification-upload"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.webp"
          className={styles.fileInput}
          onChange={handleUpload}
          disabled={uploading || verificationComplete}
        />

        {uploading && (
          <div className={styles.uploadMessage}>
            <strong>Uploading document. Please wait...</strong>
          </div>
        )}

        {showUploadMessage && (
          <div className={styles.uploadMessage}>
            <span>✓</span>
            <strong>
              Document uploaded successfully.
            </strong>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            style={{
              padding: "12px",
              marginBottom: "16px",
              borderRadius: "8px",
              background: "#fff1f0",
              color: "#b42318",
              fontSize: "14px",
            }}
          >
            {errorMessage}
          </div>
        )}

        <div className={styles.meaningSection}>
          <h2>What verification means</h2>

          <p>
            OjaVendor reviews the identity and business information
            provided by vendors. Verification is not a guarantee of
            workmanship and is completely separate from paid promotion.
          </p>
        </div>

        {/* DOCUMENT LIST */}

        {loading ? (
          <div className={styles.emptyDocuments}>
            <strong>Loading your verification documents...</strong>
          </div>
        ) : hasDocuments ? (
          <div className={styles.documentList}>
            {documents.map((item) => (
              <div
                key={item.id}
                className={`${styles.documentRow} ${
                  item.status === "rejected"
                    ? styles.documentRejected
                    : ""
                }`}
              >
                <div
                  className={`${styles.documentStatusIcon} ${
                    item.status === "rejected"
                      ? styles.statusRejected
                      : item.status === "pending"
                      ? styles.statusPending
                      : styles.statusApproved
                  }`}
                >
                  {item.status === "approved" && "✓"}
                  {item.status === "rejected" && "×"}
                  {item.status === "pending" && "◷"}
                </div>

                <div className={styles.documentInfo}>
                  <strong>{item.name}</strong>

                  <span>{item.fileName}</span>

                  <p>{item.description}</p>
                </div>

                <div className={styles.documentActions}>
                  <span
                    className={`${styles.statusBadge} ${
                      item.status === "approved"
                        ? styles.badgeApproved
                        : item.status === "pending"
                        ? styles.badgePending
                        : styles.badgeRejected
                    }`}
                  >
                    {getStatusLabel(item.status)}
                  </span>

                  {item.status !== "approved" && !verificationComplete && (
                    <button
                      type="button"
                      onClick={() => handleReplace(item.documentType)}
                      disabled={uploading}
                    >
                      Re-upload
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyDocuments}>
            <div className={styles.emptyIcon}>＋</div>

            <strong>No verification documents yet</strong>

            <span>
              Select a document type and upload the required documents
              to begin your verification.
            </span>
          </div>
        )}
      </section>
    </div>
  );
}
