import styles from "./home.module.css";

const trustFeatures = [
  {
    icon: "ID",
    title: "Verified businesses",
    text: "Clear business profiles help you make a confident choice before you get in touch.",
  },
  {
    icon: "★",
    title: "Real customer reviews",
    text: "Learn from ratings and experiences shared by people who have used the service.",
  },
  {
    icon: "24",
    title: "Safer connections",
    text: "Keep your service details clear and communicate directly with your chosen provider.",
  },
];

export default function TrustSection() {
  return (
    <section className="home-section" aria-labelledby="trust-title">
      <div className="home-content">
        <div className="home-section-intro">
          <p className="home-eyebrow">Confidence comes first</p>
          <h2 className="home-section-title" id="trust-title">
            Good service starts with trust
          </h2>
          <p className="home-section-text">
            Find the information you need to connect with local businesses
            confidently.
          </p>
        </div>
        <div className={styles.trustGrid}>
          {trustFeatures.map((feature) => (
            <article className={styles.trustCard} key={feature.title}>
              <span className={styles.trustIcon} aria-hidden="true">
                {feature.icon}
              </span>
              <h3 className={styles.trustTitle}>{feature.title}</h3>
              <p className={styles.trustText}>{feature.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
