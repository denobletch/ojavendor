
"use client";

import { useEffect, useState } from "react";
import styles from "./vendor-application.module.css";
import { createClient } from "@/lib/supabase/client";
import { signInWithGoogle } from "@/lib/supabase/google-sign-in";

const steps = [
  "Personal details",
  "Business information",
  "Services & location",
  "Profile & pricing",
  "Verification",
  "Review",
];

const serviceOptions = [
  "Plumbing",
  "Home repairs",
  "Bathroom installation",
  "Water systems",
];

const modeOptions = ["Physical / in-person", "Virtual / remote"];

const businessTypes = [
  "Registered business",
  "Individual / Sole proprietor",
  "Partnership",
  "Limited liability company",
];

const businessYears = [
  "Less than 1 year",
  "1–2 years",
  "3–5 years",
  "5–10 years",
  "More than 10 years",
];

const availabilityOptions = [
  "Monday–Friday · 8am–6pm",
  "Monday–Saturday · 8am–6pm",
  "Monday–Sunday · 8am–6pm",
  "24/7 availability",
  "By appointment",
];

type VendorFormData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  businessName: string;
  businessType: string;
  yearsInBusiness: string;
  businessDescription: string;
  services: string[];
  serviceModes: string[];
  location: string;
  startingPrice: string;
  availability: string;
  customerPolicy: string;
  idType: string;
};

const initialForm: VendorFormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  businessName: "",
  businessType: "Registered business",
  yearsInBusiness: "5–10 years",
  businessDescription: "",
  services: [],
  serviceModes: ["Physical / in-person"],
  location: "",
  startingPrice: "",
  availability: "Monday–Saturday · 8am–6pm",
  customerPolicy: "",
  idType: "",
};

function ApplicationSuccess() {
  return (
    <div className={styles.successPage}>
      <header className={styles.successHeader}>
        <div className={styles.successHeaderInner}>
          <div className={styles.successBrand}>
            <span className={styles.successLogo}>O</span>
            <strong>OjaVendor</strong>
          </div>
          <span className={styles.successDivider} />
          <span className={styles.successApplication}>
            Vendor application
          </span>
        </div>
      </header>

      <main className={styles.successContent}>
        <div className={styles.successCheck}>✓</div>
        <h1>
          Application Successfully
          <br />
          submitted
        </h1>
        <p>
          You have successfully submitted your application.
          <br />
          Review usually takes 1–3 business days. Please check back later.
        </p>
        <button
          type="button"
          className={styles.backHomeButton}
          onClick={() => {
            window.location.href = "/";
          }}
        >
          Back Home <span>→</span>
        </button>
      </main>
    </div>
  );
}

export default function VendorSignupPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);
  const [form, setForm] = useState<VendorFormData>(initialForm);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accountCreated, setAccountCreated] = useState(false);

  const [isGoogleUser, setIsGoogleUser] = useState(false);
  const [isCheckingGoogleUser, setIsCheckingGoogleUser] = useState(true);
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false);

  const [uploadProgress, setUploadProgress] = useState("");
  const [workSamples, setWorkSamples] = useState<File[]>([]);
  const [governmentId, setGovernmentId] = useState<File | null>(null);
  const [cacDocument, setCacDocument] = useState<File | null>(null);
  const [addressDocument, setAddressDocument] = useState<File | null>(null);

  const progress = Math.round((currentStep / 6) * 100);

  // Detect the Google session after the OAuth callback returns.
  useEffect(() => {
    let isMounted = true;

    const loadGoogleUser = async () => {
      try {
        const supabase = createClient();

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user || !isMounted) return;

        if (user.app_metadata?.provider !== "google" || !user.email) {
          return;
        }

        const metadata = user.user_metadata ?? {};
        const fullName = String(
          metadata.full_name || metadata.name || ""
        ).trim();

        const nameParts = fullName.split(/\s+/).filter(Boolean);

        setIsGoogleUser(true);

        setForm((previous) => ({
          ...previous,
          firstName: previous.firstName || nameParts[0] || "",
          lastName:
            previous.lastName || nameParts.slice(1).join(" ") || "",
          email: user.email!.toLowerCase(),
        }));
      } catch (googleError) {
        console.error("Unable to check Google session:", googleError);
      } finally {
        if (isMounted) {
          setIsCheckingGoogleUser(false);
        }
      }
    };

    loadGoogleUser();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleGoogleSignIn = async () => {
    if (isGoogleSigningIn) return;

    setError("");
    setIsGoogleSigningIn(true);

    try {
      await signInWithGoogle("/auth/signup/vendor");
    } catch (googleError) {
      console.error("Vendor Google sign-in error:", googleError);

      setError(
        googleError instanceof Error
          ? googleError.message
          : "Unable to continue with Google. Please try again."
      );

      setIsGoogleSigningIn(false);
    }
  };

  const updateField = <K extends keyof VendorFormData>(
    key: K,
    value: VendorFormData[K]
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const toggleArrayValue = (
    key: "services" | "serviceModes",
    value: string
  ) => {
    setForm((previous) => {
      const current = previous[key];

      const updated = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];

      return { ...previous, [key]: updated };
    });
  };

  const nextStep = () => {
    setError("");

    if (currentStep === 1) {
      if (!form.firstName.trim() || !form.lastName.trim()) {
        setError("Please enter your first and last name.");
        return;
      }

      if (!form.email.trim()) {
        setError("Please enter your email address.");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
        setError("Please enter a valid email address.");
        return;
      }

      if (!isGoogleUser && form.password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }

      if (!isGoogleUser && form.password !== form.confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    if (currentStep === 2 && !form.businessName.trim()) {
      setError("Please enter your business name.");
      return;
    }

    if (currentStep === 3 && form.services.length === 0) {
      setError("Please select at least one service.");
      return;
    }

    if (currentStep === 3 && !form.location.trim()) {
      setError("Please enter your primary business location.");
      return;
    }

    if (currentStep === 4 && !form.startingPrice.trim()) {
      setError("Please enter your starting price.");
      return;
    }

    if (currentStep < 6) {
      setCurrentStep((previous) => previous + 1);
    }
  };

  const previousStep = () => {
    setError("");
    setCurrentStep((previous) => Math.max(1, previous - 1));
  };

  const uploadVendorDocument = async (
    file: File,
    documentType:
      | "GOVERNMENT_ID"
      | "CAC_DOCUMENT"
      | "PROOF_OF_ADDRESS"
      | "WORK_SAMPLE"
  ) => {
    const uploadData = new FormData();

    uploadData.append("file", file);
    uploadData.append("documentType", documentType);

    const response = await fetch("/api/vendor/documents", {
      method: "POST",
      body: uploadData,
      credentials: "include",
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || `Unable to upload ${file.name}.`);
    }

    return data;
  };

  const submitApplication = async () => {
    if (isSubmitting) return;

    setError("");

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setCurrentStep(1);
      setError("Please complete your personal details.");
      return;
    }

    if (!form.email.trim() || (!isGoogleUser && form.password.length < 8)) {
      setCurrentStep(1);
      setError(
        isGoogleUser
          ? "Please check your email address."
          : "Please check your email and password."
      );
      return;
    }

    if (!isGoogleUser && form.password !== form.confirmPassword) {
      setCurrentStep(1);
      setError("Passwords do not match.");
      return;
    }

    if (!form.businessName.trim()) {
      setCurrentStep(2);
      setError("Please enter your business name.");
      return;
    }

    if (form.services.length === 0 || !form.location.trim()) {
      setCurrentStep(3);
      setError("Please select your services and enter your location.");
      return;
    }

    if (!form.startingPrice.trim()) {
      setCurrentStep(4);
      setError("Please enter your starting price.");
      return;
    }

    if (!accountCreated && (!governmentId || !form.idType)) {
      setCurrentStep(5);
      setError("Please select your ID type and upload your government ID.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Create the account only once.
      // A failed document upload can be retried without recreating the account.
      if (!accountCreated) {
        setUploadProgress("Creating your vendor account...");

        const registrationPayload = {
          fullName: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim() || undefined,
          businessName: form.businessName.trim(),
          businessType: form.businessType,
          yearsInBusiness: form.yearsInBusiness,
          businessDescription: form.businessDescription.trim(),
          services: form.services,
          serviceModes: form.serviceModes,
          location: form.location.trim(),
          startingPrice: form.startingPrice.trim(),
          availability: form.availability,
          customerPolicy: form.customerPolicy.trim(),
        };

        const response = await fetch(
          isGoogleUser
            ? "/api/auth/google/vendor"
            : "/api/auth/register",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify(
              isGoogleUser
                ? registrationPayload
                : {
                    ...registrationPayload,
                    password: form.password,
                    role: "vendor",
                  }
            ),
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to create your vendor account."
          );
        }

        setAccountCreated(true);
      }

      // Upload the selected verification and work-sample documents.
      const uploads: {
        file: File;
        type:
          | "GOVERNMENT_ID"
          | "CAC_DOCUMENT"
          | "PROOF_OF_ADDRESS"
          | "WORK_SAMPLE";
      }[] = [];

      if (governmentId) {
        uploads.push({
          file: governmentId,
          type: "GOVERNMENT_ID",
        });
      }

      if (cacDocument) {
        uploads.push({
          file: cacDocument,
          type: "CAC_DOCUMENT",
        });
      }

      if (addressDocument) {
        uploads.push({
          file: addressDocument,
          type: "PROOF_OF_ADDRESS",
        });
      }

      for (const file of workSamples) {
        uploads.push({
          file,
          type: "WORK_SAMPLE",
        });
      }

      for (let index = 0; index < uploads.length; index++) {
        const upload = uploads[index];

        setUploadProgress(
          `Uploading document ${index + 1} of ${uploads.length}: ${upload.file.name}`
        );

        await uploadVendorDocument(upload.file, upload.type);
      }

      setUploadProgress("Application submitted successfully.");
      setApplicationSubmitted(true);
    } catch (err) {
      console.error("Vendor application submission error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );

      if (accountCreated) {
        setError(
          `Your account has been created, but a document upload failed. Please retry submission. ${
            err instanceof Error ? err.message : ""
          }`
        );
      }
    } finally {
      setIsSubmitting(false);
      setUploadProgress("");
    }
  };

  if (applicationSubmitted) {
    return <ApplicationSuccess />;
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerBrand}>
          <span className={styles.logoMark}>O</span>
          <strong>OjaVendor</strong>
        </div>

        <span className={styles.headerDivider} />
        <span className={styles.applicationTitle}>Vendor application</span>

        <button type="button" className={styles.saveExit}>
          Save and exit
        </button>
      </header>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <div className={styles.progressHeader}>
            <span>YOUR PROGRESS</span>
            <strong>{progress}% complete</strong>
          </div>

          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className={styles.stepList}>
            {steps.map((step, index) => {
              const number = index + 1;
              const completed = number < currentStep;
              const active = number === currentStep;

              return (
                <div
                  key={step}
                  className={`${styles.stepItem} ${
                    active ? styles.activeStep : ""
                  }`}
                >
                  <div
                    className={`${styles.stepCircle} ${
                      completed || active ? styles.stepCircleActive : ""
                    }`}
                  >
                    {completed ? "✓" : number}
                  </div>

                  <span>{step}</span>
                </div>
              );
            })}
          </div>

          <div className={styles.securityNotice}>
            <span className={styles.securityIcon}>♡</span>
            <span>
              Your documents are securely reviewed and never shown publicly.
            </span>
          </div>
        </aside>

        <section className={styles.content}>
          {currentStep === 1 && (
            <StepWrapper
              step="STEP 1 OF 6"
              title="Personal details"
              description="Tell us who will manage this business on OjaVendor."
            >
              <div className={styles.twoColumns}>
                <Field
                  label="First name"
                  value={form.firstName}
                  onChange={(value) => updateField("firstName", value)}
                />

                <Field
                  label="Last name"
                  value={form.lastName}
                  onChange={(value) => updateField("lastName", value)}
                />
              </div>

              <Field
                label="Email address"
                type="email"
                value={form.email}
                onChange={(value) => updateField("email", value)}
                disabled={isGoogleUser}
              />

              {isGoogleUser ? (
                <p style={{ color: "#237a4b", fontSize: 13, marginTop: 6 }}>
                  Google account connected. Your email address is verified.
                </p>
              ) : (
                <>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      margin: "18px 0",
                    }}
                  >
                    <span
                      style={{
                        flex: 1,
                        height: 1,
                        background: "#e5e7eb",
                      }}
                    />

                    <span style={{ color: "#6b7280", fontSize: 13 }}>
                      or
                    </span>

                    <span
                      style={{
                        flex: 1,
                        height: 1,
                        background: "#e5e7eb",
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={isGoogleSigningIn || isCheckingGoogleUser}
                    style={{
                      width: "100%",
                      minHeight: 48,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 10,
                      border: "1px solid #d1d5db",
                      borderRadius: 8,
                      background: "#fff",
                      color: "#1f2937",
                      fontWeight: 600,
                      cursor: isGoogleSigningIn ? "wait" : "pointer",
                      opacity: isGoogleSigningIn ? 0.7 : 1,
                    }}
                  >
                    <GoogleIcon />

                    {isGoogleSigningIn
                      ? "Connecting to Google..."
                      : "Continue with Google"}
                  </button>

                  <p style={{ color: "#6b7280", fontSize: 13, marginTop: 10 }}>
                    Or enter your details below to register with your email
                    and password.
                  </p>
                </>
              )}

              <Field
                label="Phone number"
                value={form.phone}
                onChange={(value) => updateField("phone", value)}
                placeholder="+234..."
              />

              {!isGoogleUser && (
                <>
                  <Field
                    label="Password"
                    type="password"
                    value={form.password}
                    onChange={(value) => updateField("password", value)}
                    placeholder="At least 8 characters"
                  />

                  <Field
                    label="Confirm password"
                    type="password"
                    value={form.confirmPassword}
                    onChange={(value) =>
                      updateField("confirmPassword", value)
                    }
                    placeholder="Re-enter your password"
                  />
                </>
              )}

              {uploadProgress && (
                <p role="status" aria-live="polite">
                  {uploadProgress}
                </p>
              )}

              <StepError error={error} />

              <FormActions
                primary="Save & continue"
                onNext={nextStep}
              />
            </StepWrapper>
          )}

          {currentStep === 2 && (
            <StepWrapper
              step="STEP 2 OF 6"
              title="Business information"
              description="Add the information customers will see about your business."
            >
              <Field
                label="Business name"
                value={form.businessName}
                onChange={(value) => updateField("businessName", value)}
                placeholder="Enter your business name"
              />

              <div className={styles.twoColumns}>
                <SelectField
                  label="Business type"
                  value={form.businessType}
                  options={businessTypes}
                  onChange={(value) => updateField("businessType", value)}
                />

                <SelectField
                  label="Years in business"
                  value={form.yearsInBusiness}
                  options={businessYears}
                  onChange={(value) =>
                    updateField("yearsInBusiness", value)
                  }
                />
              </div>

              <TextAreaField
                label="Business description"
                value={form.businessDescription}
                onChange={(value) =>
                  updateField("businessDescription", value)
                }
                placeholder="Describe your business and experience..."
              />

              <StepError error={error} />

              <FormActions
                secondary="Back"
                primary="Save & continue"
                onBack={previousStep}
                onNext={nextStep}
              />
            </StepWrapper>
          )}

          {currentStep === 3 && (
            <StepWrapper
              step="STEP 3 OF 6"
              title="Services & location"
              description="Choose what you offer, how you work and where you serve."
            >
              <h3 className={styles.question}>Select your services</h3>

              <div className={styles.checkboxGrid}>
                {serviceOptions.map((service) => (
                  <Checkbox
                    key={service}
                    label={service}
                    checked={form.services.includes(service)}
                    onChange={() => toggleArrayValue("services", service)}
                  />
                ))}
              </div>

              <h3 className={styles.question}>
                How do you deliver services?
              </h3>

              <div className={styles.checkboxGrid}>
                {modeOptions.map((mode) => (
                  <Checkbox
                    key={mode}
                    label={mode}
                    checked={form.serviceModes.includes(mode)}
                    onChange={() => toggleArrayValue("serviceModes", mode)}
                  />
                ))}
              </div>

              <Field
                label="Primary location"
                value={form.location}
                onChange={(value) => updateField("location", value)}
                placeholder="e.g. Lekki, Lagos"
              />

              <StepError error={error} />

              <FormActions
                secondary="Back"
                primary="Save & continue"
                onBack={previousStep}
                onNext={nextStep}
              />
            </StepWrapper>
          )}

          {currentStep === 4 && (
            <StepWrapper
              step="STEP 4 OF 6"
              title="Profile & pricing"
              description="Help customers understand your work and typical prices."
            >
              <Field
                label="Starting price"
                value={form.startingPrice}
                onChange={(value) => updateField("startingPrice", value)}
                placeholder="e.g. ₦15,000"
              />

              <SelectField
                label="Availability"
                value={form.availability}
                options={availabilityOptions}
                onChange={(value) => updateField("availability", value)}
              />

              <TextAreaField
                label="Customer policy"
                value={form.customerPolicy}
                onChange={(value) => updateField("customerPolicy", value)}
                placeholder="Explain your customer policies..."
              />

              <div className={styles.uploadBox}>
                <input
                  id="work-samples-upload"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  multiple
                  style={{ display: "none" }}
                  onChange={(event) =>
                    setWorkSamples(Array.from(event.target.files || []))
                  }
                />

                <label
                  htmlFor="work-samples-upload"
                  style={{
                    cursor: "pointer",
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {workSamples.length > 0 ? (
                    <>
                      <span className={styles.uploadIcon}>✓</span>
                      <strong>Work samples selected</strong>
                      <span>{workSamples.length} file(s) selected</span>
                    </>
                  ) : (
                    <>
                      <span className={styles.uploadIcon}>↑</span>
                      <strong>Upload work samples</strong>
                      <span>Show customers the quality of your work</span>
                    </>
                  )}
                </label>
              </div>

              <StepError error={error} />

              <FormActions
                secondary="Back"
                primary="Save & continue"
                onBack={previousStep}
                onNext={nextStep}
              />
            </StepWrapper>
          )}

          {currentStep === 5 && (
            <StepWrapper
              step="STEP 5 OF 6"
              title="Verification"
              description="Submit documents so we can verify your identity and business."
            >
              <DocumentRow
                title="Government-issued ID"
                subtitle="Choose an ID type and upload a valid document."
                action="Upload"
                file={governmentId}
                onFileChange={setGovernmentId}
                idType={form.idType}
                onIdTypeChange={(value) => updateField("idType", value)}
                showIdTypes
              />

              <DocumentRow
                title="CAC registration document"
                subtitle="Optional · Verification is faster when provided."
                action="Upload"
                file={cacDocument}
                onFileChange={setCacDocument}
              />

              <DocumentRow
                title="Proof of business address"
                subtitle="PDF, JPG or PNG · Maximum 10MB"
                action="Upload"
                file={addressDocument}
                onFileChange={setAddressDocument}
              />

              <StepError error={error} />

              <FormActions
                secondary="Back"
                primary="Save & continue"
                onBack={previousStep}
                onNext={nextStep}
              />
            </StepWrapper>
          )}

          {currentStep === 6 && (
            <StepWrapper
              step="STEP 6 OF 6"
              title="Review"
              description="Check your information before submitting for review."
            >
              <div className={styles.reviewBox}>
                {[
                  { title: "Personal information", step: 1 },
                  { title: "Business information", step: 2 },
                  { title: "Services, location & availability", step: 3 },
                  { title: "Gallery, pricing & policies", step: 4 },
                  { title: "Verification documents", step: 5 },
                ].map((section) => (
                  <div
                    key={section.step}
                    className={styles.reviewRow}
                  >
                    <span className={styles.reviewCheck}>✓</span>

                    <div>
                      <strong>{section.title}</strong>
                      <span>Completed</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setCurrentStep(section.step);
                      }}
                    >
                      Edit
                    </button>
                  </div>
                ))}

                <div className={styles.reviewNotice}>
                  <span>◷</span>
                  <span>
                    Review usually takes 1–3 business days.
                    Promotion does not influence verification.
                  </span>
                </div>
              </div>

              <div style={{ marginTop: 20 }}>
                <strong>Application summary</strong>
                <p>{form.businessName}</p>
                <p>{form.services.join(", ")}</p>
                <p>{form.location}</p>
                <p>{form.startingPrice}</p>
              </div>

              <StepError error={error} />

              <FormActions
                secondary="Back"
                primary={isSubmitting ? "Submitting..." : "Submit application"}
                onBack={previousStep}
                onNext={submitApplication}
                disabled={isSubmitting}
              />
            </StepWrapper>
          )}
        </section>
      </div>
    </main>
  );
}

/* REUSABLE COMPONENTS */

function GoogleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 48 48"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.98 46.98 31.9 46.98 24.55Z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.45-4.88 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
      />
    </svg>
  );
}

function StepWrapper({
  step,
  title,
  description,
  children,
}: {
  step: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.stepContent}>
      <span className={styles.stepLabel}>{step}</span>
      <h1>{title}</h1>
      <p className={styles.description}>{description}</p>
      <div className={styles.formContent}>{children}</div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div className={styles.field}>
      <label>{label}</label>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className={styles.field}>
      <label>{label}</label>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className={styles.field}>
      <label>{label}</label>
      <select
        className={styles.selectField}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className={styles.checkboxCard}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
      />
      <span>{label}</span>
    </label>
  );
}

function DocumentRow({
  title,
  subtitle,
  action,
  file,
  onFileChange,
  idType,
  onIdTypeChange,
  showIdTypes = false,
}: {
  title: string;
  subtitle: string;
  action: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
  idType?: string;
  onIdTypeChange?: (value: string) => void;
  showIdTypes?: boolean;
}) {
  const inputId = `upload-${title.replace(/\s+/g, "-")}`;

  return (
    <div className={styles.documentRow}>
      <div
        className={`${styles.documentIcon} ${
          file ? styles.uploaded : ""
        }`}
      >
        {file ? "✓" : "↑"}
      </div>

      <div className={styles.documentInfo}>
        <strong>{title}</strong>

        {showIdTypes && (
          <select
            className={styles.documentSelect}
            value={idType}
            onChange={(event) =>
              onIdTypeChange?.(event.target.value)
            }
          >
            <option value="">Select ID type</option>
            <option value="NIN">NIN</option>
            <option value="Voters Card">Voters Card</option>
            <option value="Drivers License">Driver&apos;s License</option>
            <option value="International Passport">
              International Passport
            </option>
          </select>
        )}

        <span>{file ? file.name : subtitle}</span>
      </div>

      <input
        id={inputId}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={(event) =>
          onFileChange(event.target.files?.[0] || null)
        }
        style={{ display: "none" }}
      />

      <button
        type="button"
        className={styles.documentButton}
        onClick={() => document.getElementById(inputId)?.click()}
      >
        {file ? "Replace" : action}
      </button>
    </div>
  );
}

function StepError({ error }: { error: string }) {
  if (!error) return null;

  return (
    <p
      role="alert"
      style={{
        color: "#c62828",
        marginTop: 14,
        fontSize: 14,
      }}
    >
      {error}
    </p>
  );
}

function FormActions({
  secondary,
  primary,
  onBack,
  onNext,
  disabled = false,
}: {
  secondary?: string;
  primary: string;
  onBack?: () => void;
  onNext?: () => void;
  disabled?: boolean;
}) {
  return (
    <div className={styles.actions}>
      {secondary && (
        <button
          type="button"
          className={styles.backButton}
          onClick={onBack}
        >
          {secondary}
        </button>
      )}

      <button
        type="button"
        className={styles.primaryButton}
        onClick={onNext}
        disabled={disabled}
      >
        {primary}
        <span>→</span>
      </button>
    </div>
  );
}
