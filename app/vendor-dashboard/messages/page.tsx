import WorkspaceFrame from "@/components/ui/WorkspaceFrame";
import { vendorDashboardLinks } from "@/data/navigation";
import styles from "./messages.module.css";

export default function MessagesPage() {
  return (
    <WorkspaceFrame
      title="Messages"
      description="Keep up with conversations from customers."
      links={vendorDashboardLinks}
    >
      <section className={styles.emptyState}>
        <span aria-hidden="true">MSG</span>
        <h2>Your inbox is clear</h2>
        <p>Customer conversations will show up here when they get in touch.</p>
      </section>
    </WorkspaceFrame>
  );
}
