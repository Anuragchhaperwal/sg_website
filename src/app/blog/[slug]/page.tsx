import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowIcon } from "@/components/arrow-icon";
import { SiteHeader } from "@/components/site-header";
import {
  getCoverImageStyle,
  getPublishedPost,
  getPublishedPosts,
  getReadingTime,
} from "@/lib/blog";
import { SiteFooter } from "../../site-footer";
import styles from "../blog.module.css";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) {
    return { title: "Story not found | Samdani Marble Group" };
  }

  return {
    title: `${post.title} | Samdani Marble Group`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.published_at?.toISOString(),
      authors: [post.author],
      images: post.cover_image_url ? [post.cover_image_url] : undefined,
    },
  };
}

export default function BlogArticlePage({ params }: ArticlePageProps) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className={styles.articleMain}>
        <Suspense fallback={<p className={styles.status}>Loading story…</p>}>
          <ArticleContent params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function ArticleContent({ params }: ArticlePageProps) {
  await connection();
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) {
    notFound();
  }

  const relatedPosts = (await getPublishedPosts())
    .filter((item) => item.id !== post.id)
    .slice(0, 3);

  return (
    <>
      <header className={styles.articleHero}>
        <div
          className={styles.articleCover}
          aria-hidden="true"
          style={getCoverImageStyle(post.cover_image_url)}
        />
        <div className={styles.articleHeroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog">Journal</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{post.title}</span>
          </nav>
          <p className={styles.eyebrow}>Ideas for considered spaces</p>
          <h1>{post.title}</h1>
          <p className={styles.articleExcerpt}>{post.excerpt}</p>
          <div className={styles.articleMeta}>
            <span>{post.author}</span>
            <span>{post.published_at?.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}</span>
            <span>{getReadingTime(post.content_html)} min read</span>
          </div>
        </div>
      </header>

      <article className={styles.articleBody}>
        <div
          className={styles.articleContent}
          dangerouslySetInnerHTML={{ __html: post.content_html }}
        />
        <aside className={styles.articleCta}>
          <p className={styles.sectionLabel}>Make it your own</p>
          <h2>Find the right material for your space.</h2>
          <p>
            Talk to our team about stone, finishes, and the details of your
            project.
          </p>
          <Link href="/contact#inquiry">
            Start a conversation <ArrowIcon />
          </Link>
        </aside>
      </article>

      {relatedPosts.length > 0 && (
        <section className={styles.related} aria-labelledby="related-heading">
          <div className={styles.listingHeading}>
            <div>
              <p className={styles.sectionLabel}>Continue reading</p>
              <h2 id="related-heading">More <em>stories.</em></h2>
            </div>
            <Link href="/blog">All stories <ArrowIcon /></Link>
          </div>
          <div className={styles.storyGrid}>
            {relatedPosts.map((item) => (
              <article className={styles.storyCard} key={item.id}>
                <Link
                  className={styles.storyImage}
                  href={`/blog/${item.slug}`}
                  aria-label={`Read ${item.title}`}
                  style={getCoverImageStyle(item.cover_image_url)}
                >
                  <span>Read story <ArrowIcon /></span>
                </Link>
                <div className={styles.storyMeta}>
                  <span>{item.published_at?.toLocaleDateString("en-IN")}</span>
                  <span>{getReadingTime(item.content_html)} min read</span>
                </div>
                <h3><Link href={`/blog/${item.slug}`}>{item.title}</Link></h3>
                <p className={styles.storyExcerpt}>{item.excerpt}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
