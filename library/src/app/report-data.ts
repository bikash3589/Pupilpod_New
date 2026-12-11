export type CatalogReportItem = {
  id: number;
  typeId: number;
  accessionId: string;
  barcode: string | null;
  name: string;
  producer: string;
  author: string | null;
  locationDetail: string;
  ownershipType: "School" | "Individual";
  ownerPersonId: number | null;
  status: string;
  borrowable: "Y" | "N";
  purchaseDate: string | null;
  vendor: string;
  libraryType: string | null;
  libraryBookType: string | null;
};

export type LoanReportEvent = {
  id: number;
  itemId: number;
  type: string;
  status: string;
  responsiblePersonId: number | null;
  timestampOut: string | null;
  returnExpected: string | null;
  timestampReturn: string | null;
};

export type ReportPerson = {
  id: number;
  displayName: string;
  kind: "Student" | "Staff";
  admissionNo: string;
  email: string;
  classLabel: string;
  programId?: number;
  classId?: number;
  sectionId?: number;
  studentId?: string;
  currentEnrolment?: boolean;
};

const ITEMS_KEY = "library.catalog.items.v1";
const EVENTS_KEY = "library.catalog.events.v1";
const STUDENTS_KEY = "library.mock.students.v1";

const DEMO_ITEMS: CatalogReportItem[] = [
  {
    id: 1,
    typeId: 1,
    accessionId: "te01",
    barcode: "te01",
    name: "test",
    producer: "",
    author: null,
    locationDetail: "Main Library",
    ownershipType: "School",
    ownerPersonId: null,
    status: "On Loan",
    borrowable: "Y",
    purchaseDate: null,
    vendor: "",
    libraryType: "Print Publication",
    libraryBookType: "Print",
  },
  {
    id: 2,
    typeId: 1,
    accessionId: "1111",
    barcode: "1111",
    name: "International Maths Olympiad",
    producer: "Prasoon Kumar",
    author: "Prasoon Kumar",
    locationDetail: "Main Library",
    ownershipType: "School",
    ownerPersonId: null,
    status: "Available",
    borrowable: "Y",
    purchaseDate: null,
    vendor: "V&S Publishers",
    libraryType: "Print Publication",
    libraryBookType: "Print",
  },
  {
    id: 3,
    typeId: 1,
    accessionId: "1122",
    barcode: "1122",
    name: "High School English Grammar & Composition",
    producer: "Anand",
    author: "Anand",
    locationDetail: "Room 2",
    ownershipType: "School",
    ownerPersonId: null,
    status: "Available",
    borrowable: "Y",
    purchaseDate: null,
    vendor: "Unknown",
    libraryType: "Print Publication",
    libraryBookType: "Print",
  },
];

const DEMO_EVENTS: LoanReportEvent[] = [
  {
    id: 1,
    itemId: 1,
    type: "Loan",
    status: "On Loan",
    responsiblePersonId: 2,
    timestampOut: "2026-04-30T09:00:00.000Z",
    returnExpected: "2026-05-19",
    timestampReturn: null,
  },
];

export const DEMO_PEOPLE: ReportPerson[] = [
  {
    id: 2,
    displayName: "Anand",
    kind: "Student",
    admissionNo: "666",
    email: "anand@example.edu",
    classLabel: "CBSE Class 3 A",
    programId: 1,
    classId: 1,
    sectionId: 1,
    studentId: "STU-001",
    currentEnrolment: true,
  },
  {
    id: 3,
    displayName: "Prasoon Kumar",
    kind: "Student",
    admissionNo: "667",
    email: "prasoon@example.edu",
    classLabel: "CBSE Class 3 A",
    programId: 1,
    classId: 1,
    sectionId: 1,
    studentId: "STU-002",
    currentEnrolment: true,
  },
  {
    id: 4,
    displayName: "Aarav Sharma",
    kind: "Student",
    admissionNo: "668",
    email: "aarav@example.edu",
    classLabel: "CBSE Class 3 B",
    programId: 1,
    classId: 1,
    sectionId: 2,
    studentId: "STU-003",
    currentEnrolment: true,
  },
  {
    id: 5,
    displayName: "Maya Fernando",
    kind: "Student",
    admissionNo: "669",
    email: "maya@example.edu",
    classLabel: "CBSE Class 4 A",
    programId: 1,
    classId: 2,
    sectionId: 3,
    studentId: "STU-004",
    currentEnrolment: true,
  },
  {
    id: 6,
    displayName: "Sam Perera",
    kind: "Student",
    admissionNo: "670",
    email: "sam@example.edu",
    classLabel: "Secondary Class 9 A",
    programId: 2,
    classId: 3,
    sectionId: 4,
    studentId: "STU-005",
    currentEnrolment: true,
  },
  {
    id: 7,
    displayName: "Leah Silva",
    kind: "Student",
    admissionNo: "671",
    email: "leah@example.edu",
    classLabel: "Secondary Class 9 B",
    programId: 2,
    classId: 3,
    sectionId: 5,
    studentId: "STU-006",
    currentEnrolment: true,
  },
  {
    id: 8,
    displayName: "Noah Jayasuriya",
    kind: "Student",
    admissionNo: "672",
    email: "noah@example.edu",
    classLabel: "Secondary Class 10 A",
    programId: 2,
    classId: 4,
    sectionId: 6,
    studentId: "STU-007",
    currentEnrolment: true,
  },
  {
    id: 20,
    displayName: "Librarian",
    kind: "Staff",
    admissionNo: "EMP-020",
    email: "librarian@example.edu",
    classLabel: "Library",
  },
  {
    id: 21,
    displayName: "Library Assistant",
    kind: "Staff",
    admissionNo: "EMP-021",
    email: "assistant@example.edu",
    classLabel: "Library",
  },
];

function isCatalogItem(value: unknown): value is CatalogReportItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<CatalogReportItem>;
  return (
    typeof item.id === "number" &&
    typeof item.typeId === "number" &&
    typeof item.accessionId === "string" &&
    (typeof item.barcode === "string" || item.barcode === null) &&
    typeof item.name === "string" &&
    typeof item.producer === "string" &&
    (typeof item.author === "string" || item.author === null) &&
    typeof item.locationDetail === "string" &&
    (item.ownershipType === "School" || item.ownershipType === "Individual") &&
    (typeof item.ownerPersonId === "number" || item.ownerPersonId === null) &&
    typeof item.status === "string" &&
    (item.borrowable === "Y" || item.borrowable === "N") &&
    (typeof item.purchaseDate === "string" || item.purchaseDate === null) &&
    typeof item.vendor === "string" &&
    (typeof item.libraryType === "string" || item.libraryType === null) &&
    (typeof item.libraryBookType === "string" || item.libraryBookType === null)
  );
}

function isLoanEvent(value: unknown): value is LoanReportEvent {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Partial<LoanReportEvent>;
  return (
    typeof event.id === "number" &&
    typeof event.itemId === "number" &&
    typeof event.type === "string" &&
    typeof event.status === "string" &&
    (typeof event.responsiblePersonId === "number" || event.responsiblePersonId === null) &&
    (typeof event.timestampOut === "string" || event.timestampOut === null) &&
    (typeof event.returnExpected === "string" || event.returnExpected === null) &&
    (typeof event.timestampReturn === "string" || event.timestampReturn === null)
  );
}

export function readReportItems(): CatalogReportItem[] {
  const stored = window.localStorage.getItem(ITEMS_KEY);
  if (!stored) return DEMO_ITEMS;
  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isCatalogItem)) {
    throw new Error("Saved catalog data has an unexpected format.");
  }
  return parsed;
}

export function readReportEvents(): LoanReportEvent[] {
  const stored = window.localStorage.getItem(EVENTS_KEY);
  if (!stored) return DEMO_EVENTS;
  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isLoanEvent)) {
    throw new Error("Saved borrowing history has an unexpected format.");
  }
  return parsed;
}

export function readReportPeople(): ReportPerson[] {
  const stored = window.localStorage.getItem(STUDENTS_KEY);
  if (!stored) return DEMO_PEOPLE;
  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed)) throw new Error("Saved mock people have an unexpected format.");

  const students: ReportPerson[] = parsed.map((value): ReportPerson => {
    if (typeof value !== "object" || value === null) {
      throw new Error("Saved mock people have an unexpected format.");
    }
    const student = value as Record<string, unknown>;
    if (
      typeof student.id !== "number" ||
      typeof student.displayName !== "string" ||
      typeof student.studentId !== "string" ||
      typeof student.programId !== "number" ||
      typeof student.classId !== "number" ||
      typeof student.sectionId !== "number"
    ) {
      throw new Error("Saved mock student data has an unexpected format.");
    }
    const defaultPerson = DEMO_PEOPLE.find((person) => person.id === student.id);
    return {
      id: student.id,
      displayName: student.displayName,
      kind: "Student",
      admissionNo: defaultPerson?.admissionNo ?? student.studentId,
      email: defaultPerson?.email ?? "",
      classLabel: defaultPerson?.classLabel ?? `Program ${student.programId}, Class ${student.classId}`,
      programId: student.programId,
      classId: student.classId,
      sectionId: student.sectionId,
      studentId: student.studentId,
      currentEnrolment: defaultPerson?.currentEnrolment ?? true,
    };
  });
  return [...students, ...DEMO_PEOPLE.filter((person) => person.kind === "Staff")];
}

export function localSchoolDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatReportDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-GB").format(date);
}

export function exportCsv(filename: string, headers: string[], rows: string[][]): void {
  const escapeCell = (value: string) => {
    const safeValue = /^[=+\-@]/.test(value) ? `'${value}` : value;
    return `"${safeValue.replaceAll('"', '""')}"`;
  };
  const content = [headers, ...rows]
    .map((row) => row.map(escapeCell).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob([`\uFEFF${content}`], { type: "text/csv;charset=utf-8" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
