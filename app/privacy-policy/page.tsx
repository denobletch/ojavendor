
import Link from "next/link";
import styles from "../legal.module.css";

export const metadata = {
  title: "Privacy Policy | OjaVendor",
  description:
    "Learn how OjaVendor collects, uses, and handles personal information when you use our marketplace.",
};

export default function PrivacyPolicyPage() {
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
        <h1>Privacy Policy</h1>
        <p>
          Your privacy matters. This policy explains how OjaVendor
          handles information when you use our marketplace.
        </p>
        <span className={styles.updated}>Last updated: December 14, 2026</span>
      </section>

      <div className={styles.content}>
        <aside className={styles.notice}>
          OjaVendor is a marketplace that helps customers discover
          businesses and service providers. Please read this policy
          to understand how information is handled when you use the platform.
        </aside>

        <article>
          <h2>1. About this policy</h2>
          <p>
            This Privacy Policy applies to OjaVendor, including its
            website, customer accounts, vendor accounts and related
            marketplace features. It explains the categories of
            information we may collect, why we use it and the choices
            available to you.
          </p>

          <h2>2. Information we may collect</h2>
          <p>Depending on how you use OjaVendor, information may include:</p>
          <ul>
            <li>
              <strong>Account information:</strong> Name, email address,
              phone number, account role and authentication information.
            </li>
            <li>
              <strong>Business information:</strong> Business name,
              description, contact details, address, service areas and
              information submitted when creating a vendor profile.
            </li>
            <li>
              <strong>Verification information:</strong> Documents
              submitted by vendors for identity, business or address
              verification, where required.
            </li>
            <li>
              <strong>Marketplace activity:</strong> Service requests,
              enquiries, saved businesses, reviews, reports and
              communications submitted through the platform.
            </li>
            <li>
              <strong>Technical information:</strong> Device, browser,
              log and usage information that may be collected through
              the operation of the website.
            </li>
          </ul>

          <h2>3. How we use information</h2>
          <p>Information may be used to:</p>
          <ul>
            <li>Create and manage customer and vendor accounts.</li>
            <li>Display business profiles and services.</li>
            <li>Connect customers with relevant service providers.</li>
            <li>Process vendor verification submissions.</li>
            <li>Manage enquiries, service requests, reviews and reports.</li>
            <li>Respond to support requests and platform-related enquiries.</li>
            <li>Protect the marketplace and investigate suspected misuse.</li>
            <li>Maintain, troubleshoot and improve the platform.</li>
            <li>Meet applicable legal and regulatory obligations.</li>
          </ul>

          <h2>4. How information may be shared</h2>
          <p>
            OjaVendor does not make personal information publicly
            available simply because you create an account. However,
            certain information is shared when necessary to operate
            the marketplace.
          </p>
          <ul>
            <li>
              <strong>Public business profiles:</strong> Business
              information that vendors choose to publish may be visible
              to visitors and customers.
            </li>
            <li>
              <strong>Customers and vendors:</strong> Information
              necessary to respond to an enquiry or service request
              may be shared with the relevant party.
            </li>
            <li>
              <strong>Service providers:</strong> Technical providers
              that support hosting, authentication, database operations,
              email or other platform functions may process information
              on our behalf.
            </li>
            <li>
              <strong>Legal requirements:</strong> Information may be
              disclosed where required by applicable law or a valid
              legal process.
            </li>
          </ul>

          <h2>5. Vendor verification documents</h2>
          <p>
            Vendors may be asked to submit identity documents,
            business registration documents or proof of business
            address. These documents are submitted for verification
            purposes and should not be treated as public business
            profile content.
          </p>
          <p>
            Access to and retention of verification documents should
            be limited to authorised purposes and handled in accordance
            with applicable data protection requirements.
          </p>

          <h2>6. Cookies and similar technologies</h2>
          <p>
            OjaVendor or its service providers may use cookies,
            local storage or similar technologies where necessary
            for website functionality, authentication, preferences,
            security or analytics. You can manage cookies through
            your browser settings, although disabling certain
            technologies may affect website functionality.
          </p>

          <h2>7. Data security</h2>
          <p>
            We take reasonable measures intended to protect information
            against unauthorised access, alteration, disclosure or loss.
            No website, internet transmission or storage system can
            be guaranteed to be completely secure.
          </p>

          <h2>8. Data retention</h2>
          <p>
            Information may be retained for as long as reasonably
            necessary for account operation, marketplace services,
            security, dispute handling and legal obligations.
            Retention periods may differ depending on the type of
            information and the reason it was collected.
          </p>

          <h2>9. Your privacy rights</h2>
          <p>
            Subject to applicable law, you may have rights to request
            access to, correction of, deletion of or restriction of
            certain personal information. You may also have the right
            to object to certain processing or withdraw consent where
            processing relies on consent.
          </p>
          <p>
            Requests can be made using the contact details below.
            We may need to verify your identity before responding.
          </p>

          <h2>10. Third-party services and links</h2>
          <p>
            OjaVendor may use third-party services for authentication,
            hosting, communications and other technical functions.
            External websites linked from OjaVendor operate under
            their own privacy policies. We encourage you to review
            those policies before sharing information with them.
          </p>

          <h2>11. Children&apos;s privacy</h2>
          <p>
            OjaVendor is not intended for children who are not legally
            able to enter into the relevant marketplace arrangements.
            We do not knowingly seek to collect children&apos;s personal
            information without an appropriate lawful basis and
            required safeguards.
          </p>

          <h2>12. Changes to this policy</h2>
          <p>
            We may update this policy when our services, practices
            or legal obligations change. The latest version will
            be published on this page with its updated date.
          </p>

          <h2>13. Contact us</h2>
          <p>
            For privacy questions or requests relating to your
            information, contact OjaVendor through the support
            channel provided on our website.
          </p>

          <div className={styles.legalNote}>
            This policy is intended to explain OjaVendor&apos;s privacy
            approach and should be reviewed against the platform&apos;s
            actual data practices before publication.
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
