
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import CustomerSidebar from "../../customerSidebar";

type Service = {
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

type Business = {
  id: string;
  name: string;
  categories: string[];
  businessDescription: string | null;
  location: string | null;
  image: string | null;
  services: Service[];
};

function formatPrice(service: Service) {
  if (service.pricingModel === "QUOTE_REQUIRED") {
    return "Quote provided";
  }

  if (service.price === null || service.price === undefined) {
    return "Price unavailable";
  }

  const amount = Number(service.price);

  if (!Number.isFinite(amount)) {
    return "Price unavailable";
  }

  const formatted = new Intl.NumberFormat("en-NG", {
    maximumFractionDigits: 2,
  }).format(amount);

  return service.pricingModel === "STARTING_PRICE"
    ? `From ₦${formatted}`
    : `₦${formatted}`;
}

export default function BusinessPage() {
  const router = useRouter();
  const params = useParams();

  const businessId = params?.businessId as string;

  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [saved, setSaved] = useState(false);
  const [contacting, setContacting] = useState(false);
  const [contactError, setContactError] = useState("");

  // Service request form state
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [requestDescription, setRequestDescription] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [requestLocation, setRequestLocation] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");
  const [requestSubmitting, setRequestSubmitting] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [requestSuccess, setRequestSuccess] = useState("");
  const [requestFiles, setRequestFiles] = useState<File[]>([]);
const [requestPreviews, setRequestPreviews] = useState<string[]>([]);

  useEffect(() => {
    if (!businessId) return;

    const loadBusiness = async () => {
      try {
        setLoading(true);
        setPageError("");

        const response = await fetch("/api/marketplace/services", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load businesses."
          );
        }

        const businesses: Business[] = result.businesses || [];

        const selectedBusiness = businesses.find(
          (item) => item.id === businessId
        );

        if (!selectedBusiness) {
          setBusiness(null);
          setPageError(
            "This business could not be found or is no longer available."
          );
          return;
        }

        setBusiness(selectedBusiness);

        const savedBusinesses: string[] = JSON.parse(
          localStorage.getItem("ojavendor-saved-businesses") || "[]"
        );

        setSaved(savedBusinesses.includes(selectedBusiness.id));
      } catch (error) {
        setPageError(
          error instanceof Error
            ? error.message
            : "Something went wrong while loading this business."
        );
      } finally {
        setLoading(false);
      }
    };

    loadBusiness();
  }, [businessId]);

  const toggleSaved = () => {
    if (!business) return;

    const savedBusinesses: string[] = JSON.parse(
      localStorage.getItem("ojavendor-saved-businesses") || "[]"
    );

    let updated: string[];

    if (savedBusinesses.includes(business.id)) {
      updated = savedBusinesses.filter((id) => id !== business.id);
      setSaved(false);
    } else {
      updated = [...savedBusinesses, business.id];
      setSaved(true);
    }

    localStorage.setItem(
      "ojavendor-saved-businesses",
      JSON.stringify(updated)
    );
  };

  // CONTACT: Keep the existing enquiry functionality.
  const createEnquiry = async (serviceName: string) => {
    if (!business || contacting) return;

    try {
      setContacting(true);
      setContactError("");

      const response = await fetch("/api/enquiries", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vendorProfileId: business.id,
          serviceName,
        }),
      });

      const result = await response.json();

      if (
        !response.ok ||
        !result.success ||
        !result.enquiry?.id
      ) {
        throw new Error(
          result.message || "Unable to create your enquiry."
        );
      }

      router.push(
        `/dashboard/customer/enquiries?conversation=${encodeURIComponent(
          result.enquiry.id
        )}`
      );
    } catch (error) {
      setContactError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setContacting(false);
    }
  };

  // REQUEST: Open the form for the selected service.
const openRequestForm = (service: Service) => {
  // Clean up previous image previews.
  requestPreviews.forEach((preview) =>
    URL.revokeObjectURL(preview)
  );

  setSelectedService(service);
  setRequestDescription(service.description || "");
  setPreferredDate("");
  setPreferredTime("");
  setRequestLocation(
    service.serviceArea || business?.location || ""
  );
  setCustomerNotes("");

  setRequestFiles([]);
  setRequestPreviews([]);

  setRequestError("");
  setRequestSuccess("");
};

// REQUEST: Close the service request form.
const closeRequestForm = () => {
  if (requestSubmitting) return;

  requestPreviews.forEach((preview) =>
    URL.revokeObjectURL(preview)
  );

  setRequestFiles([]);
  setRequestPreviews([]);

  setSelectedService(null);
  setRequestDescription("");
  setPreferredDate("");
  setPreferredTime("");
  setRequestLocation("");
  setCustomerNotes("");
  setRequestError("");
  setRequestSuccess("");
};

// REQUEST: Handle uploaded photos.
const handleRequestImages = (
  event: React.ChangeEvent<HTMLInputElement>
) => {
  const selected = Array.from(event.target.files || []);

  if (!selected.length) return;

  const validTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  const remaining = 5 - requestFiles.length;

  if (remaining <= 0) {
    setRequestError("You can upload a maximum of 5 photos.");
    event.target.value = "";
    return;
  }

  const accepted: File[] = [];

  for (const file of selected) {
    if (!validTypes.includes(file.type)) {
      setRequestError(
        "Only JPG, PNG and WEBP photos are allowed."
      );
      continue;
    }

    if (file.size > 5 * 1024 * 1024) {
      setRequestError(`${file.name} exceeds the 5MB limit.`);
      continue;
    }

    accepted.push(file);
  }

  const updated = [
    ...requestFiles,
    ...accepted.slice(0, remaining),
  ];

  setRequestFiles(updated);

  setRequestPreviews(
    updated.map((file) => URL.createObjectURL(file))
  );

  if (selected.length > remaining) {
    setRequestError("You can upload a maximum of 5 photos.");
  } else if (accepted.length === selected.length) {
    setRequestError("");
  }

  event.target.value = "";
};

// REQUEST: Remove an uploaded photo.
const removeRequestImage = (index: number) => {
  URL.revokeObjectURL(requestPreviews[index]);

  const updatedFiles = requestFiles.filter(
    (_, i) => i !== index
  );

  const updatedPreviews = requestPreviews.filter(
    (_, i) => i !== index
  );

  setRequestFiles(updatedFiles);
  setRequestPreviews(updatedPreviews);
};

  // REQUEST: Submit a real service request with photo attachments.
const submitServiceRequest = async (
  event: FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  if (!business || !selectedService || requestSubmitting) return;

  try {
    setRequestSubmitting(true);
    setRequestError("");
    setRequestSuccess("");

    const formData = new FormData();

    formData.append("vendorProfileId", business.id);
    formData.append("serviceId", selectedService.id);
    formData.append("description", requestDescription.trim());
    formData.append("preferredDate", preferredDate || "");
    formData.append("preferredTime", preferredTime || "");
    formData.append("location", requestLocation.trim());
    formData.append("customerNotes", customerNotes.trim());

    requestFiles.forEach((file) => {
      formData.append("attachments", file);
    });

    const response = await fetch("/api/customer/requests", {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Unable to submit your service request."
      );
    }

    // Release temporary image preview URLs.
    requestPreviews.forEach((preview) => {
      URL.revokeObjectURL(preview);
    });

    // Clear the request form.
    setRequestFiles([]);
    setRequestPreviews([]);
    setSelectedService(null);
    setRequestDescription("");
    setPreferredDate("");
    setPreferredTime("");
    setRequestLocation("");
    setCustomerNotes("");
    setRequestError("");

    setRequestSuccess(
      "Your service request has been submitted successfully. The vendor will review your request."
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  } catch (error) {
    setRequestError(
      error instanceof Error
        ? error.message
        : "Something went wrong. Please try again."
    );
  } finally {
    setRequestSubmitting(false);
  }
};

const activeServices =
  business?.services?.filter(
    (service) => service.status === "ACTIVE"
  ) || [];

const serviceAreas = Array.from(
  new Set(
    activeServices
      .map((service) => service.serviceArea?.trim())
      .filter((area): area is string => Boolean(area))
  )
);

const serviceImages = Array.from(
  new Set(
    activeServices.flatMap((service) => service.imageUrls || [])
  )
);

const initials = business?.name
  .split(" ")
  .map((word) => word[0])
  .slice(0, 2)
  .join("")
  .toUpperCase();

return (
  <main
    className="businessProfilePage"
    style={{
      minHeight: "100vh",
      background: "#f8f9f5",
      color: "#17352d",
      fontFamily: "Arial, sans-serif",
    }}
  >
    <CustomerSidebar />

    <div
      className="businessProfileLayout"
      style={{
        marginLeft: "235px",
        minHeight: "100vh",
      }}
    >
      <header
        className="businessProfileHeader"
        style={{
          position: "fixed",
          top: 0,
          left: "235px",
          right: 0,
          height: "68px",
          background: "#ffffff",
          borderBottom: "1px solid #e5e8e3",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 32px",
          boxSizing: "border-box",
          zIndex: 50,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            color: "#777",
            fontSize: "13px",
          }}
        >
          <span style={{ fontSize: "18px" }}>⌕</span>
          <span>Search OjaVendor</span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
            fontSize: "13px",
            color: "#17352d",
          }}
        >
          <span>Help &amp; support</span>

          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              background: "#075646",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "11px",
              fontWeight: 600,
            }}
          >
            AO
          </div>
        </div>
      </header>

      <section
        className="businessProfileContent"
        style={{
          padding: "104px 42px 60px",
          maxWidth: "1280px",
          margin: "0 auto",
          boxSizing: "border-box",
        }}
      >
        <Link
          href="/dashboard/customer/services"
          style={{
            display: "inline-block",
            marginBottom: "28px",
            color: "#17352d",
            textDecoration: "none",
            fontSize: "14px",
            lineHeight: 1,
          }}
          >
            ← Back to services
          </Link>

          {loading && (
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #e0e4df",
                padding: "40px",
                color: "#777",
                fontSize: "13px",
              }}
            >
              Loading business profile...
            </div>
          )}

          {!loading && pageError && (
            <div
              role="alert"
              style={{
                background: "#ffffff",
                border: "1px solid #f2c6bd",
                padding: "24px",
                color: "#b42318",
                fontSize: "13px",
              }}
            >
              {pageError}
            </div>
          )}

          {!loading && business && (
            <>
              {contactError && (
                <p
                  role="alert"
                  style={{
                    color: "#b42318",
                    background: "#fff0ed",
                    border: "1px solid #f2c6bd",
                    padding: "12px 16px",
                    margin: "0 0 16px",
                    fontSize: "13px",
                  }}
                >
                  {contactError}
                </p>
              )}

              {requestSuccess && (
                <p
                  role="status"
                  style={{
                    color: "#075646",
                    background: "#edf5f1",
                    border: "1px solid #c9e2d6",
                    padding: "12px 16px",
                    margin: "0 0 16px",
                    fontSize: "13px",
                    lineHeight: 1.6,
                  }}
                >
                  ✓ {requestSuccess}
                </p>
              )}

              {/* BUSINESS HERO */}

              <section
                className="businessProfileHero"
                style={{
                  background: "#ffffff",
                  border: "1px solid #e0e4df",
                }}
              >
                <div
                  className="businessProfileCover"
                  style={{
                    width: "100%",
                    height: "310px",
                    overflow: "hidden",
                    background: "#edf5f1",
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
                        objectPosition: "center",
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
                        color: "#075646",
                        fontSize: "42px",
                        fontWeight: 600,
                      }}
                    >
                      {initials}
                    </div>
                  )}
                </div>

                <div
                  className="businessProfileHeroInfo"
                  style={{
                    minHeight: "174px",
                    padding: "28px 38px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "30px",
                    boxSizing: "border-box",
                    flexWrap: "wrap",
                  }}
                >
                  <div
                    className="businessProfileIdentity"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "20px",
                      minWidth: 0,
                    }}
                  >
                    <div
                      className="businessProfileInitials"
                      style={{
                        width: "82px",
                        height: "82px",
                        flexShrink: 0,
                        background: "#075646",
                        color: "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "20px",
                        fontWeight: 600,
                      }}
                    >
                      {initials}
                    </div>

                    <div className="businessProfileIdentityText">
                      <div
                        style={{
                          color: "#267760",
                          fontSize: "10px",
                          fontWeight: 700,
                          marginBottom: "8px",
                          letterSpacing: "0.2px",
                        }}
                      >
                        ♢ VERIFIED BUSINESS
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
                        {business.name}
                      </h1>

                      <p
                        style={{
                          margin: "7px 0 10px",
                          color: "#777",
                          fontSize: "12px",
                          lineHeight: 1.4,
                        }}
                      >
                        {business.businessDescription ||
                          business.categories?.join(" · ") ||
                          "Professional services"}
                      </p>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "18px",
                          color: "#555",
                          fontSize: "10px",
                        }}
                      >
                        {business.location && (
                          <span>⌖ {business.location}</span>
                        )}

                        <span>
                          {activeServices.length} active{" "}
                          {activeServices.length === 1
                            ? "service"
                            : "services"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    className="businessProfileActions"
                    style={{
                      display: "flex",
                      gap: "10px",
                      flexShrink: 0,
                    }}
                  >
                    <button
                      type="button"
                      onClick={toggleSaved}
                      style={{
                        minWidth: "100px",
                        height: "58px",
                        border: "1px solid #dfe3df",
                        background: "#ffffff",
                        color: "#17352d",
                        padding: "0 20px",
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                    >
                      {saved ? "♥ Saved" : "♡ Save"}
                    </button>

                    {/* CONTACT REMAINS AN ENQUIRY */}
                    <button
                      type="button"
                      disabled={contacting || activeServices.length === 0}
                      onClick={() =>
                        createEnquiry(
                          activeServices[0]?.name || "General enquiry"
                        )
                      }
                      style={{
                        minWidth: "130px",
                        height: "58px",
                        border: "1px solid #dfe3df",
                        background: "#ffffff",
                        color: "#17352d",
                        padding: "0 24px",
                        fontSize: "12px",
                        cursor: contacting ? "not-allowed" : "pointer",
                        opacity:
                          contacting || activeServices.length === 0
                            ? 0.65
                            : 1,
                      }}
                    >
                      {contacting ? "Connecting..." : "Contact"}
                    </button>
                  </div>
                </div>
              </section>

              {/* CONTENT GRID */}

              <div
                className="businessProfileGrid"
                style={{
                  display: "grid",
                  gridTemplateColumns: "minmax(0, 1fr) 300px",
                  gap: "18px",
                  marginTop: "18px",
                  alignItems: "start",
                }}
              >
                <div className="businessProfileMainColumn">
                  {/* ABOUT */}

                  <section
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e1e4df",
                      padding: "28px",
                      marginBottom: "18px",
                    }}
                  >
                    <h2
                      style={{
                        margin: "0 0 12px",
                        fontSize: "18px",
                        fontWeight: 500,
                        color: "#17352d",
                      }}
                    >
                      About the business
                    </h2>

                    <p
                      style={{
                        margin: 0,
                        color: "#777",
                        fontSize: "11px",
                        lineHeight: 1.7,
                      }}
                    >
                      {business.businessDescription ||
                        "No business description has been added yet."}
                    </p>
                  </section>

                  {/* SERVICES */}

                  <section
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e1e4df",
                      padding: "28px",
                      marginBottom: "18px",
                    }}
                  >
                    <h2
                      style={{
                        margin: "0 0 15px",
                        fontSize: "18px",
                        fontWeight: 500,
                        color: "#17352d",
                      }}
                    >
                      Services
                    </h2>

                    {activeServices.length === 0 ? (
                      <p
                        style={{
                          color: "#777",
                          fontSize: "12px",
                          padding: "16px 0",
                        }}
                      >
                        This business has no active services available
                        right now.
                      </p>
                    ) : (
                      activeServices.map((service) => (
                        <div
                          key={service.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "20px",
                            padding: "16px 0",
                            borderTop: "1px solid #eeeeeb",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "14px",
                              minWidth: 0,
                            }}
                          >
                            <div
                              style={{
                                width: "36px",
                                height: "36px",
                                flexShrink: 0,
                                background: "#edf5f1",
                                color: "#075646",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "15px",
                              }}
                            >
                              ⚙
                            </div>

                            <div>
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: 600,
                                  color: "#17352d",
                                }}
                              >
                                {service.name}
                              </div>

                              <div
                                style={{
                                  marginTop: "5px",
                                  color: "#777",
                                  fontSize: "9px",
                                }}
                              >
                                {formatPrice(service)}
                                {service.serviceArea
                                  ? ` · ${service.serviceArea}`
                                  : ""}
                              </div>
                            </div>
                          </div>

                          {/* REQUEST OPENS THE SERVICE REQUEST FORM */}
                          <button
                            type="button"
                            onClick={() => openRequestForm(service)}
                            style={{
                              border: 0,
                              background: "transparent",
                              color: "#17352d",
                              textDecoration: "underline",
                              fontSize: "10px",
                              cursor: "pointer",
                              flexShrink: 0,
                            }}
                          >
                            Request
                          </button>
                        </div>
                      ))
                    )}
                  </section>

                  {/* SERVICE IMAGES */}

                  {serviceImages.length > 0 && (
                    <section
                      style={{
                        background: "#ffffff",
                        border: "1px solid #e1e4df",
                        padding: "28px",
                      }}
                    >
                      <h2
                        style={{
                          margin: "0 0 15px",
                          fontSize: "18px",
                          fontWeight: 500,
                          color: "#17352d",
                        }}
                      >
                        Service images
                      </h2>

                      <div
                        className="businessProfileImageGrid"
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(3, 1fr)",
                          gap: "8px",
                        }}
                      >
                        {serviceImages.map((image, index) => (
                          <div
                            key={`${image}-${index}`}
                            style={{
                              height: "145px",
                              overflow: "hidden",
                              background: "#edf5f1",
                            }}
                          >
                            <img
                              src={image}
                              alt={`${business.name} service ${index + 1}`}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                display: "block",
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                {/* RIGHT COLUMN */}

                <aside className="businessProfileAside">
                  <section
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e1e4df",
                      padding: "25px",
                      marginBottom: "18px",
                    }}
                  >
                    <h2
                      style={{
                        margin: "0 0 20px",
                        fontSize: "17px",
                        fontWeight: 500,
                        color: "#17352d",
                      }}
                    >
                      Business details
                    </h2>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "16px",
                        color: "#666",
                        fontSize: "10px",
                      }}
                    >
                      <div>♢ &nbsp; Identity verified</div>
                      <div>✓ &nbsp; Business details reviewed</div>

                      {business.location && (
                        <div>⌖ &nbsp; {business.location}</div>
                      )}

                      <div>
                        ✓ &nbsp; {activeServices.length} active services
                      </div>
                    </div>

                    <button
                      type="button"
                      style={{
                        marginTop: "24px",
                        border: 0,
                        background: "transparent",
                        padding: 0,
                        color: "#a55a4a",
                        fontSize: "9px",
                        cursor: "pointer",
                      }}
                      onClick={() => {
                        window.location.href =
                          "mailto:support@ojavendor.com?subject=Report business";
                      }}
                    >
                      Report this business
                    </button>
                  </section>

                  {/* SERVICE AREAS */}

                  <section
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e1e4df",
                      padding: "25px",
                    }}
                  >
                    <h2
                      style={{
                        margin: "0 0 14px",
                        fontSize: "17px",
                        fontWeight: 500,
                        color: "#17352d",
                      }}
                    >
                      Service areas
                    </h2>

                    <p
                      style={{
                        margin: 0,
                        color: "#777",
                        fontSize: "10px",
                        lineHeight: 1.7,
                      }}
                    >
                      {serviceAreas.length > 0
                        ? serviceAreas.join(" · ")
                        : business.location || "Not specified"}
                    </p>
                  </section>
                </aside>
              </div>
            </>
          )}
        </section>
      </div>

      {/* SERVICE REQUEST MODAL */}

      {selectedService && (
        <div
          onClick={closeRequestForm}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            background: "rgba(15, 35, 29, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            overflowY: "auto",
          }}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-modal-title"
            style={{
              width: "100%",
              maxWidth: "560px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#ffffff",
              borderRadius: "8px",
              padding: "30px",
              boxSizing: "border-box",
              color: "#17352d",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "15px",
                marginBottom: "24px",
              }}
            >
              <div>
                <h2
                  id="request-modal-title"
                  style={{
                    margin: 0,
                    fontSize: "21px",
                    fontWeight: 600,
                  }}
                >
                  Request this service
                </h2>

                <p
                  style={{
                    margin: "8px 0 0",
                    color: "#777",
                    fontSize: "12px",
                  }}
                >
                  Send your service requirements to {business?.name}.
                </p>
              </div>

              <button
                type="button"
                onClick={closeRequestForm}
                disabled={requestSubmitting}
                aria-label="Close request form"
                style={{
                  border: 0,
                  background: "#edf5f1",
                  color: "#17352d",
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  cursor: requestSubmitting ? "not-allowed" : "pointer",
                  fontSize: "18px",
                  flexShrink: 0,
                }}
              >
                ×
              </button>
            </div>

            <div
              style={{
                background: "#edf5f1",
                padding: "14px",
                marginBottom: "22px",
              }}
            >
              <div style={{ fontSize: "10px", color: "#777" }}>
                SELECTED SERVICE
              </div>

              <div
                style={{
                  marginTop: "5px",
                  fontSize: "14px",
                  fontWeight: 600,
                }}
              >
                {selectedService.name}
              </div>

              <div
                style={{
                  marginTop: "5px",
                  color: "#777",
                  fontSize: "11px",
                }}
              >
                {formatPrice(selectedService)}
              </div>
            </div>

            {requestError && (
              <div
                role="alert"
                style={{
                  background: "#fff0ed",
                  border: "1px solid #f2c6bd",
                  color: "#b42318",
                  padding: "12px",
                  fontSize: "12px",
                  marginBottom: "18px",
                }}
              >
                {requestError}
              </div>
            )}

            <form onSubmit={submitServiceRequest}>
              <div style={{ marginBottom: "17px" }}>
                <label
                  htmlFor="request-description"
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    marginBottom: "8px",
                  }}
                >
                  Describe the service you need *
                </label>

                <textarea
                  id="request-description"
                  required
                  minLength={10}
                  value={requestDescription}
                  onChange={(event) =>
                    setRequestDescription(event.target.value)
                  }
                  placeholder="Explain what you need the vendor to do..."
                  rows={4}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "12px",
                    border: "1px solid #dfe3df",
                    borderRadius: "4px",
                    fontSize: "12px",
                    fontFamily: "Arial, sans-serif",
                    resize: "vertical",
                    outlineColor: "#075646",
                  }}
                />
              </div>

              <div
                className="requestDateTimeGrid"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "14px",
                  marginBottom: "17px",
                }}
              >
                <div>
                  <label
                    htmlFor="request-date"
                    style={{
                      display: "block",
                      fontSize: "12px",
                      fontWeight: 600,
                      marginBottom: "8px",
                    }}
                  >
                    Preferred date
                  </label>

                  <input
                    id="request-date"
                    type="date"
                    min={new Date().toLocaleDateString("en-CA")}
                    value={preferredDate}
                    onChange={(event) =>
                      setPreferredDate(event.target.value)
                    }
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "12px",
                      border: "1px solid #dfe3df",
                      borderRadius: "4px",
                      fontSize: "12px",
                    }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="request-time"
                    style={{
                      display: "block",
                      fontSize: "12px",
                      fontWeight: 600,
                      marginBottom: "8px",
                    }}
                  >
                    Preferred time
                  </label>

                  <input
                    id="request-time"
                    type="time"
                    value={preferredTime}
                    onChange={(event) =>
                      setPreferredTime(event.target.value)
                    }
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "12px",
                      border: "1px solid #dfe3df",
                      borderRadius: "4px",
                      fontSize: "12px",
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: "17px" }}>
                <label
                  htmlFor="request-location"
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    marginBottom: "8px",
                  }}
                >
                  Service location *
                </label>

                <input
                  id="request-location"
                  type="text"
                  required
                  minLength={3}
                  value={requestLocation}
                  onChange={(event) =>
                    setRequestLocation(event.target.value)
                  }
                  placeholder="Enter where you need the service"
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "12px",
                    border: "1px solid #dfe3df",
                    borderRadius: "4px",
                    fontSize: "12px",
                  }}
                />
              </div>

              <div style={{ marginBottom: "22px" }}>
                <label
                  htmlFor="request-notes"
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    marginBottom: "8px",
                  }}
                >
                  Additional notes (optional)
                </label>

                <textarea
                  id="request-notes"
                  value={customerNotes}
                  onChange={(event) =>
                    setCustomerNotes(event.target.value)
                  }
                  placeholder="Anything else the vendor should know?"
                  rows={3}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "12px",
                    border: "1px solid #dfe3df",
                    borderRadius: "4px",
                    fontSize: "12px",
                    fontFamily: "Arial, sans-serif",
                    resize: "vertical",
                  }}
                />
<div style={{ marginBottom: "22px" }}>
  <label
    htmlFor="request-attachments"
    style={{
      display: "block",
      fontSize: "12px",
      fontWeight: 600,
      marginBottom: "8px",
    }}
  >
    Attach photos (optional)
  </label>

  <input
    id="request-attachments"
    type="file"
    accept="image/jpeg,image/png,image/webp"
    multiple
    onChange={handleRequestImages}
    disabled={requestSubmitting || requestFiles.length >= 5}
    style={{
      display: "block",
      width: "100%",
      padding: "12px",
      border: "1px dashed #aabbb2",
      background: "#f8faf8",
      fontSize: "12px",
      boxSizing: "border-box",
    }}
  />

  <p style={{ color: "#777", fontSize: "10px", marginTop: "7px" }}>
    Upload up to 5 JPG, PNG or WEBP photos. Maximum 5MB per photo.
  </p>

  {requestPreviews.length > 0 && (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        gap: "10px",
        marginTop: "14px",
      }}
    >
      {requestPreviews.map((preview, index) => (
        <div key={preview} style={{ position: "relative" }}>
          <img
            src={preview}
            alt={`Request attachment ${index + 1}`}
            style={{
              width: "100%",
              height: "95px",
              objectFit: "cover",
              display: "block",
              borderRadius: "4px",
            }}
          />

          <button
            type="button"
            onClick={() => removeRequestImage(index)}
            disabled={requestSubmitting}
            style={{
              marginTop: "5px",
              border: 0,
              background: "transparent",
              color: "#b42318",
              fontSize: "10px",
              cursor: "pointer",
            }}
          >
            Remove photo
          </button>
        </div>
      ))}
    </div>
  )}

  <p style={{ color: "#777", fontSize: "10px" }}>
    {requestFiles.length}/5 photos selected
  </p>
</div>

              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  onClick={closeRequestForm}
                  disabled={requestSubmitting}
                  style={{
                    height: "44px",
                    padding: "0 20px",
                    border: "1px solid #dfe3df",
                    background: "#ffffff",
                    color: "#17352d",
                    cursor: requestSubmitting ? "not-allowed" : "pointer",
                    fontSize: "12px",
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={requestSubmitting}
                  style={{
                    height: "44px",
                    padding: "0 22px",
                    border: 0,
                    background: "#075646",
                    color: "#ffffff",
                    cursor: requestSubmitting ? "not-allowed" : "pointer",
                    opacity: requestSubmitting ? 0.7 : 1,
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  {requestSubmitting ? "Submitting..." : "Submit request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BUSINESS PROFILE RESPONSIVE STYLES */}

      <style jsx global>{`
        @media (max-width: 750px) {
          .businessProfilePage {
            width: 100% !important;
            overflow-x: hidden !important;
          }

          .businessProfileLayout {
            width: 100% !important;
            margin-left: 0 !important;
            min-height: 100vh;
          }

          /* The CustomerSidebar mobile bar handles mobile navigation */
          .businessProfileHeader {
            display: none !important;
          }

          .businessProfileContent {
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 24px 16px 35px !important;
            box-sizing: border-box !important;
          }

          .businessProfileContent > a {
            margin-bottom: 20px !important;
          }

          .businessProfileHero {
            width: 100% !important;
            box-sizing: border-box !important;
          }

          .businessProfileCover {
            height: 200px !important;
          }

          .businessProfileHeroInfo {
            min-height: auto !important;
            padding: 20px !important;
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 20px !important;
          }

          .businessProfileIdentity {
            width: 100% !important;
            gap: 12px !important;
            align-items: flex-start !important;
          }

          .businessProfileInitials {
            width: 58px !important;
            height: 58px !important;
            flex: 0 0 58px !important;
            font-size: 16px !important;
          }

          .businessProfileIdentityText {
            min-width: 0 !important;
            flex: 1 !important;
          }

          .businessProfileIdentityText h1 {
            font-size: 22px !important;
            line-height: 1.25 !important;
            letter-spacing: -0.5px !important;
            overflow-wrap: anywhere !important;
          }

          .businessProfileIdentityText p {
            overflow-wrap: anywhere !important;
          }

          .businessProfileActions {
            width: 100% !important;
            flex-shrink: 1 !important;
          }

          .businessProfileActions button {
            flex: 1 !important;
            min-width: 0 !important;
            height: 46px !important;
            padding: 0 10px !important;
          }

          .businessProfileGrid {
            width: 100% !important;
            grid-template-columns: minmax(0, 1fr) !important;
            gap: 16px !important;
            margin-top: 16px !important;
          }

          .businessProfileMainColumn,
          .businessProfileAside {
            width: 100% !important;
            min-width: 0 !important;
          }

          .businessProfileGrid section {
            box-sizing: border-box !important;
            max-width: 100% !important;
          }

          .businessProfileMainColumn > section,
          .businessProfileAside > section {
            padding: 20px !important;
          }

          .businessProfileImageGrid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }

          .requestDateTimeGrid {
            grid-template-columns: minmax(0, 1fr) !important;
          }

          .businessProfileImageGrid > div {
            height: 125px !important;
            min-width: 0 !important;
          }

          .businessProfileMainColumn > section > div[style*="justify-content: space-between"] {
            gap: 12px !important;
          }

          .businessProfileMainColumn button {
            white-space: nowrap;
          }
        }

        @media (max-width: 380px) {
          .businessProfileContent {
            padding-left: 12px !important;
            padding-right: 12px !important;
          }

          .businessProfileHeroInfo {
            padding: 16px !important;
          }

          .businessProfileIdentity {
            gap: 10px !important;
          }

          .businessProfileIdentityText h1 {
            font-size: 19px !important;
          }

          .businessProfileActions button {
            font-size: 11px !important;
          }
        }
      `}</style>
    </main>
  );
}
