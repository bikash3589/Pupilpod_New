"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import styles from "../page.module.css";

type CirculationItem = {
  id: number;
  accessionId: string;
  name: string;
  producer: string;
  author: string | null;
  status: string;
  returnExpected: string | null;
  libraryType: string | null;
  libraryBookType: string | null;
  locationDetail: string;
};

type CirculationFilters = {
  query: string;
  type: string;
  status: string;
};

const ITEMS_KEY = "library.catalog.items.v1";

const TYPES = [
  "Audio/Visual Hardware",
  "Computer",
  "Electronics",
  "Optical Media",
  "Other",
  "Print Publication",
  "Software",
];

const STATUSES = [
  { label: "Available", value: "Available" },
  { label: "on Loan", value: "On Loan" },
  { label: "Repair", value: "Repair" },
  { label: "Reserved", value: "Reserved" },
  { label: "Weeded out", value: "Weeded Out" },
  { label: "Discarded", value: "Discarded" },
];

const EMPTY_FILTERS: CirculationFilters = { query: "", type: "", status: "" };

function isCirculationItem(value: unknown): value is CirculationItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<CirculationItem>;
  return (
    typeof item.id === "number" &&
    typeof item.accessionId === "string" &&
    typeof item.name === "string" &&
    typeof item.producer === "string" &&
    (typeof item.author === "string" || item.author === null) &&
    typeof item.status === "string" &&
    (typeof item.returnExpected === "string" || item.returnExpected === null) &&
    (typeof item.libraryType === "string" || item.libraryType === null) &&
    (typeof item.libraryBookType === "string" || item.libraryBookType === null) &&
    typeof item.locationDetail === "string"
  );
}

function itemType(item: CirculationItem): string {
  return item.libraryType || item.libraryBookType || "";
}

function displayStatus(status: string): string {
  return STATUSES.find((option) => option.value === status)?.label ?? status;
}

function displayDate(value: string | null): string {
  if (!value) return "";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB").format(date);
}

export default function Circulation() {
  const [items, setItems] = useState<CirculationItem[]>([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const savedItems = window.localStorage.getItem(ITEMS_KEY);
        if (!savedItems) return;

        const parsedItems: unknown = JSON.parse(savedItems);
        if (!Array.isArray(parsedItems) || !parsedItems.every(isCirculationItem)) {
          throw new Error("Saved catalog data has an unexpected format.");
        }
        setItems(parsedItems);
      } catch (error) {
        setLoadError(
          error instanceof Error ? error.message : "Unable to read saved catalog data.",
        );
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const visibleItems = useMemo(() => {
    const query = appliedFilters.query.trim().toLocaleLowerCase();

    return items.filter((item) => {
      if (
        query &&
        ![item.accessionId, item.name, item.producer, item.author ?? ""]
          .join(" ")
          .toLocaleLowerCase()
          .includes(query)
      ) {
        return false;
      }
      if (appliedFilters.type && itemType(item) !== appliedFilters.type) return false;
      if (appliedFilters.status && item.status !== appliedFilters.status) return false;
      return true;
    });
  }, [appliedFilters, items]);

  function updateFilter(name: keyof CirculationFilters, value: string) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedFilters(filters);
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
  }

  return (
    <div className={styles.circulationPage}>
      <form className={styles.circulationFilters} onSubmit={applyFilters}>
        <h2>Search &amp; Filter</h2>
        <div className={styles.circulationFilterGrid}>
          <label className={styles.filterField}>
            <span>ID/Name/Producer</span>
            <input
              value={filters.query}
              onChange={(event) => updateFilter("query", event.target.value)}
            />
          </label>
          <label className={styles.filterField}>
            <span>Type</span>
            <select
              value={filters.type}
              onChange={(event) => updateFilter("type", event.target.value)}
            >
              <option value="">All Types</option>
              {TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.filterField}>
            <span>Status</span>
            <select
              value={filters.status}
              onChange={(event) => updateFilter("status", event.target.value)}
            >
              <option value="">Select Status</option>
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </label>
          <div className={styles.circulationFilterActions}>
            <span>* denotes a required field</span>
            <div>
              <button className={styles.linkButton} type="button" onClick={clearFilters}>
                Clear Filters
              </button>
              <button className={styles.primaryButton} type="submit">
                Go
              </button>
            </div>
          </div>
        </div>
      </form>

      <section className={styles.circulationResults} aria-labelledby="circulation-view">
        <h2 id="circulation-view">View</h2>
        {loadError && (
          <p className={styles.browseError} role="alert">
            {loadError}
          </p>
        )}
        <div className={styles.tableScroller}>
          <table className={styles.circulationTable}>
            <thead>
              <tr>
                <th>Number</th>
                <th>ID</th>
                <th>
                  Name
                  <small>Producer</small>
                </th>
                <th>Type</th>
                <th>Location</th>
                <th>
                  Status
                  <small>Return date</small>
                  <small>Borrower</small>
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.length ? (
                visibleItems.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td>{item.accessionId}</td>
                    <td>
                      <strong>{item.name}</strong>
                      <em>{item.author || item.producer}</em>
                    </td>
                    <td>{itemType(item)}</td>
                    <td>{item.locationDetail}</td>
                    <td>
                      {displayStatus(item.status)}
                      {item.status === "On Loan" && item.returnExpected && (
                        <em>{displayDate(item.returnExpected)}</em>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className={styles.circulationEmpty} colSpan={6}>
                    {items.length ? "No records match the selected filters." : "There are no records to display."}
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
