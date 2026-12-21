
"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "../../auth.module.css";
import { createClient } from "@/lib/supabase/client";
import { signInWithGoogle } from "@/lib/supabase/google-sign-in";

export default function CustomerSignupPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Complete OjaVendor account creation after Google authentication.
  useEffect(() => {
    let active = true;

    const completeGoogleSignup = async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user || user.app_metadata?.provider !== "google") return;

        if (!active) return;

        setIsGoogleLoading(true);

        const response = await fetch("/api/auth/google/customer", {
  method: "POST",
  credentials: "include",
});

const responseText = await response.text();

console.log("Google API status:", response.status);
console.log("Google API response:", responseText);

let data;

try {
  data = JSON.parse(responseText);
} catch {
  throw new Error(
    `Google API returned an unexpected response. Status: ${response.status}. Check the terminal for details.`
  );
}

if (!response.ok) {
  throw new Error(
    data.message || "Unable to complete Google registration."
  );
}

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to complete Google registration."
          );
        }

        if (!active) return;

        router.replace(data.redirectTo || "/dashboard/customer");
        router.refresh();
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Google registration failed. Please try again."
          );
          setIsGoogleLoading(false);
        }
      }
    };

    completeGoogleSignup();

    return () => {
      active = false;
    };
  }, [router]);

  // Existing email and password registration.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          role: "customer",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed. Please try again.");
        return;
      }

      setSuccess(
        "Your account has been created successfully. You can now sign in."
      );

      setFullName("");
      setEmail("");
      setPassword("");
    } catch {
      setError("Unable to connect. Please check your internet connection.");
    } finally {
      setIsLoading(false);
    }
  };

  // Google registration.
  const handleGoogleSignup = async () => {
    try {
      setError("");
      setIsGoogleLoading(true);

      await signInWithGoogle("/auth/signup/customer");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to Google. Please try again."
      );
      setIsGoogleLoading(false);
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
            <p className={styles.eyebrow}>WELCOME TO OJAVENDOR</p>

            <h1>Find the right professional for every job.</h1>

            <p className={styles.description}>
              Connect with trusted service providers and get things done
              with OjaVendor.
            </p>
          </div>

          <p className={styles.bottomText}>
            Your trusted marketplace for everyday services.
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
            <div className={styles.authIcon}>OV</div>

            <h2>Create your account</h2>

            <p className={styles.subtitle}>
              Join OjaVendor and find trusted professionals.
            </p>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>

              {error && (
                <p style={{ color: "#c62828", fontSize: "13px", margin: 0 }}>
                  {error}
                </p>
              )}

              {success && (
                <p style={{ color: "#0b4035", fontSize: "13px", margin: 0 }}>
                  {success} <Link href="/auth">Sign in</Link>
                </p>
              )}

              <button
                type="submit"
                className={styles.signInButton}
                disabled={isLoading || isGoogleLoading}
              >
                <span>
                  {isLoading ? "Creating account..." : "Create account"}
                </span>
                {!isLoading && <span className={styles.arrow}>→</span>}
              </button>
            </form>

            {/* GOOGLE SIGN-IN DIVIDER */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "15px",
                margin: "24px 0",
                color: "#858b88",
                fontSize: "13px",
              }}
            >
              <span
                style={{
                  flex: 1,
                  height: "1px",
                  background: "#deded9",
                }}
              />
              <span>OR</span>
              <span
                style={{
                  flex: 1,
                  height: "1px",
                  background: "#deded9",
                }}
              />
            </div>

            {/* GOOGLE BUTTON */}
            <button
              type="button"
              onClick={handleGoogleSignup}
              disabled={isGoogleLoading || isLoading}
              style={{
                width: "100%",
                minHeight: "58px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
                background: "#ffffff",
                border: "1px solid #d9ddd9",
                borderRadius: "6px",
                color: "#172b25",
                fontSize: "15px",
                fontWeight: 600,
                cursor:
                  isGoogleLoading || isLoading ? "not-allowed" : "pointer",
                opacity: isGoogleLoading || isLoading ? 0.65 : 1,
              }}
            >
              {!isGoogleLoading ? (
                <>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                      transform="translate(0 4)"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 37.96 46.98 31.8 46.98 24.55Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z"
                      transform="translate(0 4)"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                      transform="translate(0 -4)"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </>
              ) : (
                <span>Connecting to Google...</span>
              )}
            </button>

            <div className={styles.divider} />

            <p className={styles.createAccount}>
              Already have an account?
              <Link href="/auth">Sign in</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
