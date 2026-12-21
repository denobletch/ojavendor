import Link from "next/link";
import { serviceCategories } from "@/data/marketplace";
import styles from "./CategoryList.module.css";

export default function CategoryList() {
  return (
    <div className={styles.grid}>
      {serviceCategories.map((category) => (
        <Link className={styles.card} href={category.href} key={category.name}>
          <span className={styles.badge} aria-hidden="true">
            {category.abbreviation}
          </span>
          <span>
            <strong>{category.name}</strong>
            <span className={styles.description}>{category.description}</span>
          </span>
          <span className={styles.arrow} aria-hidden="true">
            →
          </span>
        </Link>
      ))}
    </div>
  );
}
