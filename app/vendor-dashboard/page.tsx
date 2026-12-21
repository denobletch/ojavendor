import Link from "next/link";
import WorkspaceFrame from "@/components/ui/WorkspaceFrame";
import { vendorDashboardLinks } from "@/data/navigation";
import styles from "./vendor-dashboard.module.css";

const highlights = [
  { label: "New job requests", value: "0" },
  { label: "Unread messages", value: "0" },
  { label: "This month's earnings", value: "₦0" },
];

export default function VendorDashboardPage() {
  return (
    <WorkspaceFrame
      title="Vendor overview"
      description="Manage your services, customer conversations and business profile."
      links={vendorDashboardLinks}
    >
      <div className={styles.stats}>
        {highlights.map((item) => (
          <article className={styles.stat} key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </article>
        ))}
      </div>
      <section className={styles.panel}>
        <h2>Make your business easy to find</h2>
        <p>Keep your profile and services up to date so customers know what you offer.</p>
        <Link href="/vendor-dashboard/profile">Review your business profile</Link>
      </section>
    </WorkspaceFrame>
  );
}
