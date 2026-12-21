"use client";

import { useState } from "react";
import styles from "./promote.module.css";

type Plan = {
  id: string;
  name: string;
  price: string;
  duration: string;
  benefits: string[];
  recommended?: boolean;
};

const plans: Plan[] = [
  {
    id: "local",
    name: "Local Boost",
    price: "₦8,500",
    duration: "7 days",
    benefits: [
      "Appear higher in one service area",
      "Performance summary",
      "“Promoted” label on every placement",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    price: "₦24,000",
    duration: "30 days",
    benefits: [
      "Priority placement in up to 3 areas",
      "Performance summary",
      "“Promoted” label on every placement",
    ],
    recommended: true,
  },
  {
    id: "pro",
    name: "Pro Reach",
    price: "₦45,000",
    duration: "30 days",
    benefits: [
      "Wider reach across Lagos services",
      "Performance summary",
      "“Promoted” label on every placement",
    ],
  },
];

export default function PromoteBusinessPage() {
  const [selectedPlan, setSelectedPlan] = useState("growth");
  const [service, setService] = useState("Emergency leak repair");
  const [targetArea, setTargetArea] = useState(
    "Lekki & Victoria Island"
  );

  const activePlan =
    plans.find((plan) => plan.id === selectedPlan) ?? plans[1];

  return (
    <div className={styles.promotePage}>
      {/* =========================
          PAGE HEADER
      ========================= */}

      <div className={styles.pageHeader}>
        <span className={styles.eyebrow}>
          VENDOR GROWTH
        </span>

        <h1>Promote your business</h1>

        <p>
          Pay for priority placement when customers search for
          services you offer.
        </p>
      </div>

      {/* =========================
          NOTICE
      ========================= */}

      <div className={styles.notice}>
        <span className={styles.noticeIcon}>♢</span>

        <div>
          <strong>
            Promotion and verification are different.
          </strong>

          <p>
            Promotion increases visibility. It does not verify a
            business, improve ratings or influence trust and safety
            decisions. Promoted placements are always clearly
            labelled.
          </p>
        </div>
      </div>

      {/* =========================
          PROMOTION PLANS
      ========================= */}

      <div className={styles.plansGrid}>
        {plans.map((plan) => {
          const isSelected = selectedPlan === plan.id;

          return (
            <button
              type="button"
              key={plan.id}
              className={`${styles.planCard} ${
                isSelected ? styles.planCardSelected : ""
              }`}
              onClick={() => setSelectedPlan(plan.id)}
            >
              {plan.recommended && (
                <span className={styles.recommended}>
                  RECOMMENDED
                </span>
              )}

              <div className={styles.planContent}>
                <h2>{plan.name}</h2>

                <div className={styles.price}>
                  {plan.price}
                </div>

                <span className={styles.duration}>
                  {plan.duration}
                </span>

                <div className={styles.benefits}>
                  {plan.benefits.map((benefit) => (
                    <div
                      className={styles.benefit}
                      key={benefit}
                    >
                      <span className={styles.check}>✓</span>
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>

                <span
                  className={`${styles.planButton} ${
                    isSelected
                      ? styles.planButtonSelected
                      : ""
                  }`}
                >
                  {isSelected
                    ? "Selected"
                    : "Choose plan"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* =========================
          CAMPAIGN DETAILS
      ========================= */}

      <section className={styles.campaignCard}>
        <h2>Campaign details</h2>

        <div className={styles.campaignGrid}>
          <div className={styles.field}>
            <label htmlFor="promote-service">
              Promote this service
            </label>

            <select
              id="promote-service"
              value={service}
              onChange={(event) =>
                setService(event.target.value)
              }
            >
              <option>Emergency leak repair</option>
              <option>Bathroom installation</option>
              <option>Water tank &amp; pump repair</option>
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="target-area">
              Target area
            </label>

            <select
              id="target-area"
              value={targetArea}
              onChange={(event) =>
                setTargetArea(event.target.value)
              }
            >
              <option>Lekki &amp; Victoria Island</option>
              <option>Lekki</option>
              <option>Victoria Island</option>
              <option>Ikoyi</option>
              <option>Ajah</option>
              <option>Lagos</option>
            </select>
          </div>
        </div>

        <div className={styles.campaignFooter}>
          <div className={styles.summary}>
            <div>
              <span>Plan</span>
              <strong>{activePlan.name}</strong>
            </div>

            <div>
              <span>Total</span>
              <strong>{activePlan.price}</strong>
            </div>
          </div>

          <button
            type="button"
            className={styles.paymentButton}
          >
            Continue to payment
          </button>
        </div>
      </section>
    </div>
  );
}