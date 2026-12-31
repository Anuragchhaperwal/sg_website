import "server-only";

import type { RowDataPacket } from "mysql2/promise";
import { connection } from "next/server";
import { getBlogPool } from "@/lib/blog";
import { getCollection } from "@/lib/collections";
import {
  sitePages,
  type PageContentKey,
  type SitePageContent,
} from "@/lib/page-content-config";

type PageContentRow = RowDataPacket & {
  page_key: PageContentKey;
  title: string;
  heading: string;
  about_heading: string | null;
  about_subtitle: string | null;
  contact_heading: string | null;
  contact_subtitle: string | null;
  footer_title: string | null;
  footer_subtitle: string | null;
};

function mergePageContent(
  page: SitePageContent,
  override?: Pick<
    PageContentRow,
    | "title"
    | "heading"
    | "about_heading"
    | "about_subtitle"
    | "contact_heading"
    | "contact_subtitle"
    | "footer_title"
    | "footer_subtitle"
  >,
): SitePageContent {
  const merged = {
    ...page,
    title: override?.title ?? page.title,
    heading: override?.heading ?? page.heading,
  };
  if (page.key === "home") {
    return {
      ...merged,
      aboutHeading: override?.about_heading ?? page.aboutHeading,
      aboutSubtitle: override?.about_subtitle ?? page.aboutSubtitle,
      footerTitle: override?.footer_title ?? page.footerTitle,
      footerSubtitle: override?.footer_subtitle ?? page.footerSubtitle,
    };
  }

  if (page.key === "contact") {
    return {
      ...merged,
      sectionHeading: override?.contact_heading ?? page.sectionHeading,
      sectionSubtitle: override?.contact_subtitle ?? page.sectionSubtitle,
    };
  }

  const collection = getCollection(page.key);
  return collection
    ? {
        ...merged,
        aboutHeading: override?.about_heading ?? collection.headline,
        aboutSubtitle: override?.about_subtitle ?? collection.story,
      }
    : merged;
}

export async function getSitePageContent(key: PageContentKey) {
  await connection();
  const page = sitePages.find((item) => item.key === key);
  if (!page) {
    throw new Error(`Unknown site page: ${key}`);
  }

  const [rows] = await getBlogPool().execute<PageContentRow[]>(
    `SELECT page_key, title, heading, about_heading, about_subtitle,
            contact_heading, contact_subtitle, footer_title, footer_subtitle
       FROM site_page_content
      WHERE page_key = ?
      LIMIT 1`,
    [key],
  );
  return mergePageContent(page, rows[0]);
}

export async function getAllSitePageContent() {
  const [rows] = await getBlogPool().execute<PageContentRow[]>(
    `SELECT page_key, title, heading, about_heading, about_subtitle,
            contact_heading, contact_subtitle, footer_title, footer_subtitle
       FROM site_page_content`,
  );
  const overrides = new Map(rows.map((row) => [row.page_key, row]));
  return sitePages.map((page) => mergePageContent(page, overrides.get(page.key)));
}
