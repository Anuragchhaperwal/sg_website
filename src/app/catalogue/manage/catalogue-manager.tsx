"use client";

import { useEffect, useState } from "react";
import styles from "../catalogue.module.css";

type Catalogue = {
  id: string;
  filename: string;
  title: string;
  uploadedAt: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCatalogueList(
  value: unknown,
): value is { catalogues: Catalogue[] } {
  return (
    isRecord(value) &&
    Array.isArray(value.catalogues) &&
    value.catalogues.every(
      (catalogue) =>
        isRecord(catalogue) &&
        typeof catalogue.id === "string" &&
        typeof catalogue.filename === "string" &&
        typeof catalogue.title === "string" &&
        typeof catalogue.uploadedAt === "string",
    )
  );
}

function responseError(value: unknown, fallback: string) {
  return isRecord(value) && typeof value.error === "string"
    ? value.error
    : fallback;
}

export function CatalogueManager({
  username,
  password,
}: {
  username: string;
  password: string;
}) {
  const [catalogues, setCatalogues] = useState<Catalogue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCatalogues() {
      setError("");
      setIsLoading(true);
      try {
        const response = await fetch("/api/catalogue", {
          headers: {
            Authorization: `Bearer ${password}`,
            "X-Catalogue-Admin-Username": username,
          },
        });
        const result: unknown = await response.json();
        if (!response.ok) {
          throw new Error(
            responseError(
              result,
              "Could not load catalogues. Please try again.",
            ),
          );
        }
        if (!isCatalogueList(result)) {
          throw new Error("The catalogue list response was invalid.");
        }
        if (!cancelled) {
          setCatalogues(result.catalogues);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load catalogues. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadCatalogues();
    return () => {
      cancelled = true;
    };
  }, [password, username]);

  async function copyCatalogueLink(id: string) {
    const url = new URL(
      `/api/catalogue/${id}.pdf`,
      window.location.origin,
    ).toString();
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Share link copied.");
      setError("");
    } catch {
      setStatus("");
      setError("Could not copy the link. Check clipboard permissions and retry.");
    }
  }

  async function deleteCatalogue(catalogue: Catalogue) {
    if (!window.confirm(`Delete "${catalogue.title}"? This cannot be undone.`)) {
      return;
    }

    setBusyId(catalogue.id);
    setError("");
    setStatus("");
    try {
      const response = await fetch(`/api/catalogue/${catalogue.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${password}`,
          "X-Catalogue-Admin-Username": username,
        },
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        throw new Error(
          responseError(result, "Could not delete the catalogue."),
        );
      }

      setCatalogues((current) =>
        current.filter((entry) => entry.id !== catalogue.id),
      );
      setStatus(`${catalogue.title} was deleted.`);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete the catalogue.",
      );
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className={styles.uploadPanel}>
      <p className={styles.eyebrow}>Private catalogue tools</p>
      <h2 className={styles.panelHeading}>
        Catalogue <em>manager.</em>
      </h2>
      <div className={styles.managerHeading}>
        <p className={styles.panelDescription}>
          {isLoading
            ? "Loading catalogues..."
            : `${catalogues.length} ${
                catalogues.length === 1 ? "catalogue" : "catalogues"
              } available`}
        </p>
      </div>
      {!isLoading && catalogues.length > 0 ? (
        <ul className={styles.catalogueList}>
          {catalogues.map((catalogue) => (
            <li className={styles.catalogueItem} key={catalogue.id}>
              <div className={styles.catalogueInfo}>
                <strong>{catalogue.title}</strong>
                {catalogue.title !==
                  catalogue.filename.replace(/\.pdf$/i, "") && (
                  <span>{catalogue.filename}</span>
                )}
                <span>
                  Uploaded {new Date(catalogue.uploadedAt).toLocaleString()}
                </span>
              </div>
              <div className={styles.catalogueActions}>
                <button
                  className={styles.textButton}
                  onClick={() => copyCatalogueLink(catalogue.id)}
                  type="button"
                >
                  Copy share link
                </button>
                <button
                  className={styles.deleteButton}
                  disabled={busyId === catalogue.id}
                  onClick={() => deleteCatalogue(catalogue)}
                  type="button"
                >
                  {busyId === catalogue.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        !isLoading && (
          <p className={styles.emptyState}>No catalogues have been uploaded.</p>
        )
      )}

      {error && (
        <p className={styles.uploadError} role="alert">
          {error}
        </p>
      )}
      {status && (
        <p className={styles.managerStatus} aria-live="polite">
          {status}
        </p>
      )}
    </div>
  );
}
