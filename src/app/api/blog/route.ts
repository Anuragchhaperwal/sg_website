import { authorizeCatalogueAdmin } from "@/lib/catalogue-admin-auth";
import {
  type BlogPostRow,
  getBlogPool,
  parseBlogPostInput,
  sanitizeBlogHtml,
} from "@/lib/blog";
import type { ResultSetHeader } from "mysql2/promise";

export async function GET(request: Request) {
  const authError = authorizeCatalogueAdmin(request);
  if (authError) {
    return authError;
  }

  const [posts] = await getBlogPool().execute<BlogPostRow[]>(
    `SELECT id, title, slug, excerpt, content_html, cover_image_url, author,
            status, created_at, updated_at, published_at
       FROM blog_posts
      ORDER BY updated_at DESC, id DESC`,
  );
  return Response.json(
    {
      posts: posts.map((post) => ({
        ...post,
        content_html: sanitizeBlogHtml(post.content_html),
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const authError = authorizeCatalogueAdmin(request);
  if (authError) {
    return authError;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON post data." }, { status: 400 });
  }

  const parsed = parseBlogPostInput(body);
  if (!parsed.input) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const { input } = parsed;
  try {
    const [insertResult] = await getBlogPool().execute<ResultSetHeader>(
      `INSERT INTO blog_posts
        (title, slug, excerpt, content_html, cover_image_url, author, status, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.title,
        input.slug,
        input.excerpt,
        input.contentHtml,
        input.coverImageUrl,
        input.author,
        input.status,
        input.status === "published" ? new Date() : null,
      ],
    );
    const [posts] = await getBlogPool().execute<BlogPostRow[]>(
      `SELECT id, title, slug, excerpt, content_html, cover_image_url, author,
              status, created_at, updated_at, published_at
         FROM blog_posts
        WHERE id = ?`,
      [insertResult.insertId],
    );
    if (!posts[0]) {
      throw new Error("The new blog post could not be loaded after insertion.");
    }
    return Response.json({ post: posts[0] }, { status: 201 });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      return Response.json(
        { error: "That URL slug is already in use. Choose another slug." },
        { status: 409 },
      );
    }
    throw error;
  }
}
