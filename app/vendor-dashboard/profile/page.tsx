import WorkspaceFrame from "@/components/ui/WorkspaceFrame";
import { vendorDashboardLinks } from "@/data/navigation";
import styles from "./profile.module.css";

const profileDetails = [
  { label: "Business name", value: "Your business name" },
  { label: "Primary service", value: "Add the services you offer" },
  { label: "Service location", value: "Add your city or neighbourhood" },
];

export default function VendorProfilePage() {
  return (
    <WorkspaceFrame
      title="Business profile"
      description="Help customers understand your business and the services you offer."
      links={vendorDashboardLinks}
    >
      <div className={styles.list}>
        {profileDetails.map((detail) => (
          <article className={styles.item} key={detail.label}>
            <span>{detail.label}</span>
            <strong>{detail.value}</strong>
          </article>
        ))}
      </div>
      <p className={styles.note}>
        Profile editing will be available when vendor account setup is enabled.
      </p>
    </WorkspaceFrame>
  );
}
