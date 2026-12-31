import type { Metadata } from "next";
import { getSitePageContent } from "@/lib/page-content";
import { CatalogueTools } from "./catalogue-tools";
import styles from "./catalogue.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getSitePageContent("catalogue");
  return {
    title: page.title,
    description: "Generate and manage shareable catalogue links.",
    robots: { index: false, follow: false },
  };
}

export default async function CataloguePage() {
  const page = await getSitePageContent("catalogue");

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <main className={styles.main} id="main-content">
        <div className={styles.content}>
          <section className={styles.intro} aria-labelledby="catalogue-heading">
            <p className={styles.eyebrow}>Restricted access</p>
            <h1 className={styles.title} id="catalogue-heading">
              {page.heading}
            </h1>
            <p className={styles.description}>
              Sign in once to generate shareable links and manage uploaded
              catalogues.
            </p>
          </section>
          <CatalogueTools />
        </div>
      </main>
    </>
  );
}
