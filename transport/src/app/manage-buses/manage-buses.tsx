"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import {
  getBusSnapshot,
  getServerBusSnapshot,
  subscribeToBuses,
  writeBuses,
  type Bus,
} from "./bus-data";
import styles from "./manage-buses.module.css";

type SortKey = "vehicleNumber" | "name" | "model" | "type" | "capacity";
type DialogState = { mode: "delete"; bus: Bus } | null;

const columns: { key: SortKey; label: string }[] = [
  { key: "vehicleNumber", label: "VEHICLE NUMBER" },
  { key: "name", label: "NAME" },
  { key: "model", label: "MODEL" },
  { key: "type", label: "TYPE" },
  { key: "capacity", label: "CAPACITY" },
];

function Icon({ kind }: { kind: "edit" | "delete" | "view" }) {
  if (kind === "edit") {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M12.8 3.2 16.8 7.2M3 17l3.8-.8L16.4 6.6a1.7 1.7 0 0 0-2.4-2.4L4.4 13.8 3 17Z" />
      </svg>
    );
  }
  if (kind === "delete") {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M3.5 5.5h13M7 5.5V3.8h6v1.7m-7.5 0 .8 11h7.4l.8-11M8.5 8.5v5m3-5v5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M1.8 10s3-5 8.2-5 8.2 5 8.2 5-3 5-8.2 5-8.2-5-8.2-5Z" />
      <circle cx="10" cy="10" r="2.2" />
    </svg>
  );
}

export default function ManageBuses() {
  const { buses, error: storageError } = useSyncExternalStore(
    subscribeToBuses,
    getBusSnapshot,
    getServerBusSnapshot,
  );
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(0);
  const [sortKey, setSortKey] = useState<SortKey>("vehicleNumber");
  const [sortAscending, setSortAscending] = useState(true);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [feedback, setFeedback] = useState("");
  const [feedbackIsError, setFeedbackIsError] = useState(false);
  const modalRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!dialog) return;

    modalRef.current?.querySelector<HTMLElement>("input, button")?.focus();
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setDialog(null);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [dialog]);

  const filteredBuses = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return buses
      .filter((bus) =>
        [bus.vehicleNumber, bus.name, bus.model, bus.type, String(bus.capacity)]
          .join(" ")
          .toLocaleLowerCase()
          .includes(query),
      )
      .sort((left, right) => {
        const leftValue = left[sortKey];
        const rightValue = right[sortKey];
        const comparison =
          typeof leftValue === "number" && typeof rightValue === "number"
            ? leftValue - rightValue
            : String(leftValue).localeCompare(String(rightValue));
        return sortAscending ? comparison : -comparison;
      });
  }, [buses, search, sortAscending, sortKey]);

  const pageCount = Math.ceil(filteredBuses.length / pageSize);
  const visibleBuses = filteredBuses.slice(page * pageSize, (page + 1) * pageSize);
  const firstEntry = filteredBuses.length === 0 ? 0 : page * pageSize + 1;
  const lastEntry = Math.min((page + 1) * pageSize, filteredBuses.length);
  const entrySummary = `Showing ${firstEntry} to ${lastEntry} of ${filteredBuses.length} entries`;

  function deleteBus(bus: Bus) {
    const updated = buses.filter((item) => item.id !== bus.id);
    try {
      writeBuses(updated);
      setFeedback("Bus deleted.");
      setFeedbackIsError(false);
    } catch {
      setFeedback("Unable to save the deletion in this browser.");
      setFeedbackIsError(true);
    }
    setPage(0);
    setDialog(null);
  }

  function changeSort(key: SortKey) {
    if (sortKey === key) setSortAscending((ascending) => !ascending);
    else {
      setSortKey(key);
      setSortAscending(true);
    }
  }

  function changeSearch(value: string) {
    setSearch(value);
    setPage(0);
  }

  function controls(position: "top" | "bottom") {
    return (
      <div className={styles.tableControls}>
        <p className={styles.entrySummary}>{entrySummary}</p>
        <div className={styles.pagingAndSearch}>
          <div className={styles.pagination} aria-label={`${position} table pagination`}>
            <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span className={styles.pageNumber}>{page + 1}</span>
            <button
              type="button"
              disabled={page + 1 >= pageCount}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
          <label className={styles.search}>
            <span>Search:</span>
            <input
              type="search"
              value={search}
              onChange={(event) => changeSearch(event.target.value)}
              aria-label={`${position} bus table search`}
            />
          </label>
        </div>
      </div>
    );
  }

  return (
    <main className={styles.panel}>
      <div className={styles.actions}>
        <Link className={styles.primaryButton} href="/add-bus">
          Add
        </Link>
        <Link className={styles.primaryButton} href="/bus-bulk">
          Bulk Bus Data Upload
        </Link>
      </div>

      {storageError && (
        <p className={styles.errorMessage} role="alert">
          {storageError}
        </p>
      )}

      {feedback && (
        <p className={feedbackIsError ? styles.errorMessage : styles.successMessage} role="status">
          {feedback}
        </p>
      )}

      <div className={styles.tableOptions}>
        <label>
          Show
          <select
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value));
              setPage(0);
            }}
          >
            {[10, 25, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          entries
        </label>
      </div>

      {controls("top")}

      <div className={styles.tableWrap}>
        <table>
          <thead>
            <tr>
              <th scope="col" className={styles.numberColumn}>
                <span className={styles.sortButton}>
                  Sl No <span className={styles.sortMark}>▲▼</span>
                </span>
              </th>
              {columns.map(({ key, label }) => (
                <th scope="col" key={key}>
                  <button
                    type="button"
                    className={styles.sortButton}
                    onClick={() => changeSort(key)}
                  >
                    {label}
                    <span className={styles.sortMark} aria-hidden="true">
                      {sortKey === key ? (sortAscending ? "▲" : "▼") : "▲▼"}
                    </span>
                  </button>
                </th>
              ))}
              <th scope="col">
                <span className={styles.actionHeading}>
                  ACTIONS <span className={styles.sortMark} aria-hidden="true">▲▼</span>
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleBuses.length ? (
              visibleBuses.map((bus, index) => (
                <tr key={bus.id}>
                  <td>{page * pageSize + index + 1}</td>
                  <td>{bus.vehicleNumber}</td>
                  <td>{bus.name}</td>
                  <td>{bus.model}</td>
                  <td>{bus.type}</td>
                  <td>{bus.capacity}</td>
                  <td>
                    <div className={styles.rowActions}>
                      <Link
                        href={`/edit-bus/${bus.id}`}
                        aria-label={`Edit ${bus.vehicleNumber}`}
                        title="Edit"
                      >
                        <Icon kind="edit" />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Delete ${bus.vehicleNumber}`}
                        title="Delete"
                        onClick={() => setDialog({ mode: "delete", bus })}
                      >
                        <Icon kind="delete" />
                      </button>
                      <Link
                        href={`/view-bus/${bus.id}`}
                        aria-label={`View ${bus.vehicleNumber}`}
                        title="View"
                      >
                        <Icon kind="view" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className={styles.emptyState} colSpan={7}>
                  No matching buses found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {controls("bottom")}

      {dialog && (
        <div className={styles.modalBackdrop}>
          <section
            ref={modalRef}
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bus-dialog-title"
          >
            <>
              <h2 id="bus-dialog-title">Delete Bus</h2>
              <p>Delete {dialog.bus.vehicleNumber}? This action cannot be undone.</p>
              <div className={styles.modalActions}>
                <button type="button" className={styles.secondaryButton} onClick={() => setDialog(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className={styles.dangerButton}
                  onClick={() => deleteBus(dialog.bus)}
                >
                  Delete
                </button>
              </div>
            </>
          </section>
        </div>
      )}
    </main>
  );
}
