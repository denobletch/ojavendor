
"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../auth.module.css";
import { signInWithGoogle } from "@/lib/supabase/google-sign-in";

export default function SignupPage() {
  const [loadingRole, setLoadingRole] = useState<
    "customer" | "vendor" | null
  >(null);
  const [error, setError] = useState("");

  const handleGoogleSignup = async (role: "customer" | "vendor") => {
    try {
      setError("");
      setLoadingRole(role);

      await signInWithGoogle(`/auth/signup/${role}`);
    } catch (err) {
      console.error("Google signup error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to start Google registration. Please try again."
      );

      setLoadingRole(null);
    }
  };

  return (
    <main className={styles.authPage}>
      {/* LEFT PANEL */}
      <section className={styles.leftPanel}>
        <div className={styles.leftContent}>
          <div className={styles.brand}>
            <span className={styles.brandMark}>O</span>
            <span>OjaVendor</span>
          </div>

          <div className={styles.leftMessage}>
            <p className={styles.eyebrow}>
              WELCOME TO OJAVENDOR
            </p>

            <h1>
              Trusted help,
              <br />
              right when you
              <br />
              need it.
            </h1>

            <p className={styles.description}>
              Discover verified Nigerian businesses and
              professionals for work at home, at your business,
              or online.
            </p>
          </div>

          <p className={styles.bottomText}>
            Safe connections. Local opportunity.
          </p>
        </div>

        <div className={styles.decorativeCircle} />
      </section>

      {/* RIGHT PANEL */}
      <section className={styles.rightPanel}>
        <div className={styles.authContainer}>
          <Link href="/" className={styles.backHome}>
            ← Back to home
          </Link>

          <div className={styles.formArea}>
            <div className={styles.authIcon}>O</div>

            <h2>How will you use OjaVendor?</h2>

            <p className={styles.subtitle}>
              Choose an account type. You can change this later.
            </p>

            {error && (
              <p
                role="alert"
                style={{
                  color: "#c62828",
                  fontSize: "13px",
                  marginBottom: "16px",
                }}
              >
                {error}
              </p>
            )}

            <div className={styles.accountOptions}>
              {/* CUSTOMER */}
              <div>
                <Link
                  href="/auth/signup/customer"
                  className={styles.accountOption}
                >
                  <span className={styles.optionIcon}>♙</span>

                  <span className={styles.optionContent}>
<strong>I&apos;m a customer</strong>                    <span>
                      Find and request trusted services
                    </span>
                  </span>

                  <span className={styles.optionArrow}>→</span>
                </Link>

                <button
                  type="button"
                  onClick={() => handleGoogleSignup("customer")}
                  disabled={loadingRole !== null}
                  style={{
                    width: "100%",
                    minHeight: "46px",
                    marginTop: "10px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "10px",
                    border: "1px solid #dedede",
                    borderRadius: "8px",
                    background: "#fff",
                    color: "#252525",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: loadingRole ? "not-allowed" : "pointer",
                    opacity: loadingRole ? 0.65 : 1,
                  }}
                >
                  <GoogleIcon />
                  {loadingRole === "customer"
                    ? "Connecting to Google..."
                    : "Sign up with Google as Customer"}
                </button>
              </div>

              {/* VENDOR */}
              <div>
                <Link
                  href="/auth/signup/vendor"
                  className={styles.accountOption}
                >
                  <span className={styles.optionIcon}>▣</span>

                  <span className={styles.optionContent}>
<strong>I&apos;m a vendor</strong>                    <span>
                      List and grow my business
                    </span>
                  </span>

                  <span className={styles.optionArrow}>→</span>
                </Link>

                <button
                  type="button"
                  onClick={() => handleGoogleSignup("vendor")}
                  disabled={loadingRole !== null}
                  style={{
                    width: "100%",
                    minHeight: "46px",
                    marginTop: "10px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "10px",
                    border: "1px solid #dedede",
                    borderRadius: "8px",
                    background: "#fff",
                    color: "#252525",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: loadingRole ? "not-allowed" : "pointer",
                    opacity: loadingRole ? 0.65 : 1,
                  }}
                >
                  <GoogleIcon />
                  {loadingRole === "vendor"
                    ? "Connecting to Google..."
                    : "Sign up with Google as Vendor"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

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
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.93c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.92 46.98 31.84 46.98 24.55Z"
      />
      <path
        fill="#FBBC05"
        d="M10.54 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.12.76-4.59l-7.98-6.19A23.93 23.93 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.98-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.15 1.45-4.89 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
      />
    </svg>
  );
}
