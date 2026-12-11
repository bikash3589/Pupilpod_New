"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./page.module.css";

const menus = [
  {
    label: "Catalog",
    pages: [
      { label: "Browse the Library", href: "/browse-library" },
      { label: "Circulation", href: "/circulation" },
      { label: "Import Book", href: "/import-book" },
      { label: "Library Bulk Checkout", href: "/manage-bulkcheckout-books" },
      { label: "Manage Catalog", href: "/" },
      { label: "Stock checking", href: "/stock-checking" },
    ],
  },
  {
    label: "List of Module",
    pages: [{ label: "Library Single Checkout", href: "/manage-single-checkout-books" }],
  },
  {
    label: "Reports",
    pages: [
      { label: "Catalog Summary", href: "/catalog-summary" },
      {
        label: "Student Browsing History Record",
        href: "/student-browsing-history-record",
      },
      { label: "View Overdue items", href: "/view-overdue-items" },
    ],
  },
];

export default function LibraryNavigation() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  return (
    <nav className={styles.moduleNav} aria-label="Library sections">
      {menus.map((menu) => {
        const isOpen = openMenu === menu.label;
        const menuId = `${menu.label.toLowerCase().replaceAll(" ", "-")}-dropdown`;

        return (
          <div className={styles.menuWrap} key={menu.label}>
            <button
              className={styles.menuButton}
              type="button"
              aria-expanded={isOpen}
              aria-controls={menuId}
              onClick={() => setOpenMenu(isOpen ? null : menu.label)}
            >
              {menu.label} <span className={styles.chevron} />
            </button>
            {isOpen && (
              <div className={styles.menuDropdown} id={menuId}>
                {menu.pages.map((page) => (
                  <Link href={page.href} key={page.href} onClick={() => setOpenMenu(null)}>
                    {page.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
