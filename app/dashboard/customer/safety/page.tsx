"use client";

import { useState } from "react";
import Link from "next/link";
import CustomerSidebar from "../customerSidebar";
import styles from "./safety.module.css";
import CustomerTopbar from "../customerTopbar";

type SafetyView =
  | "home"
  | "report-business"
  | "report-review"
  | "safety-info"
  | "appeal"
  | "rules";

type SuccessState = {
  title: string;
  message: string;
} | null;

export default function CustomerSafetyPage() {
  const [view, setView] = useState<SafetyView>("home");
  const [success, setSuccess] = useState<SuccessState>(null);

  const openView = (nextView: SafetyView) => {
    setSuccess(null);
    setView(nextView);

    window.history.pushState(
      {},
      "",
      `/dashboard/customer/safety?view=${nextView}`
    );
  };

  const goHome = () => {
    setSuccess(null);
    setView("home");

    window.history.pushState(
      {},
      "",
      "/dashboard/customer/safety"
    );
  };

  const saveAction = (
    type: string,
    data: Record<string, string>
  ) => {
    try {
      const existing = JSON.parse(
        localStorage.getItem("ojavendor-safety-reports") || "[]"
      );

      existing.unshift({
        id: `${type}-${Date.now()}`,
        type,
        ...data,
        createdAt: new Date().toISOString(),
        status: "SUBMITTED",
      });

      localStorage.setItem(
        "ojavendor-safety-reports",
        JSON.stringify(existing)
      );
    } catch {
      // Prototype storage failure should not block the user.
    }
  };

  const handleReportBusiness = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    saveAction("business-report", {
      businessOrUser: String(form.get("businessOrUser") || ""),
      reason: String(form.get("reason") || ""),
      details: String(form.get("details") || ""),
    });

    setSuccess({
      title: "Report submitted",
      message:
        "Thank you. Your report has been received and will be reviewed by the OjaVendor safety team.",
    });
  };

  const handleReportReview = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    saveAction("review-report", {
      businessName: String(form.get("businessName") || ""),
      reviewDetails: String(form.get("reviewDetails") || ""),
      reason: String(form.get("reason") || ""),
    });

    setSuccess({
      title: "Review reported",
      message:
        "The review has been flagged for moderation. We will assess it against the OjaVendor marketplace rules.",
    });
  };

  const handleAppeal = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    saveAction("appeal", {
      decisionType: String(form.get("decisionType") || ""),
      reason: String(form.get("reason") || ""),
      details: String(form.get("details") || ""),
    });

    setSuccess({
      title: "Appeal submitted",
      message:
        "Your appeal has been submitted. The OjaVendor team will review the decision and the information you provided.",
    });
  };

  return (
    <div className={styles.page}>
      <CustomerSidebar />

      <main className={styles.main}>
        {/* TOP BAR */}
        {/* SHARED CUSTOMER TOP BAR */}
<CustomerTopbar />

        {/* CONTENT */}
        <section className={styles.content}>
          {view === "home" && (
            <>
              <div className={styles.heading}>
                <div>
                  <div className={styles.eyebrow}>
                    TRUST &amp; SAFETY
                  </div>

                  <h1>We’re here to help you stay safe</h1>

                  <p>
                    Report concerns, understand the rules or ask our
                    support team for help.
                  </p>
                </div>
              </div>

              <div className={styles.actionGrid}>
                <button
                  type="button"
                  className={styles.actionCard}
                  onClick={() => openView("report-business")}
                >
                  <div className={styles.cardIcon}>♢</div>

                  <div className={styles.cardBody}>
                    <h2>Report a business or user</h2>

                    <p>
                      Tell us about misleading details, unsafe behaviour
                      or fraud.
                    </p>

                    <span className={styles.cardLink}>
                      Get help <span>→</span>
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  className={styles.actionCard}
                  onClick={() => openView("report-review")}
                >
                  <div className={styles.cardIcon}>♢</div>

                  <div className={styles.cardBody}>
                    <h2>Report a review</h2>

                    <p>
                      Flag a review that breaks our marketplace rules.
                    </p>

                    <span className={styles.cardLink}>
                      Get help <span>→</span>
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  className={styles.actionCard}
                  onClick={() => openView("safety-info")}
                >
                  <div className={styles.cardIcon}>✓</div>

                  <div className={styles.cardBody}>
                    <h2>Safety information</h2>

                    <p>
                      Practical guidance for meeting and paying providers.
                    </p>

                    <span className={styles.cardLink}>
                      Get help <span>→</span>
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  className={styles.actionCard}
                  onClick={() => openView("appeal")}
                >
                  <div className={styles.cardIcon}>→</div>

                  <div className={styles.cardBody}>
                    <h2>Appeal a decision</h2>

                    <p>
                      Ask us to review a moderation or verification
                      decision.
                    </p>

                    <span className={styles.cardLink}>
                      Get help <span>→</span>
                    </span>
                  </div>
                </button>
              </div>

              <section className={styles.rulesCard}>
                <h2>OjaVendor review rules</h2>

                <p>
                  Reviews should describe a genuine service experience,
                  be respectful, and avoid personal or sensitive
                  information. Vendors may respond, but cannot offer
                  rewards for positive feedback.
                </p>

                <button
                  type="button"
                  className={styles.rulesButton}
                  onClick={() => openView("rules")}
                >
                  Read marketplace rules
                </button>
              </section>
            </>
          )}

          {view !== "home" && (
            <div className={styles.detailPage}>
              {success ? (
                <SuccessPanel
                  success={success}
                  onBack={goHome}
                />
              ) : (
                <>
                  <button
                    type="button"
                    className={styles.backButton}
                    onClick={goHome}
                  >
                    ← Back to Reports &amp; safety
                  </button>

                  {view === "report-business" && (
                    <ReportBusinessForm
                      onSubmit={handleReportBusiness}
                    />
                  )}

                  {view === "report-review" && (
                    <ReportReviewForm
                      onSubmit={handleReportReview}
                    />
                  )}

                  {view === "safety-info" && (
                    <SafetyInformation onBack={goHome} />
                  )}

                  {view === "appeal" && (
                    <AppealForm onSubmit={handleAppeal} />
                  )}

                  {view === "rules" && (
                    <MarketplaceRules />
                  )}
                </>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

/* =========================================================
   REPORT BUSINESS
========================================================= */

function ReportBusinessForm({
  onSubmit,
}: {
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className={styles.formPage}>
      <div className={styles.detailHeader}>
        <div className={styles.detailIcon}>♢</div>

        <div>
          <div className={styles.eyebrow}>TRUST &amp; SAFETY</div>
          <h1>Report a business or user</h1>
          <p>
            Tell us what happened and we’ll review the information.
          </p>
        </div>
      </div>

      <form
        className={styles.formCard}
        onSubmit={onSubmit}
      >
        <div className={styles.formGroup}>
          <label htmlFor="businessOrUser">
            Business or user
          </label>

          <input
            id="businessOrUser"
            name="businessOrUser"
            type="text"
            placeholder="Enter the business or user name"
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="reason">
            What are you reporting?
          </label>

          <select
            id="reason"
            name="reason"
            defaultValue=""
            required
          >
            <option value="" disabled>
              Select a reason
            </option>
            <option value="misleading-information">
              Misleading information
            </option>
            <option value="unsafe-behaviour">
              Unsafe behaviour
            </option>
            <option value="fraud">
              Fraud or suspicious activity
            </option>
            <option value="harassment">
              Harassment or inappropriate behaviour
            </option>
            <option value="other">
              Other
            </option>
          </select>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="details">
            Tell us what happened
          </label>

          <textarea
            id="details"
            name="details"
            placeholder="Provide as much detail as possible."
            rows={6}
            required
          />
        </div>

        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => window.history.back()}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={styles.primaryButton}
          >
            Submit report
          </button>
        </div>
      </form>
    </div>
  );
}

/* =========================================================
   REPORT REVIEW
========================================================= */

function ReportReviewForm({
  onSubmit,
}: {
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className={styles.formPage}>
      <div className={styles.detailHeader}>
        <div className={styles.detailIcon}>♢</div>

        <div>
          <div className={styles.eyebrow}>REVIEW MODERATION</div>
          <h1>Report a review</h1>
          <p>
            Flag a review that you believe breaks the marketplace rules.
          </p>
        </div>
      </div>

      <form
        className={styles.formCard}
        onSubmit={onSubmit}
      >
        <div className={styles.formGroup}>
          <label htmlFor="businessName">
            Business name
          </label>

          <input
            id="businessName"
            name="businessName"
            type="text"
            placeholder="Enter the business name"
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="reviewDetails">
            Review details
          </label>

          <textarea
            id="reviewDetails"
            name="reviewDetails"
            placeholder="Describe or paste the review you want to report."
            rows={5}
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="reason">
            Reason for reporting
          </label>

          <select
            id="reason"
            name="reason"
            defaultValue=""
            required
          >
            <option value="" disabled>
              Select a reason
            </option>
            <option value="fake-review">
              Fake or misleading review
            </option>
            <option value="personal-information">
              Personal or sensitive information
            </option>
            <option value="abusive">
              Abusive or disrespectful content
            </option>
            <option value="irrelevant">
              Not related to the service
            </option>
            <option value="other">
              Other
            </option>
          </select>
        </div>

        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => window.history.back()}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={styles.primaryButton}
          >
            Report review
          </button>
        </div>
      </form>
    </div>
  );
}

/* =========================================================
   SAFETY INFORMATION
========================================================= */

function SafetyInformation({
  onBack,
}: {
  onBack: () => void;
}) {
  return (
    <div className={styles.infoPage}>
      <div className={styles.detailHeader}>
        <div className={styles.detailIcon}>✓</div>

        <div>
          <div className={styles.eyebrow}>SAFETY INFORMATION</div>
          <h1>Stay safe on OjaVendor</h1>
          <p>
            Simple steps to help you make safer decisions when
            contacting and meeting service providers.
          </p>
        </div>
      </div>

      <div className={styles.infoGrid}>
        <article className={styles.infoCard}>
          <div className={styles.infoNumber}>01</div>

          <div>
            <h2>Check provider information</h2>
            <p>
              Review the provider’s business information, services,
              location, verification information and customer reviews
              before making a decision.
            </p>
          </div>
        </article>

        <article className={styles.infoCard}>
          <div className={styles.infoNumber}>02</div>

          <div>
            <h2>Ask questions first</h2>
            <p>
              Use enquiries to clarify pricing, availability, service
              details and anything else you need to know.
            </p>
          </div>
        </article>

        <article className={styles.infoCard}>
          <div className={styles.infoNumber}>03</div>

          <div>
            <h2>Meet carefully</h2>
            <p>
              When a physical meeting is necessary, choose a safe
              location and let someone you trust know where you are.
            </p>
          </div>
        </article>

        <article className={styles.infoCard}>
          <div className={styles.infoNumber}>04</div>

          <div>
            <h2>Protect your information</h2>
            <p>
              Avoid sharing passwords, account credentials or
              unnecessary sensitive personal information.
            </p>
          </div>
        </article>

        <article className={styles.infoCard}>
          <div className={styles.infoNumber}>05</div>

          <div>
            <h2>Report concerns</h2>
            <p>
              If something feels misleading, unsafe or suspicious,
              report it so the OjaVendor team can review it.
            </p>
          </div>
        </article>

        <article className={styles.infoCard}>
          <div className={styles.infoNumber}>06</div>

          <div>
            <h2>Use good judgement</h2>
            <p>
              OjaVendor helps people discover and connect with
              providers. Always make your own informed decision before
              engaging a provider.
            </p>
          </div>
        </article>
      </div>

      <button
        type="button"
        className={styles.primaryButton}
        onClick={onBack}
      >
        Back to Reports &amp; safety
      </button>
    </div>
  );
}

/* =========================================================
   APPEAL
========================================================= */

function AppealForm({
  onSubmit,
}: {
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className={styles.formPage}>
      <div className={styles.detailHeader}>
        <div className={styles.detailIcon}>→</div>

        <div>
          <div className={styles.eyebrow}>DECISION REVIEW</div>
          <h1>Appeal a decision</h1>
          <p>
            Ask OjaVendor to review a moderation or verification
            decision.
          </p>
        </div>
      </div>

      <form
        className={styles.formCard}
        onSubmit={onSubmit}
      >
        <div className={styles.formGroup}>
          <label htmlFor="decisionType">
            Decision type
          </label>

          <select
            id="decisionType"
            name="decisionType"
            defaultValue=""
            required
          >
            <option value="" disabled>
              Select decision type
            </option>
            <option value="moderation">
              Moderation decision
            </option>
            <option value="verification">
              Verification decision
            </option>
            <option value="account">
              Account decision
            </option>
            <option value="other">
              Other
            </option>
          </select>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="reason">
            Reason for appeal
          </label>

          <input
            id="reason"
            name="reason"
            type="text"
            placeholder="Briefly explain why you are appealing"
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="details">
            Additional information
          </label>

          <textarea
            id="details"
            name="details"
            placeholder="Provide any information that may help us review the decision."
            rows={6}
            required
          />
        </div>

        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => window.history.back()}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={styles.primaryButton}
          >
            Submit appeal
          </button>
        </div>
      </form>
    </div>
  );
}

/* =========================================================
   MARKETPLACE RULES
========================================================= */

function MarketplaceRules() {
  const rules = [
    {
      number: "01",
      title: "Reviews should be genuine",
      text:
        "Reviews should reflect a real experience with the service or provider.",
    },
    {
      number: "02",
      title: "Be respectful",
      text:
        "Do not use abusive, threatening, discriminatory or harassing language.",
    },
    {
      number: "03",
      title: "Protect personal information",
      text:
        "Do not publish passwords, private contact information or other sensitive personal details.",
    },
    {
      number: "04",
      title: "Keep reviews relevant",
      text:
        "Reviews should focus on the service experience and information that helps other customers.",
    },
    {
      number: "05",
      title: "No rewards for positive feedback",
      text:
        "Vendors may respond to reviews but should not offer rewards in exchange for positive feedback.",
    },
    {
      number: "06",
      title: "No misleading information",
      text:
        "Business and service information should be accurate and not intentionally misleading.",
    },
  ];

  return (
    <div className={styles.rulesPage}>
      <div className={styles.detailHeader}>
        <div className={styles.detailIcon}>✓</div>

        <div>
          <div className={styles.eyebrow}>
            OJAVENDOR MARKETPLACE
          </div>

          <h1>Marketplace rules</h1>

          <p>
            These guidelines help keep OjaVendor useful, respectful
            and trustworthy.
          </p>
        </div>
      </div>

      <div className={styles.rulesList}>
        {rules.map((rule) => (
          <article
            key={rule.number}
            className={styles.ruleRow}
          >
            <span>{rule.number}</span>

            <div>
              <h2>{rule.title}</h2>
              <p>{rule.text}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   SUCCESS
========================================================= */

function SuccessPanel({
  success,
  onBack,
}: {
  success: {
    title: string;
    message: string;
  };
  onBack: () => void;
}) {
  return (
    <div className={styles.successPage}>
      <div className={styles.successIcon}>✓</div>

      <div className={styles.eyebrow}>SUBMITTED</div>

      <h1>{success.title}</h1>

      <p>{success.message}</p>

      <div className={styles.successActions}>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={onBack}
        >
          Back to Reports &amp; safety
        </button>

        <Link
          href="/dashboard/customer/enquiries"
          className={styles.secondaryLink}
        >
          Contact support
        </Link>
      </div>
    </div>
  );
}