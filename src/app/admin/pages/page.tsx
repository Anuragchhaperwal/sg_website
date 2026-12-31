import type { Metadata } from "next";
import Link from "next/link";
import { PageContentManager } from "./page-content-manager";
import styles from "./page-content-manager.module.css";

export const metadata: Metadata = {
  title: "Page manager | Samdani Marble Group",
  robots: { index: false, follow: false },
};

export default function PageManagerPage() {
  return (
    <main className={styles.main}>
      <a className="skip-link" href="#page-manager">
        Skip to page manager
      </a>
      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="Samdani Marble Group home">
          Samdani <em>Marble Group</em>
        </Link>
        <p>Website administration</p>
      </header>
      <section className={styles.intro} id="page-manager">
        <p className={styles.eyebrow}>Content management</p>
        <h1>Page <em>manager.</em></h1>
        <p>Update page titles, headings, and collection copy without changing the site code.</p>
      </section>
      <PageContentManager />
    </main>
  );
}
