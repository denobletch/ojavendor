import Link from "next/link";
import { serviceCategories } from "@/data/marketplace";
import styles from "./home.module.css";

export default function Categories() {
  return (
    <section className="home-section" aria-labelledby="categories-title">
      <div className="home-content">
        <div className="home-section-intro">
          <p className="home-eyebrow">Services for everyday life</p>
          <h2 className="home-section-title" id="categories-title">
            What do you need help with?
          </h2>
          <p className="home-section-text">
            From quick fixes to big plans, find the right local expert for the
            job.
          </p>
        </div>
        <div className={styles.categoriesGrid}>
          {serviceCategories.map((category) => (
            <Link
              className={styles.categoryCard}
              href={category.href}
              key={category.name}
            >
              <span className={styles.categoryIcon} aria-hidden="true">
                {category.abbreviation}
              </span>
              <span>
                <strong className={styles.categoryName}>{category.name}</strong>
                <span className={styles.categoryDescription}>
                  {category.description}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
