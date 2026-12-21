import styles from "./home.module.css";
import { popularServices } from "@/data/marketplace";

export default function SearchBox() {
  return (
    <div className={styles.searchWrap}>
      <form className={styles.searchPanel} action="/vendors" method="get">
        <label className={styles.searchField}>
          <span className={styles.searchLabel}>What service do you need?</span>
          <input
            className={styles.searchInput}
            type="search"
            name="q"
            placeholder="e.g. plumber, house cleaning"
          />
        </label>
        <label className={styles.searchField}>
          <span className={styles.searchLabel}>Where do you need it?</span>
          <input
            className={styles.searchInput}
            type="search"
            name="location"
            placeholder="City or neighbourhood"
          />
        </label>
        <button className={styles.searchButton} type="submit">
          Find a service
        </button>
      </form>
      <div className={styles.popular} aria-label="Popular services">
        <span className={styles.popularLabel}>Popular:</span>
        {popularServices.map((service) => (
          <a
            className={styles.popularChip}
            href={`/vendors?q=${encodeURIComponent(service)}`}
            key={service}
          >
            {service}
          </a>
        ))}
      </div>
    </div>
  );
}
