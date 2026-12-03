import { Suspense } from "react";
import styles from "../blog.module.css";
import { BlogManager } from "./blog-manager";

export const metadata = {
  title: "Manage journal | Samdani Marble Group",
  robots: { index: false, follow: false },
};

export default function ManageBlogPage() {
  return (
    <main className={styles.adminMain}>
      <div className={styles.adminHeader}>
        <p className={styles.eyebrow}>Samdani Marble Group</p>
        <h1>Journal <em>studio.</em></h1>
        <p>Create, edit, and publish stories for the website.</p>
      </div>
      <Suspense fallback={<p>Loading journal studio…</p>}>
        <BlogManager />
      </Suspense>
    </main>
  );
}
