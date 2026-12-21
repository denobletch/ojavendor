import styles from "./home.module.css";

export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.heroContent}>
        <p className={styles.heroEyebrow}>Your local services marketplace</p>
        <h1 className={styles.heroTitle} id="hero-title">
          What do you need
          <br />
          done <span>today?</span>
        </h1>
        <p className={styles.heroText}>
          Find trusted professionals and local businesses for the things that
          matter, right in your neighbourhood.
        </p>
      </div>
    </section>
  );
}
