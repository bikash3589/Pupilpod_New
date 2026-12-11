"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import styles from "../page.module.css";

type DateOnly = string;
type StockCheckStatus = "Not Started" | "In Progress" | "Completed";
type ScanState = "SCANNED" | "EXPECTED_NOT_SCANNED" | "UNEXPECTED" | "DUPLICATE";

type StockCheck = {
  id: number;
  name: string;
  schoolYearId: number;
  schoolYear: string;
  programId: number | null;
  classIds: number[];
  startDate: DateOnly;
  endDate: DateOnly;
  status: StockCheckStatus;
  expectedItemIds: number[];
  createdAt: string;
  updatedAt: string | null;
  finalizedAt: string | null;
};

type StockCheckScan = {
  id: number;
  stockCheckId: number;
  itemId: number | null;
  barcodeOrAccession: string;
  scanState: ScanState;
  scannedAt: string;
};

type CatalogItem = {
  id: number;
  accessionId: string;
  barcode: string | null;
  name: string;
  producer: string;
  status: string;
  locationDetail: string;
};

type StockCheckForm = {
  name: string;
  schoolYear: string;
  startDate: string;
  endDate: string;
  status: StockCheckStatus;
};

type FilterValues = {
  schoolYear: string;
  startDate: string;
  endDate: string;
};

const STOCK_CHECKS_KEY = "library.stock-checks.v1";
const SCANS_KEY = "library.stock-check-scans.v1";
const ITEMS_KEY = "library.catalog.items.v1";
const SCHOOL_YEARS = [
  { id: 1, name: "2026-2027" },
  { id: 2, name: "2025-2026" },
];
const PAGE_SIZES = [10, 25, 50, 100];
const EMPTY_FORM: StockCheckForm = {
  name: "",
  schoolYear: "2026-2027",
  startDate: "",
  endDate: "",
  status: "Not Started",
};
const EMPTY_FILTERS: FilterValues = {
  schoolYear: "2026-2027",
  startDate: "",
  endDate: "",
};

const INITIAL_STOCK_CHECKS: StockCheck[] = [
  {
    id: 1,
    name: "2025-2026 Stock",
    schoolYearId: 1,
    schoolYear: "2026-2027",
    programId: null,
    classIds: [],
    startDate: "2025-11-01",
    endDate: "2026-04-30",
    status: "Not Started",
    expectedItemIds: [],
    createdAt: "2026-09-20T09:00:00.000Z",
    updatedAt: null,
    finalizedAt: null,
  },
  {
    id: 2,
    name: "Stock checking for",
    schoolYearId: 1,
    schoolYear: "2026-2027",
    programId: null,
    classIds: [],
    startDate: "2026-05-01",
    endDate: "2026-05-31",
    status: "In Progress",
    expectedItemIds: [],
    createdAt: "2026-09-20T09:00:00.000Z",
    updatedAt: null,
    finalizedAt: null,
  },
];

function isStockCheck(value: unknown): value is StockCheck {
  if (typeof value !== "object" || value === null) return false;
  const check = value as Partial<StockCheck>;
  return (
    typeof check.id === "number" &&
    typeof check.name === "string" &&
    typeof check.schoolYearId === "number" &&
    typeof check.schoolYear === "string" &&
    (typeof check.programId === "number" || check.programId === null) &&
    Array.isArray(check.classIds) &&
    check.classIds.every((id) => typeof id === "number") &&
    typeof check.startDate === "string" &&
    typeof check.endDate === "string" &&
    ["Not Started", "In Progress", "Completed"].includes(check.status ?? "") &&
    Array.isArray(check.expectedItemIds) &&
    check.expectedItemIds.every((id) => typeof id === "number") &&
    typeof check.createdAt === "string" &&
    (typeof check.updatedAt === "string" || check.updatedAt === null) &&
    (typeof check.finalizedAt === "string" || check.finalizedAt === null)
  );
}

function isStockCheckScan(value: unknown): value is StockCheckScan {
  if (typeof value !== "object" || value === null) return false;
  const scan = value as Partial<StockCheckScan>;
  return (
    typeof scan.id === "number" &&
    typeof scan.stockCheckId === "number" &&
    (typeof scan.itemId === "number" || scan.itemId === null) &&
    typeof scan.barcodeOrAccession === "string" &&
    ["SCANNED", "EXPECTED_NOT_SCANNED", "UNEXPECTED", "DUPLICATE"].includes(
      scan.scanState ?? "",
    ) &&
    typeof scan.scannedAt === "string"
  );
}

function isCatalogItem(value: unknown): value is CatalogItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<CatalogItem>;
  return (
    typeof item.id === "number" &&
    typeof item.accessionId === "string" &&
    (typeof item.barcode === "string" || item.barcode === null) &&
    typeof item.name === "string" &&
    typeof item.producer === "string" &&
    typeof item.status === "string" &&
    typeof item.locationDetail === "string"
  );
}

function formatDate(value: DateOnly): string {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-CA").format(date);
}

export default function StockChecking() {
  const [checks, setChecks] = useState<StockCheck[]>([]);
  const [scans, setScans] = useState<StockCheckScan[]>([]);
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [quickSearch, setQuickSearch] = useState("");
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);
  const [sortAscending, setSortAscending] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingCheck, setEditingCheck] = useState<StockCheck | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [scanTarget, setScanTarget] = useState<StockCheck | null>(null);
  const [reportTarget, setReportTarget] = useState<StockCheck | null>(null);
  const [scanValue, setScanValue] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const storedChecks = window.localStorage.getItem(STOCK_CHECKS_KEY);
        const storedScans = window.localStorage.getItem(SCANS_KEY);
        const storedItems = window.localStorage.getItem(ITEMS_KEY);
        let savedCatalogItems: CatalogItem[] = [];

        if (storedItems) {
          const parsedItems: unknown = JSON.parse(storedItems);
          if (!Array.isArray(parsedItems) || !parsedItems.every(isCatalogItem)) {
            throw new Error("Saved catalog data has an unexpected format.");
          }
          savedCatalogItems = parsedItems;
          setItems(parsedItems);
        }

        if (storedChecks === null) {
          const initialChecks = INITIAL_STOCK_CHECKS.map((check) => ({
            ...check,
            expectedItemIds: savedCatalogItems.map((item) => item.id),
          }));
          window.localStorage.setItem(STOCK_CHECKS_KEY, JSON.stringify(initialChecks));
          setChecks(initialChecks);
        } else {
          const parsedChecks: unknown = JSON.parse(storedChecks);
          if (!Array.isArray(parsedChecks) || !parsedChecks.every(isStockCheck)) {
            throw new Error("Saved stock-check records have an unexpected format.");
          }
          setChecks(parsedChecks);
        }

        if (storedScans === null) {
          window.localStorage.setItem(SCANS_KEY, JSON.stringify([]));
          setScans([]);
        } else {
          const parsedScans: unknown = JSON.parse(storedScans);
          if (!Array.isArray(parsedScans) || !parsedScans.every(isStockCheckScan)) {
            throw new Error("Saved stock-check scans have an unexpected format.");
          }
          setScans(parsedScans);
        }

      } catch (error) {
        setLoadError(
          error instanceof Error ? error.message : "Unable to read saved stock-check data.",
        );
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const filteredChecks = useMemo(() => {
    const query = quickSearch.trim().toLocaleLowerCase();
    return checks
      .filter((check) => {
        if (appliedFilters.schoolYear && check.schoolYear !== appliedFilters.schoolYear) {
          return false;
        }
        if (appliedFilters.startDate && check.startDate < appliedFilters.startDate) return false;
        if (appliedFilters.endDate && check.endDate > appliedFilters.endDate) return false;
        if (
          query &&
          !`${check.name} ${check.schoolYear} ${check.status}`
            .toLocaleLowerCase()
            .includes(query)
        ) {
          return false;
        }
        return true;
      })
      .sort((first, second) =>
        sortAscending
          ? first.schoolYear.localeCompare(second.schoolYear) || first.id - second.id
          : second.schoolYear.localeCompare(first.schoolYear) || second.id - first.id,
      );
  }, [appliedFilters, checks, quickSearch, sortAscending]);

  const pageCount = Math.max(1, Math.ceil(filteredChecks.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleChecks = filteredChecks.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const reportRows = reportTarget
    ? reportTarget.expectedItemIds.map((itemId) => {
        const item = items.find((entry) => entry.id === itemId);
        const matchingScans = scans.filter(
          (scan) => scan.stockCheckId === reportTarget.id && scan.itemId === itemId,
        );
        return {
          item,
          scanState: matchingScans.length ? "SCANNED" : "EXPECTED_NOT_SCANNED",
          scans: matchingScans,
        };
      })
    : [];

  function persistChecks(nextChecks: StockCheck[]) {
    window.localStorage.setItem(STOCK_CHECKS_KEY, JSON.stringify(nextChecks));
    setChecks(nextChecks);
  }

  function persistScans(nextScans: StockCheckScan[]) {
    window.localStorage.setItem(SCANS_KEY, JSON.stringify(nextScans));
    setScans(nextScans);
  }

  function updateFilter(name: keyof FilterValues, value: string) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedFilters(filters);
    setPage(1);
  }

  function clearFilters() {
    setFilters({ ...EMPTY_FILTERS, schoolYear: "" });
    setAppliedFilters({ ...EMPTY_FILTERS, schoolYear: "" });
    setQuickSearch("");
    setPage(1);
  }

  function openAdd() {
    setEditingCheck(null);
    setIsFormOpen(true);
    setForm(EMPTY_FORM);
    setLoadError("");
    setNotice("");
  }

  function openEdit(check: StockCheck) {
    if (check.status === "Completed") {
      setLoadError("A completed stock check cannot be edited.");
      return;
    }
    setEditingCheck(check);
    setIsFormOpen(true);
    setForm({
      name: check.name,
      schoolYear: check.schoolYear,
      startDate: check.startDate,
      endDate: check.endDate,
      status: check.status,
    });
    setLoadError("");
  }

  function saveCheck(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoadError("");
    setNotice("");
    if (!form.name.trim()) {
      setLoadError("Enter a name for this stock check.");
      return;
    }
    if (!form.startDate || !form.endDate || form.startDate > form.endDate) {
      setLoadError("Enter a valid date range. The end date must be on or after the start date.");
      return;
    }

    const year = SCHOOL_YEARS.find((entry) => entry.name === form.schoolYear);
    if (!year) {
      setLoadError("Select an academic year.");
      return;
    }

    const now = new Date().toISOString();
    if (editingCheck) {
      const updated = checks.map((check) =>
        check.id === editingCheck.id
          ? {
              ...check,
              name: form.name.trim(),
              schoolYearId: year.id,
              schoolYear: year.name,
              startDate: form.startDate,
              endDate: form.endDate,
              status: form.status,
              updatedAt: now,
            }
          : check,
      );
      persistChecks(updated);
      setNotice("Stock check updated.");
    } else {
      const id = checks.reduce((highest, check) => Math.max(highest, check.id), 0) + 1;
      const created: StockCheck = {
        id,
        name: form.name.trim(),
        schoolYearId: year.id,
        schoolYear: year.name,
        programId: null,
        classIds: [],
        startDate: form.startDate,
        endDate: form.endDate,
        status: form.status,
        expectedItemIds: items.map((item) => item.id),
        createdAt: now,
        updatedAt: null,
        finalizedAt: null,
      };
      persistChecks([created, ...checks]);
      setNotice("Stock check created.");
    }
    setEditingCheck(null);
    setIsFormOpen(false);
  }

  function deleteCheck(check: StockCheck) {
    const hasScans = scans.some((scan) => scan.stockCheckId === check.id);
    if (hasScans || check.status === "Completed") {
      setLoadError("A stock check with scans or a completed status cannot be deleted.");
      return;
    }
    if (!window.confirm(`Delete stock check "${check.name}"? This action cannot be undone.`)) {
      return;
    }
    const nextChecks = checks.filter((entry) => entry.id !== check.id);
    try {
      persistChecks(nextChecks);
      setNotice(`Deleted stock check "${check.name}".`);
      setLoadError("");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to delete the stock check.");
    }
  }

  function recordScan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!scanTarget || !scanValue.trim()) return;

    const code = scanValue.trim();
    const item = items.find(
      (entry) => entry.accessionId === code || entry.barcode === code,
    );
    const repeated =
      item &&
      scans.some(
        (scan) =>
          scan.stockCheckId === scanTarget.id &&
          scan.itemId === item.id &&
          scan.scanState === "SCANNED",
      );
    const expected = Boolean(item && scanTarget.expectedItemIds.includes(item.id));
    const scanState: ScanState = !item
      ? "UNEXPECTED"
      : repeated
        ? "DUPLICATE"
        : expected
          ? "SCANNED"
          : "UNEXPECTED";

    try {
      const now = new Date().toISOString();
      const nextScanId = scans.reduce((highest, scan) => Math.max(highest, scan.id), 0) + 1;
      persistScans([
        ...scans,
        {
          id: nextScanId,
          stockCheckId: scanTarget.id,
          itemId: item?.id ?? null,
          barcodeOrAccession: code,
          scanState,
          scannedAt: now,
        },
      ]);
      if (scanState === "SCANNED") {
        const updatedChecks = checks.map((check) =>
          check.id === scanTarget.id && check.status === "Not Started"
            ? { ...check, status: "In Progress" as const, updatedAt: now }
            : check,
        );
        persistChecks(updatedChecks);
        setScanTarget(
          updatedChecks.find((check) => check.id === scanTarget.id) ?? scanTarget,
        );
      }
      setScanValue("");
      setNotice(
        scanState === "SCANNED"
          ? `${item?.accessionId} scanned successfully.`
          : scanState === "DUPLICATE"
            ? `${code} was already scanned. Duplicate recorded.`
            : `${code} is unknown or outside this stock check. It was recorded as unexpected.`,
      );
      setLoadError("");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to save the scan.");
    }
  }

  function finalizeCheck(check: StockCheck) {
    const now = new Date().toISOString();
    const updatedChecks = checks.map((entry) =>
      entry.id === check.id
        ? { ...entry, status: "Completed" as const, finalizedAt: now, updatedAt: now }
        : entry,
    );
    try {
      persistChecks(updatedChecks);
      setScanTarget(null);
      setNotice(`Stock check "${check.name}" finalized.`);
      setLoadError("");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to finalize the stock check.");
    }
  }

  function downloadReport(check: StockCheck) {
    const headers = ["Item ID", "Accession ID", "Barcode", "Name", "Scan State"];
    const rows = check.expectedItemIds.map((itemId) => {
      const item = items.find((entry) => entry.id === itemId);
      const wasScanned = scans.some(
        (scan) => scan.stockCheckId === check.id && scan.itemId === itemId && scan.scanState === "SCANNED",
      );
      return [
        String(item?.id ?? itemId),
        item?.accessionId ?? "",
        item?.barcode ?? "",
        item?.name ?? "",
        wasScanned ? "SCANNED" : "EXPECTED_NOT_SCANNED",
      ];
    });
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `stock-check-${check.id}-report.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className={styles.stockChecking}>
      <form className={styles.stockFilters} onSubmit={applyFilters}>
        <label className={styles.filterField}>
          <span>Academic Year *</span>
          <select
            value={filters.schoolYear}
            onChange={(event) => updateFilter("schoolYear", event.target.value)}
          >
            <option value="">All Academic Years</option>
            {SCHOOL_YEARS.map((year) => (
              <option key={year.id} value={year.name}>
                {year.name}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.filterField}>
          <span>Start Date</span>
          <input
            type="date"
            value={filters.startDate}
            onChange={(event) => updateFilter("startDate", event.target.value)}
          />
        </label>
        <label className={styles.filterField}>
          <span>End Date</span>
          <input
            type="date"
            value={filters.endDate}
            onChange={(event) => updateFilter("endDate", event.target.value)}
          />
        </label>
        <div className={styles.stockFilterActions}>
          <button className={styles.primaryButton} type="submit">
            Search
          </button>
          <button className={styles.linkButton} type="button" onClick={clearFilters}>
            Clr Filter
          </button>
        </div>
      </form>

      <div className={styles.stockAddRow}>
        <button className={styles.primaryButton} type="button" onClick={openAdd}>
          Add
        </button>
      </div>

      {loadError && (
        <p className={styles.stockError} role="alert">
          {loadError}
        </p>
      )}
      {notice && (
        <p className={styles.stockSuccess} role="status">
          {notice}
        </p>
      )}

      {isFormOpen && (
        <form className={styles.stockEditForm} onSubmit={saveCheck}>
          <h2>{editingCheck ? "Edit Stock Check" : "Add Stock Check"}</h2>
          <label className={styles.filterField}>
            <span>Name *</span>
            <input
              required
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            />
          </label>
          <label className={styles.filterField}>
            <span>Academic Year *</span>
            <select
              required
              value={form.schoolYear}
              onChange={(event) =>
                setForm((current) => ({ ...current, schoolYear: event.target.value }))
              }
            >
              {SCHOOL_YEARS.map((year) => (
                <option key={year.id} value={year.name}>
                  {year.name}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.filterField}>
            <span>Start Date *</span>
            <input
              required
              type="date"
              value={form.startDate}
              onChange={(event) =>
                setForm((current) => ({ ...current, startDate: event.target.value }))
              }
            />
          </label>
          <label className={styles.filterField}>
            <span>End Date *</span>
            <input
              required
              type="date"
              value={form.endDate}
              onChange={(event) =>
                setForm((current) => ({ ...current, endDate: event.target.value }))
              }
            />
          </label>
          <label className={styles.filterField}>
            <span>Status</span>
            <select
              value={form.status}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  status: event.target.value as StockCheckStatus,
                }))
              }
            >
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
            </select>
          </label>
          <div className={styles.stockEditActions}>
            <button className={styles.primaryButton} type="submit">
              Save
            </button>
            <button
              className={styles.secondaryButton}
              type="button"
              onClick={() => {
                setEditingCheck(null);
                setIsFormOpen(false);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className={styles.stockTableTools}>
        <label>
          <span>Show</span>
          <select
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value));
              setPage(1);
            }}
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <span>entries</span>
        </label>
      </div>

      <div className={styles.stockTableMeta}>
        <span>
          Showing {filteredChecks.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{" "}
          {Math.min(currentPage * pageSize, filteredChecks.length)} of {filteredChecks.length} entries
        </span>
        <div className={styles.stockTableControls}>
          <nav aria-label="Stock check pages">
            <button type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
              Previous
            </button>
            <span>{currentPage}</span>
            <button
              type="button"
              disabled={currentPage >= pageCount}
              onClick={() => setPage(currentPage + 1)}
            >
              Next
            </button>
          </nav>
          <label>
            <span>Search:</span>
            <input
              value={quickSearch}
              onChange={(event) => {
                setQuickSearch(event.target.value);
                setPage(1);
              }}
            />
          </label>
        </div>
      </div>

      <div className={styles.stockTableScroller}>
        <table className={styles.stockTable}>
          <thead>
            <tr>
              <th>
                <button type="button" onClick={() => setSortAscending((current) => !current)}>
                  Academic Year <span>{sortAscending ? "▲" : "▼"}</span>
                </button>
              </th>
              <th>Name</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleChecks.length ? (
              visibleChecks.map((check) => {
                const hasScans = scans.some((scan) => scan.stockCheckId === check.id);
                return (
                  <tr key={check.id}>
                    <td>{check.schoolYear}</td>
                    <td>{check.name}</td>
                    <td>{formatDate(check.startDate)}</td>
                    <td>{formatDate(check.endDate)}</td>
                    <td>{check.status}</td>
                    <td>
                      <div className={styles.stockRowActions}>
                        <button
                          type="button"
                          aria-label={`Edit ${check.name}`}
                          title="Edit stock check"
                          disabled={check.status === "Completed"}
                          onClick={() => openEdit(check)}
                        >
                          ✎
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${check.name}`}
                          title="Delete stock check"
                          disabled={hasScans || check.status === "Completed"}
                          onClick={() => deleteCheck(check)}
                        >
                          ♜
                        </button>
                        <button
                          type="button"
                          aria-label={`Scan items for ${check.name}`}
                          title="Scan stock"
                          disabled={check.status === "Completed"}
                          onClick={() => {
                            setScanTarget(check);
                            setReportTarget(null);
                            setLoadError("");
                          }}
                        >
                          ☷
                        </button>
                        <button
                          type="button"
                          aria-label={`View report for ${check.name}`}
                          title="View report"
                          onClick={() => {
                            setReportTarget(check);
                            setScanTarget(null);
                          }}
                        >
                          ▣
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td className={styles.stockNoResults} colSpan={6}>
                  No stock checks match the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {scanTarget && (
        <section className={styles.stockDetailPanel} aria-label={`Scan stock for ${scanTarget.name}`}>
          <div className={styles.stockPanelHeading}>
            <h2>Scan Stock: {scanTarget.name}</h2>
            <button type="button" onClick={() => setScanTarget(null)}>
              Close
            </button>
          </div>
          <form className={styles.stockScanForm} onSubmit={recordScan}>
            <label className={styles.filterField}>
              <span>Barcode or Accession ID</span>
              <input
                autoFocus
                value={scanValue}
                onChange={(event) => setScanValue(event.target.value)}
                placeholder="Scan or enter item code"
              />
            </label>
            <button className={styles.primaryButton} type="submit" disabled={!scanValue.trim()}>
              Scan
            </button>
            {scanTarget.status !== "Completed" && (
              <button
                className={styles.secondaryButton}
                type="button"
                onClick={() => finalizeCheck(scanTarget)}
              >
                Finalize Stock Check
              </button>
            )}
          </form>
          <ul className={styles.stockScanList}>
            {scans
              .filter((scan) => scan.stockCheckId === scanTarget.id)
              .slice()
              .reverse()
              .map((scan) => (
                <li key={scan.id}>
                  <span>{scan.barcodeOrAccession}</span>
                  <strong data-state={scan.scanState}>{scan.scanState.replaceAll("_", " ")}</strong>
                  <time>{new Date(scan.scannedAt).toLocaleString()}</time>
                </li>
              ))}
          </ul>
        </section>
      )}

      {reportTarget && (
        <section className={styles.stockDetailPanel} aria-label={`Report for ${reportTarget.name}`}>
          <div className={styles.stockPanelHeading}>
            <h2>Stock Check Report: {reportTarget.name}</h2>
            <div>
              <button type="button" onClick={() => downloadReport(reportTarget)}>
                Export CSV
              </button>
              <button type="button" onClick={() => setReportTarget(null)}>
                Close
              </button>
            </div>
          </div>
          <p>
            Scanned: {reportRows.filter((row) => row.scanState === "SCANNED").length} · Not scanned:{" "}
            {reportRows.filter((row) => row.scanState === "EXPECTED_NOT_SCANNED").length} · Unexpected:{" "}
            {scans.filter((scan) => scan.stockCheckId === reportTarget.id && scan.scanState === "UNEXPECTED").length}{" "}
            · Duplicate:{" "}
            {scans.filter((scan) => scan.stockCheckId === reportTarget.id && scan.scanState === "DUPLICATE").length}
          </p>
          <div className={styles.stockTableScroller}>
            <table className={styles.stockTable}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Accession</th>
                  <th>Name</th>
                  <th>Scan State</th>
                </tr>
              </thead>
              <tbody>
                {reportRows.map((row, index) => (
                  <tr key={row.item?.id ?? index}>
                    <td>{row.item?.id ?? "—"}</td>
                    <td>{row.item?.accessionId ?? "—"}</td>
                    <td>{row.item?.name ?? "Missing catalog item"}</td>
                    <td>{row.scanState.replaceAll("_", " ")}</td>
                  </tr>
                ))}
                {!reportRows.length && (
                  <tr>
                    <td className={styles.stockNoResults} colSpan={4}>
                      No items were in this check&apos;s expected catalog snapshot.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
