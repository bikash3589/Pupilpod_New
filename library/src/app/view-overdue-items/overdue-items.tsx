"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  formatReportDate,
  localSchoolDate,
  readReportEvents,
  readReportItems,
  readReportPeople,
  type CatalogReportItem,
  type LoanReportEvent,
  type ReportPerson,
} from "../report-data";
import styles from "../page.module.css";

type OverdueRow = {
  event: LoanReportEvent;
  item: CatalogReportItem;
  borrower: ReportPerson | undefined;
  daysOverdue: number;
};

const EVENTS_KEY = "library.catalog.events.v1";
const ITEMS_KEY = "library.catalog.items.v1";
const USER_TYPES = ["Student", "Staff", "Parent", "Other"];

function overdueDays(dueDate: string, today: string): number {
  const due = Date.parse(`${dueDate.slice(0, 10)}T00:00:00Z`);
  const current = Date.parse(`${today}T00:00:00Z`);
  return Math.max(0, Math.floor((current - due) / 86_400_000));
}

export default function OverdueItems() {
  const [items, setItems] = useState<CatalogReportItem[]>([]);
  const [events, setEvents] = useState<LoanReportEvent[]>([]);
  const [people, setPeople] = useState<ReportPerson[]>([]);
  const [userType, setUserType] = useState("");
  const [ignoreStatus, setIgnoreStatus] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState({ userType: "", ignoreStatus: false });
  const [notice, setNotice] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        setItems(readReportItems());
        setEvents(readReportEvents());
        setPeople(readReportPeople());
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : "Unable to load overdue report data.");
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const rows = useMemo<OverdueRow[]>(() => {
    const today = localSchoolDate();
    return events
      .filter(
        (event) =>
          event.type === "Loan" &&
          event.status === "On Loan" &&
          event.timestampReturn === null &&
          event.returnExpected !== null &&
          event.returnExpected.slice(0, 10) < today,
      )
      .map((event) => {
        const item = items.find((entry) => entry.id === event.itemId);
        const borrower = people.find((person) => person.id === event.responsiblePersonId);
        if (!item) return null;
        if (appliedFilters.userType && borrower?.kind !== appliedFilters.userType) return null;
        if (
          !appliedFilters.ignoreStatus &&
          borrower?.kind === "Student" &&
          borrower.currentEnrolment === false
        ) {
          return null;
        }
        return {
          event,
          item,
          borrower,
          daysOverdue: overdueDays(event.returnExpected ?? today, today),
        };
      })
      .filter((row): row is OverdueRow => row !== null)
      .sort((a, b) => b.daysOverdue - a.daysOverdue);
  }, [appliedFilters, events, items, people]);

  function submitFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedFilters({ userType, ignoreStatus });
    setNotice("");
    setLoadError("");
  }

  function clearFilters() {
    setUserType("");
    setIgnoreStatus(false);
    setAppliedFilters({ userType: "", ignoreStatus: false });
    setNotice("");
    setLoadError("");
  }

  function returnItem(row: OverdueRow) {
    if (!window.confirm(`Mark "${row.item.name}" as returned?`)) return;
    const now = new Date().toISOString();

    try {
      const storedItems = window.localStorage.getItem(ITEMS_KEY);
      const storedEvents = window.localStorage.getItem(EVENTS_KEY);
      const currentItems: unknown = storedItems ? JSON.parse(storedItems) : [];
      const currentEvents: unknown = storedEvents ? JSON.parse(storedEvents) : [];
      if (!Array.isArray(currentItems) || !Array.isArray(currentEvents)) {
        throw new Error("Saved catalog or borrowing data has an unexpected format.");
      }
      const eventIndex = currentEvents.findIndex(
        (event) =>
          typeof event === "object" &&
          event !== null &&
          "id" in event &&
          event.id === row.event.id,
      );
      if (eventIndex < 0) {
        throw new Error("This loan has changed since the report was loaded. Refresh the report.");
      }
      const storedEvent = currentEvents[eventIndex];
      if (
        typeof storedEvent !== "object" ||
        storedEvent === null ||
        !("status" in storedEvent) ||
        storedEvent.status !== "On Loan" ||
        !("timestampReturn" in storedEvent) ||
        storedEvent.timestampReturn !== null
      ) {
        throw new Error("This item is no longer on an active loan.");
      }

      const nextItems = currentItems.map((item) =>
        typeof item === "object" && item !== null && "id" in item && item.id === row.item.id
          ? {
              ...item,
              status: "Available",
              statusResponsiblePersonId: null,
              returnExpected: null,
              updatedAt: now,
            }
          : item,
      );
      const nextEvents = currentEvents.map((event, index) =>
        index === eventIndex
          ? {
              ...event,
              status: "Returned",
              timestampReturn: now,
              recordedInByPersonId: 1,
            }
          : event,
      );

      window.localStorage.setItem(ITEMS_KEY, JSON.stringify(nextItems));
      try {
        window.localStorage.setItem(EVENTS_KEY, JSON.stringify(nextEvents));
      } catch (error) {
        if (storedItems === null) window.localStorage.removeItem(ITEMS_KEY);
        else window.localStorage.setItem(ITEMS_KEY, storedItems);
        throw error;
      }

      setItems(readReportItems());
      setEvents(readReportEvents());
      setNotice(`${row.item.accessionId} was marked as returned.`);
      setLoadError("");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to return the selected item.");
    }
  }

  return (
    <div className={styles.overdueItemsPage}>
      <form className={styles.overdueFilters} onSubmit={submitFilters}>
        <h2>Filter</h2>
        <div className={styles.overdueFilterGrid}>
          <label className={styles.filterField}>
            <span>User Type</span>
            <select value={userType} onChange={(event) => setUserType(event.target.value)}>
              <option value="">Select Type</option>
              {USER_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.overdueIgnoreStatus}>
            <span>Ignore Status</span>
            <small>Include all users, regardless of status and current enrolment.</small>
            <input
              type="checkbox"
              checked={ignoreStatus}
              onChange={(event) => setIgnoreStatus(event.target.checked)}
            />
          </label>
          <div className={styles.overdueFilterActions}>
            <button className={styles.linkButton} type="button" onClick={clearFilters}>
              Clear Filters
            </button>
            <button className={styles.primaryButton} type="submit">
              Go
            </button>
          </div>
        </div>
      </form>

      {loadError && <p className={styles.reportError} role="alert">{loadError}</p>}
      {notice && <p className={styles.reportSuccess} role="status">{notice}</p>}

      <section className={styles.overdueReport} aria-labelledby="overdue-report-data">
        <h2 id="overdue-report-data">Report Data</h2>
        <div className={styles.reportTableScroller}>
          <table className={styles.overdueTable}>
            <thead>
              <tr>
                <th>Borrowing User</th>
                <th>Admission No</th>
                <th>Email</th>
                <th>Item<small>Author/Producer</small></th>
                <th>Due Date</th>
                <th>Days Overdue</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((row) => (
                  <tr key={row.event.id}>
                    <td>
                      {row.borrower?.displayName ?? "Unknown borrower"}
                      {row.borrower?.classLabel && <em>{row.borrower.classLabel}</em>}
                    </td>
                    <td>{row.borrower?.admissionNo || "—"}</td>
                    <td>{row.borrower?.email || "—"}</td>
                    <td>{row.item.name}<em>{row.item.author || row.item.producer || "—"}</em></td>
                    <td>{formatReportDate(row.event.returnExpected)}</td>
                    <td>{row.daysOverdue}</td>
                    <td>
                      <button
                        className={styles.overdueReturnButton}
                        type="button"
                        aria-label={`Mark ${row.item.name} returned`}
                        title="Mark as returned"
                        onClick={() => returnItem(row)}
                      >
                        ↶
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className={styles.reportNoResults} colSpan={7}>
                    {loadError ? "Overdue records could not be loaded." : "There are no overdue items for these filters."}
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
