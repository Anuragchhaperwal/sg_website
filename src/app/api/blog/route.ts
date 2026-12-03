import { authorizeCatalogueAdmin } from "@/lib/catalogue-admin-auth";
import {
  getBlogPool,
  parseBlogPostInput,
  sanitizeBlogHtml,
} from "@/lib/blog";

export async function GET(request: Request) {
  const authError = authorizeCatalogueAdmin(request);
  if (authError) {
    return authError;
  }

  const result = await getBlogPool().query(
    `SELECT id, title, slug, excerpt, content_html, cover_image_url, author,
            status, created_at, updated_at, published_at
       FROM blog_posts
      ORDER BY updated_at DESC, id DESC`,
  );
  return Response.json(
    {
      posts: result.rows.map((post) => ({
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
    const result = await getBlogPool().query(
      `INSERT INTO blog_posts
        (title, slug, excerpt, content_html, cover_image_url, author, status, published_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7,
               CASE WHEN $7::varchar = 'published' THEN NOW() ELSE NULL END)
       RETURNING id, title, slug, excerpt, content_html, cover_image_url, author,
                 status, created_at, updated_at, published_at`,
      [
        input.title,
        input.slug,
        input.excerpt,
        input.contentHtml,
        input.coverImageUrl,
        input.author,
        input.status,
      ],
    );
    return Response.json({ post: result.rows[0] }, { status: 201 });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return Response.json(
        { error: "That URL slug is already in use. Choose another slug." },
        { status: 409 },
      );
    }
    throw error;
  }
}
