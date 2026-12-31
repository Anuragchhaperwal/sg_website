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
      }),
    ).toEqual({
      ok: true,
      pageKey: "home",
      title: "Updated title",
      heading: "Updated heading",
      aboutHeading: "Our story heading",
      aboutSubtitle: "Our story subtitle",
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
