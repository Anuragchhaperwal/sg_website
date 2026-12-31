export type PageContentKey =
  | "home"
  | "journal"
  | "catalogue"
  | "contact"
  | "world-of-whites"
  | "grey-grandeur"
  | "the-luxe-edit"
  | "beyond-beige"
  | "art-of-textures";

export type CollectionPageContentKey = Exclude<
  PageContentKey,
  "home" | "journal" | "catalogue" | "contact"
>;

export type SitePageContent = {
  key: PageContentKey;
  name: string;
  path: string;
  title: string;
  heading: string;
  aboutHeading?: string;
  aboutSubtitle?: string;
  sectionHeading?: string;
  sectionSubtitle?: string;
  footerTitle?: string;
  footerSubtitle?: string;
};

export const sitePages: SitePageContent[] = [
  {
    key: "home",
    name: "Home",
    path: "/",
    title: "Samdani Marble Group | Flooring Materials, Thoughtfully Chosen",
    heading: "Spaces shaped by nature.",
    aboutHeading: "A little of nature, a lot of character.",
    aboutSubtitle:
      "Since 1994, Samdani Marble Group has brought the character of flooring materials to spaces across India.",
    footerTitle: "Made by nature. *Made to last.*",
    footerSubtitle:
      "Crafting timeless spaces with the beauty of flooring materials.",
  },
  {
    key: "journal",
    name: "Journal",
    path: "/blog",
    title: "Journal | Samdani Marble Group",
    heading: "The journal.",
  },
  {
    key: "catalogue",
    name: "Catalogue tools",
    path: "/catalogue",
    title: "Catalogue Tools | Samdani Marble Group",
    heading: "Catalogue tools.",
  },
  {
    key: "contact",
    name: "Contact",
    path: "/contact",
    title:
      "Contact Samdani Marble Group | Flooring Materials, Chittorgarh and Kishangarh",
    heading: "Let's make room for something lasting.",
    sectionHeading: "A good place to *begin.*",
    sectionSubtitle:
      "Whether you're choosing a surface for home, planning a larger project, or simply exploring, our team is here to help.",
  },
  {
    key: "world-of-whites",
    name: "World of Whites",
    path: "/collections/world-of-whites",
    title: "World of Whites | Samdani Marble Group Flooring Materials",
    heading: "World of Whites",
  },
  {
    key: "grey-grandeur",
    name: "Grey Grandeur",
    path: "/collections/grey-grandeur",
    title: "Grey Grandeur | Samdani Marble Group Flooring Materials",
    heading: "Grey Grandeur",
  },
  {
    key: "the-luxe-edit",
    name: "The Luxe Edit",
    path: "/collections/the-luxe-edit",
    title: "The Luxe Edit | Samdani Marble Group Flooring Materials",
    heading: "The Luxe Edit",
  },
  {
    key: "beyond-beige",
    name: "Beyond Beige",
    path: "/collections/beyond-beige",
    title: "Beyond Beige | Samdani Marble Group Flooring Materials",
    heading: "Beyond Beige",
  },
  {
    key: "art-of-textures",
    name: "Art of Textures",
    path: "/collections/art-of-textures",
    title: "Art of Textures | Samdani Marble Group Flooring Materials",
    heading: "Art of Textures",
  },
];

export function isPageContentKey(value: unknown): value is PageContentKey {
  return (
    typeof value === "string" &&
    sitePages.some((page) => page.key === value)
  );
}

export function isCollectionPageContentKey(
  value: unknown,
): value is CollectionPageContentKey {
  return (
    typeof value === "string" &&
    sitePages.some(
      (page) => page.key === value && page.path.startsWith("/collections/"),
    )
  );
}

export type ParsedPageContentUpdate =
  | {
      ok: true;
      pageKey: "home";
      title: string;
      heading: string;
      aboutHeading: string;
      aboutSubtitle: string;
      footerTitle: string;
      footerSubtitle: string;
    }
  | {
      ok: true;
      pageKey: CollectionPageContentKey;
      title: string;
      heading: string;
      aboutHeading: string;
      aboutSubtitle: string;
    }
  | {
      ok: true;
      pageKey: "contact";
      title: string;
      heading: string;
      sectionHeading: string;
      sectionSubtitle: string;
    }
  | {
      ok: true;
      pageKey: Exclude<PageContentKey, "home" | CollectionPageContentKey>;
      title: string;
      heading: string;
    }
  | { ok: false; error: string };

export function parsePageContentUpdate(value: unknown) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { ok: false, error: "Page content must be a JSON object." } as const;
  }

  const record = value as Record<string, unknown>;
  if (!isPageContentKey(record.pageKey)) {
    return { ok: false, error: "Choose a valid page." } as const;
  }

  const title = typeof record.title === "string" ? record.title.trim() : "";
  const heading =
    typeof record.heading === "string" ? record.heading.trim() : "";

  if (!title || title.length > 180) {
    return {
      ok: false,
      error: "Page title is required and must be 180 characters or fewer.",
    } as const;
  }
  if (!heading || heading.length > 180) {
    return {
      ok: false,
      error: "Page heading is required and must be 180 characters or fewer.",
    } as const;
  }

  const pageKey = record.pageKey;
  if (pageKey === "home" || isCollectionPageContentKey(pageKey)) {
    const aboutHeading =
      typeof record.aboutHeading === "string" ? record.aboutHeading.trim() : "";
    const aboutSubtitle =
      typeof record.aboutSubtitle === "string" ? record.aboutSubtitle.trim() : "";

    if (!aboutHeading || aboutHeading.length > 180) {
      return {
        ok: false,
        error:
          `${pageKey === "home" ? "Our story heading" : "About the collection title"} is required and must be 180 characters or fewer.`,
      } as const;
    }
    if (!aboutSubtitle || aboutSubtitle.length > 500) {
      return {
        ok: false,
        error:
          `${pageKey === "home" ? "Our story subtitle" : "About the collection subtitle"} is required and must be 500 characters or fewer.`,
      } as const;
    }
    if (pageKey === "home") {
      const footerTitle =
        typeof record.footerTitle === "string"
          ? record.footerTitle.trim()
          : "";
      const footerSubtitle =
        typeof record.footerSubtitle === "string"
          ? record.footerSubtitle.trim()
          : "";

      if (!footerTitle || footerTitle.length > 180) {
        return {
          ok: false,
          error: "Footer title is required and must be 180 characters or fewer.",
        } as const;
      }
      if (!footerSubtitle || footerSubtitle.length > 500) {
        return {
          ok: false,
          error: "Footer subtitle is required and must be 500 characters or fewer.",
        } as const;
      }

      return {
        ok: true,
        pageKey,
        title,
        heading,
        aboutHeading,
        aboutSubtitle,
        footerTitle,
        footerSubtitle,
      } as const;
    }

    return {
      ok: true,
      pageKey,
      title,
      heading,
      aboutHeading,
      aboutSubtitle,
    } as const;
  }

  if (pageKey === "contact") {
    const sectionHeading =
      typeof record.sectionHeading === "string"
        ? record.sectionHeading.trim()
        : "";
    const sectionSubtitle =
      typeof record.sectionSubtitle === "string"
        ? record.sectionSubtitle.trim()
        : "";

    if (!sectionHeading || sectionHeading.length > 180) {
      return {
        ok: false,
        error:
          "Get in touch heading is required and must be 180 characters or fewer.",
      } as const;
    }
    if (!sectionSubtitle || sectionSubtitle.length > 500) {
      return {
        ok: false,
        error:
          "Get in touch subtitle is required and must be 500 characters or fewer.",
      } as const;
    }

    return {
      ok: true,
      pageKey,
      title,
      heading,
      sectionHeading,
      sectionSubtitle,
    } as const;
  }

  return { ok: true, pageKey, title, heading } as const;
}
