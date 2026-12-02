"use client";

import { useState, type FormEvent } from "react";
import { CatalogueManager } from "./manage/catalogue-manager";
import { CatalogueUploader } from "./catalogue-uploader";
import styles from "./catalogue.module.css";

type CatalogueTool = "generate" | "manage";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function responseError(value: unknown, fallback: string) {
  return isRecord(value) && typeof value.error === "string"
    ? value.error
    : fallback;
}

export function CatalogueTools() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingLogin, setIsCheckingLogin] = useState(false);
  const [activeTool, setActiveTool] = useState<CatalogueTool>("generate");
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsCheckingLogin(true);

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
          responseError(result, "Could not verify the admin login."),
        );
      }
      setIsAuthenticated(true);
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Could not verify the admin login. Please try again.",
      );
    } finally {
      setIsCheckingLogin(false);
    }
  }

  function logOut() {
    setUsername("admin");
    setPassword("");
    setIsAuthenticated(false);
    setActiveTool("generate");
    setError("");
  }

  return (
    <>
      {!isAuthenticated ? (
        <div className={styles.uploadPanel}>
          <p className={styles.eyebrow}>Private catalogue tools</p>
          <h2 className={styles.panelHeading}>
            Sign in <em>once.</em>
          </h2>
          <p className={styles.panelDescription}>
            Access catalogue generation and management with one login.
          </p>
          <form className={styles.form} onSubmit={handleLogin}>
            <label className={styles.fileField}>
              <span>Username</span>
              <input
                autoComplete="username"
                onChange={(event) => setUsername(event.currentTarget.value)}
                required
                type="text"
                value={username}
              />
            </label>
            <label className={styles.fileField}>
              <span>Password</span>
              <input
                autoComplete="current-password"
                onChange={(event) => setPassword(event.currentTarget.value)}
                required
                type="password"
                value={password}
              />
            </label>
            <button
              className={styles.submit}
              disabled={isCheckingLogin}
              type="submit"
            >
              {isCheckingLogin ? "Checking..." : "Open catalogue tools"}
            </button>
          </form>
          {error && (
            <p className={styles.uploadError} role="alert">
              {error}
            </p>
          )}
        </div>
      ) : (
        <>
          <div className={styles.catalogueToolbar}>
            <p className={styles.panelDescription}>
              Signed in as <strong>{username}</strong>
            </p>
            <button
              className={styles.textButton}
              onClick={logOut}
              type="button"
            >
              Log out
            </button>
          </div>
          <div className={styles.catalogueTabs} aria-label="Catalogue tools">
            <button
              aria-pressed={activeTool === "generate"}
              className={
                activeTool === "generate"
                  ? styles.selectedCatalogueTab
                  : styles.catalogueTab
              }
              onClick={() => setActiveTool("generate")}
              type="button"
            >
              Generate catalogue
            </button>
            <button
              aria-pressed={activeTool === "manage"}
              className={
                activeTool === "manage"
                  ? styles.selectedCatalogueTab
                  : styles.catalogueTab
              }
              onClick={() => setActiveTool("manage")}
              type="button"
            >
              Manage catalogues
            </button>
          </div>
          {activeTool === "generate" ? (
            <CatalogueUploader username={username} password={password} />
          ) : (
            <CatalogueManager username={username} password={password} />
          )}
        </>
      )}
    </>
  );
}
