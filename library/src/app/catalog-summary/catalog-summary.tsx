"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  exportCsv,
  readReportItems,
  readReportPeople,
  type CatalogReportItem,
  type ReportPerson,
} from "../report-data";
import styles from "../page.module.css";

type CatalogFilters = {
  ownershipType: string;
  itemType: string;
  location: string;
  status: string;
};

const EMPTY_FILTERS: CatalogFilters = {
  ownershipType: "School",
  itemType: "",
  location: "",
  status: "",
};

const STATUSES = [
  "Available",
  "In Use",
  "Decommissioned",
  "Lost",
  "On Loan",
  "Repair",
  "Reserved",
  "Weeded Out",
  "Discarded",
];

function itemType(item: CatalogReportItem): string {
  return item.libraryType || item.libraryBookType || "Uncategorized";
}

function ownerName(item: CatalogReportItem, people: ReportPerson[]): string {
  if (item.ownershipType === "School") return "School";
  return people.find((person) => person.id === item.ownerPersonId)?.displayName || "Unknown";
}

export default function CatalogSummary() {
  const [items, setItems] = useState<CatalogReportItem[]>([]);
  const [people, setPeople] = useState<ReportPerson[]>([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        setItems(readReportItems());
        setPeople(readReportPeople());
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : "Unable to load catalog report data.");
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const itemTypes = useMemo(
    () => Array.from(new Set(items.map(itemType))).sort((a, b) => a.localeCompare(b)),
    [items],
  );
  const locations = useMemo(
    () => Array.from(new Set(items.map((item) => item.locationDetail).filter(Boolean))).sort(),
    [items],
  );
  const rows = useMemo(
    () =>
      items
        .filter((item) => {
          if (appliedFilters.ownershipType && item.ownershipType !== appliedFilters.ownershipType) {
            return false;
          }
          if (appliedFilters.itemType && itemType(item) !== appliedFilters.itemType) return false;
          if (appliedFilters.location && item.locationDetail !== appliedFilters.location) return false;
          if (appliedFilters.status && item.status !== appliedFilters.status) return false;
          return true;
        })
        .sort((a, b) => a.name.localeCompare(b.name)),
    [appliedFilters, items],
  );

  function updateFilter(key: keyof CatalogFilters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function submitFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedFilters(filters);
  }

  function clearFilters() {
    setFilters({ ...EMPTY_FILTERS, ownershipType: "" });
    setAppliedFilters({ ...EMPTY_FILTERS, ownershipType: "" });
  }

  return (
    <div className={styles.reportPage}>
      <form className={styles.catalogSummaryFilters} onSubmit={submitFilters}>
        <h2>Search &amp; Filter</h2>
        <div className={styles.catalogSummaryFilterRows}>
          <label>
            <span>Ownership Type</span>
            <select
              value={filters.ownershipType}
              onChange={(event) => updateFilter("ownershipType", event.target.value)}
            >
              <option value="">All Ownership Types</option>
              <option value="School">School</option>
              <option value="Individual">Individual</option>
            </select>
          </label>
          <label>
            <span>Item Type</span>
            <select
              value={filters.itemType}
              onChange={(event) => updateFilter("itemType", event.target.value)}
            >
              <option value="">All Item Types</option>
              {itemTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Location</span>
            <select
              value={filters.location}
              onChange={(event) => updateFilter("location", event.target.value)}
            >
              <option value="">All Locations</option>
              {locations.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Status</span>
            <select
              value={filters.status}
              onChange={(event) => updateFilter("status", event.target.value)}
            >
              <option value="">All Statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className={styles.reportFilterActions}>
          <button className={styles.linkButton} type="button" onClick={clearFilters}>
            Clear Filters
          </button>
          <button className={styles.primaryButton} type="submit">
            Go
          </button>
        </div>
      </form>

      <section className={styles.reportData} aria-labelledby="catalog-summary-data">
        <div className={styles.reportHeading}>
          <h2 id="catalog-summary-data">Report Data</h2>
          <button
            className={styles.reportExport}
            type="button"
            aria-label="Download catalog summary CSV"
            title="Download CSV"
            onClick={() =>
              exportCsv(
                "catalog-summary.csv",
                ["School ID", "Name", "Producer", "Type", "Location", "Ownership", "Owner", "Status", "Borrowable", "Purchase Date", "Vendor"],
                rows.map((item) => [
                  item.accessionId,
                  item.name,
                  item.author || item.producer,
                  itemType(item),
                  item.locationDetail,
                  item.ownershipType,
                  ownerName(item, people),
                  item.status,
                  item.borrowable,
                  item.purchaseDate ?? "",
                  item.vendor,
                ]),
              )
            }
          >
            ↓
          </button>
        </div>
        {loadError && <p className={styles.reportError} role="alert">{loadError}</p>}
        <div className={styles.reportTableScroller}>
          <table className={styles.catalogSummaryTable}>
            <thead>
              <tr>
                <th>School ID<small>Type</small></th>
                <th>Name<small>Producer</small></th>
                <th>Location</th>
                <th>Ownership<small>User/Owner</small></th>
                <th>Status<small>Borrowable</small></th>
                <th>Purchase Date<small>Vendor</small></th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((item) => (
                  <tr key={item.id}>
                    <td>{item.accessionId}<em>{itemType(item)}</em></td>
                    <td>{item.name}<em>{item.author || item.producer || "—"}</em></td>
                    <td>{item.locationDetail || "—"}</td>
                    <td>{item.ownershipType}<em>{ownerName(item, people)}</em></td>
                    <td>{item.status}<em>{item.borrowable}</em></td>
                    <td>{item.purchaseDate || "—"}<em>{item.vendor || "—"}</em></td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className={styles.reportNoResults} colSpan={6}>
                    {loadError ? "Catalog report data could not be loaded." : "No catalog records match these filters."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
