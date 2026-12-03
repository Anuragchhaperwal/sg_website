import { authorizeCatalogueAdmin } from "@/lib/catalogue-admin-auth";
import { getBlogPool, parseBlogPostInput } from "@/lib/blog";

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
    const result = await getBlogPool().query(
      `UPDATE blog_posts
          SET title = $2,
              slug = $3,
              excerpt = $4,
              content_html = $5,
              cover_image_url = $6,
              author = $7,
              status = $8,
              updated_at = NOW(),
              published_at = CASE
                WHEN $8::varchar = 'draft' THEN NULL
                WHEN blog_posts.status = 'published' THEN blog_posts.published_at
                ELSE NOW()
              END
        WHERE id = $1
        RETURNING id, title, slug, excerpt, content_html, cover_image_url, author,
                  status, created_at, updated_at, published_at`,
      [
        id,
        input.title,
        input.slug,
        input.excerpt,
        input.contentHtml,
        input.coverImageUrl,
        input.author,
        input.status,
      ],
    );
    if (!result.rows[0]) {
      return Response.json({ error: "Blog post not found." }, { status: 404 });
    }
    return Response.json({ post: result.rows[0] });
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

  const result = await getBlogPool().query(
    "DELETE FROM blog_posts WHERE id = $1 RETURNING id",
    [id],
  );
  if (!result.rows[0]) {
    return Response.json({ error: "Blog post not found." }, { status: 404 });
  }
  return Response.json({ deleted: true });
}
