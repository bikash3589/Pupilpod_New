"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import styles from "../page.module.css";

type BrowseItem = {
  id: number;
  accessionId: string;
  name: string;
  producer: string;
  author: string | null;
  barcode: string | null;
  imageType: string;
  imageLocation: string;
  locationDetail: string;
  status: string;
  bookCategory: string | null;
  libraryType: string | null;
  librarySubType?: string | null;
  libraryBookType: string | null;
  customFields: Record<string, string | number | boolean | null>;
  createdAt: string;
};

type BrowseEvent = {
  itemId: number;
  type: string;
  timestampOut: string | null;
};

type BrowseFilters = {
  title: string;
  producer: string;
  category: string;
  collection: string;
  allFields: string;
};

const ITEMS_KEY = "library.catalog.items.v1";
const EVENTS_KEY = "library.catalog.events.v1";

const EMPTY_FILTERS: BrowseFilters = {
  title: "",
  producer: "",
  category: "",
  collection: "",
  allFields: "",
};

const CATEGORIES = [
  "Audio/Visual Hardware",
  "Computer",
  "Electronics",
  "Optical Media",
  "Other",
  "Print Publication",
  "Software",
];

const COLLECTIONS = [
  "Fiction",
  "Fiction-BestSellers",
  "Fiction-Classics",
  "Fiction-Mystery",
  "Fiction-series",
  "Fiction-Yound Adult",
  "NonFiction",
  "NonFiction-collegePrep",
  "NonFiction-Graphic Novels",
  "NonFiction-LifeSkills",
  "NonFiction referece",
];

const SAMPLE_ITEMS: BrowseItem[] = [
  {
    id: 1,
    accessionId: "te01",
    name: "test",
    producer: "",
    author: null,
    barcode: "te01",
    imageType: "",
    imageLocation: "",
    locationDetail: "Main Library",
    status: "On Loan",
    bookCategory: null,
    libraryType: "Print Publication",
    libraryBookType: "Print",
    customFields: {},
    createdAt: "2026-09-20T09:00:00.000Z",
  },
  {
    id: 2,
    accessionId: "1111",
    name: "International Maths Olympiad",
    producer: "Prasoon Kumar",
    author: "Prasoon Kumar",
    barcode: "1111",
    imageType: "",
    imageLocation: "",
    locationDetail: "Main Library",
    status: "Available",
    bookCategory: null,
    libraryType: "Print Publication",
    libraryBookType: "Print",
    customFields: {},
    createdAt: "2026-09-20T09:00:00.000Z",
  },
  {
    id: 3,
    accessionId: "1122",
    name: "High School English Grammar & Composition",
    producer: "Wren & Martin",
    author: "Wren & Martin",
    barcode: "1122",
    imageType: "",
    imageLocation: "",
    locationDetail: "Room 2",
    status: "Available",
    bookCategory: null,
    libraryType: "Print Publication",
    libraryBookType: "Print",
    customFields: {},
    createdAt: "2026-09-20T09:00:00.000Z",
  },
];

function isBrowseItem(value: unknown): value is BrowseItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<BrowseItem>;
  return (
    typeof item.id === "number" &&
    typeof item.accessionId === "string" &&
    typeof item.name === "string" &&
    typeof item.producer === "string" &&
    typeof item.imageType === "string" &&
    typeof item.imageLocation === "string" &&
    typeof item.locationDetail === "string" &&
    typeof item.status === "string" &&
    typeof item.createdAt === "string" &&
    typeof item.customFields === "object" &&
    item.customFields !== null
  );
}

function isBrowseEvent(value: unknown): value is BrowseEvent {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Partial<BrowseEvent>;
  return (
    typeof event.itemId === "number" &&
    typeof event.type === "string" &&
    (typeof event.timestampOut === "string" || event.timestampOut === null)
  );
}

function readCatalog(): { items: BrowseItem[]; events: BrowseEvent[] } {
  const savedItems = window.localStorage.getItem(ITEMS_KEY);
  const savedEvents = window.localStorage.getItem(EVENTS_KEY);
  const items: unknown = savedItems ? JSON.parse(savedItems) : SAMPLE_ITEMS;
  const events: unknown = savedEvents ? JSON.parse(savedEvents) : [];

  if (!Array.isArray(items) || !items.every(isBrowseItem)) {
    throw new Error("Saved catalog data has an unexpected format.");
  }
  if (!Array.isArray(events) || !events.every(isBrowseEvent)) {
    throw new Error("Saved borrowing history has an unexpected format.");
  }
  return { items, events };
}

function searchableText(item: BrowseItem): string {
  return [
    item.name,
    item.producer,
    item.author ?? "",
    item.accessionId,
    item.barcode ?? "",
    item.bookCategory ?? "",
    item.libraryType ?? "",
    item.librarySubType ?? "",
    item.libraryBookType ?? "",
    ...Object.values(item.customFields).map(String),
  ]
    .join(" ")
    .toLocaleLowerCase();
}

export default function BrowseLibrary() {
  const [items, setItems] = useState<BrowseItem[]>(SAMPLE_ITEMS);
  const [events, setEvents] = useState<BrowseEvent[]>([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const loadCatalog = () => {
      try {
        const catalog = readCatalog();
        setItems(catalog.items);
        setEvents(catalog.events);
        setLoadError("");
      } catch (error) {
        setLoadError(
          error instanceof Error ? error.message : "Unable to read saved catalog data.",
        );
      }
    };

    loadCatalog();
    window.addEventListener("storage", loadCatalog);
    return () => window.removeEventListener("storage", loadCatalog);
  }, []);

  const latestItems = useMemo(
    () =>
      [...items]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
        .slice(0, 5),
    [items],
  );
  const monthlyTopItems = useMemo(() => {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const counts = new Map<number, number>();

    for (const event of events) {
      if (event.type !== "Loan" || !event.timestampOut?.startsWith(currentMonth)) continue;
      counts.set(event.itemId, (counts.get(event.itemId) ?? 0) + 1);
    }

    return [...counts.entries()]
      .map(([itemId, count]) => ({ item: items.find((candidate) => candidate.id === itemId), count }))
      .filter((entry): entry is { item: BrowseItem; count: number } => Boolean(entry.item))
      .sort((a, b) => b.count - a.count || a.item.name.localeCompare(b.item.name))
      .slice(0, 5);
  }, [events, items]);
  const matchingItems = useMemo(() => {
    const title = appliedFilters.title.trim().toLocaleLowerCase();
    const producer = appliedFilters.producer.trim().toLocaleLowerCase();
    const allFields = appliedFilters.allFields.trim().toLocaleLowerCase();

    return items.filter((item) => {
      if (title && !item.name.toLocaleLowerCase().includes(title)) return false;
      if (
        producer &&
        !`${item.producer} ${item.author ?? ""}`.toLocaleLowerCase().includes(producer)
      ) {
        return false;
      }
      if (
        appliedFilters.category &&
        ![item.bookCategory, item.libraryType, item.libraryBookType].includes(
          appliedFilters.category,
        )
      ) {
        return false;
      }
      if (
        appliedFilters.collection &&
        ![item.librarySubType, item.bookCategory].includes(appliedFilters.collection)
      ) {
        return false;
      }
      if (allFields && !searchableText(item).includes(allFields)) return false;
      return true;
    });
  }, [appliedFilters, items]);

  function updateFilter(name: keyof BrowseFilters, value: string) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function submitFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedFilters(filters);
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
  }

  return (
    <div className={styles.browseLibrary}>
      <section className={styles.browseHighlights} aria-label="Library highlights">
        <div className={styles.browseHighlight}>
          <h2>Monthly Top 5</h2>
          {monthlyTopItems.length ? (
            <ol className={styles.browseTopList}>
              {monthlyTopItems.map(({ item, count }) => (
                <li key={item.id}>
                  <strong>{item.name}</strong>
                  <span>{count} checkout{count === 1 ? "" : "s"} this month</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className={styles.browseEmptyHighlight}>There are no records to display.</p>
          )}
        </div>
        <div className={styles.browseHighlight}>
          <h2>New Titles</h2>
          {latestItems.length ? (
            <ol className={styles.browseNewList}>
              {latestItems.map((item) => (
                <li key={item.id}>
                  <strong>{item.name}</strong>
                  {(item.author || item.producer) && <em>by {item.author || item.producer}</em>}
                </li>
              ))}
            </ol>
          ) : (
            <p className={styles.browseNoTitles}>There are no new titles to display.</p>
          )}
        </div>
      </section>

      {loadError && (
        <p className={styles.browseError} role="alert">
          {loadError}
        </p>
      )}

      <form className={styles.browseFilters} onSubmit={submitFilters}>
        <div className={styles.browseFilterGrid}>
          <label className={styles.browseFilterField}>
            <span>Title</span>
            <input
              value={filters.title}
              onChange={(event) => updateFilter("title", event.target.value)}
            />
          </label>
          <label className={styles.browseFilterField}>
            <span>Author/Producer</span>
            <input
              value={filters.producer}
              onChange={(event) => updateFilter("producer", event.target.value)}
            />
          </label>
          <label className={styles.browseFilterField}>
            <span>Category</span>
            <select
              value={filters.category}
              onChange={(event) => updateFilter("category", event.target.value)}
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.browseFilterField}>
            <span>Collection</span>
            <select
              value={filters.collection}
              onChange={(event) => updateFilter("collection", event.target.value)}
            >
              <option value="">All Collections</option>
              {COLLECTIONS.map((collection) => (
                <option key={collection} value={collection}>
                  {collection}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className={styles.browseAllFields}>
          <span>All Fields</span>
          <input
            value={filters.allFields}
            onChange={(event) => updateFilter("allFields", event.target.value)}
          />
        </label>
        <div className={styles.browseActions}>
          <button className={styles.linkButton} type="button" onClick={clearFilters}>
            Clear Filters
          </button>
          <button className={styles.primaryButton} type="submit">
            Go
          </button>
        </div>
      </form>

      <div className={styles.browseTableScroller}>
        <table className={styles.browseTable}>
          <thead>
            <tr>
              <th>Name</th>
              <th>ID</th>
              <th>Location</th>
            </tr>
          </thead>
          <tbody>
            {matchingItems.length ? (
              matchingItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className={styles.browseNameCell}>
                      <div
                        className={styles.browseCover}
                        aria-hidden="true"
                        style={
                          item.imageLocation
                            ? { backgroundImage: `url(${JSON.stringify(item.imageLocation)})` }
                            : undefined
                        }
                      >
                        {!item.imageLocation && (
                          <span>{item.name.slice(0, 1).toLocaleUpperCase()}</span>
                        )}
                      </div>
                      <div className={styles.browseNameDetails}>
                        <strong>{item.name}</strong>
                        <span>{item.author || item.producer || " "}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <strong>{item.accessionId}</strong>
                    <span>{item.status}</span>
                  </td>
                  <td>
                    <strong>{item.locationDetail || "—"}</strong>
                    <span>{item.libraryType || item.libraryBookType || " "}</span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className={styles.browseNoResults} colSpan={3}>
                  No titles match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
