
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import styles from "../dashboard.module.css";

const PROFILE_IMAGE_KEY = "ojavendor-profile-image";
const DEFAULT_BUSINESS_NAME = "Your business";
const BUSINESS_PROFILE_EVENT = "ojavendor-business-profile-change";
const REQUESTS_UPDATE_EVENT = "ojavendor-requests-updated";

export default function VendorShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [businessName, setBusinessName] = useState(DEFAULT_BUSINESS_NAME);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pendingRequestCount, setPendingRequestCount] = useState(0);

  const isActive = (path: string) =>
    pathname === path || pathname.startsWith(`${path}/`);

  const closeMenu = () => setMenuOpen(false);

  // Fetch the actual number of new requests from the database.
  const loadRequestCount = useCallback(async () => {
    try {
      const response = await fetch("/api/vendor/requests?limit=1", {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          setPendingRequestCount(0);
        }
        return;
      }

      const result = await response.json();
      const newCount = Number(result.counts?.NEW ?? 0);

      setPendingRequestCount(
        Number.isFinite(newCount) && newCount > 0 ? newCount : 0
      );
    } catch (error) {
      console.error("Unable to load vendor request count:", error);
    }
  }, []);

  // Sign out vendor.
  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      localStorage.removeItem("ojavendor-current-user");
      router.replace("/auth");
      router.refresh();
    } catch {
      alert("Unable to sign out. Please try again.");
    }
  };

  // Load business profile and profile image.
  useEffect(() => {
    const loadBusinessProfile = async () => {
      try {
        const response = await fetch("/api/vendor/profile", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const result = await response.json();
        const savedName = result.profile?.businessName;

        if (typeof savedName === "string" && savedName.trim()) {
          setBusinessName(savedName.trim());
        }
      } catch (error) {
        console.error("Unable to load vendor business name:", error);
      }
    };

    const savedImage = localStorage.getItem(PROFILE_IMAGE_KEY);

    if (savedImage) {
      setProfileImage(savedImage);
    }

    const handleProfileImageChange = (event: Event) => {
      const customEvent = event as CustomEvent<string | null>;
      setProfileImage(customEvent.detail || null);
    };

    const handleBusinessProfileChange = (event: Event) => {
      const customEvent = event as CustomEvent<
        string | { businessName?: string }
      >;

      const updatedName =
        typeof customEvent.detail === "string"
          ? customEvent.detail
          : customEvent.detail?.businessName;

      if (typeof updatedName === "string" && updatedName.trim()) {
        setBusinessName(updatedName.trim());
      }
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === PROFILE_IMAGE_KEY) {
        setProfileImage(event.newValue);
      }
    };

    loadBusinessProfile();

    window.addEventListener(
      "ojavendor-profile-image-change",
      handleProfileImageChange
    );

    window.addEventListener(
      BUSINESS_PROFILE_EVENT,
      handleBusinessProfileChange
    );

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener(
        "ojavendor-profile-image-change",
        handleProfileImageChange
      );

      window.removeEventListener(
        BUSINESS_PROFILE_EVENT,
        handleBusinessProfileChange
      );

      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Load request count and keep it updated.
  useEffect(() => {
    loadRequestCount();

    // Refresh periodically.
    const interval = window.setInterval(() => {
      loadRequestCount();
    }, 15000);

    // Refresh when vendor returns to the browser tab.
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadRequestCount();
      }
    };

    // Refresh when browser window receives focus.
    const handleFocus = () => {
      loadRequestCount();
    };

    // Allow request pages to trigger an immediate refresh.
    const handleRequestsUpdated = () => {
      loadRequestCount();
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    window.addEventListener("focus", handleFocus);

    window.addEventListener(
      REQUESTS_UPDATE_EVENT,
      handleRequestsUpdated
    );

    return () => {
      window.clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );

      window.removeEventListener("focus", handleFocus);

      window.removeEventListener(
        REQUESTS_UPDATE_EVENT,
        handleRequestsUpdated
      );
    };
  }, [loadRequestCount]);

  // Refresh request count after navigation.
  useEffect(() => {
    setMenuOpen(false);
    loadRequestCount();
  }, [pathname, loadRequestCount]);

  // Prevent background scrolling while mobile menu is open.
  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const initials = businessName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div className={styles.dashboard}>
      {/* Mobile sidebar overlay */}
      {menuOpen && (
        <button
          type="button"
          className={styles.sidebarOverlay}
          aria-label="Close navigation menu"
          onClick={closeMenu}
        />
      )}

      {/* SIDEBAR */}
      <aside
        id="vendor-sidebar"
        className={`${styles.sidebar} ${
          menuOpen ? styles.sidebarOpen : ""
        }`}
        aria-label="Vendor navigation"
        aria-hidden={!menuOpen}
      >
        <div className={styles.brand}>
          <div className={styles.brandIcon}>O</div>
          <span>OjaVendor</span>

          <button
            type="button"
            className={styles.mobileCloseButton}
            aria-label="Close navigation menu"
            onClick={closeMenu}
          >
            ×
          </button>
        </div>

        <div className={styles.accountCard}>
          <div className={styles.accountAvatar}>
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className={styles.accountAvatarImage}
              />
            ) : (
              initials || "V"
            )}
          </div>

          <div>
            <strong>{businessName}</strong>
            <span>Vendor account</span>
          </div>
        </div>

        <nav className={styles.sidebarNav}>
          <Link
            href="/dashboard/vendor"
            onClick={closeMenu}
            className={`${styles.navItem} ${
              pathname === "/dashboard/vendor" ? styles.active : ""
            }`}
          >
            <span>▦</span>
            <span>Overview</span>
          </Link>

          <Link
            href="/dashboard/vendor/business-profile"
            onClick={closeMenu}
            className={`${styles.navItem} ${
              isActive("/dashboard/vendor/business-profile")
                ? styles.active
                : ""
            }`}
          >
            <span>▱</span>
            <span>Business profile</span>
          </Link>

          <Link
            href="/dashboard/vendor/services"
            onClick={closeMenu}
            className={`${styles.navItem} ${
              isActive("/dashboard/vendor/services") ? styles.active : ""
            }`}
          >
            <span>⚙</span>
            <span>Services</span>
          </Link>

          <Link
            href="/dashboard/vendor/enquiries"
            onClick={closeMenu}
            className={`${styles.navItem} ${
              isActive("/dashboard/vendor/enquiries") ? styles.active : ""
            }`}
          >
            <span>⊞</span>
            <span>Enquiries</span>
          </Link>

          <Link
            href="/dashboard/vendor/requests"
            onClick={closeMenu}
            className={`${styles.navItem} ${
              isActive("/dashboard/vendor/requests") ? styles.active : ""
            }`}
          >
            <span>▣</span>
            <span>Requests &amp; jobs</span>

            {pendingRequestCount > 0 && (
              <span
                className={styles.notification}
                aria-label={`${pendingRequestCount} new requests`}
              >
                {pendingRequestCount > 99
                  ? "99+"
                  : pendingRequestCount}
              </span>
            )}
          </Link>

          <Link
            href="/dashboard/vendor/reviews"
            onClick={closeMenu}
            className={`${styles.navItem} ${
              isActive("/dashboard/vendor/reviews") ? styles.active : ""
            }`}
          >
            <span>☆</span>
            <span>Reviews</span>
          </Link>

          <Link
            href="/dashboard/vendor/verification"
            onClick={closeMenu}
            className={`${styles.navItem} ${
              isActive("/dashboard/vendor/verification")
                ? styles.active
                : ""
            }`}
          >
            <span>♢</span>
            <span>Verification</span>
          </Link>

          <Link
            href="/dashboard/vendor/promote"
            onClick={closeMenu}
            className={`${styles.navItem} ${
              isActive("/dashboard/vendor/promote") ? styles.active : ""
            }`}
          >
            <span>→</span>
            <span>Promote business</span>
          </Link>

          <Link
            href="/dashboard/vendor/support"
            onClick={closeMenu}
            className={`${styles.navItem} ${
              isActive("/dashboard/vendor/support") ? styles.active : ""
            }`}
          >
            <span>♙</span>
            <span>Support</span>
          </Link>

          <Link
            href="/dashboard/vendor/settings"
            onClick={closeMenu}
            className={`${styles.navItem} ${
              isActive("/dashboard/vendor/settings") ? styles.active : ""
            }`}
          >
            <span>⚙</span>
            <span>Settings</span>
          </Link>
        </nav>

        <div className={styles.sidebarBottom}>
          <button type="button" onClick={closeMenu}>
            Switch to customer
          </button>

          <button type="button" onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className={styles.main}>
        <header className={styles.topbar}>
          <button
            type="button"
            className={styles.mobileMenuButton}
            aria-label="Open navigation menu"
            aria-controls="vendor-sidebar"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <span />
            <span />
            <span />
          </button>

          <div className={styles.search}>
            <span>⌕</span>
            <input type="text" placeholder="Search OjaVendor" />
          </div>

          <div className={styles.topbarRight}>
            <span>Help &amp; support</span>

            <div className={styles.profileAvatar}>
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Profile"
                  className={styles.profileAvatarImage}
                />
              ) : (
                initials || "V"
              )}
            </div>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
