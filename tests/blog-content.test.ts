import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { parseBlogPostInput } from "../src/lib/blog";

describe("parseBlogPostInput", () => {
  it("creates a URL-safe slug and removes unsafe rich text", () => {
    const result = parseBlogPostInput({
      title: "Italian Marble: A Guide",
      excerpt: "A practical guide to choosing marble.",
      contentHtml:
        '<p>Natural stone</p><script>alert("x")</script><a href="javascript:alert(1)">unsafe link</a>',
      status: "published",
    });

    expect(result.input?.slug).toBe("italian-marble-a-guide");
    expect(result.input?.contentHtml).toContain("<p>Natural stone</p>");
    expect(result.input?.contentHtml).not.toContain("<script");
    expect(result.input?.contentHtml).not.toContain("javascript:");
  });

  it("requires readable content before publishing", () => {
    const result = parseBlogPostInput({
      title: "A story",
      excerpt: "A summary.",
      contentHtml: "<script>alert(1)</script>",
      status: "published",
    });

    expect(result.error).toBe("Add article content before publishing.");
  });

  it("rejects unsafe cover-image URL schemes", () => {
    const result = parseBlogPostInput({
      title: "A story",
      excerpt: "A summary.",
      contentHtml: "<p>Body</p>",
      coverImageUrl: "javascript:alert(1)",
      status: "draft",
    });

    expect(result.error).toContain("Cover image must use");
  });
});
