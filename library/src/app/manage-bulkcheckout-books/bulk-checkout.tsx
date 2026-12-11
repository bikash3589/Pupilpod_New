"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import styles from "../page.module.css";

type ItemStatus =
  | "Available"
  | "In Use"
  | "Decommissioned"
  | "Lost"
  | "On Loan"
  | "Repair"
  | "Reserved"
  | "Weeded Out"
  | "Discarded";
type DateOnly = string;
type DateTimeISO = string;
type YesNo = "Y" | "N";

type LibraryItem = {
  id: number;
  typeId: number;
  accessionId: string;
  name: string;
  producer: string;
  author: string | null;
  vendor: string;
  purchaseDate: DateOnly | null;
  arrivalDate: DateOnly | null;
  invoiceNumber: string;
  callNo: string | null;
  rackNo: string | null;
  barcode: string | null;
  imageType: "" | "Link" | "File";
  imageLocation: string;
  comment: string;
  spaceId: number | null;
  locationDetail: string;
  ownershipType: "School" | "Individual";
  ownerPersonId: number | null;
  departmentId: number | null;
  replacement: YesNo;
  replacementCost: string | null;
  replacementSchoolYearId: number | null;
  physicalCondition: string;
  bookable: YesNo;
  borrowable: YesNo;
  status: ItemStatus;
  statusResponsiblePersonId: number | null;
  statusRecorderPersonId: number | null;
  statusAt: DateTimeISO | null;
  returnExpected: DateOnly | null;
  returnAction: "Make Available" | "Decommission" | "Repair" | "Reserve" | null;
  returnActionPersonId: number | null;
  libraryBookType: string | null;
  department: string;
  price: string;
  semester: string;
  course: string;
  libraryType: string | null;
  librarySubType?: string | null;
  noOfCopies: string | null;
  publisherPlaceYear: string | null;
  mediaType: string | null;
  bookCategory: string | null;
  billDate: DateOnly | null;
  customFields: Record<string, string | number | boolean | null>;
  createdByPersonId: number;
  createdAt: DateTimeISO;
  updatedByPersonId: number | null;
  updatedAt: DateTimeISO | null;
};

type LibraryItemEvent = {
  id: number;
  itemId: number;
  type: "Decommission" | "Loss" | "Loan" | "Repair" | "Reserve" | "Other";
  status: "Available" | "Decommissioned" | "Lost" | "On Loan" | "Repair" | "Reserved" | "Returned";
  responsiblePersonId: number | null;
  recordedOutByPersonId: number | null;
  timestampOut: DateTimeISO | null;
  returnExpected: DateOnly | null;
  returnAction: "Make Available" | "Decommission" | "Repair" | "Reserve" | null;
  returnActionPersonId: number | null;
  timestampReturn: DateTimeISO | null;
  recordedInByPersonId: number | null;
};

type MockProgram = { id: number; name: string };
type MockClass = { id: number; programId: number; name: string };
type MockSection = { id: number; classId: number; name: string };
type MockStudent = {
  id: number;
  displayName: string;
  studentId: string;
  programId: number;
  classId: number;
  sectionId: number;
};

const ITEMS_KEY = "library.catalog.items.v1";
const EVENTS_KEY = "library.catalog.events.v1";
const STUDENTS_KEY = "library.mock.students.v1";

const PROGRAMS: MockProgram[] = [
  { id: 1, name: "Primary" },
  { id: 2, name: "Secondary" },
];

const CLASSES: MockClass[] = [
  { id: 1, programId: 1, name: "Class 3" },
  { id: 2, programId: 1, name: "Class 4" },
  { id: 3, programId: 2, name: "Class 9" },
  { id: 4, programId: 2, name: "Class 10" },
];

const SECTIONS: MockSection[] = [
  { id: 1, classId: 1, name: "A" },
  { id: 2, classId: 1, name: "B" },
  { id: 3, classId: 2, name: "A" },
  { id: 4, classId: 3, name: "A" },
  { id: 5, classId: 3, name: "B" },
  { id: 6, classId: 4, name: "A" },
];

const MOCK_STUDENTS: MockStudent[] = [
  { id: 2, displayName: "Anand", studentId: "STU-001", programId: 1, classId: 1, sectionId: 1 },
  {
    id: 3,
    displayName: "Prasoon Kumar",
    studentId: "STU-002",
    programId: 1,
    classId: 1,
    sectionId: 1,
  },
  {
    id: 4,
    displayName: "Aarav Sharma",
    studentId: "STU-003",
    programId: 1,
    classId: 1,
    sectionId: 2,
  },
  {
    id: 5,
    displayName: "Maya Fernando",
    studentId: "STU-004",
    programId: 1,
    classId: 2,
    sectionId: 3,
  },
  {
    id: 6,
    displayName: "Sam Perera",
    studentId: "STU-005",
    programId: 2,
    classId: 3,
    sectionId: 4,
  },
  {
    id: 7,
    displayName: "Leah Silva",
    studentId: "STU-006",
    programId: 2,
    classId: 3,
    sectionId: 5,
  },
  {
    id: 8,
    displayName: "Noah Jayasuriya",
    studentId: "STU-007",
    programId: 2,
    classId: 4,
    sectionId: 6,
  },
];

const ITEM_STATUSES: ItemStatus[] = [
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

const EMPTY_SELECTION = { programId: "", classId: "", sectionId: "" };

function createMockItem(
  id: number,
  accessionId: string,
  name: string,
  producer: string,
  locationDetail: string,
  status: ItemStatus,
): LibraryItem {
  const now = new Date().toISOString();
  return {
    id,
    typeId: 1,
    accessionId,
    name,
    producer,
    author: producer || null,
    vendor: "",
    purchaseDate: null,
    arrivalDate: null,
    invoiceNumber: "",
    callNo: null,
    rackNo: null,
    barcode: accessionId,
    imageType: "",
    imageLocation: "",
    comment: "",
    spaceId: 1,
    locationDetail,
    ownershipType: "School",
    ownerPersonId: null,
    departmentId: null,
    replacement: "N",
    replacementCost: null,
    replacementSchoolYearId: null,
    physicalCondition: "Lightly Worn",
    bookable: "Y",
    borrowable: "Y",
    status,
    statusResponsiblePersonId: status === "On Loan" ? 2 : null,
    statusRecorderPersonId: 1,
    statusAt: now,
    returnExpected: status === "On Loan" ? dateAfterDays(14) : null,
    returnAction: null,
    returnActionPersonId: null,
    libraryBookType: "Print",
    department: "",
    price: "",
    semester: "",
    course: "",
    libraryType: "Print Publication",
    librarySubType: null,
    noOfCopies: "1",
    publisherPlaceYear: "",
    mediaType: null,
    bookCategory: null,
    billDate: null,
    customFields: {},
    createdByPersonId: 1,
    createdAt: now,
    updatedByPersonId: null,
    updatedAt: null,
  };
}

function createMockItems(): LibraryItem[] {
  return [
    createMockItem(1, "te01", "test", "", "Main Library", "On Loan"),
    createMockItem(
      2,
      "1111",
      "International Maths Olympiad",
      "Prasoon Kumar",
      "Main Library",
      "Available",
    ),
    createMockItem(
      3,
      "1122",
      "High School English Grammar & Composition",
      "Wren & Martin",
      "Room 2",
      "Available",
    ),
  ];
}

function createMockEvents(): LibraryItemEvent[] {
  const now = new Date().toISOString();
  return [
    {
      id: 1,
      itemId: 1,
      type: "Loan",
      status: "On Loan",
      responsiblePersonId: 2,
      recordedOutByPersonId: 1,
      timestampOut: now,
      returnExpected: dateAfterDays(14),
      returnAction: "Make Available",
      returnActionPersonId: null,
      timestampReturn: null,
      recordedInByPersonId: null,
    },
  ];
}

function isLibraryItem(value: unknown): value is LibraryItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<LibraryItem>;
  return (
    typeof item.id === "number" &&
    typeof item.typeId === "number" &&
    typeof item.accessionId === "string" &&
    typeof item.name === "string" &&
    typeof item.producer === "string" &&
    typeof item.status === "string" &&
    ITEM_STATUSES.includes(item.status as ItemStatus) &&
    (item.borrowable === "Y" || item.borrowable === "N") &&
    typeof item.customFields === "object" &&
    item.customFields !== null
  );
}

function isLibraryEvent(value: unknown): value is LibraryItemEvent {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Partial<LibraryItemEvent>;
  return (
    typeof event.id === "number" &&
    typeof event.itemId === "number" &&
    typeof event.type === "string" &&
    typeof event.status === "string" &&
    (typeof event.timestampOut === "string" || event.timestampOut === null) &&
    (typeof event.timestampReturn === "string" || event.timestampReturn === null)
  );
}

function dateAfterDays(days: number): DateOnly {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function BulkCheckout() {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [events, setEvents] = useState<LibraryItemEvent[]>([]);
  const [students, setStudents] = useState<MockStudent[]>(MOCK_STUDENTS);
  const [selection, setSelection] = useState(EMPTY_SELECTION);
  const [appliedSelection, setAppliedSelection] = useState(EMPTY_SELECTION);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedItemIds, setSelectedItemIds] = useState<number[]>([]);
  const [dueDate, setDueDate] = useState(() => dateAfterDays(14));
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const savedItems = window.localStorage.getItem(ITEMS_KEY);
        const savedEvents = window.localStorage.getItem(EVENTS_KEY);
        const savedStudents = window.localStorage.getItem(STUDENTS_KEY);
        const seededDemoItems = savedItems === null;

        if (savedItems) {
          const parsedItems: unknown = JSON.parse(savedItems);
          if (!Array.isArray(parsedItems) || !parsedItems.every(isLibraryItem)) {
            throw new Error("Saved catalog data has an unexpected format.");
          }
          setItems(parsedItems);
        } else {
          const mockItems = createMockItems();
          window.localStorage.setItem(ITEMS_KEY, JSON.stringify(mockItems));
          setItems(mockItems);
        }
        if (savedEvents) {
          const parsedEvents: unknown = JSON.parse(savedEvents);
          if (!Array.isArray(parsedEvents) || !parsedEvents.every(isLibraryEvent)) {
            throw new Error("Saved circulation history has an unexpected format.");
          }
          setEvents(parsedEvents);
        } else {
          const initialEvents = seededDemoItems ? createMockEvents() : [];
          window.localStorage.setItem(EVENTS_KEY, JSON.stringify(initialEvents));
          setEvents(initialEvents);
        }
        if (savedStudents) {
          const parsedStudents: unknown = JSON.parse(savedStudents);
          if (
            !Array.isArray(parsedStudents) ||
            !parsedStudents.every(
              (student) =>
                typeof student === "object" &&
                student !== null &&
                typeof student.id === "number" &&
                typeof student.displayName === "string" &&
                typeof student.studentId === "string" &&
                typeof student.programId === "number" &&
                typeof student.classId === "number" &&
                typeof student.sectionId === "number",
            )
          ) {
            throw new Error("Saved mock student records have an unexpected format.");
          }
          setStudents(parsedStudents);
        } else {
          window.localStorage.setItem(STUDENTS_KEY, JSON.stringify(MOCK_STUDENTS));
        }
      } catch (error) {
        setLoadError(
          error instanceof Error ? error.message : "Unable to read saved checkout data.",
        );
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const availableClasses = useMemo(
    () => CLASSES.filter((entry) => String(entry.programId) === selection.programId),
    [selection.programId],
  );
  const availableSections = useMemo(
    () => SECTIONS.filter((entry) => String(entry.classId) === selection.classId),
    [selection.classId],
  );
  const roster = useMemo(
    () =>
      students.filter(
        (student) =>
          String(student.programId) === appliedSelection.programId &&
          String(student.classId) === appliedSelection.classId &&
          (!appliedSelection.sectionId ||
            String(student.sectionId) === appliedSelection.sectionId),
      ),
    [appliedSelection, students],
  );
  const availableItems = useMemo(
    () => items.filter((item) => item.status === "Available" && item.borrowable === "Y"),
    [items],
  );
  const borrower = roster.find((student) => String(student.id) === selectedStudentId) ?? null;

  function submitSelection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setLoadError("");
    if (!selection.programId || !selection.classId) {
      setLoadError("Select a Program and Class before continuing.");
      return;
    }
    setAppliedSelection(selection);
    setSelectedStudentId("");
    setSelectedItemIds([]);
    setNotice("");
  }

  function toggleItem(itemId: number) {
    setSelectedItemIds((current) =>
      current.includes(itemId)
        ? current.filter((selectedId) => selectedId !== itemId)
        : [...current, itemId],
    );
  }

  function submitCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setLoadError("");
    if (!borrower) {
      setLoadError("Select a student from the selected class.");
      return;
    }
    if (!selectedItemIds.length) {
      setLoadError("Select at least one available item to check out.");
      return;
    }
    if (!dueDate) {
      setLoadError("Select a return due date.");
      return;
    }

    try {
      const storedItems = window.localStorage.getItem(ITEMS_KEY);
      const storedEvents = window.localStorage.getItem(EVENTS_KEY);
      const latestItems: unknown = storedItems ? JSON.parse(storedItems) : items;
      const latestEvents: unknown = storedEvents ? JSON.parse(storedEvents) : events;
      if (!Array.isArray(latestItems) || !latestItems.every(isLibraryItem)) {
        throw new Error("Saved catalog data has an unexpected format.");
      }
      if (!Array.isArray(latestEvents) || !latestEvents.every(isLibraryEvent)) {
        throw new Error("Saved circulation history has an unexpected format.");
      }

      const currentItems = latestItems as LibraryItem[];
      const currentEvents = latestEvents as LibraryItemEvent[];
      const checkedOutItems = currentItems.filter((item) => selectedItemIds.includes(item.id));
      if (checkedOutItems.length !== selectedItemIds.length) {
        throw new Error("One or more selected items no longer exist. Refresh and try again.");
      }
      const unavailableItem = checkedOutItems.find(
        (item) => item.status !== "Available" || item.borrowable !== "Y",
      );
      if (unavailableItem) {
        throw new Error(
          `${unavailableItem.accessionId} is no longer available for checkout. No items were checked out.`,
        );
      }

      const now = new Date().toISOString();
      const nextItems = currentItems.map((item) =>
        selectedItemIds.includes(item.id)
          ? {
              ...item,
              status: "On Loan" as const,
              statusResponsiblePersonId: borrower.id,
              statusRecorderPersonId: 1,
              statusAt: now,
              returnExpected: dueDate,
              returnAction: "Make Available" as const,
              updatedByPersonId: 1,
              updatedAt: now,
            }
          : item,
      );
      const nextEventId = currentEvents.reduce(
        (highest, entry) => Math.max(highest, entry.id),
        0,
      );
      const nextEvents = [
        ...currentEvents,
        ...checkedOutItems.map<LibraryItemEvent>((item, index) => ({
          id: nextEventId + index + 1,
          itemId: item.id,
          type: "Loan",
          status: "On Loan",
          responsiblePersonId: borrower.id,
          recordedOutByPersonId: 1,
          timestampOut: now,
          returnExpected: dueDate,
          returnAction: "Make Available",
          returnActionPersonId: null,
          timestampReturn: null,
          recordedInByPersonId: null,
        })),
      ];

      window.localStorage.setItem(ITEMS_KEY, JSON.stringify(nextItems));
      try {
        window.localStorage.setItem(EVENTS_KEY, JSON.stringify(nextEvents));
      } catch (error) {
        if (storedItems === null) window.localStorage.removeItem(ITEMS_KEY);
        else window.localStorage.setItem(ITEMS_KEY, storedItems);
        throw error;
      }

      setItems(nextItems);
      setEvents(nextEvents);
      setSelectedItemIds([]);
      setNotice(
        `Checked out ${checkedOutItems.length} item${checkedOutItems.length === 1 ? "" : "s"} to ${borrower.displayName}.`,
      );
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to check out the selected items.");
    }
  }

  return (
    <div className={styles.bulkCheckoutPage}>
      <form className={styles.bulkCheckoutFilters} onSubmit={submitSelection}>
        <label className={styles.filterField}>
          <span>Program *</span>
          <select
            required
            value={selection.programId}
            onChange={(event) =>
              setSelection({
                programId: event.target.value,
                classId: "",
                sectionId: "",
              })
            }
          >
            <option value="">Select Program</option>
            {PROGRAMS.map((program) => (
              <option key={program.id} value={program.id}>
                {program.name}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.filterField}>
          <span>Class *</span>
          <select
            required
            disabled={!selection.programId}
            value={selection.classId}
            onChange={(event) =>
              setSelection((current) => ({
                ...current,
                classId: event.target.value,
                sectionId: "",
              }))
            }
          >
            <option value="">Select Class</option>
            {availableClasses.map((schoolClass) => (
              <option key={schoolClass.id} value={schoolClass.id}>
                {schoolClass.name}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.filterField}>
          <span>Section</span>
          <select
            disabled={!selection.classId}
            value={selection.sectionId}
            onChange={(event) =>
              setSelection((current) => ({ ...current, sectionId: event.target.value }))
            }
          >
            <option value="">Select Section</option>
            {availableSections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.name}
              </option>
            ))}
          </select>
        </label>
        <button className={styles.primaryButton} type="submit">
          Go
        </button>
      </form>

      {loadError && (
        <p className={styles.bulkCheckoutError} role="alert">
          {loadError}
        </p>
      )}
      {notice && (
        <p className={styles.bulkCheckoutSuccess} role="status">
          {notice}
        </p>
      )}

      {appliedSelection.classId && (
        <section className={styles.bulkCheckoutResults} aria-label="Bulk checkout">
          <h2>Bulk Checkout</h2>
          {roster.length ? (
            <form className={styles.bulkCheckoutForm} onSubmit={submitCheckout}>
              <label className={styles.filterField}>
                <span>Student *</span>
                <select
                  required
                  value={selectedStudentId}
                  onChange={(event) => setSelectedStudentId(event.target.value)}
                >
                  <option value="">Select Student</option>
                  {roster.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.displayName} ({student.studentId})
                    </option>
                  ))}
                </select>
              </label>
              <label className={styles.filterField}>
                <span>Return Due Date *</span>
                <input
                  required
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                />
              </label>

              <h3>Available Books</h3>
              {availableItems.length ? (
                <div className={styles.tableScroller}>
                  <table className={styles.bulkCheckoutTable}>
                    <thead>
                      <tr>
                        <th aria-label="Select" />
                        <th>ID</th>
                        <th>Name</th>
                        <th>Author/Producer</th>
                        <th>Type</th>
                        <th>Location</th>
                      </tr>
                    </thead>
                    <tbody>
                      {availableItems.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <input
                              type="checkbox"
                              aria-label={`Select ${item.name}`}
                              checked={selectedItemIds.includes(item.id)}
                              onChange={() => toggleItem(item.id)}
                            />
                          </td>
                          <td>{item.accessionId}</td>
                          <td>{item.name}</td>
                          <td>{item.author || item.producer || "—"}</td>
                          <td>{item.libraryType || item.libraryBookType || "—"}</td>
                          <td>{item.locationDetail || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className={styles.bulkCheckoutEmpty}>
                  No available, borrowable catalog items are currently stored in this browser.
                </p>
              )}

              <button
                className={styles.primaryButton}
                type="submit"
                disabled={!selectedItemIds.length || !availableItems.length}
              >
                Check Out Selected Books
              </button>
            </form>
          ) : (
            <p className={styles.bulkCheckoutEmpty}>
              No mock students are enrolled in the selected class and section.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
