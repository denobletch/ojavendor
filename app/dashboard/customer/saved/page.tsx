
"use client";

import { useEffect, useState } from "react";
import CustomerTopbar from "../customerTopbar";
import Link from "next/link";
import CustomerSidebar from "../customerSidebar";
import {
  Search,
  Heart,
  BadgeCheck,
  MapPin,
  ArrowRight,
  Star,
} from "lucide-react";
import "./saved-responsive.css";

type Business = {
  id: string;
  name: string;
  businessType: string | null;
  category: string;
  categories: string[];
  description: string;
  location: string;
  image: string;
  serviceCount: number;
  serviceNames: string[];
  savedAt: string;
  rating?: number | null;
  reviewCount?: number;
  isPromoted?: boolean;
  isVerified?: boolean;
};

export default function SavedBusinessesPage() {
  const [savedBusinesses, setSavedBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingBusinesses, setRemovingBusinesses] = useState<string[]>([]);

  useEffect(() => {
    let isMounted = true;

    async function loadSavedBusinesses() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/customer/saved-businesses", {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load your saved businesses."
          );
        }

        if (isMounted) {
          setSavedBusinesses(data.businesses || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading saved businesses."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void loadSavedBusinesses();

    return () => {
      isMounted = false;
    };
  }, []);

  const removeSaved = async (businessId: string) => {
    if (removingBusinesses.includes(businessId)) return;

    setRemovingBusinesses((current) => [...current, businessId]);

    try {
      const response = await fetch("/api/customer/saved-businesses", {
        method: "DELETE",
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
          data.message || "Unable to remove this saved business."
        );
      }

      setSavedBusinesses((current) =>
        current.filter((business) => business.id !== businessId)
      );
    } catch (err) {
      console.error("REMOVE SAVED BUSINESS ERROR:", err);

      alert(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setRemovingBusinesses((current) =>
        current.filter((id) => id !== businessId)
      );
    }
  };

  return (
    <main className="savedBusinessesPage">
      <CustomerSidebar />

      <div className="savedBusinessesLayout">
        {/* SHARED CUSTOMER TOP BAR */}
<CustomerTopbar />

        <section className="savedBusinessesContent">
          <div className="savedPageHeading">
            <div>
              <h1>Saved businesses</h1>
              <p>Your shortlist of trusted providers.</p>
            </div>

            {!loading && !error && savedBusinesses.length > 0 && (
              <div className="savedCount">
                <strong>{savedBusinesses.length}</strong>
                <span>
                  {savedBusinesses.length === 1
                    ? "Saved business"
                    : "Saved businesses"}
                </span>
              </div>
            )}
          </div>

          {loading && (
            <div className="savedState">
              <div className="savedLoader" />
              <p>Loading your saved businesses...</p>
            </div>
          )}

          {!loading && error && (
            <div className="savedState savedError">
              <div className="savedStateIcon">!</div>
              <h2>Unable to load saved businesses</h2>
              <p>{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && savedBusinesses.length > 0 && (
            <div className="savedBusinessGrid">
              {savedBusinesses.map((business) => {
                const isRemoving = removingBusinesses.includes(business.id);

                return (
                  <article className="savedBusinessCard" key={business.id}>
                    <div className="savedBusinessImage">
                      {business.image ? (
                        <img src={business.image} alt={business.name} />
                      ) : (
                        <div className="savedImagePlaceholder">
                          <span>O</span>
                          <small>Business image</small>
                        </div>
                      )}

                      {(business.isVerified !== false) && (
                        <span className="savedVerifiedBadge">
                          <BadgeCheck size={12} />
                          VERIFIED
                        </span>
                      )}

                      {business.isPromoted && (
                        <span className="savedPromotedBadge">
                          PROMOTED
                        </span>
                      )}

                      <button
                        type="button"
                        className="savedRemoveButton"
                        onClick={() => removeSaved(business.id)}
                        disabled={isRemoving}
                        aria-label={`Remove ${business.name} from saved businesses`}
                        title="Remove from saved businesses"
                      >
                        {isRemoving ? (
                          "…"
                        ) : (
                          <Heart size={20} aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <div className="savedBusinessInfo">
                      <div className="savedBusinessTitleRow">
                        <h2>{business.name}</h2>

                        {business.rating != null && (
                          <span className="savedRating">
                            <Star
                              size={14}
                              fill="currentColor"
                              aria-hidden="true"
                            />
                            {business.rating.toFixed(1)}
                          </span>
                        )}
                      </div>

                      <p className="savedBusinessCategory">
                        {business.category}
                      </p>

                      <div className="savedBusinessMeta">
                        <span className="savedLocation">
                          <MapPin size={14} aria-hidden="true" />
                          {business.location || "Location not specified"}
                        </span>

                        {business.reviewCount != null && (
                          <>
                            <span className="savedMetaDivider">·</span>
                            <span>
                              {business.reviewCount}{" "}
                              {business.reviewCount === 1
                                ? "review"
                                : "reviews"}
                            </span>
                          </>
                        )}
                      </div>

                      <Link
                        href={`/dashboard/customer/services/${encodeURIComponent(
                          business.id
                        )}`}
                        className="savedViewBusiness"
                      >
                        View business
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && !error && savedBusinesses.length === 0 && (
            <div className="savedState savedEmpty">
              <div className="savedStateIcon">
                <Heart size={28} />
              </div>
              <h2>No saved businesses yet</h2>
              <p>
                Save businesses you trust so you can easily find them again.
              </p>
              <Link href="/dashboard/customer/services">
                Explore services <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
