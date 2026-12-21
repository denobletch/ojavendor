
"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import styles from "./reviews.module.css";

type Review = {
  id: string;
  rating: number;
  comment: string;
  vendorResponse: string | null;
  vendorRespondedAt: string | null;
  createdAt: string;
  customer: {
    fullName: string;
    profileImage: string | null;
  };
  serviceRequest: {
    serviceName: string;
  };
};

type ReviewStats = {
  totalReviews: number;
  averageRating: number;
  ratingBreakdown: Record<1 | 2 | 3 | 4 | 5, number>;
  unansweredReviews: number;
};

const emptyStats: ReviewStats = {
  totalReviews: 0,
  averageRating: 0,
  ratingBreakdown: {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  },
  unansweredReviews: 0,
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function Stars({ rating }: { rating: number }) {
  const roundedRating = Math.max(0, Math.min(5, Math.round(rating)));

  return (
    <span
      className={styles.stars}
      aria-label={`${rating} out of 5 stars`}
    >
      {"★".repeat(roundedRating)}
      {"☆".repeat(5 - roundedRating)}
    </span>
  );
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats>(emptyStats);
  const [businessName, setBusinessName] = useState("Your business");
  const [selectedReviewId, setSelectedReviewId] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [responseText, setResponseText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadReviews = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/vendor/reviews", {
        method: "GET",
        cache: "no-store",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load reviews.");
      }

      setReviews(data.reviews ?? []);
      setStats(data.stats ?? emptyStats);
      setBusinessName(data.businessName || "Your business");

      setSelectedReviewId((current) => {
        const stillExists = (data.reviews ?? []).some(
          (review: Review) => review.id === current
        );

        return stillExists
          ? current
          : data.reviews?.[0]?.id ?? "";
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load reviews."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const filteredReviews = useMemo(() => {
    if (ratingFilter === "all") return reviews;

    return reviews.filter(
      (review) => review.rating === Number(ratingFilter)
    );
  }, [reviews, ratingFilter]);

  const selectedReview =
    filteredReviews.find((review) => review.id === selectedReviewId) ??
    filteredReviews[0] ??
    null;

  const handleFilterChange = (value: string) => {
    setRatingFilter(value);

    const matching =
      value === "all"
        ? reviews
        : reviews.filter((review) => review.rating === Number(value));

    setSelectedReviewId(matching[0]?.id ?? "");
    setResponseText("");
    setSuccess("");
  };

  const handleResponseSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedReview) return;

    if (responseText.trim().length < 2) {
      setError("Please enter a response.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/vendor/reviews", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          reviewId: selectedReview.id,
          response: responseText.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to publish your response."
        );
      }

      setReviews((current) =>
        current.map((review) =>
          review.id === selectedReview.id
            ? {
                ...review,
                vendorResponse: data.review.vendorResponse,
                vendorRespondedAt: data.review.vendorRespondedAt,
              }
            : review
        )
      );

      setStats((current) => ({
        ...current,
        unansweredReviews: Math.max(
          0,
          current.unansweredReviews - 1
        ),
      }));

      setResponseText("");
      setSuccess("Your response has been published.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to publish your response."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const ratingPercentage = (rating: 1 | 2 | 3 | 4 | 5) => {
    if (!stats.totalReviews) return 0;

    return (
      (stats.ratingBreakdown[rating] / stats.totalReviews) * 100
    );
  };

  return (
    <div className={styles.reviewsPage}>
      <div className={styles.pageHeader}>
        <h1>Customer reviews</h1>
        <p>
          Read feedback from your customers and respond professionally.
        </p>
      </div>

      {error && (
        <div className={styles.errorMessage} role="alert">
          {error}
          <button type="button" onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      {success && (
        <div className={styles.successMessage} role="status">
          {success}
        </div>
      )}

      {isLoading ? (
        <div className={styles.emptyState}>Loading your reviews...</div>
      ) : (
        <>
          <section className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Overall rating</span>
              <strong className={styles.averageRating}>
                {stats.averageRating.toFixed(1)}
                <span>/ 5</span>
              </strong>
              <Stars rating={stats.averageRating} />
            </div>

            <div className={styles.statCard}>
              <span className={styles.statLabel}>Total reviews</span>
              <strong className={styles.statNumber}>
                {stats.totalReviews}
              </strong>
              <span className={styles.statHint}>
                Customer feedback received
              </span>
            </div>

            <div className={styles.statCard}>
              <span className={styles.statLabel}>
                Awaiting response
              </span>
              <strong className={styles.statNumber}>
                {stats.unansweredReviews}
              </strong>
              <span className={styles.statHint}>
                Reviews without a reply
              </span>
            </div>
          </section>

          <section className={styles.ratingBreakdown}>
            <div>
              <h2>Rating breakdown</h2>
              <p>How customers rate {businessName}.</p>
            </div>

            <div className={styles.ratingBars}>
              {([5, 4, 3, 2, 1] as const).map((rating) => (
                <div className={styles.ratingBarRow} key={rating}>
                  <span>{rating} ★</span>

                  <div className={styles.ratingBarTrack}>
                    <div
                      className={styles.ratingBarFill}
                      style={{
                        width: `${ratingPercentage(rating)}%`,
                      }}
                    />
                  </div>

                  <span>{stats.ratingBreakdown[rating]}</span>
                </div>
              ))}
            </div>
          </section>

          <div className={styles.reviewsToolbar}>
            <div>
              <h2>All reviews</h2>
              <p>Customer feedback for your services.</p>
            </div>

            <label className={styles.filterControl}>
              <span>Filter by rating</span>

              <select
                value={ratingFilter}
                onChange={(event) =>
                  handleFilterChange(event.target.value)
                }
              >
                <option value="all">All ratings</option>
                <option value="5">5 stars</option>
                <option value="4">4 stars</option>
                <option value="3">3 stars</option>
                <option value="2">2 stars</option>
                <option value="1">1 star</option>
              </select>
            </label>
          </div>

          {reviews.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>☆</div>
              <h3>No customer reviews yet</h3>
              <p>
                When customers review completed service requests,
                their feedback will appear here.
              </p>
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No reviews match this rating</h3>
              <p>
                Choose another rating to see more customer feedback.
              </p>
            </div>
          ) : (
            <div className={styles.reviewLayout}>
              <div className={styles.reviewList}>
                {filteredReviews.map((review) => (
                  <button
                    type="button"
                    key={review.id}
                    className={`${styles.reviewItem} ${
                      selectedReview?.id === review.id
                        ? styles.reviewItemActive
                        : ""
                    }`}
                    onClick={() => {
                      setSelectedReviewId(review.id);
                      setResponseText("");
                      setSuccess("");
                    }}
                  >
                    <div className={styles.reviewAvatar}>
                      {review.customer.profileImage ? (
                        <img
                          src={review.customer.profileImage}
                          alt=""
                        />
                      ) : (
                        getInitials(review.customer.fullName)
                      )}
                    </div>

                    <div className={styles.reviewSummary}>
                      <strong>{review.customer.fullName}</strong>

                      <div className={styles.ratingRow}>
                        <Stars rating={review.rating} />
                        <span className={styles.rating}>
                          {review.rating}.0
                        </span>
                      </div>

                      <p>{review.comment}</p>

                      <span className={styles.reviewMeta}>
                        {review.serviceRequest.serviceName} ·{" "}
                        {formatDate(review.createdAt)}
                      </span>

                      <span
                        className={
                          review.vendorResponse
                            ? styles.answeredStatus
                            : styles.pendingStatus
                        }
                      >
                        {review.vendorResponse
                          ? "Responded"
                          : "Awaiting response"}
                      </span>
                    </div>

                    <span className={styles.arrow}>→</span>
                  </button>
                ))}
              </div>

              {selectedReview && (
                <section className={styles.reviewDetail}>
                  <div className={styles.detailHeader}>
                    <div className={styles.detailCustomer}>
                      <div className={styles.detailAvatar}>
                        {getInitials(
                          selectedReview.customer.fullName
                        )}
                      </div>

                      <div>
                        <strong>
                          {selectedReview.customer.fullName}
                        </strong>

                        <span>
                          {selectedReview.serviceRequest.serviceName} ·{" "}
                          {formatDate(selectedReview.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className={styles.detailRating}>
                      <Stars rating={selectedReview.rating} />
                      <strong>{selectedReview.rating}.0</strong>
                    </div>
                  </div>

                  <div className={styles.quote}>
                    “{selectedReview.comment}”
                  </div>

                  <div className={styles.notice}>
                    <span className={styles.noticeIcon}>♢</span>

                    <p>
                      Customer reviews cannot be edited or deleted by
                      vendors. You can publish one public response.
                    </p>
                  </div>

                  {selectedReview.vendorResponse ? (
                    <div className={styles.responseBox}>
                      <span className={styles.responseTitle}>
                        RESPONSE FROM {businessName.toUpperCase()}
                      </span>

                      <p>{selectedReview.vendorResponse}</p>

                      <span className={styles.published}>
                        Published publicly
                        {selectedReview.vendorRespondedAt
                          ? ` · ${formatDate(
                              selectedReview.vendorRespondedAt
                            )}`
                          : ""}
                      </span>
                    </div>
                  ) : (
                    <form
                      className={styles.responseForm}
                      onSubmit={handleResponseSubmit}
                    >
                      <label htmlFor="vendor-review-response">
                        Write a public response
                      </label>

                      <textarea
                        id="vendor-review-response"
                        value={responseText}
                        onChange={(event) =>
                          setResponseText(event.target.value)
                        }
                        placeholder="Thank your customer or address their feedback professionally..."
                        maxLength={2000}
                        rows={5}
                        required
                      />

                      <div className={styles.responseFormFooter}>
                        <span>
                          {responseText.length}/2000 characters
                        </span>

                        <button
                          type="submit"
                          disabled={
                            isSubmitting ||
                            responseText.trim().length < 2
                          }
                        >
                          {isSubmitting
                            ? "Publishing..."
                            : "Publish response"}
                        </button>
                      </div>
                    </form>
                  )}
                </section>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
