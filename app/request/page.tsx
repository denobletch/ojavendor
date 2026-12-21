import Link from "next/link";
import WorkspaceFrame from "@/components/ui/WorkspaceFrame";
import { customerDashboardLinks } from "@/data/navigation";
import styles from "./request.module.css";

export default function RequestPage() {
  return (
    <WorkspaceFrame
      title="What do you need done?"
      description="Share a service and location to see matching local businesses."
      links={customerDashboardLinks}
    >
      <form className={styles.form} action="/vendors" method="get">
        <label>
          Service
          <input name="q" placeholder="e.g. AC repair, house cleaning" required />
        </label>
        <label>
          Location
          <input name="location" placeholder="e.g. Ikeja, Lagos" required />
        </label>
        <p className={styles.note}>
          You can compare business profiles and contact the provider that suits
          your request.
        </p>
        <button type="submit">Find matching services</button>
        <Link href="/services">Browse all service categories</Link>
      </form>
    </WorkspaceFrame>
  );
}
