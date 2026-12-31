import "server-only";

import {
  createPool,
  type Pool,
  type RowDataPacket,
} from "mysql2/promise";
import sanitizeHtml from "sanitize-html";

export type BlogPost = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content_html: string;
  cover_image_url: string | null;
  author: string;
  status: "draft" | "published";
  created_at: Date;
  updated_at: Date;
  published_at: Date | null;
};

export type BlogPostRow = BlogPost & RowDataPacket;

export type BlogPostInput = {
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  coverImageUrl: string | null;
  author: string;
  status: "draft" | "published";
};

let pool: Pool | undefined;

export function getBlogPool() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error(
      "Blog database is not configured. Set DATABASE_URL to a MySQL connection string in the server environment.",
    );
  }
  if (!/^mysql:\/\//i.test(connectionString)) {
    throw new Error(
      "DATABASE_URL must be a MySQL connection string beginning with mysql://.",
    );
  }

  if (!pool) {
    pool = createPool({
      uri: connectionString,
      ssl: {
        rejectUnauthorized: false,
        verifyIdentity: false,
      },
    });
  }

  return pool;
}

export function sanitizeBlogHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "a",
      "blockquote",
      "br",
      "em",
      "h2",
      "h3",
      "h4",
      "hr",
      "img",
      "li",
      "ol",
      "p",
      "s",
      "strong",
      "ul",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        rel: "noopener noreferrer",
        target: "_blank",
      }),
    },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 160)
    .replace(/-+$/g, "");
}

export function parseBlogPostInput(
  value: unknown,
): { input?: BlogPostInput; error?: string } {
  if (!isRecord(value)) {
    return { error: "The post must be a JSON object." };
  }

  const title = typeof value.title === "string" ? value.title.trim() : "";
  const excerpt = typeof value.excerpt === "string" ? value.excerpt.trim() : "";
  const contentHtml =
    typeof value.contentHtml === "string" ? value.contentHtml : "";
  const author =
    typeof value.author === "string" && value.author.trim()
      ? value.author.trim()
      : "Samdani Marble Group";
  const status =
    value.status === "published"
      ? "published"
      : value.status === "draft"
        ? "draft"
        : null;
  const requestedSlug = typeof value.slug === "string" ? value.slug.trim() : "";
  const coverImageUrl =
    typeof value.coverImageUrl === "string"
      ? value.coverImageUrl.trim()
      : "";

  if (!title || title.length > 180) {
    return { error: "Title is required and must be 180 characters or fewer." };
  }
  if (!excerpt || excerpt.length > 500) {
    return {
      error: "Summary is required and must be 500 characters or fewer.",
    };
  }
  if (contentHtml.length > 250_000) {
    return { error: "Article content must be 250,000 characters or fewer." };
  }
  if (status === null) {
    return { error: "Choose draft or published status." };
  }
  if (author.length > 120) {
    return { error: "Author must be 120 characters or fewer." };
  }
  if (coverImageUrl.length > 2048) {
    return { error: "Cover image URL must be 2,048 characters or fewer." };
  }
  if (
    coverImageUrl &&
    !(
      (coverImageUrl.startsWith("/") && !coverImageUrl.startsWith("//")) ||
      /^https?:\/\//i.test(coverImageUrl)
    )
  ) {
    return { error: "Cover image must use an https://, http://, or site path URL." };
  }

  const slug = slugify(requestedSlug || title);
  if (!slug) {
    return { error: "A URL slug could not be generated from the title." };
  }

  const sanitizedHtml = sanitizeBlogHtml(contentHtml);
  if (
    status === "published" &&
    !sanitizeHtml(sanitizedHtml, {
      allowedTags: [],
      allowedAttributes: {},
    }).trim()
  ) {
    return { error: "Add article content before publishing." };
  }

  return {
    input: {
      title,
      slug,
      excerpt,
      contentHtml: sanitizedHtml,
      coverImageUrl: coverImageUrl || null,
      author,
      status,
    },
  };
}

export async function getPublishedPosts() {
  const [rows] = await getBlogPool().execute<BlogPostRow[]>(
    `SELECT id, title, slug, excerpt, content_html, cover_image_url, author,
            status, created_at, updated_at, published_at
       FROM blog_posts
      WHERE status = 'published'
      ORDER BY published_at DESC, id DESC
      LIMIT 100`,
  );
  return rows.map((post) => ({
    ...post,
    content_html: sanitizeBlogHtml(post.content_html),
  }));
}

export async function getPublishedPost(slug: string) {
  const [rows] = await getBlogPool().execute<BlogPostRow[]>(
    `SELECT id, title, slug, excerpt, content_html, cover_image_url, author,
            status, created_at, updated_at, published_at
       FROM blog_posts
      WHERE slug = ? AND status = 'published'
      LIMIT 1`,
    [slug],
  );
  const post = rows[0];
  return post
    ? { ...post, content_html: sanitizeBlogHtml(post.content_html) }
    : null;
}

export function getReadingTime(html: string) {
  const text = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} });
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function getCoverImageStyle(imageUrl: string | null) {
  const isSitePath =
    imageUrl?.startsWith("/") === true && !imageUrl.startsWith("//");
  const isHttpUrl = imageUrl !== null && /^https?:\/\//i.test(imageUrl);
  const safeImageUrl = isSitePath || isHttpUrl
    ? imageUrl
    : "/images/marble-texture.webp";

  return {
    backgroundImage: `linear-gradient(180deg, rgb(24 22 18 / 12%), rgb(24 22 18 / 35%)), url(${JSON.stringify(safeImageUrl)})`,
  };
}
