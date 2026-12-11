"use client";

import { useEffect, useMemo, useState } from "react";
import type { Student } from "./student-data";
import styles from "./student-management-view.module.css";

const electives = ["Art", "Computer Science", "Music", "Physical Education", "Robotics", "Spanish"];

type ReportColumn = {
  label: string;
  value: (student: Student) => string;
};

const reportColumns: Record<string, ReportColumn[]> = {
  "Age & Gender Summary": [
    { label: "Student", value: (student) => student.name },
    { label: "Class", value: (student) => student.className },
    { label: "Age", value: () => "Not recorded" },
    { label: "Gender", value: () => "Not recorded" },
  ],
  "Emergency Data Summary": [
    { label: "Student", value: (student) => student.name },
    { label: "Class", value: (student) => student.className },
    { label: "Father / Emergency contact", value: (student) => student.fatherName || "Not recorded" },
    { label: "Father phone", value: (student) => student.fatherPhone || "Not recorded" },
    { label: "Mother / Alternate contact", value: (student) => student.motherName || "Not recorded" },
    { label: "Mother phone", value: (student) => student.motherPhone || "Not recorded" },
  ],
  "Emergency SMS by Transport": [
    { label: "Student", value: (student) => student.name },
    { label: "Class", value: (student) => student.className },
    { label: "Transport", value: () => "Not recorded" },
    { label: "Emergency contact", value: (student) => student.fatherPhone || student.motherPhone || "Not recorded" },
  ],
  "Emergency SMS by Year Group": [
    { label: "Student", value: (student) => student.name },
    { label: "Year group", value: (student) => student.className },
    { label: "Emergency contact", value: (student) => student.fatherPhone || student.motherPhone || "Not recorded" },
  ],
  "Family Address by Student": [
    { label: "Student", value: (student) => student.name },
    { label: "Class", value: (student) => student.className },
    { label: "Family address", value: () => "Not recorded" },
    { label: "Parent contact", value: (student) => student.fatherPhone || student.motherPhone || "Not recorded" },
  ],
  "Letters Home by Roll Group": [
    { label: "Roll group", value: (student) => student.className },
    { label: "Student", value: (student) => student.name },
    { label: "Parent", value: (student) => student.fatherName || student.motherName || "Not recorded" },
    { label: "Contact", value: (student) => student.fatherPhone || student.motherPhone || "Not recorded" },
  ],
  "New Students": [
    { label: "Student", value: (student) => student.name },
    { label: "Admission number", value: (student) => student.admissionNo },
    { label: "Class", value: (student) => student.className },
    { label: "Admission date", value: () => "Not recorded" },
  ],
  "Privacy Choices by Student": [
    { label: "Student", value: (student) => student.name },
    { label: "Class", value: (student) => student.className },
    { label: "Privacy choices", value: () => "Not recorded" },
  ],
};

const reportNotes: Record<string, string> = {
  "Age & Gender Summary": "Age and gender are not included in the saved student records. Those fields are shown as not recorded.",
  "Emergency Data Summary": "Emergency contacts are shown from each student’s saved parent contact details.",
  "Emergency SMS by Transport": "Transport assignments and SMS delivery history are not stored locally. No messages are sent from this report.",
  "Emergency SMS by Year Group": "This report lists saved parent contacts by class. It does not send SMS messages.",
  "Family Address by Student": "Family addresses are not included in the current student record model.",
  "Left Students": "Student departure status is not tracked in the local student records, so this report has no matching records.",
  "Letters Home by Roll Group": "Use the student and parent contact list to identify recipients. This demo does not send or print letters.",
  "Medical Data Summary": "Medical records are not available in the saved student profiles.",
  "New Students": "Admission dates are not stored locally. The current student list is shown without claiming a date range.",
  "Privacy Choices by Student": "Privacy preferences are not included in the current student record model.",
  "Roll Group Summary": "Counts are calculated from the saved class and section values.",
  "Student ID Cards": "Cards use the saved student profile information and can be printed from your browser.",
  "Student Enrolment Trends": "Enrollment counts are calculated from the saved class and section values.",
};

export default function StudentManagementView({
  title,
  group,
  students,
  onEdit,
  onAddStudent,
}: {
  title: string;
  group: "Profiles" | "Reports" | "Visualise";
  students: Student[];
  onEdit: (student: Student) => void;
  onAddStudent: () => void;
}) {
  const [search, setSearch] = useState("");
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [storageError, setStorageError] = useState("");
  const [pageSize, setPageSize] = useState(15);
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const initial: Record<string, string> = {};
    for (const student of students) {
      if (student.elective) {
        initial[student.id] = student.elective;
      }
    }
    setAssignments(initial);
  }, [students]);

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return students;
    return students.filter((student) =>
      `${student.name} ${student.admissionNo} ${student.erpId} ${student.username} ${student.className} ${student.section} ${student.fatherName} ${student.motherName}`
        .toLowerCase()
        .includes(term),
    );
  }, [students, search]);

  const pageCount = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const visiblePage = Math.min(page, pageCount);
  const visibleStudents = filteredStudents.slice((visiblePage - 1) * pageSize, visiblePage * pageSize);
  const firstEntry = filteredStudents.length === 0 ? 0 : (visiblePage - 1) * pageSize + 1;
  const lastEntry = Math.min(visiblePage * pageSize, filteredStudents.length);

  const saveAssignment = async (studentId: string, elective: string) => {
    const next = { ...assignments };
    if (elective) next[studentId] = elective;
    else delete next[studentId];
    setAssignments(next);

    try {
      const res = await fetch(`/api/students/${studentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ elective: elective || "" }),
      });
      if (!res.ok) throw new Error("Failed to save elective");
      setNotice("Elective assignment saved directly to PostgreSQL.");
      setStorageError("");
    } catch {
      setStorageError("Could not save the elective assignment to database.");
    }
  };

  const columns = useMemo(() => {
    if (group === "Profiles" && title === "Login Accounts") {
      return [
        { label: "Student", value: (student: Student) => student.name },
        { label: "Username", value: (student: Student) => student.username || "Not set" },
        { label: "Admission number", value: (student: Student) => student.admissionNo },
        { label: "Class", value: (student: Student) => student.className },
        { label: "Account status", value: () => "Local profile — no password stored" },
      ];
    }
    if (group === "Profiles") {
      return [
        { label: "Student", value: (student: Student) => student.name },
        { label: "Admission number", value: (student: Student) => student.admissionNo },
        { label: "ERP ID", value: (student: Student) => student.erpId },
        { label: "Username", value: (student: Student) => student.username || "Not set" },
        { label: "Class", value: (student: Student) => student.className },
        { label: "Section", value: (student: Student) => student.section },
        { label: "Phone", value: (student: Student) => student.phone || "Not recorded" },
        { label: "Email", value: (student: Student) => student.email || "Not recorded" },
        { label: "Father", value: (student: Student) => student.fatherName || "Not recorded" },
        { label: "Father phone", value: (student: Student) => student.fatherPhone || "Not recorded" },
        { label: "Mother", value: (student: Student) => student.motherName || "Not recorded" },
        { label: "Mother phone", value: (student: Student) => student.motherPhone || "Not recorded" },
        { label: "Mother email", value: (student: Student) => student.motherEmail || "Not recorded" },
      ];
    }
    return reportColumns[title] ?? [
      { label: "Student", value: (student: Student) => student.name },
      { label: "Class", value: (student: Student) => student.className },
    ];
  }, [group, title]);

  const groupedCounts = useMemo(() => {
    const counts = new Map<string, number>();
    students.forEach((student) => {
      const groupName = `${student.className} · Section ${student.section}`;
      counts.set(groupName, (counts.get(groupName) ?? 0) + 1);
    });
    return Array.from(counts.entries()).sort(([left], [right]) => left.localeCompare(right));
  }, [students]);

  const exportCsv = () => {
    const headers = columns.map((column) => column.label);
    const rows = filteredStudents.map((student) =>
      columns.map((column) => `"${column.value(student).replaceAll('"', '""')}"`).join(","),
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported ${filteredStudents.length} record${filteredStudents.length === 1 ? "" : "s"}.`);
  };

  const cards = title === "Student ID Cards";
  const summary = title === "Roll Group Summary" || title === "Student Enrolment Trends";
  const emptySource = title === "Left Students" || title === "Medical Data Summary";

  return (
    <section className={styles.view}>
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>{group === "Profiles" ? "Student profiles" : group === "Reports" ? "Student reports" : "Visualisation"}</p>
          <h2>{title}</h2>
          <p className={styles.description}>{reportNotes[title] ?? "Manage and review student records saved in this browser."}</p>
        </div>
        <div className={styles.actions}>
          {group === "Profiles" && <button className={styles.primaryButton} onClick={onAddStudent}>Add Student</button>}
          {group === "Profiles" && title === "Student to Elective Assignment" ? null : <button className={styles.secondaryButton} onClick={exportCsv}>Export CSV</button>}
          {cards && <button className={styles.secondaryButton} onClick={() => window.print()}>Print cards</button>}
        </div>
      </div>

      <div className={styles.metrics}>
        <article className={styles.metric}>
          <span>Student records</span>
          <strong>{students.length}</strong>
        </article>
        <article className={styles.metric}>
          <span>Classes</span>
          <strong>{new Set(students.map((student) => student.className)).size}</strong>
        </article>
        <article className={styles.metric}>
          <span>Academic year</span>
          <strong>{students[0]?.academicYear ?? "—"}</strong>
        </article>
      </div>

      {storageError && <p className={styles.warning} role="status">{storageError}</p>}

      {title === "Student to Elective Assignment" ? (
        <div className={styles.assignmentPanel}>
          <div className={styles.tableToolbar}>
            <span>{students.length} students</span>
            <label className={styles.search}>Search<input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
          </div>
          <div className={styles.tableScroll}>
            <table>
              <thead><tr><th>Student</th><th>Admission number</th><th>Class</th><th>Elective</th></tr></thead>
              <tbody>
                {visibleStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.name}</td><td>{student.admissionNo}</td><td>{student.className}</td>
                    <td>
                      <select aria-label={`Elective for ${student.name}`} value={assignments[student.id] ?? ""} onChange={(event) => saveAssignment(student.id, event.target.value)}>
                        <option value="">Not assigned</option>
                        {electives.map((elective) => <option key={elective}>{elective}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination first={firstEntry} last={lastEntry} total={filteredStudents.length} page={visiblePage} pages={pageCount} pageSize={pageSize} onPage={setPage} onPageSize={(size) => { setPageSize(size); setPage(1); }} />
        </div>
      ) : summary ? (
        <div className={styles.summaryPanel}>
          <div className={styles.summaryHeading}><h3>Students by roll group</h3><span>{students.length} total students</span></div>
          {groupedCounts.map(([groupName, count]) => (
            <div className={styles.barRow} key={groupName}>
              <span>{groupName}</span>
              <div className={styles.barTrack}><div className={styles.bar} style={{ width: `${students.length ? Math.max(4, (count / students.length) * 100) : 0}%` }} /></div>
              <strong>{count}</strong>
            </div>
          ))}
          {groupedCounts.length === 0 && <p className={styles.empty}>No student records are available.</p>}
        </div>
      ) : cards ? (
        <div className={styles.cards}>
          {filteredStudents.map((student) => (
            <article className={styles.idCard} key={student.id}>
              <div className={styles.cardBrand}>STUDENT ID</div>
              <strong>{student.name}</strong>
              <span>{student.className} · Section {student.section}</span>
              <span>Admission no. {student.admissionNo}</span>
              <span>{student.academicYear}</span>
            </article>
          ))}
          {filteredStudents.length === 0 && <p className={styles.empty}>No student records are available.</p>}
        </div>
      ) : (
        <>
          <div className={styles.tableToolbar}>
            <span>Showing {firstEntry} to {lastEntry} of {emptySource ? 0 : filteredStudents.length} entries</span>
            <div className={styles.tableTools}>
              <label className={styles.search}>Search<input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
              {group !== "Profiles" && <button className={styles.secondaryButton} onClick={() => window.print()}>Print report</button>}
            </div>
          </div>
          <div className={styles.tableScroll}>
            <table>
              <thead><tr>{columns.map((column) => <th key={column.label}>{column.label}</th>)}{group === "Profiles" && <th>Actions</th>}</tr></thead>
              <tbody>
                {!emptySource && visibleStudents.map((student) => (
                  <tr key={student.id}>
                    {columns.map((column) => <td key={column.label}>{column.value(student)}</td>)}
                    {group === "Profiles" && <td><button className={styles.textButton} onClick={() => onEdit(student)}>Edit</button></td>}
                  </tr>
                ))}
                {(emptySource || visibleStudents.length === 0) && (
                  <tr><td className={styles.empty} colSpan={columns.length + (group === "Profiles" ? 1 : 0)}>{emptySource ? "No data available for this report." : "No student profiles match your search."}</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {!emptySource && <Pagination first={firstEntry} last={lastEntry} total={filteredStudents.length} page={visiblePage} pages={pageCount} pageSize={pageSize} onPage={setPage} onPageSize={(size) => { setPageSize(size); setPage(1); }} />}
        </>
      )}

      {notice && <div className={styles.notice} role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss">×</button></div>}
    </section>
  );
}

function Pagination({
  first,
  last,
  total,
  page,
  pages,
  pageSize,
  onPage,
  onPageSize,
}: {
  first: number;
  last: number;
  total: number;
  page: number;
  pages: number;
  pageSize: number;
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
}) {
  return (
    <div className={styles.pagination}>
      <span>Showing {first} to {last} of {total} entries</span>
      <div>
        <label>Show <select value={pageSize} onChange={(event) => onPageSize(Number(event.target.value))}><option value={10}>10</option><option value={15}>15</option><option value={25}>25</option><option value={50}>50</option></select></label>
        <button disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
        <span>Page {page} of {pages}</span>
        <button disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}
