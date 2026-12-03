"use client";

import { useEffect, useState, type FormEvent } from "react";
import NextImage from "next/image";
import TiptapImage from "@tiptap/extension-image";
import StarterKit from "@tiptap/starter-kit";
import { EditorContent, useEditor } from "@tiptap/react";
import styles from "./manage.module.css";

type Post = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content_html: string;
  cover_image_url: string | null;
  author: string;
  status: "draft" | "published";
  updated_at: string;
  published_at: string | null;
};

type PostForm = {
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string;
  author: string;
  status: "draft" | "published";
};

type CoverImage = {
  filename: string;
  url: string;
};

const CUSTOM_COVER_IMAGE = "__custom_cover_image__";

const emptyForm: PostForm = {
  title: "",
  slug: "",
  excerpt: "",
  coverImageUrl: "",
  author: "Samdani Marble Group",
  status: "draft",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function responseError(value: unknown, fallback: string) {
  return isRecord(value) && typeof value.error === "string"
    ? value.error
    : fallback;
}

function isPost(value: unknown): value is Post {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.slug === "string" &&
    typeof value.excerpt === "string" &&
    typeof value.content_html === "string" &&
    (typeof value.cover_image_url === "string" ||
      value.cover_image_url === null) &&
    typeof value.author === "string" &&
    (value.status === "draft" || value.status === "published") &&
    typeof value.updated_at === "string" &&
    (typeof value.published_at === "string" || value.published_at === null)
  );
}

function isCoverImage(value: unknown): value is CoverImage {
  return (
    isRecord(value) &&
    typeof value.filename === "string" &&
    typeof value.url === "string"
  );
}

export function BlogManager() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [coverImages, setCoverImages] = useState<CoverImage[]>([]);
  const [isLoadingImages, setIsLoadingImages] = useState(false);
  const [imageError, setImageError] = useState("");
  const [activeId, setActiveId] = useState<number | null>(null);
  const [form, setForm] = useState<PostForm>(emptyForm);
  const [coverImageChoice, setCoverImageChoice] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      TiptapImage.configure({ allowBase64: false }),
    ],
    content: "<p></p>",
    immediatelyRender: false,
    editorProps: {
      attributes: { "aria-label": "Article body" },
    },
  });

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let isCurrent = true;

    async function loadCoverImages() {
      try {
        const response = await fetch("/api/blog/images", {
          cache: "no-store",
        });
        const result: unknown = await response.json();
        if (!response.ok) {
          throw new Error(
            responseError(result, "Could not load available images."),
          );
        }
        if (
          !isRecord(result) ||
          !Array.isArray(result.images) ||
          !result.images.every(isCoverImage)
        ) {
          throw new Error("The image service returned an invalid response.");
        }
        if (isCurrent) {
          setCoverImages(result.images);
        }
      } catch (loadError) {
        if (isCurrent) {
          setImageError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load available images.",
          );
        }
      } finally {
        if (isCurrent) {
          setIsLoadingImages(false);
        }
      }
    }

    void loadCoverImages();
    return () => {
      isCurrent = false;
    };
  }, [isAuthenticated]);

  function authHeaders() {
    return {
      Authorization: `Bearer ${password}`,
      "X-Catalogue-Admin-Username": username,
    };
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsBusy(true);
    try {
      const response = await fetch("/api/blog", { headers: authHeaders() });
      const result: unknown = await response.json();
      if (!response.ok) {
        throw new Error(responseError(result, "Could not verify the admin login."));
      }
      if (
        !isRecord(result) ||
        !Array.isArray(result.posts) ||
        !result.posts.every(isPost)
      ) {
        throw new Error("The blog service returned an invalid response.");
      }
      setPosts(result.posts);
      setIsLoadingImages(true);
      setImageError("");
      setIsAuthenticated(true);
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Could not verify the admin login. Please try again.",
      );
    } finally {
      setIsBusy(false);
    }
  }

  function startNewPost() {
    setActiveId(null);
    setForm(emptyForm);
    setCoverImageChoice("");
    setError("");
    setNotice("");
    editor?.commands.setContent("<p></p>");
  }

  function editPost(post: Post) {
    setActiveId(post.id);
    setCoverImageChoice(
      post.cover_image_url &&
        !coverImages.some((image) => image.url === post.cover_image_url)
        ? CUSTOM_COVER_IMAGE
        : post.cover_image_url ?? "",
    );
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      coverImageUrl: post.cover_image_url ?? "",
      author: post.author,
      status: post.status,
    });
    setError("");
    setNotice("");
    editor?.commands.setContent(post.content_html || "<p></p>");
  }

  async function savePost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) {
      setError("The rich-text editor is still loading. Please try again.");
      return;
    }

    setError("");
    setNotice("");
    setIsBusy(true);
    try {
      const response = await fetch(
        activeId === null ? "/api/blog" : `/api/blog/${activeId}`,
        {
          method: activeId === null ? "POST" : "PUT",
          headers: { ...authHeaders(), "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            contentHtml: editor.getHTML(),
          }),
        },
      );
      const result: unknown = await response.json();
      if (!response.ok) {
        throw new Error(responseError(result, "Could not save this story."));
      }
      if (!isRecord(result) || !isPost(result.post)) {
        throw new Error("The blog service returned an invalid response.");
      }

      const savedPost = result.post;
      setPosts((current) =>
        activeId === null
          ? [savedPost, ...current]
          : current.map((post) => (post.id === savedPost.id ? savedPost : post)),
      );
      setActiveId(savedPost.id);
      setForm({
        title: savedPost.title,
        slug: savedPost.slug,
        excerpt: savedPost.excerpt,
        coverImageUrl: savedPost.cover_image_url ?? "",
        author: savedPost.author,
        status: savedPost.status,
      });
      setNotice(
        savedPost.status === "published"
          ? "Story saved and published."
          : "Draft saved.",
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save this story. Please try again.",
      );
    } finally {
      setIsBusy(false);
    }
  }

  async function deletePost(post: Post) {
    if (!window.confirm(`Delete “${post.title}”? This cannot be undone.`)) {
      return;
    }
    setError("");
    setNotice("");
    setIsBusy(true);
    try {
      const response = await fetch(`/api/blog/${post.id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        throw new Error(responseError(result, "Could not delete this story."));
      }
      setPosts((current) => current.filter((item) => item.id !== post.id));
      if (activeId === post.id) {
        startNewPost();
      }
      setNotice("Story deleted.");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete this story. Please try again.",
      );
    } finally {
      setIsBusy(false);
    }
  }

  function logOut() {
    setUsername("admin");
    setPassword("");
    setPosts([]);
    setIsLoadingImages(false);
    setIsAuthenticated(false);
    startNewPost();
  }

  const selectedCoverImage = coverImages.find(
    (image) => image.url === form.coverImageUrl,
  );

  return (
    <section className={styles.manager}>
      {!isAuthenticated ? (
        <form className={styles.loginPanel} onSubmit={handleLogin}>
          <p className={styles.eyebrow}>Private publishing</p>
          <h2>Sign in <em>to write.</em></h2>
          <p>Use your catalogue admin login to manage journal stories.</p>
          <label>
            Username
            <input
              autoComplete="username"
              onChange={(event) => setUsername(event.currentTarget.value)}
              required
              value={username}
            />
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              onChange={(event) => setPassword(event.currentTarget.value)}
              required
              type="password"
              value={password}
            />
          </label>
          <button className={styles.primaryButton} disabled={isBusy} type="submit">
            {isBusy ? "Checking…" : "Open journal studio"}
          </button>
          {error && <p className={styles.error} role="alert">{error}</p>}
        </form>
      ) : (
        <>
          <div className={styles.toolbar}>
            <p>Signed in as <strong>{username}</strong></p>
            <button type="button" onClick={logOut}>Log out</button>
          </div>
          <div className={styles.workspace}>
            <aside className={styles.postList} aria-label="Blog posts">
              <div className={styles.listHeader}>
                <h2>Your stories</h2>
                <button type="button" onClick={startNewPost}>New story</button>
              </div>
              {posts.length === 0 ? (
                <p className={styles.empty}>No stories yet. Start with a new draft.</p>
              ) : (
                <ul>
                  {posts.map((post) => (
                    <li key={post.id}>
                      <button
                        className={activeId === post.id ? styles.activePost : ""}
                        disabled={isLoadingImages}
                        onClick={() => editPost(post)}
                        type="button"
                      >
                        <strong>{post.title}</strong>
                        <span>{post.status} · {new Date(post.updated_at).toLocaleDateString("en-IN")}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </aside>

            <form className={styles.editorPanel} onSubmit={savePost}>
              <div className={styles.editorHeading}>
                <div>
                  <p className={styles.eyebrow}>{activeId === null ? "New article" : "Edit article"}</p>
                  <h2>{activeId === null ? "Write a story." : form.title || "Edit story."}</h2>
                </div>
                {activeId !== null && (
                  <button
                    className={styles.deleteButton}
                    disabled={isBusy}
                    onClick={() => {
                      const post = posts.find((item) => item.id === activeId);
                      if (post) void deletePost(post);
                    }}
                    type="button"
                  >
                    Delete
                  </button>
                )}
              </div>
              <label>
                Title
                <input
                  maxLength={180}
                  onChange={(event) => setForm({ ...form, title: event.currentTarget.value })}
                  required
                  value={form.title}
                />
              </label>
              <label>
                URL slug
                <input
                  maxLength={160}
                  onChange={(event) => setForm({ ...form, slug: event.currentTarget.value })}
                  placeholder="generated-from-title"
                  value={form.slug}
                />
              </label>
              <label>
                Summary
                <textarea
                  maxLength={500}
                  onChange={(event) => setForm({ ...form, excerpt: event.currentTarget.value })}
                  required
                  rows={3}
                  value={form.excerpt}
                />
              </label>
              <div className={styles.twoColumns}>
                <div className={styles.coverImageFields}>
                  <label>
                    Cover image
                    <select
                      onChange={(event) => {
                        const choice = event.currentTarget.value;
                        setCoverImageChoice(choice);
                        if (choice === CUSTOM_COVER_IMAGE) {
                          setForm((current) => ({
                            ...current,
                            coverImageUrl: coverImages.some(
                              (image) => image.url === current.coverImageUrl,
                            )
                              ? ""
                              : current.coverImageUrl,
                          }));
                        } else {
                          setForm((current) => ({
                            ...current,
                            coverImageUrl: choice,
                          }));
                        }
                      }}
                      value={coverImageChoice}
                    >
                      <option value="">No cover image</option>
                      {coverImages.map((image) => (
                        <option key={image.url} value={image.url}>
                          {image.filename}
                        </option>
                      ))}
                      <option value={CUSTOM_COVER_IMAGE}>
                        Use a custom image URL
                      </option>
                    </select>
                  </label>
                  {coverImageChoice === CUSTOM_COVER_IMAGE && (
                    <label>
                      Custom image URL
                      <input
                        onChange={(event) =>
                          setForm({
                            ...form,
                            coverImageUrl: event.currentTarget.value,
                          })
                        }
                        placeholder="https://example.com/image.jpg"
                        type="text"
                        value={form.coverImageUrl}
                      />
                    </label>
                  )}
                  {isLoadingImages && (
                    <p className={styles.imageStatus}>Loading available images…</p>
                  )}
                  {imageError && (
                    <p className={styles.error} role="alert">{imageError}</p>
                  )}
                  {selectedCoverImage && (
                    <div className={styles.coverPreview}>
                      <NextImage
                        alt={`Selected cover: ${selectedCoverImage.filename}`}
                        className={styles.coverPreviewImage}
                        fill
                        sizes="(max-width: 800px) 100vw, 30vw"
                        src={selectedCoverImage.url}
                      />
                    </div>
                  )}
                </div>
                <label>
                  Author
                  <input
                    maxLength={120}
                    onChange={(event) => setForm({ ...form, author: event.currentTarget.value })}
                    value={form.author}
                  />
                </label>
              </div>
              <fieldset>
                <legend>Article content</legend>
                <div className={styles.editorToolbar} aria-label="Text formatting">
                  <button
                    aria-pressed={editor?.isActive("bold") ?? false}
                    onClick={() => editor?.chain().focus().toggleBold().run()}
                    type="button"
                  >Bold</button>
                  <button
                    aria-pressed={editor?.isActive("italic") ?? false}
                    onClick={() => editor?.chain().focus().toggleItalic().run()}
                    type="button"
                  >Italic</button>
                  <button
                    onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                    type="button"
                  >Heading</button>
                  <button
                    onClick={() => editor?.chain().focus().toggleBulletList().run()}
                    type="button"
                  >Bullets</button>
                  <button
                    onClick={() => {
                      const href = window.prompt("Enter the link URL");
                      if (href) editor?.chain().focus().setLink({ href }).run();
                    }}
                    type="button"
                  >Add link</button>
                  <button
                    onClick={() => {
                      const src = window.prompt("Enter the image URL");
                      if (src) editor?.chain().focus().setImage({ src }).run();
                    }}
                    type="button"
                  >Add image</button>
                </div>
                <EditorContent className={styles.editorContent} editor={editor} />
              </fieldset>
              <div className={styles.saveRow}>
                <label className={styles.statusField}>
                  Publish status
                  <select
                    onChange={(event) =>
                      setForm({
                        ...form,
                        status: event.currentTarget.value as PostForm["status"],
                      })
                    }
                    value={form.status}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </label>
                <button className={styles.primaryButton} disabled={isBusy} type="submit">
                  {isBusy ? "Saving…" : form.status === "published" ? "Save and publish" : "Save draft"}
                </button>
              </div>
              {error && <p className={styles.error} role="alert">{error}</p>}
              {notice && <p className={styles.notice} role="status">{notice}</p>}
            </form>
          </div>
        </>
      )}
    </section>
  );
}
