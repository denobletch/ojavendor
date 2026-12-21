import styles from "./home.module.css";

const steps = [
  {
    number: "01",
    title: "Tell us what you need",
    text: "Describe the service and when you need it. Add your location to find help nearby.",
  },
  {
    number: "02",
    title: "Compare local pros",
    text: "Review profiles, ratings and quotes from businesses that fit your request.",
  },
  {
    number: "03",
    title: "Get it done",
    text: "Connect directly, agree on the details and get your task taken care of.",
  },
];

export default function HowItWorks() {
  return (
    <section className="home-section" id="how-it-works" aria-labelledby="steps-title">
      <div className="home-content">
        <div className="home-section-intro">
          <p className="home-eyebrow">Simple from start to finish</p>
          <h2 className="home-section-title" id="steps-title">
            Find help in three simple steps
          </h2>
          <p className="home-section-text">
            Getting the help you need should be easy. Here&apos;s how OjaVendor
            gets you started.
          </p>
        </div>
        <div className={styles.steps}>
          {steps.map((step) => (
            <article className={styles.step} key={step.number}>
              <span className={styles.stepNumber}>{step.number}</span>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepText}>{step.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
