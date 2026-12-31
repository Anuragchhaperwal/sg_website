"use client";

import { useState, type FormEvent } from "react";
import {
  isCollectionPageContentKey,
  isPageContentKey,
  type PageContentKey,
} from "@/lib/page-content-config";
import styles from "./page-content-manager.module.css";

type PageEntry = {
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

type PageForm = Pick<PageEntry, "title" | "heading"> & {
  aboutHeading: string;
  aboutSubtitle: string;
  sectionHeading: string;
  sectionSubtitle: string;
  footerTitle: string;
  footerSubtitle: string;
};

function getPageForm(page: PageEntry): PageForm {
  return {
    title: page.title,
    heading: page.heading,
    aboutHeading: page.aboutHeading ?? "",
    aboutSubtitle: page.aboutSubtitle ?? "",
    sectionHeading: page.sectionHeading ?? "",
    sectionSubtitle: page.sectionSubtitle ?? "",
    footerTitle: page.footerTitle ?? "",
    footerSubtitle: page.footerSubtitle ?? "",
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getResponseError(value: unknown, fallback: string) {
  return isRecord(value) && typeof value.error === "string"
    ? value.error
    : fallback;
}

function isPageEntry(value: unknown): value is PageEntry {
  if (!isRecord(value) || !isPageContentKey(value.key)) {
    return false;
  }

  const hasAboutContent =
    value.key === "home" || isCollectionPageContentKey(value.key);
  const hasFooterContent = value.key === "home";
  return (
    typeof value.name === "string" &&
    typeof value.path === "string" &&
    typeof value.title === "string" &&
    typeof value.heading === "string" &&
    (!hasAboutContent ||
      (typeof value.aboutHeading === "string" &&
      typeof value.aboutSubtitle === "string")) &&
    (!hasFooterContent ||
      (typeof value.footerTitle === "string" &&
      typeof value.footerSubtitle === "string")) &&
    (value.key !== "contact" ||
      (typeof value.sectionHeading === "string" &&
        typeof value.sectionSubtitle === "string"))
  );
}

function isPageList(value: unknown): value is PageEntry[] {
  return Array.isArray(value) && value.every(isPageEntry);
}

export function PageContentManager() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [pages, setPages] = useState<PageEntry[]>([]);
  const [activeKey, setActiveKey] = useState<PageContentKey | null>(null);
  const [form, setForm] = useState<PageForm>({
    title: "",
    heading: "",
    aboutHeading: "",
    aboutSubtitle: "",
    sectionHeading: "",
    sectionSubtitle: "",
    footerTitle: "",
    footerSubtitle: "",
  });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function authHeaders() {
    return {
      Authorization: `Bearer ${password}`,
      "X-Catalogue-Admin-Username": username,
    };
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsBusy(true);
    try {
      const response = await fetch("/api/pages", {
        headers: authHeaders(),
        cache: "no-store",
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        throw new Error(getResponseError(result, "Could not verify the admin login."));
      }
      if (!isRecord(result) || !isPageList(result.pages)) {
        throw new Error("The page service returned an invalid response.");
      }
      setPages(result.pages);
      setActiveKey(result.pages[0]?.key ?? null);
      if (result.pages[0]) {
        setForm(getPageForm(result.pages[0]));
      }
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

  function selectPage(page: PageEntry) {
    const hasUnsavedChanges =
      activeKey !== null &&
      pages.some((item) => {
        if (item.key !== activeKey) {
          return false;
        }

        const hasAboutChanges =
          (activeKey === "home" || isCollectionPageContentKey(activeKey)) &&
          (item.aboutHeading !== form.aboutHeading ||
            item.aboutSubtitle !== form.aboutSubtitle ||
            (activeKey === "home" &&
              (item.footerTitle !== form.footerTitle ||
                item.footerSubtitle !== form.footerSubtitle)));
        const hasContactChanges =
          activeKey === "contact" &&
          (item.sectionHeading !== form.sectionHeading ||
            item.sectionSubtitle !== form.sectionSubtitle);

        return (
          item.title !== form.title ||
          item.heading !== form.heading ||
          hasAboutChanges ||
          hasContactChanges
        );
      });

    if (hasUnsavedChanges && !window.confirm("Discard your unsaved changes?")) {
      return;
    }
    setActiveKey(page.key);
    setForm(getPageForm(page));
    setError("");
    setNotice("");
  }

  async function savePage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeKey) {
      return;
    }

    setError("");
    setNotice("");
    setIsBusy(true);
    try {
      const response = await fetch("/api/pages", {
        method: "PUT",
        headers: { ...authHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ pageKey: activeKey, ...form }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        throw new Error(getResponseError(result, "Could not save page changes."));
      }
      if (!isRecord(result) || !isPageEntry(result.page)) {
        throw new Error("The page service returned an invalid response.");
      }
      const savedPage = result.page;
      setPages((current) =>
        current.map((page) => (page.key === savedPage.key ? savedPage : page)),
      );
      setForm(getPageForm(savedPage));
      setNotice("Changes saved. Your live page is updated.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save page changes. Please try again.",
      );
    } finally {
      setIsBusy(false);
    }
  }

  function logOut() {
    setPassword("");
    setPages([]);
    setActiveKey(null);
    setIsAuthenticated(false);
    setError("");
    setNotice("");
  }

  const activePage = pages.find((page) => page.key === activeKey);

  return (
    <section className={styles.manager} aria-label="Manage website pages">
      {!isAuthenticated ? (
        <form className={styles.login} onSubmit={signIn}>
          <p className={styles.eyebrow}>Secure access</p>
          <h2>Sign in to <em>edit.</em></h2>
          <p>Use your site administrator login to manage page content.</p>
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
            {isBusy ? "Checking…" : "Sign in"}
          </button>
          {error && <p className={styles.error} role="alert">{error}</p>}
        </form>
      ) : (
        <>
          <div className={styles.toolbar}>
            <p>Signed in as <strong>{username}</strong></p>
            <button type="button" onClick={logOut}>Sign out</button>
          </div>
          <div className={styles.workspace}>
            <nav className={styles.pageList} aria-label="Website pages">
              <div className={styles.listHeading}>
                <h2>All pages</h2>
                <span>{pages.length}</span>
              </div>
              <ul>
                {pages.map((page, index) => (
                  <li key={page.key}>
                    <button
                      aria-current={page.key === activeKey ? "page" : undefined}
                      className={page.key === activeKey ? styles.selected : ""}
                      disabled={isBusy}
                      onClick={() => selectPage(page)}
                      type="button"
                    >
                      <span className={styles.pageNumber}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className={styles.pageLabel}>
                        <strong>{page.name}</strong>
                        <small>{page.path}</small>
                      </span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            {activePage && (
              <form className={styles.editor} onSubmit={savePage}>
                <div className={styles.editorHeading}>
                  <div>
                    <p className={styles.eyebrow}>Editing page</p>
                    <h2>{activePage.name}</h2>
                  </div>
                  <a
                    className={styles.previewLink}
                    href={activePage.path}
                    rel="noreferrer"
                    target="_blank"
                  >
                    View live page ↗
                  </a>
                </div>
                <label>
                  Page title
                  <span className={styles.hint}>
                    Appears in browser tabs and search results.
                  </span>
                  <input
                    maxLength={180}
                    onChange={(event) => {
                      const title = event.currentTarget.value;
                      setForm((current) => ({ ...current, title }));
                    }}
                    required
                    value={form.title}
                  />
                </label>
                <label>
                  Main heading
                  <span className={styles.hint}>The large heading shown on the page.</span>
                  <textarea
                    maxLength={180}
                    onChange={(event) => {
                      const heading = event.currentTarget.value;
                      setForm((current) => ({ ...current, heading }));
                    }}
                    required
                    rows={2}
                    value={form.heading}
                  />
                </label>
                {(activeKey === "home" ||
                  isCollectionPageContentKey(activeKey)) && (
                  <>
                    <label>
                      {activeKey === "home"
                        ? "Our story heading"
                        : "About the collection title"}
                      <span className={styles.hint}>
                        {activeKey === "home"
                          ? "The heading above the homepage story text."
                          : "The title shown in the About the collection section."}
                      </span>
                      <input
                        maxLength={180}
                        onChange={(event) => {
                          const aboutHeading = event.currentTarget.value;
                          setForm((current) => ({ ...current, aboutHeading }));
                        }}
                        required
                        value={form.aboutHeading}
                      />
                    </label>
                    <label>
                      {activeKey === "home"
                        ? "Our story subtitle"
                        : "About the collection subtitle"}
                      <span className={styles.hint}>
                        {activeKey === "home"
                          ? "The short paragraph below the heading."
                          : "The paragraph shown below the About the collection title."}
                      </span>
                      <textarea
                        maxLength={500}
                        onChange={(event) => {
                          const aboutSubtitle = event.currentTarget.value;
                          setForm((current) => ({ ...current, aboutSubtitle }));
                        }}
                        required
                        rows={3}
                        value={form.aboutSubtitle}
                      />
                    </label>
                    {activeKey === "home" && (
                      <>
                        <label>
                          Footer title
                          <span className={styles.hint}>
                            The main heading shown in the website footer.
                          </span>
                          <input
                            maxLength={180}
                            onChange={(event) => {
                              const footerTitle = event.currentTarget.value;
                              setForm((current) => ({ ...current, footerTitle }));
                            }}
                            required
                            value={form.footerTitle}
                          />
                        </label>
                        <label>
                          Footer subtitle
                          <span className={styles.hint}>
                            The supporting line shown below the footer logo.
                          </span>
                          <textarea
                            maxLength={500}
                            onChange={(event) => {
                              const footerSubtitle = event.currentTarget.value;
                              setForm((current) => ({ ...current, footerSubtitle }));
                            }}
                            required
                            rows={3}
                            value={form.footerSubtitle}
                          />
                        </label>
                      </>
                    )}
                  </>
                )}
                {activeKey === "contact" && (
                  <>
                    <label>
                      Get in touch heading
                      <span className={styles.hint}>
                        The heading shown below the Get in touch label.
                      </span>
                      <input
                        maxLength={180}
                        onChange={(event) => {
                          const sectionHeading = event.currentTarget.value;
                          setForm((current) => ({ ...current, sectionHeading }));
                        }}
                        required
                        value={form.sectionHeading}
                      />
                    </label>
                    <label>
                      Get in touch subtitle
                      <span className={styles.hint}>
                        The paragraph shown below the Get in touch heading.
                      </span>
                      <textarea
                        maxLength={500}
                        onChange={(event) => {
                          const sectionSubtitle = event.currentTarget.value;
                          setForm((current) => ({ ...current, sectionSubtitle }));
                        }}
                        required
                        rows={3}
                        value={form.sectionSubtitle}
                      />
                    </label>
                  </>
                )}
                <div className={styles.saveRow}>
                  <p className={styles.saveNote}>Changes publish as soon as they are saved.</p>
                  <button className={styles.primaryButton} disabled={isBusy} type="submit">
                    {isBusy ? "Saving…" : "Save changes"}
                  </button>
                </div>
                {error && <p className={styles.error} role="alert">{error}</p>}
                {notice && <p className={styles.notice} role="status">{notice}</p>}
              </form>
            )}
          </div>
        </>
      )}
    </section>
  );
}
