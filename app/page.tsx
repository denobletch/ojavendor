
"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./home.module.css";

const categories = [
  {
    number: "01",
    icon: "⌂",
    title: "Home Services",
    description: "Plumbing · Electrical · Carpentry · Painting · Cleaning · Repairs",
  },
  {
    number: "02",
    icon: "▣",
    title: "Auto Services",
    description: "Mechanics · Auto Electrical · Car Wash · Tyres · Body Work",
  },
  {
    number: "03",
    icon: "▤",
    title: "Repairs & Technology",
    description: "Phone Repair · Computer Repair · Appliance Repair · Electronics",
  },
  {
    number: "04",
    icon: "▣",
    title: "Business & Professional",
    description: "IT Services · Marketing · Accounting · Legal · Consulting",
  },
  {
    number: "05",
    icon: "✦",
    title: "Beauty & Fashion",
    description: "Barbers · Hairdressers · Makeup · Tailoring · Fashion",
  },
  {
    number: "06",
    icon: "▣",
    title: "Transport & Logistics",
    description: "Drivers · Delivery · Moving · Haulage",
  },
  {
    number: "07",
    icon: "◇",
    title: "Products & Rentals",
    description: "Tools · Equipment · Furniture · Vehicles · Electronics",
  },
  {
    number: "08",
    icon: "♙",
    title: "Events & Entertainment",
    description: "Catering · Photography · DJs · Decor · Venues",
  },
];

const businesses = [
  {
    image: "/images/homepage/4.png",
    name: "PrimeFix Services",
    category: "Plumbing · Repairs · Installation",
    rating: "4.8",
    location: "Yaba, Lagos",
    verified: true,
  },
  {
    image: "/images/homepage/3.png",
    name: "Kola Auto Works",
    category: "Mechanic · Diagnostics · Servicing",
    rating: "4.7",
    location: "Surulere, Lagos",
    verified: true,
  },
  {
    image: "/images/homepage/2.png",
    name: "Northstar Digital",
    category: "IT Support · Web · Business Systems",
    rating: "4.9",
    location: "Lekki, Lagos",
    verified: true,
  },
];

const popularServices = [
  "Plumber",
  "Electrician",
  "Mechanic",
  "Carpenter",
  "Cleaner",
  "AC Repair",
  "Generator Repair",
  "Painter",
];

export default function Home() {
  const [service, setService] = useState("");
  const [location, setLocation] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  const handleSearch = () => {
    console.log("Search:", { service, location });
  };

  return (
    <main className={styles.page}>
      {/* =========================
          HEADER
      ========================== */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.logo} onClick={closeMenu}>
            <span className={styles.logoMark}>O</span>
            <span>OjaVendor</span>
          </Link>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            className={styles.mobileMenuButton}
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen((previous) => !previous)}
          >
            <span />
            <span />
            <span />
          </button>

          {/* NAVIGATION */}
          <nav
            id="mobile-navigation"
            className={`${styles.navigation} ${
              isMenuOpen ? styles.navigationOpen : ""
            }`}
          >
            <a href="/auth" onClick={closeMenu}>
              Find a Service
            </a>

            <a href="#categories" onClick={closeMenu}>
              Categories
            </a>

            <a href="#how-it-works" onClick={closeMenu}>
              How It Works
            </a>

            <a href="/auth/signup" onClick={closeMenu}>
              Join OjaVendor
            </a>

            <span className={styles.navDivider} />

            <a href="/auth" onClick={closeMenu}>
              Get started
            </a>

            <a
              href="/auth"
              className={styles.headerButton}
              onClick={closeMenu}
            >
              List Your Business
            </a>
          </nav>
        </div>
      </header>

      {/* =========================
          HERO
      ========================== */}
      <section className={styles.hero} id="services">
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>SEARCH OJAVENDOR</p>

            <h1>
              What do you
              <br />
              need done today?
            </h1>

            <p className={styles.heroDescription}>
              Search by service and location —
              <br />
              find businesses and professionals
              <br />
              near you.
            </p>

            <a href="/auth" className={styles.yellowButton}>
              List Your Business
              <span>→</span>
            </a>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.yellowCircle} />

            <img
              src="/images/homepage/1.png"
              alt="OjaVendor service professionals"
              className={styles.heroPeople}
            />
          </div>
        </div>

        {/* SEARCH PANEL */}
        <div className={styles.searchPanel}>
          <div className={styles.searchFields}>
            <div className={styles.searchField}>
              <div className={styles.searchIcon}>⚒</div>

              <div className={styles.fieldContent}>
                <span className={styles.fieldLabel}>SERVICE</span>

                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className={styles.select}
                >
                  <option value="">Choose a service</option>

                  {popularServices.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <span className={styles.chevron}>⌄</span>
            </div>

            <div className={styles.searchField}>
              <div className={styles.searchIcon}>●</div>

              <div className={styles.fieldContent}>
                <span className={styles.fieldLabel}>LOCATION</span>

                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Enter your city or area, e.g. Lagos, Abuja"
                  className={styles.locationInput}
                />
              </div>
            </div>

            <button
              type="button"
              className={styles.searchButton}
              onClick={handleSearch}
            >
              <span>⌕</span>
              Search
            </button>
          </div>

          <div className={styles.popularRow}>
            <span className={styles.popularLabel}>POPULAR</span>

            <div className={styles.popularTags}>
              {popularServices.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setService(item)}
                  className={styles.popularTag}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          CATEGORIES
      ========================== */}
      <section className={styles.categoriesSection} id="categories">
        <div className={styles.sectionContainer}>
          <div className={styles.sectionIntro}>
            <p className={styles.sectionEyebrow}>BROWSE CATEGORIES</p>

            <h2>What do you need help with?</h2>

            <p>
              Find the right people and businesses for everyday needs,
              professional services,
              <br className={styles.desktopBreak} />
              products and more.
            </p>
          </div>

          <div className={styles.categoryGrid}>
            {categories.map((category) => (
              <a
                href="#services"
                key={category.number}
                className={styles.categoryCard}
              >
                <div className={styles.categoryTop}>
                  <span className={styles.categoryIcon}>
                    {category.icon}
                  </span>

                  <span className={styles.categoryNumber}>
                    {category.number}
                  </span>
                </div>

                <div>
                  <h3>{category.title}</h3>
                  <p>{category.description}</p>
                </div>

                <span className={styles.cardArrow}>→</span>
              </a>
            ))}
          </div>

          <a href="#categories" className={styles.textLink}>
            Explore All Categories <span>→</span>
          </a>
        </div>
      </section>

      {/* =========================
          BUSINESSES
      ========================== */}
      <section className={styles.businessSection} id="businesses">
        <div className={styles.sectionContainer}>
          <div className={styles.businessHeading}>
            <div>
              <p className={styles.sectionEyebrow}>DISCOVER LOCALLY</p>

              <h2>Find businesses near you</h2>

              <p>
                Explore local providers, see what they offer, and connect
                with the right business for your needs.
              </p>
            </div>

            <button className={styles.outlineButton}>
              Browse verified local businesses
            </button>
          </div>

          <div className={styles.businessGrid}>
            {businesses.map((business) => (
              <article className={styles.businessCard} key={business.name}>
                <div className={styles.businessImageWrap}>
                  <img
                    src={business.image}
                    alt={business.name}
                    className={styles.businessImage}
                  />

                  <button
                    type="button"
                    className={styles.favoriteButton}
                    aria-label={`Save ${business.name}`}
                  >
                    ♡
                  </button>
                </div>

                <div className={styles.businessContent}>
                  <div className={styles.businessTitleRow}>
                    <h3>{business.name}</h3>

                    {business.verified && (
                      <span className={styles.verified}>● verified</span>
                    )}

                    <span className={styles.rating}>
                      ★ {business.rating}
                    </span>
                  </div>

                  <p className={styles.businessCategory}>
                    {business.category}
                  </p>

                  <p className={styles.businessDescription}>
                    Reliable local professionals providing quality service
                    and dependable support.
                  </p>

                  <div className={styles.businessFooter}>
                    <span>⌖ {business.location}</span>

                    <a href="/auth">View Business →</a>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <a href="/auth" className={styles.textLinkLight}>
            View All Businesses <span>→</span>
          </a>
        </div>
      </section>

      {/* =========================
          HOW IT WORKS
      ========================== */}
      <section className={styles.stepsSection} id="how-it-works">
        <div className={styles.sectionContainer}>
          <div className={styles.stepsIntro}>
            <p className={styles.sectionEyebrow}>HOW IT WORKS</p>

            <h2>
              Find help in three simple
              <br />
              steps.
            </h2>
          </div>

          <div className={styles.stepsGrid}>
            <div className={styles.step}>
              <div className={styles.stepTop}>
                <span>01</span>
                <div className={styles.stepIcon}>⌕</div>
              </div>

              <h3>Search</h3>

              <p>
                Tell us what service you need and where
                <br />
                you need it.
              </p>
            </div>

            <div className={styles.step}>
              <div className={styles.stepTop}>
                <span>02</span>
                <div className={styles.stepIcon}>✦</div>
              </div>

              <h3>Explore</h3>

              <p>
                Browse local businesses, services and
                <br />
                available information.
              </p>
            </div>

            <div className={styles.step}>
              <div className={styles.stepTop}>
                <span>03</span>
                <div className={styles.stepIcon}>♙</div>
              </div>

              <h3>Connect</h3>

              <p>
                Contact the provider and arrange the
                <br />
                service directly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          BUSINESS CTA
      ========================== */}
      <section className={styles.businessCta} id="business">
        <div className={styles.businessCtaInner}>
          <div className={styles.businessCtaCopy}>
            <p className={styles.sectionEyebrow}>FOR LOCAL BUSINESSES</p>

            <h2>
              Put your business
              <br />
              where customers
              <br />
              are looking.
            </h2>

            <p>
              Create your OjaVendor profile and showcase the services,
              products and rentals you provide.
            </p>

            <a href="/auth" className={styles.yellowButton}>
              List Your Business
              <span>→</span>
            </a>
          </div>

          <div className={styles.businessCtaVisual}>
            <div className={styles.ctaCircle} />

            <div className={styles.businessPreview}>
              <div className={styles.previewImage}>
                <img
                  src="/images/homepage/4.png"
                  alt="PrimeFix Services"
                />
              </div>

              <div className={styles.previewBody}>
                <div className={styles.previewVerified}>
                  ● Verified local business
                </div>

                <h3>PrimeFix Services</h3>

                <p>Plumbing · Repairs · Installation</p>

                <div className={styles.previewBottom}>
                  <span>⌖ Yaba, Lagos</span>
                  <button type="button">Contact Business</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          TRUST
      ========================== */}
      <section className={styles.trustSection}>
        <div className={styles.sectionContainer}>
          <div className={styles.trustGrid}>
            <div className={styles.trustHeading}>
              <p className={styles.sectionEyebrow}>BUILT FOR CONFIDENCE</p>

              <h2>
                Find providers with
                <br />
                more confidence.
              </h2>
            </div>

            <div className={styles.trustItems}>
              <div className={styles.trustItem}>
                <span>✧</span>
                <div>
                  <h3>Verification</h3>
                  <p>See specific verification information.</p>
                </div>
              </div>

              <div className={styles.trustItem}>
                <span>☆</span>
                <div>
                  <h3>Reviews</h3>
                  <p>Learn from customer experiences.</p>
                </div>
              </div>

              <div className={styles.trustItem}>
                <span>♧</span>
                <div>
                  <h3>Trust & Safety</h3>
                  <p>Access support and report concerns.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          FINAL CTA
      ========================== */}
      <section className={styles.finalCta} id="get-started">
        <div className={styles.finalCtaIcon}>⌕</div>

        <h2>
          Whatever you need, find
          <br />
          someone who can help.
        </h2>

        <p>
          Search OjaVendor to discover businesses and professionals near you.
        </p>

        <div className={styles.finalButtons}>
          <a href="/auth" className={styles.darkButton}>
            Find a Service
          </a>

          <a href="/auth" className={styles.lightButton}>
            List Your Business
          </a>
        </div>
      </section>

      {/* =========================
          FOOTER
      ========================== */}
      <footer className={styles.siteFooter}>
        <div className={styles.footerInner}>
          <div className={styles.footerTop}>
            <div className={styles.footerBrand}>
              <div className={styles.footerLogo}>
                <span className={styles.footerLogoMark}>O</span>
                <span>OjaVendor</span>
              </div>

              <p>
                Find businesses, services, products and rentals near you.
              </p>
            </div>

            <div className={styles.footerColumn}>
              <h4>DISCOVER</h4>

              <a href="/auth">Find Services</a>
              <a href="/auth">Categories</a>
              <a href="/auth">How It Works</a>
            </div>

            <div className={styles.footerColumn}>
              <h4>JOIN OJAVENDOR</h4>

              <a href="/auth">Find a Service</a>
              <a href="/auth">List Your Business</a>
              <a href="/auth">Become a Provider</a>
              <a href="/auth">How OjaVendor Works</a>
            </div>

            <div className={styles.footerColumn}>
              <h4>HELP</h4>

              <a href="#">Help Centre</a>
              <a href="/auth">Verification</a>
              <a href="#">Trust &amp; Safety</a>
              <a href="/auth">Report a Concern</a>
            </div>

            <div className={styles.footerColumn}>
              <h4>ACCOUNT</h4>

              <a href="/auth" className={styles.signIn}>
                Sign In
              </a>

              <a href="/auth" className={styles.signIn}>
                Create Account
              </a>
            </div>
          </div>

          <div className={styles.footerBottom}>
  <p>© 2026 OjaVendor. All rights reserved.</p>

  <div className={styles.footerLegal}>
    <Link href="/privacy-policy">Privacy Policy</Link>
    <Link href="/terms">Terms of Service</Link>
  </div>
</div>
          </div>
        
      </footer>
    </main>
  );
}
