import type { Business } from "@/types/marketplace";
import { formatNaira } from "@/lib/format-currency";
import styles from "./BusinessList.module.css";

interface BusinessListProps {
  businesses: Business[];
}

export default function BusinessList({ businesses }: BusinessListProps) {
  if (businesses.length === 0) {
    return (
      <p className={styles.empty}>
        No businesses match that search yet. Try another service or location.
      </p>
    );
  }

  return (
    <div className={styles.list}>
      {businesses.map((business) => (
        <article className={styles.card} key={business.name}>
          <div className={styles.avatar} aria-hidden="true">
            {business.initials}
          </div>
          <div className={styles.details}>
            <div className={styles.titleRow}>
              <h2>{business.name}</h2>
              {business.verified && <span>Verified</span>}
            </div>
            <p>{business.service} · {business.location}</p>
            <div className={styles.meta}>
              <strong>★ {business.rating}</strong>
              <span>{business.reviewCount} reviews</span>
              <span>From {formatNaira(business.priceFrom)}</span>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
