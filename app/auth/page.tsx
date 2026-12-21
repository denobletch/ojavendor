
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./auth.module.css";
import { signInWithGoogle } from "@/lib/supabase/google-sign-in";

export default function AuthPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed. Please try again.");
        return;
      }

      const role = data.user?.role?.toLowerCase();

      if (role === "admin") {
        router.push("/dashboard/admin");
        router.refresh();
        return;
      }

      if (role === "vendor") {
        router.push("/dashboard/vendor");
        router.refresh();
        return;
      }

      if (role === "customer") {
        router.push("/dashboard/customer");
        router.refresh();
        return;
      }

      setError("Your account type could not be identified.");
    } catch {
      setError("Unable to connect. Please check your internet connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setError("");
      setIsGoogleLoading(true);

      await signInWithGoogle("/auth");
    } catch (error) {
      console.error("Google sign-in error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to start Google sign-in. Please try again."
      );

      setIsGoogleLoading(false);
    }
  };

  return (
    <main className={styles.authPage}>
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

      <section className={styles.rightPanel}>
        <div className={styles.authContainer}>
          <Link href="/" className={styles.backHome}>
            ← Back to home
          </Link>

          <div className={styles.formArea}>
            <div className={styles.authIcon}>
              O
            </div>

            <h2>Welcome back</h2>

            <p className={styles.subtitle}>
              Sign in to continue to your OjaVendor account.
            </p>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label htmlFor="email">
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="password">
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              {error && (
                <p
                  role="alert"
                  style={{
                    margin: "0",
                    color: "#c62828",
                    fontSize: "13px",
                  }}
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className={styles.signInButton}
                disabled={isLoading || isGoogleLoading}
              >
                <span>
                  {isLoading ? "Signing in..." : "Sign in"}
                </span>

                {!isLoading && (
                  <span className={styles.arrow}>→</span>
                )}
              </button>
            </form>

            <a href="#" className={styles.forgotPassword}>
              Forgot password?
            </a>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                margin: "24px 0",
                color: "#999",
                fontSize: "12px",
              }}
            >
              <span
                style={{
                  flex: 1,
                  height: "1px",
                  background: "#e5e5e5",
                }}
              />
              OR
              <span
                style={{
                  flex: 1,
                  height: "1px",
                  background: "#e5e5e5",
                }}
              />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isGoogleLoading || isLoading}
              aria-label="Continue with Google"
              style={{
                width: "100%",
                minHeight: "50px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
                padding: "12px 18px",
                border: "1px solid #dedede",
                borderRadius: "8px",
                background: "#ffffff",
                color: "#252525",
                fontSize: "14px",
                fontWeight: 600,
                cursor:
                  isGoogleLoading || isLoading
                    ? "not-allowed"
                    : "pointer",
                opacity: isGoogleLoading || isLoading ? 0.65 : 1,
              }}
            >
              <svg
                width="19"
                height="19"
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

              {isGoogleLoading
                ? "Connecting to Google..."
                : "Continue with Google"}
            </button>

            <div className={styles.divider} />

            <p className={styles.createAccount}>
              New to OjaVendor?
              <Link href="/auth/signup">Create account</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
