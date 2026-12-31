import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowIcon } from "@/components/arrow-icon";
import { SiteHeader } from "@/components/site-header";
import {
  getCoverImageStyle,
  getPublishedPosts,
  getReadingTime,
} from "@/lib/blog";
import { getSitePageContent } from "@/lib/page-content";
import { SiteFooter } from "../site-footer";
import styles from "./blog.module.css";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getSitePageContent("journal");
  return {
    title: page.title,
    description:
      "Ideas, guides, and inspiration for choosing natural stone and flooring materials.",
  };
}

function formatDate(value: Date | string | null) {
  if (!value) {
    return "";
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export default async function BlogPage() {
  const page = await getSitePageContent("journal");

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className={styles.main}>
        <section className={styles.hero} aria-labelledby="blog-heading">
          <div className={styles.heroInner}>
            <p className={styles.eyebrow}>Notes on natural living</p>
            <h1 className={styles.heroTitle} id="blog-heading">
              {page.heading}
            </h1>
            <p className={styles.heroDescription}>
              Materials, spaces, and the considered details that bring them
              together.
            </p>
          </div>
          <span className={styles.heroIndex}>Stories from Samdani</span>
        </section>

        <section className={styles.listing} aria-labelledby="latest-heading">
          <div className={styles.listingHeading}>
            <div>
              <p className={styles.sectionLabel}>The journal</p>
              <h2 id="latest-heading">Latest <em>stories.</em></h2>
            </div>
            <p>Thoughtful reads for your next space.</p>
          </div>
          <Suspense fallback={<p className={styles.status}>Loading stories…</p>}>
            <PublishedStories />
          </Suspense>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

async function PublishedStories() {
  await connection();
  const posts = await getPublishedPosts();

  if (posts.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p>New stories are on their way.</p>
        <span>Check back soon for ideas and inspiration from Samdani.</span>
      </div>
    );
  }

  return (
    <div className={styles.storyGrid}>
      {posts.map((post) => (
        <article className={styles.storyCard} key={post.id}>
          <Link
            className={styles.storyImage}
            href={`/blog/${post.slug}`}
            aria-label={`Read ${post.title}`}
            style={getCoverImageStyle(post.cover_image_url)}
          >
            <span>Read story <ArrowIcon /></span>
          </Link>
          <div className={styles.storyMeta}>
            <span>{formatDate(post.published_at)}</span>
            <span>{getReadingTime(post.content_html)} min read</span>
          </div>
          <h3>
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h3>
          <p className={styles.storyExcerpt}>{post.excerpt}</p>
          <p className={styles.storyAuthor}>Words by {post.author}</p>
        </article>
      ))}
    </div>
  );
}
