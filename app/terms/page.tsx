
import Link from "next/link";
import styles from "../legal.module.css";

export const metadata = {
  title: "Terms of Service | OjaVendor",
  description:
    "Read the terms and conditions for using the OjaVendor services marketplace.",
};

export default function TermsPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoMark}>O</span>
          OjaVendor
        </Link>
        <Link href="/" className={styles.backLink}>← Back to home</Link>
      </header>

      <section className={styles.hero}>
        <span className={styles.eyebrow}>OJAVENDOR / LEGAL</span>
        <h1>Terms of Service</h1>
        <p>
          These terms explain the rules and responsibilities that
          apply when you use the OjaVendor marketplace.
        </p>
        <span className={styles.updated}>Last updated: December 14, 2026</span>
      </section>

      <div className={styles.content}>
        <aside className={styles.notice}>
          By accessing or using OjaVendor, you agree to these terms.
          If you do not agree, please do not use the platform.
        </aside>

        <article>
          <h2>1. About OjaVendor</h2>
          <p>
            OjaVendor is an online marketplace that helps customers
            discover businesses, service providers, products and
            rental offerings. The platform provides tools for
            customers and vendors to find each other and communicate.
          </p>
          <p>
            Unless expressly stated otherwise, OjaVendor acts as
            a marketplace intermediary and is not the provider of
            services offered by independent vendors.
          </p>

          <h2>2. Eligibility and accounts</h2>
          <p>
            You must provide accurate information when creating
            an account and keep your account details reasonably
            up to date. You are responsible for maintaining the
            confidentiality of your login credentials and for
            activity carried out through your account.
          </p>
          <p>
            You must notify OjaVendor if you suspect that your
            account has been accessed without permission.
          </p>

          <h2>3. Customer responsibilities</h2>
          <p>As a customer, you agree to:</p>
          <ul>
            <li>Provide accurate information when submitting requests.</li>
            <li>Communicate respectfully with vendors.</li>
            <li>Use the platform for lawful purposes.</li>
            <li>Review vendor details and agree on service arrangements directly.</li>
            <li>Submit honest and relevant reviews.</li>
            <li>Not misuse, threaten or harass other users.</li>
          </ul>

          <h2>4. Vendor responsibilities</h2>
          <p>As a vendor, you agree to:</p>
          <ul>
            <li>Provide accurate business and service information.</li>
            <li>Submit genuine documents when verification is requested.</li>
            <li>Maintain any licences, permits or qualifications required for your services.</li>
            <li>Respond honestly to customer enquiries and requests.</li>
            <li>Deliver services in a professional and lawful manner.</li>
            <li>Respect customer privacy and personal information.</li>
            <li>Not publish misleading claims, fake reviews or fraudulent listings.</li>
          </ul>

          <h2>5. Vendor verification</h2>
          <p>
            OjaVendor may require vendors to complete verification
            before their businesses or services can be listed.
            Verification may involve identity, business registration
            or proof-of-address documents.
          </p>
          <p>
            Verification is an administrative review of submitted
            information. It does not guarantee a vendor&apos;s quality,
            qualifications, conduct, financial standing or future
            performance. Customers should make their own informed
            decisions before engaging a provider.
          </p>
          <p>
            OjaVendor may reject, suspend or request additional
            information for a verification submission where
            appropriate.
          </p>

          <h2>6. Service requests and agreements</h2>
          <p>
            Customers may use OjaVendor to discover providers,
            submit service requests and make enquiries. Vendors
            may respond to these requests.
          </p>
          <p>
            The scope of work, price, timing, payment method,
            warranties and other service conditions should be
            agreed directly between the customer and vendor.
            Each party is responsible for understanding the
            agreement they enter into.
          </p>

          <h2>7. Payments and commercial arrangements</h2>
          <p>
            Unless a specific payment feature is expressly made
            available by OjaVendor, payments for services are
            arranged directly between customers and vendors.
            OjaVendor does not represent that it holds, processes
            or guarantees those payments.
          </p>
          <p>
            Vendors are responsible for clearly communicating
            their prices, additional charges and payment conditions
            before work begins.
          </p>

          <h2>8. Reviews and marketplace conduct</h2>
          <p>
            Reviews should reflect genuine experiences and
            relevant interactions. Users must not submit fake,
            misleading, abusive, discriminatory or threatening
            content, or publish another person&apos;s sensitive
            information without a lawful basis.
          </p>
          <p>
            OjaVendor may review reported content and take
            appropriate action under its marketplace rules.
            Such action may include removing content or
            restricting accounts where justified.
          </p>

          <h2>9. Prohibited activities</h2>
          <p>You must not:</p>
          <ul>
            <li>Use OjaVendor for fraud, scams or unlawful activities.</li>
            <li>Impersonate another person or business.</li>
            <li>Upload false, stolen or misleading documents.</li>
            <li>Attempt to gain unauthorised access to accounts or systems.</li>
            <li>Distribute malware or interfere with platform operations.</li>
            <li>Use the platform to harass, threaten or exploit others.</li>
            <li>Manipulate reviews, ratings or business visibility through deceptive activity.</li>
            <li>Collect or misuse other users&apos; information.</li>
          </ul>

          <h2>10. Reports, complaints and disputes</h2>
          <p>
            Users may report suspected misconduct, misleading
            listings, inappropriate reviews or other marketplace
            concerns through available reporting channels.
          </p>
          <p>
            OjaVendor may review reports and take action it
            considers appropriate under its policies. Disputes
            concerning the actual delivery, quality, price or
            payment for a service are primarily between the
            customer and vendor, although OjaVendor may provide
            support within the scope of its platform role.
          </p>

          <h2>11. Account suspension and termination</h2>
          <p>
            OjaVendor may restrict, suspend or terminate access
            where there is a reasonable basis to believe that
            a user has breached these terms, submitted fraudulent
            information, created a safety risk or misused the platform.
          </p>
          <p>
            Users may stop using the platform and may request
            account closure through available account or support
            channels, subject to applicable retention obligations.
          </p>

          <h2>12. Intellectual property</h2>
          <p>
            OjaVendor&apos;s name, branding, website design, software
            and platform materials are protected by applicable
            intellectual property laws. You may not copy, modify,
            distribute or commercially exploit these materials
            without permission, except where permitted by law.
          </p>
          <p>
            You remain responsible for the content and materials
            you submit and must have the necessary rights to
            publish them.
          </p>

          <h2>13. Third-party services</h2>
          <p>
            OjaVendor may link to or rely on third-party websites
            and services. We are not responsible for the
            independent content, terms, availability or practices
            of those third parties.
          </p>

          <h2>14. Platform availability</h2>
          <p>
            We aim to keep OjaVendor available and functioning
            but do not guarantee uninterrupted or error-free
            access. Features may be updated, changed or
            temporarily unavailable for maintenance or other
            operational reasons.
          </p>

          <h2>15. Limitation of responsibility</h2>
          <p>
            To the extent permitted by applicable law, OjaVendor
            is not responsible for independent vendor conduct,
            service quality, work outcomes, agreements or
            payments arranged directly between customers
            and vendors.
          </p>
          <p>
            Nothing in these terms excludes or limits any
            responsibility that cannot lawfully be excluded
            or limited.
          </p>

          <h2>16. Changes to these terms</h2>
          <p>
            We may update these terms when the platform or
            applicable requirements change. Updated terms
            will be published on this page with a revised
            effective date.
          </p>

          <h2>17. Governing law</h2>
          <p>
            These terms are intended to be governed by the
            laws of the Federal Republic of Nigeria, subject
            to any mandatory legal protections and applicable
            dispute-resolution requirements.
          </p>

          <h2>18. Contact</h2>
          <p>
            For questions about these terms, contact OjaVendor
            through the support channel published on our website.
          </p>

          <div className={styles.legalNote}>
            These terms are a starting draft and should be reviewed
            by a qualified Nigerian legal practitioner before
            being treated as final legal terms.
          </div>
        </article>
      </div>

      <footer className={styles.footer}>
        <span>© 2026 OjaVendor. All rights reserved.</span>
        <div>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
        </div>
      </footer>
    </main>
  );
}
