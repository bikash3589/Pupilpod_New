"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  formatReportDate,
  readReportEvents,
  readReportItems,
  readReportPeople,
  type CatalogReportItem,
  type LoanReportEvent,
  type ReportPerson,
} from "../report-data";
import styles from "../page.module.css";

type BorrowingRow = {
  event: LoanReportEvent;
  item: CatalogReportItem | undefined;
  borrower: ReportPerson;
};

export default function BorrowingRecord() {
  const [items, setItems] = useState<CatalogReportItem[]>([]);
  const [events, setEvents] = useState<LoanReportEvent[]>([]);
  const [people, setPeople] = useState<ReportPerson[]>([]);
  const [studentId, setStudentId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [appliedPerson, setAppliedPerson] = useState<{ kind: "Student" | "Staff"; id: number } | null>(
    null,
  );
  const [loadError, setLoadError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        setItems(readReportItems());
        setEvents(readReportEvents());
        setPeople(readReportPeople());
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : "Unable to load borrowing history.");
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const students = people.filter((person) => person.kind === "Student");
  const staff = people.filter((person) => person.kind === "Staff");
  const rows = useMemo<BorrowingRow[]>(() => {
    if (!appliedPerson) return [];
    const borrower = people.find(
      (person) => person.id === appliedPerson.id && person.kind === appliedPerson.kind,
    );
    if (!borrower) return [];

    return events
      .filter((event) => event.type === "Loan" && event.responsiblePersonId === borrower.id)
      .map((event) => ({
        event,
        item: items.find((item) => item.id === event.itemId),
        borrower,
      }))
      .sort((a, b) => (b.event.timestampOut ?? "").localeCompare(a.event.timestampOut ?? ""));
  }, [appliedPerson, events, items, people]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoadError("");
    if (studentId && staffId) {
      setLoadError("Select either a student or a staff member, not both.");
      return;
    }
    const selectedStudent = students.find((person) => String(person.id) === studentId);
    const selectedStaff = staff.find((person) => String(person.id) === staffId);
    const person = selectedStudent ?? selectedStaff;
    if (!person) {
      setLoadError("Select a student or a staff member to view their borrowing record.");
      setAppliedPerson(null);
      setHasSearched(false);
      return;
    }
    setAppliedPerson({ kind: person.kind, id: person.id });
    setHasSearched(true);
  }

  function clearFilters() {
    setStudentId("");
    setStaffId("");
    setAppliedPerson(null);
    setHasSearched(false);
    setLoadError("");
  }

  return (
    <div className={styles.borrowingRecordPage}>
      <h2>Choose Student or Staff</h2>
      <form className={styles.borrowingRecordFilters} onSubmit={submitSearch}>
        <label className={styles.filterField}>
          <span>Student</span>
          <select
            value={studentId}
            onChange={(event) => {
              setStudentId(event.target.value);
              if (event.target.value) setStaffId("");
            }}
          >
            <option value="">Select Student</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.displayName} ({student.admissionNo})
              </option>
            ))}
          </select>
        </label>
        <label className={styles.filterField}>
          <span>Staff</span>
          <select
            value={staffId}
            onChange={(event) => {
              setStaffId(event.target.value);
              if (event.target.value) setStudentId("");
            }}
          >
            <option value="">Select Staff</option>
            {staff.map((person) => (
              <option key={person.id} value={person.id}>
                {person.displayName}
              </option>
            ))}
          </select>
        </label>
        <div className={styles.borrowingRecordActions}>
          <button className={styles.linkButton} type="button" onClick={clearFilters}>
            Clear Filters
          </button>
          <button className={styles.primaryButton} type="submit">
            Go
          </button>
        </div>
      </form>

      {loadError && <p className={styles.reportError} role="alert">{loadError}</p>}

      {hasSearched && (
        <section className={styles.borrowingHistoryResults} aria-labelledby="borrowing-results">
          <div className={styles.reportHeading}>
            <h2 id="borrowing-results">Borrowing History</h2>
            <span>{rows.length} record{rows.length === 1 ? "" : "s"}</span>
          </div>
          <div className={styles.reportTableScroller}>
            <table className={styles.borrowingHistoryTable}>
              <thead>
                <tr>
                  <th>Borrowing User</th>
                  <th>Admission No</th>
                  <th>Email</th>
                  <th>Item<small>Author/Producer</small></th>
                  <th>Checkout Date</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.length ? (
                  rows.map(({ event, item, borrower }) => (
                    <tr key={event.id}>
                      <td>{borrower.displayName}<em>{borrower.classLabel}</em></td>
                      <td>{borrower.admissionNo}</td>
                      <td>{borrower.email || "—"}</td>
                      <td>{item?.name ?? "Catalog item unavailable"}<em>{item?.author || item?.producer || "—"}</em></td>
                      <td>{formatReportDate(event.timestampOut)}</td>
                      <td>{formatReportDate(event.returnExpected)}</td>
                      <td>{event.timestampReturn ? "Returned" : event.status}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className={styles.reportNoResults} colSpan={7}>
                      No borrowing history was found for this person.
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
