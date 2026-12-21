import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./WorkspaceFrame.module.css";

export interface WorkspaceLink {
  label: string;
  href: string;
}

interface WorkspaceFrameProps {
  title: string;
  description: string;
  links: WorkspaceLink[];
  children: ReactNode;
}

export default function WorkspaceFrame({
  title,
  description,
  links,
  children,
}: WorkspaceFrameProps) {
  return (
    <div className={styles.frame}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/">
          OjaVendor
        </Link>
        <Link className={styles.backLink} href="/">
          Back to marketplace
        </Link>
      </header>
      <div className={styles.layout}>
        <nav className={styles.nav} aria-label="Dashboard navigation">
          {links.map((link) => (
            <Link href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <main className={styles.main}>
          <div className={styles.pageHeading}>
            <p className={styles.eyebrow}>OjaVendor workspace</p>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
