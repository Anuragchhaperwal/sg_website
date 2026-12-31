import type { ResultSetHeader } from "mysql2/promise";
import { authorizeCatalogueAdmin } from "@/lib/catalogue-admin-auth";
import { getBlogPool } from "@/lib/blog";
import { getAllSitePageContent } from "@/lib/page-content";
import { parsePageContentUpdate } from "@/lib/page-content-config";

export async function GET(request: Request) {
  const authError = authorizeCatalogueAdmin(request);
  if (authError) {
    return authError;
  }

  try {
    const pages = await getAllSitePageContent();
    return Response.json(
      { pages },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Could not load editable site pages.", error);
    return Response.json(
      { error: "Could not load pages. Check the server database setup and try again." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function PUT(request: Request) {
  const authError = authorizeCatalogueAdmin(request);
  if (authError) {
    return authError;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON page data." }, { status: 400 });
  }

  const parsed = parsePageContentUpdate(body);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  try {
    if ("footerTitle" in parsed) {
      await getBlogPool().execute<ResultSetHeader>(
        {
          sql: `INSERT INTO site_page_content
                  (page_key, title, heading, about_heading, about_subtitle,
                   footer_title, footer_subtitle)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                  title = VALUES(title),
                  heading = VALUES(heading),
                  about_heading = VALUES(about_heading),
                  about_subtitle = VALUES(about_subtitle),
                  footer_title = VALUES(footer_title),
                  footer_subtitle = VALUES(footer_subtitle)`,
          values: [
            parsed.pageKey,
            parsed.title,
            parsed.heading,
            parsed.aboutHeading,
            parsed.aboutSubtitle,
            parsed.footerTitle,
            parsed.footerSubtitle,
          ],
        },
      );
    } else if ("aboutHeading" in parsed) {
      await getBlogPool().execute<ResultSetHeader>(
        {
          sql: `INSERT INTO site_page_content
                  (page_key, title, heading, about_heading, about_subtitle)
                VALUES (?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                  title = VALUES(title),
                  heading = VALUES(heading),
                  about_heading = VALUES(about_heading),
                  about_subtitle = VALUES(about_subtitle)`,
          values: [
            parsed.pageKey,
            parsed.title,
            parsed.heading,
            parsed.aboutHeading,
            parsed.aboutSubtitle,
          ],
        },
      );
    } else if ("sectionHeading" in parsed) {
      await getBlogPool().execute<ResultSetHeader>(
        {
          sql: `INSERT INTO site_page_content
                  (page_key, title, heading, contact_heading, contact_subtitle)
                VALUES (?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                  title = VALUES(title),
                  heading = VALUES(heading),
                  contact_heading = VALUES(contact_heading),
                  contact_subtitle = VALUES(contact_subtitle)`,
          values: [
            parsed.pageKey,
            parsed.title,
            parsed.heading,
            parsed.sectionHeading,
            parsed.sectionSubtitle,
          ],
        },
      );
    } else {
      await getBlogPool().execute<ResultSetHeader>(
        `INSERT INTO site_page_content (page_key, title, heading)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title), heading = VALUES(heading)`,
        [parsed.pageKey, parsed.title, parsed.heading],
      );
    }
    const pages = await getAllSitePageContent();
    const page = pages.find((item) => item.key === parsed.pageKey);
    if (!page) {
      throw new Error("Saved page content could not be loaded.");
    }
    return Response.json(
      { page },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Could not save site page content.", error);
    return Response.json(
      { error: "Could not save changes. Check the server database setup and try again." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
