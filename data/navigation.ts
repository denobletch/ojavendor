import type { WorkspaceLink } from "@/components/ui/WorkspaceFrame";

export const customerDashboardLinks: WorkspaceLink[] = [
  { label: "Overview", href: "/dashboard" },
  { label: "Find services", href: "/services" },
  { label: "Make a request", href: "/request" },
];

export const vendorDashboardLinks: WorkspaceLink[] = [
  { label: "Overview", href: "/vendor-dashboard" },
  { label: "Jobs", href: "/vendor-dashboard/jobs" },
  { label: "Messages", href: "/vendor-dashboard/messages" },
  { label: "Earnings", href: "/vendor-dashboard/earnings" },
  { label: "Profile", href: "/vendor-dashboard/profile" },
];
