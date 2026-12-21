
"use client";

import { useEffect, useState, type FormEvent } from "react";
import styles from "./business-profile.module.css";

type Section =
  | "business"
  | "contact"
  | "location"
  | "availability"
  | "policies";

type BusinessProfile = {
  businessName: string | null;
  businessDescription: string | null;
  businessType: string | null;
  yearsInBusiness: string | null;
  location: string | null;
  services: string[];
  serviceModes: string[];
  startingPrice: string | null;
  availability: string | null;
  customerPolicy: string | null;

  publicPhone: string | null;
  businessEmail: string | null;
  website: string | null;
  showPhoneNumber: boolean;

  serviceAreas: string[];
  maxTravelDistance: string | null;

  acceptingNewRequests: boolean;
  businessHours: string | null;
  emergencyAvailability: string | null;

  callOutPolicy: string | null;
  cancellationPolicy: string | null;
  paymentTerms: string | null;
};

type ProfileForm = {
  businessName: string;
  businessDescription: string;
  businessType: string;
  yearsInBusiness: string;

  publicPhone: string;
  businessEmail: string;
  website: string;
  showPhoneNumber: boolean;

  location: string;
  serviceAreas: string;
  maxTravelDistance: string;

  acceptingNewRequests: boolean;
  businessHours: string;
  emergencyAvailability: string;

  callOutPolicy: string;
  cancellationPolicy: string;
  paymentTerms: string;
};

const emptyForm: ProfileForm = {
  businessName: "",
  businessDescription: "",
  businessType: "",
  yearsInBusiness: "",

  publicPhone: "",
  businessEmail: "",
  website: "",
  showPhoneNumber: false,

  location: "",
  serviceAreas: "",
  maxTravelDistance: "",

  acceptingNewRequests: true,
  businessHours: "",
  emergencyAvailability: "",

  callOutPolicy: "",
  cancellationPolicy: "",
  paymentTerms: "",
};

const sections: { id: Section; label: string }[] = [
  { id: "business", label: "Business details" },
  { id: "contact", label: "Contact information" },
  { id: "location", label: "Location & service areas" },
  { id: "availability", label: "Availability" },
  { id: "policies", label: "Customer policies" },
];

function profileToForm(profile: Partial<BusinessProfile> | null): ProfileForm {
  return {
    businessName: profile?.businessName ?? "",
    businessDescription: profile?.businessDescription ?? "",
    businessType: profile?.businessType ?? "",
    yearsInBusiness: profile?.yearsInBusiness ?? "",

    publicPhone: profile?.publicPhone ?? "",
    businessEmail: profile?.businessEmail ?? "",
    website: profile?.website ?? "",
    showPhoneNumber: profile?.showPhoneNumber ?? false,

    location: profile?.location ?? "",
    serviceAreas: profile?.serviceAreas?.join(", ") ?? "",
    maxTravelDistance: profile?.maxTravelDistance ?? "",

    acceptingNewRequests: profile?.acceptingNewRequests ?? true,
    businessHours: profile?.businessHours ?? "",
    emergencyAvailability: profile?.emergencyAvailability ?? "",

    callOutPolicy: profile?.callOutPolicy ?? "",
    cancellationPolicy: profile?.cancellationPolicy ?? "",
    paymentTerms: profile?.paymentTerms ?? "",
  };
}

export default function BusinessProfilePage() {
  const [activeSection, setActiveSection] = useState<Section>("business");

  const [form, setForm] = useState<ProfileForm>(emptyForm);
  const [originalForm, setOriginalForm] = useState<ProfileForm>(emptyForm);

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/vendor/profile", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to load your business profile."
          );
        }

        const loadedForm = profileToForm(result.profile);

        setForm(loadedForm);
        setOriginalForm(loadedForm);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading your profile."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function updateField<K extends keyof ProfileForm>(
    field: K,
    value: ProfileForm[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleEdit() {
    setOriginalForm(form);
    setError("");
    setSuccess("");
    setEditing(true);
  }

  function handleCancel() {
    setForm(originalForm);
    setEditing(false);
    setError("");
    setSuccess("");
  }

  function getSectionPayload() {
    switch (activeSection) {
      case "business":
        return {
          businessName: form.businessName.trim(),
          businessDescription: form.businessDescription.trim(),
          businessType: form.businessType.trim() || null,
          yearsInBusiness: form.yearsInBusiness.trim() || null,
        };

      case "contact":
        return {
          publicPhone: form.publicPhone.trim() || null,
          businessEmail: form.businessEmail.trim() || null,
          website: form.website.trim() || null,
          showPhoneNumber: form.showPhoneNumber,
        };

      case "location":
        return {
          location: form.location.trim() || null,
          serviceAreas: form.serviceAreas
            .split(",")
            .map((area) => area.trim())
            .filter(Boolean),
          maxTravelDistance: form.maxTravelDistance.trim() || null,
        };

      case "availability":
        return {
          acceptingNewRequests: form.acceptingNewRequests,
          businessHours: form.businessHours.trim() || null,
          emergencyAvailability:
            form.emergencyAvailability.trim() || null,
        };

      case "policies":
        return {
          callOutPolicy: form.callOutPolicy.trim() || null,
          cancellationPolicy: form.cancellationPolicy.trim() || null,
          paymentTerms: form.paymentTerms.trim() || null,
        };
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (activeSection === "business" && !form.businessName.trim()) {
      setError("Please enter your business name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/vendor/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(getSectionPayload()),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save your changes.");
      }

      const savedForm = profileToForm(result.profile);

      setForm(savedForm);
      setOriginalForm(savedForm);
      setEditing(false);

      if (activeSection === "business") {
        window.dispatchEvent(
          new CustomEvent("ojavendor-business-profile-change", {
            detail: {
              businessName: savedForm.businessName,
            },
          })
        );
      }

      setSuccess("Your changes have been saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving your changes."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickAvailabilityToggle() {
    const nextValue = !form.acceptingNewRequests;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/vendor/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          acceptingNewRequests: nextValue,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to update your availability."
        );
      }

      const savedForm = profileToForm(result.profile);

      setForm(savedForm);
      setOriginalForm(savedForm);
      setSuccess("Availability updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your availability."
      );
    } finally {
      setSaving(false);
    }
  }

  function changeSection(section: Section) {
    if (editing) {
      setForm(originalForm);
    }

    setActiveSection(section);
    setEditing(false);
    setError("");
    setSuccess("");
  }

  function renderTextField(
    label: string,
    field: keyof ProfileForm,
    placeholder: string,
    type: "text" | "email" | "url" = "text"
  ) {
    const value = form[field];

    if (typeof value !== "string") return null;

    return (
      <div className={styles.fieldGroup}>
        <label htmlFor={field}>{label}</label>

        {editing ? (
          <input
            id={field}
            type={type}
            className={`${styles.infoBox} ${styles.editField}`}
            value={value}
            onChange={(event) =>
              updateField(field, event.target.value)
            }
            placeholder={placeholder}
          />
        ) : (
          <div className={styles.infoBox}>
            {value || "Not provided"}
          </div>
        )}
      </div>
    );
  }

  function renderTextArea(
    label: string,
    field: keyof ProfileForm,
    placeholder: string,
    usePolicyStyle = false
  ) {
    const value = form[field];

    if (typeof value !== "string") return null;

    return (
      <div
        className={
          usePolicyStyle ? styles.policyGroup : styles.fieldGroup
        }
      >
        <label htmlFor={field}>{label}</label>

        {editing ? (
          <textarea
            id={field}
            className={`${styles.infoBox} ${styles.largeInfoBox} ${styles.editField}`}
            value={value}
            onChange={(event) =>
              updateField(field, event.target.value)
            }
            placeholder={placeholder}
            rows={4}
          />
        ) : (
          <div
            className={
              usePolicyStyle
                ? styles.policyBox
                : `${styles.infoBox} ${styles.largeInfoBox}`
            }
          >
            {value || "Not provided"}
          </div>
        )}
      </div>
    );
  }

  function renderToggle(
    label: string,
    field: "showPhoneNumber" | "acceptingNewRequests"
  ) {
    const value = form[field];

    return (
      <div className={styles.inlineToggleRow}>
        <button
          type="button"
          className={`${styles.smallToggle} ${
            value ? styles.smallToggleOn : styles.smallToggleOff
          }`}
          onClick={() => updateField(field, !value)}
          disabled={!editing || saving}
          aria-label={`Toggle ${label}`}
          aria-pressed={value}
        >
          <span></span>
        </button>

        <strong>{label}</strong>
      </div>
    );
  }

  function renderFormActions() {
    if (!editing) return null;

    return (
      <div className={styles.formActions}>
        <button
          type="button"
          className={styles.cancelButton}
          onClick={handleCancel}
          disabled={saving}
        >
          Cancel
        </button>

        <button
          type="submit"
          className={styles.saveButton}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    );
  }

  function renderSectionHeader(title: string, description: string) {
    return (
      <div className={styles.panelHeader}>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>

        {!editing && (
          <button
            type="button"
            className={styles.editButton}
            onClick={handleEdit}
            disabled={loading || saving}
          >
            Edit
          </button>
        )}
      </div>
    );
  }

  const acceptingRequests = form.acceptingNewRequests;

  return (
    <div className={styles.profilePage}>
      <div className={styles.requestBanner}>
        <div className={styles.requestStatus}>
          <span className={styles.statusDot}></span>

          <div>
            <strong>
              {acceptingRequests
                ? "Accepting new requests"
                : "Not accepting new requests"}
            </strong>

            <p>
              Manage whether customers can send you new service requests.
            </p>
          </div>
        </div>

        <button
          type="button"
          className={`${styles.toggle} ${
            acceptingRequests ? styles.toggleOn : styles.toggleOff
          }`}
          onClick={handleQuickAvailabilityToggle}
          disabled={saving || loading}
          aria-label="Toggle accepting new requests"
          aria-pressed={acceptingRequests}
        >
          <span></span>
        </button>
      </div>

      <div className={styles.pageHeader}>
        <div>
          <h1>Business profile</h1>
          <p>Manage the public information customers see.</p>
        </div>

        <button type="button" className={styles.previewButton}>
          Preview profile
        </button>
      </div>

      <div className={styles.profileLayout}>
        <nav className={styles.profileNav}>
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              className={`${styles.profileNavItem} ${
                activeSection === section.id
                  ? styles.profileNavItemActive
                  : ""
              }`}
              onClick={() => changeSection(section.id)}
            >
              {section.label}
            </button>
          ))}
        </nav>

        <div className={styles.profilePanel}>
          {loading ? (
            <p>Loading your business profile...</p>
          ) : (
            <>
              {error && (
                <div className={styles.formError}>{error}</div>
              )}

              {success && (
                <div className={styles.formSuccess}>{success}</div>
              )}

              <form onSubmit={handleSave}>
                {activeSection === "business" && (
                  <section>
                    {renderSectionHeader(
                      "Business details",
                      "Keep this information clear, accurate and up to date."
                    )}

                    {renderTextField(
                      "Business name",
                      "businessName",
                      "Enter your business name"
                    )}

                    {renderTextArea(
                      "Business description",
                      "businessDescription",
                      "Describe your business and the services you offer"
                    )}

                    <div className={styles.twoColumns}>
                      {renderTextField(
                        "Business type",
                        "businessType",
                        "e.g. Registered business"
                      )}

                      {renderTextField(
                        "Years in business",
                        "yearsInBusiness",
                        "e.g. 2017"
                      )}
                    </div>
                  </section>
                )}

                {activeSection === "contact" && (
                  <section>
                    {renderSectionHeader(
                      "Contact information",
                      "Manage the contact details customers can see."
                    )}

                    {renderTextField(
                      "Public phone number",
                      "publicPhone",
                      "Enter your business phone number"
                    )}

                    {renderTextField(
                      "Business email",
                      "businessEmail",
                      "Enter your business email",
                      "email"
                    )}

                    {renderTextField(
                      "Website",
                      "website",
                      "https://example.com",
                      "url"
                    )}

                    {renderToggle(
                      "Show phone number on my public profile",
                      "showPhoneNumber"
                    )}
                  </section>
                )}

                {activeSection === "location" && (
                  <section>
                    {renderSectionHeader(
                      "Location & service areas",
                      "Manage your business location and the areas you serve."
                    )}

                    {renderTextField(
                      "Business base",
                      "location",
                      "e.g. Ibadan, Oyo State"
                    )}

                    {renderTextArea(
                      "Service areas",
                      "serviceAreas",
                      "Enter areas separated by commas. e.g. Ibadan, Lagos, Abeokuta"
                    )}

                    <p>
                      Separate multiple service areas with commas.
                    </p>

                    {renderTextField(
                      "Maximum travel distance",
                      "maxTravelDistance",
                      "e.g. 20 km"
                    )}
                  </section>
                )}

                {activeSection === "availability" && (
                  <section>
                    {renderSectionHeader(
                      "Availability",
                      "Manage when customers can request your services."
                    )}

                    <div className={styles.availabilityBox}>
                      <div className={styles.availabilityIndicator}>
                        <span></span>
                      </div>

                      <div className={styles.availabilityText}>
                        <strong>
                          {acceptingRequests
                            ? "Accepting new requests"
                            : "Not accepting new requests"}
                        </strong>

                        <p>
                          This setting applies everywhere on OjaVendor.
                        </p>
                      </div>

                      <button
                        type="button"
                        className={`${styles.toggle} ${
                          acceptingRequests
                            ? styles.toggleOn
                            : styles.toggleOff
                        }`}
                        onClick={() =>
                          updateField(
                            "acceptingNewRequests",
                            !acceptingRequests
                          )
                        }
                        disabled={!editing || saving}
                        aria-label="Toggle accepting new requests"
                        aria-pressed={acceptingRequests}
                      >
                        <span></span>
                      </button>
                    </div>

                    {renderTextArea(
                      "Business hours",
                      "businessHours",
                      "e.g. Monday - Friday: 8am - 5pm; Saturday: 9am - 2pm"
                    )}

                    {renderTextField(
                      "Emergency availability",
                      "emergencyAvailability",
                      "e.g. Available for emergencies 24/7"
                    )}
                  </section>
                )}

                {activeSection === "policies" && (
                  <section>
                    {renderSectionHeader(
                      "Customer policies",
                      "Set clear expectations for your customers."
                    )}

                    {renderTextArea(
                      "Call-out policy",
                      "callOutPolicy",
                      "Explain your call-out charges and conditions.",
                      true
                    )}

                    {renderTextArea(
                      "Cancellation policy",
                      "cancellationPolicy",
                      "Explain your cancellation terms.",
                      true
                    )}

                    {renderTextArea(
                      "Payment terms",
                      "paymentTerms",
                      "Explain when and how customers should pay.",
                      true
                    )}
                  </section>
                )}

                {renderFormActions()}
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
