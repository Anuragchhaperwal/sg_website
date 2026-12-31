import type { RowDataPacket } from "mysql2/promise";
import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getBlogPool } from "@/lib/blog";
import { collections } from "@/lib/collections";

const siteUrl = "https://samdanigroup.com";

type PublishedPostSitemapEntry = RowDataPacket & {
  slug: string;
  updated_at: Date;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const [posts] = await getBlogPool().execute<PublishedPostSitemapEntry[]>(
    `SELECT slug, updated_at
       FROM blog_posts
      WHERE status = 'published'
      ORDER BY published_at DESC, id DESC`,
  );
  const publicPaths = [
    "/",
    "/blog",
    "/contact",
    ...collections.map((collection) => collection.href),
  ];

  return [
    ...publicPaths.map((path) => ({
      url: new URL(path, siteUrl).toString(),
    })),
    ...posts.map((post) => ({
      url: new URL(`/blog/${encodeURIComponent(post.slug)}`, siteUrl).toString(),
      lastModified: post.updated_at,
    })),
  ];
}
