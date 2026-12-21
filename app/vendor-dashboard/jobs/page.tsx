import WorkspaceFrame from "@/components/ui/WorkspaceFrame";
import { vendorDashboardLinks } from "@/data/navigation";
import styles from "./jobs.module.css";

export default function JobsPage() {
  return (
    <WorkspaceFrame
      title="Jobs"
      description="Review service requests and keep track of your work."
      links={vendorDashboardLinks}
    >
      <section className={styles.emptyState}>
        <span aria-hidden="true">JOB</span>
        <h2>No jobs yet</h2>
        <p>When customers request your services, their job details will appear here.</p>
      </section>
    </WorkspaceFrame>
  );
}
