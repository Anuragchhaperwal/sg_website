import { authorizeCatalogueAdmin } from "@/lib/catalogue-admin-auth";
import {
  type BlogPostRow,
  getBlogPool,
  parseBlogPostInput,
} from "@/lib/blog";
import type { ResultSetHeader } from "mysql2/promise";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function parseId(value: string) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function PUT(request: Request, { params }: RouteContext) {
  const authError = authorizeCatalogueAdmin(request);
  if (authError) {
    return authError;
  }

  const { id: rawId } = await params;
  const id = parseId(rawId);
  if (id === null) {
    return Response.json({ error: "Invalid post ID." }, { status: 400 });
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
    await getBlogPool().execute(
      `UPDATE blog_posts
          SET title = ?,
              slug = ?,
              excerpt = ?,
              content_html = ?,
              cover_image_url = ?,
              author = ?,
              updated_at = CURRENT_TIMESTAMP,
              published_at = CASE
                WHEN ? = 'draft' THEN NULL
                WHEN status = 'published' THEN published_at
                ELSE CURRENT_TIMESTAMP
              END,
              status = ?
        WHERE id = ?`,
      [
        input.title,
        input.slug,
        input.excerpt,
        input.contentHtml,
        input.coverImageUrl,
        input.author,
        input.status,
        input.status,
        id,
      ],
    );
    const [posts] = await getBlogPool().execute<BlogPostRow[]>(
      `SELECT id, title, slug, excerpt, content_html, cover_image_url, author,
              status, created_at, updated_at, published_at
         FROM blog_posts
        WHERE id = ?`,
      [id],
    );
    if (!posts[0]) {
      return Response.json({ error: "Blog post not found." }, { status: 404 });
    }
    return Response.json({ post: posts[0] });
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

export async function DELETE(request: Request, { params }: RouteContext) {
  const authError = authorizeCatalogueAdmin(request);
  if (authError) {
    return authError;
  }

  const { id: rawId } = await params;
  const id = parseId(rawId);
  if (id === null) {
    return Response.json({ error: "Invalid post ID." }, { status: 400 });
  }

  const [result] = await getBlogPool().execute<ResultSetHeader>(
    "DELETE FROM blog_posts WHERE id = ?",
    [id],
  );
  if (result.affectedRows === 0) {
    return Response.json({ error: "Blog post not found." }, { status: 404 });
  }
  return Response.json({ deleted: true });
}
