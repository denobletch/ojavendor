
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  ClipboardList,
  Heart,
  MessageSquare,
  ShieldCheck,
  Settings,
  BriefcaseBusiness,
  LogOut,
  Menu,
  X,
} from "lucide-react";

export default function CustomerSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [fullName, setFullName] = useState("Customer");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadCustomerProfile = async () => {
      try {
        const response = await fetch("/api/customer/profile", {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();

        if (!mounted || !data.success || !data.customer) return;

        setFullName(data.customer.fullName || "Customer");
        setProfileImage(data.customer.profileImage || null);
      } catch (error) {
        console.error("Unable to load customer profile:", error);
      }
    };

    void loadCustomerProfile();

    window.addEventListener(
      "ojavendor-profile-image-change",
      loadCustomerProfile
    );
    window.addEventListener(
      "ojavendor-profile-change",
      loadCustomerProfile
    );

    return () => {
      mounted = false;
      window.removeEventListener(
        "ojavendor-profile-image-change",
        loadCustomerProfile
      );
      window.removeEventListener(
        "ojavendor-profile-change",
        loadCustomerProfile
      );
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    if (menuOpen) {
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const getInitials = (name: string) =>
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "C";

  const handleSignOut = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      localStorage.removeItem("ojavendor-current-user");
      router.replace("/auth");
      router.refresh();
    } catch {
      alert("Unable to sign out. Please try again.");
    }
  };

  const isActive = (path: string) =>
    path === "/dashboard/customer"
      ? pathname === path
      : pathname === path || pathname.startsWith(`${path}/`);

  const navItems = [
    {
      label: "Overview",
      href: "/dashboard/customer",
      icon: LayoutDashboard,
    },
    {
      label: "Find services",
      href: "/dashboard/customer/services",
      icon: Search,
    },
    {
      label: "My requests",
      href: "/dashboard/customer/requests",
      icon: ClipboardList,
    },
    {
      label: "Saved businesses",
      href: "/dashboard/customer/saved",
      icon: Heart,
    },
    {
      label: "Enquiries",
      href: "/dashboard/customer/enquiries",
      icon: MessageSquare,
    },
    {
      label: "Reports & safety",
      href: "/dashboard/customer/safety",
      icon: ShieldCheck,
    },
    {
      label: "Profile & settings",
      href: "/dashboard/customer/settings",
      icon: Settings,
    },
  ];

  const brand = (
    <div className="customerSidebarBrand">
      <div className="customerSidebarBrandIcon">O</div>
      <span>OjaVendor</span>
    </div>
  );

  const account = (
    <div className="customerSidebarAccount">
      <div className="customerSidebarAvatar">
        {profileImage ? (
          <img
            src={profileImage}
            alt={`${fullName}'s profile`}
            onError={() => setProfileImage(null)}
          />
        ) : (
          getInitials(fullName)
        )}
      </div>

      <div className="customerSidebarAccountText">
        <strong>{fullName}</strong>
        <span>Customer account</span>
      </div>
    </div>
  );

  const navigation = (
    <nav className="customerSidebarNav">
      {navItems.map((item) => {
        const active = isActive(item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            className={`customerSidebarLink ${active ? "active" : ""}`}
          >
            <span className="customerSidebarLinkIcon">
              <Icon size={19} strokeWidth={1.8} />
            </span>

            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  const bottom = (
    <div className="customerSidebarBottom">
      <Link
        href="/dashboard/vendor"
        className="customerVendorWorkspace"
        onClick={() => setMenuOpen(false)}
      >
        <BriefcaseBusiness size={18} strokeWidth={1.8} />
        <span>Vendor workspace</span>
      </Link>

      <button type="button" onClick={handleSignOut}>
        <LogOut size={18} strokeWidth={1.8} />
        <span>Sign out</span>
      </button>
    </div>
  );

  return (
    <>
      {/* MOBILE HEADER */}
      <div className="customerMobileBar">
        <button
          type="button"
          className="customerMobileMenuButton"
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={menuOpen}
        >
          <Menu size={23} strokeWidth={2} />
        </button>

        <div className="customerMobileBrand">OjaVendor</div>

        <div className="customerMobileAvatar">
          {profileImage ? (
            <img
              src={profileImage}
              alt={`${fullName}'s profile`}
              onError={() => setProfileImage(null)}
            />
          ) : (
            getInitials(fullName)
          )}
        </div>
      </div>

      {/* MOBILE OVERLAY */}
      {menuOpen && (
        <button
          type="button"
          className="customerSidebarOverlay"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation menu"
        />
      )}

      {/* DESKTOP SIDEBAR */}
      <aside className="customerSidebarDesktop">
        {brand}
        {account}
        {navigation}
        {bottom}
      </aside>

      {/* MOBILE DRAWER */}
      <aside
        className={`customerSidebarDrawer ${
          menuOpen ? "open" : ""
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="customerDrawerHeader">
          {brand}

          <button
            type="button"
            className="customerDrawerClose"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        {account}
        {navigation}
        {bottom}
      </aside>
    </>
  );
}
