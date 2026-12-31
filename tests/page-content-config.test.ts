import { describe, expect, it } from "vitest";
import {
  parsePageContentUpdate,
  sitePages,
} from "../src/lib/page-content-config";

describe("parsePageContentUpdate", () => {
  it("trims and accepts content for a known page", () => {
    expect(
      parsePageContentUpdate({
        pageKey: "home",
        title: " Updated title ",
        heading: " Updated heading ",
        aboutHeading: " Our story heading ",
        aboutSubtitle: " Our story subtitle ",
        footerTitle: " Footer title ",
        footerSubtitle: " Footer subtitle ",
      }),
    ).toEqual({
      ok: true,
      pageKey: "home",
      title: "Updated title",
      heading: "Updated heading",
      aboutHeading: "Our story heading",
      aboutSubtitle: "Our story subtitle",
      footerTitle: "Footer title",
      footerSubtitle: "Footer subtitle",
    });
  });

  it("requires bounded story content for the homepage", () => {
    expect(
      parsePageContentUpdate({
        pageKey: "home",
        title: "Valid title",
        heading: "Valid heading",
        aboutHeading: " ",
        aboutSubtitle: "Valid subtitle",
      }),
    ).toMatchObject({ ok: false });
    expect(
      parsePageContentUpdate({
        pageKey: "journal",
        title: "Valid title",
        heading: "Valid heading",
      }),
    ).toMatchObject({ ok: true, pageKey: "journal" });
    expect(
      parsePageContentUpdate({
        pageKey: "home",
        title: "Valid title",
        heading: "Valid heading",
        aboutHeading: "x".repeat(181),
        aboutSubtitle: "Valid subtitle",
      }),
    ).toMatchObject({ ok: false });
    expect(
      parsePageContentUpdate({
        pageKey: "home",
        title: "Valid title",
        heading: "Valid heading",
        aboutHeading: "Valid story heading",
        aboutSubtitle: "x".repeat(501),
      }),
    ).toMatchObject({ ok: false });
  });

  it("accepts bounded about content for collection pages", () => {
    expect(
      parsePageContentUpdate({
        pageKey: "world-of-whites",
        title: "Collection title",
        heading: "World of Whites",
        aboutHeading: "Quiet light, *timeless calm.*",
        aboutSubtitle: "A collection subtitle.",
      }),
    ).toEqual({
      ok: true,
      pageKey: "world-of-whites",
      title: "Collection title",
      heading: "World of Whites",
      aboutHeading: "Quiet light, *timeless calm.*",
      aboutSubtitle: "A collection subtitle.",
    });

    expect(
      parsePageContentUpdate({
        pageKey: "world-of-whites",
        title: "Collection title",
        heading: "World of Whites",
        aboutHeading: "x".repeat(181),
        aboutSubtitle: "A collection subtitle.",
      }),
    ).toMatchObject({ ok: false });

    expect(
      parsePageContentUpdate({
        pageKey: "world-of-whites",
        title: "Collection title",
        heading: "World of Whites",
        aboutHeading: "A collection title.",
        aboutSubtitle: "x".repeat(501),
      }),
    ).toMatchObject({ ok: false });
  });

  it("accepts bounded Get in touch content for the contact page", () => {
    expect(
      parsePageContentUpdate({
        pageKey: "contact",
        title: "Contact title",
        heading: "Contact hero",
        sectionHeading: "A good place to *begin.*",
        sectionSubtitle: "Get in touch with our team.",
      }),
    ).toEqual({
      ok: true,
      pageKey: "contact",
      title: "Contact title",
      heading: "Contact hero",
      sectionHeading: "A good place to *begin.*",
      sectionSubtitle: "Get in touch with our team.",
    });

    expect(
      parsePageContentUpdate({
        pageKey: "contact",
        title: "Contact title",
        heading: "Contact hero",
        sectionHeading: "A good place to begin.",
        sectionSubtitle: "x".repeat(501),
      }),
    ).toMatchObject({ ok: false });
  });

  it("requires bounded footer title and subtitle for the homepage", () => {
    const homePageContent = {
      pageKey: "home",
      title: "Valid title",
      heading: "Valid heading",
      aboutHeading: "Our story heading",
      aboutSubtitle: "Our story subtitle",
      footerTitle: "Footer title",
      footerSubtitle: "Footer subtitle",
    };

    expect(
      parsePageContentUpdate({
        ...homePageContent,
        footerTitle: "x".repeat(181),
      }),
    ).toMatchObject({ ok: false });
    expect(
      parsePageContentUpdate({
        ...homePageContent,
        footerSubtitle: "x".repeat(501),
      }),
    ).toMatchObject({ ok: false });
  });

  it("rejects unknown pages and empty values", () => {
    expect(
      parsePageContentUpdate({
        pageKey: "admin",
        title: "Valid title",
        heading: "Valid heading",
      }),
    ).toMatchObject({ ok: false });
    expect(
      parsePageContentUpdate({
        pageKey: "home",
        title: " ",
        heading: "Valid heading",
      }),
    ).toMatchObject({ ok: false, error: "Page title is required and must be 180 characters or fewer." });
  });

  it("rejects values longer than the database fields", () => {
    expect(
      parsePageContentUpdate({
        pageKey: sitePages[0].key,
        title: "x".repeat(181),
        heading: "Valid heading",
      }),
    ).toMatchObject({ ok: false });
  });
});
