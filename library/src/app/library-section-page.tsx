import Link from "next/link";
import type { ReactNode } from "react";
import LibraryNavigation from "./library-navigation";
import styles from "./page.module.css";

export default function LibrarySectionPage({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <h1>{title}</h1>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/">Learn</Link>
          <span>/</span>
          <Link href="/">Library</Link>
          <span>/</span>
          <span>{title}</span>
        </nav>
      </header>

      <section className={styles.workspace}>
        <LibraryNavigation />
        <div className={styles.sectionPageContent} aria-label={`${title} page`}>
          {children}
        </div>
      </section>
    </main>
  );
}
