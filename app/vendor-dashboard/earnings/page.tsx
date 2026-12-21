import WorkspaceFrame from "@/components/ui/WorkspaceFrame";
import { vendorDashboardLinks } from "@/data/navigation";
import styles from "./earnings.module.css";

const earnings = [
  { label: "Completed jobs", value: "0" },
  { label: "Gross earnings", value: "₦0" },
  { label: "Next payout", value: "—" },
];

export default function EarningsPage() {
  return (
    <WorkspaceFrame
      title="Earnings"
      description="A clear overview of your business income and payouts."
      links={vendorDashboardLinks}
    >
      <div className={styles.grid}>
        {earnings.map((item) => (
          <article className={styles.card} key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </article>
        ))}
      </div>
      <p className={styles.note}>
        Earnings will appear here as you complete jobs through OjaVendor.
      </p>
    </WorkspaceFrame>
  );
}
