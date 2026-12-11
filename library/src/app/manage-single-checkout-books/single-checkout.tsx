"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { readReportPeople, type ReportPerson } from "../report-data";
import styles from "../page.module.css";

type Id = number;
type DateOnly = string;
type DateTimeISO = string;
type YesNo = "Y" | "N";
type ReturnAction = "Make Available" | "Decommission" | "Repair" | "Reserve";
type EventType = "Decommission" | "Loss" | "Loan" | "Repair" | "Reserve" | "Other";
type EventStatus =
  | "Available"
  | "Decommissioned"
  | "Lost"
  | "On Loan"
  | "Repair"
  | "Reserved"
  | "Returned";

type LibraryItem = {
  id: Id;
  typeId: Id;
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
  spaceId: Id | null;
  locationDetail: string;
  ownershipType: "School" | "Individual";
  ownerPersonId: Id | null;
  departmentId: Id | null;
  replacement: YesNo;
  replacementCost: string | null;
  replacementSchoolYearId: Id | null;
  physicalCondition: string;
  bookable: YesNo;
  borrowable: YesNo;
  status: string;
  statusResponsiblePersonId: Id | null;
  statusRecorderPersonId: Id | null;
  statusAt: DateTimeISO | null;
  returnExpected: DateOnly | null;
  returnAction: ReturnAction | null;
  returnActionPersonId: Id | null;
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
  createdByPersonId: Id;
  createdAt: DateTimeISO;
  updatedByPersonId: Id | null;
  updatedAt: DateTimeISO | null;
};

type LibraryItemEvent = {
  id: Id;
  itemId: Id;
  type: EventType;
  status: EventStatus;
  responsiblePersonId: Id | null;
  recordedOutByPersonId: Id | null;
  timestampOut: DateTimeISO | null;
  returnExpected: DateOnly | null;
  returnAction: ReturnAction | null;
  returnActionPersonId: Id | null;
  timestampReturn: DateTimeISO | null;
  recordedInByPersonId: Id | null;
};

type CheckoutInput = {
  personId: Id;
  itemIds: Id[];
  dueDate: DateOnly;
  returnAction: ReturnAction;
  requestId: string;
};

const ITEMS_KEY = "library.catalog.items.v1";
const EVENTS_KEY = "library.catalog.events.v1";

function dateAfterDays(days: number): DateOnly {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function createMockItem(
  id: number,
  accessionId: string,
  name: string,
  producer: string,
  locationDetail: string,
  status: string,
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
      "Anand",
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
    (item.borrowable === "Y" || item.borrowable === "N") &&
    typeof item.customFields === "object" &&
    item.customFields !== null
  );
}

function isLibraryItemEvent(value: unknown): value is LibraryItemEvent {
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

function displayDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-GB").format(date);
}

export default function SingleCheckout() {
  const [people, setPeople] = useState<ReportPerson[]>([]);
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [events, setEvents] = useState<LibraryItemEvent[]>([]);
  const [identifier, setIdentifier] = useState("");
  const [borrower, setBorrower] = useState<ReportPerson | null>(null);
  const [selectedItemId, setSelectedItemId] = useState("");
  const [dueDate, setDueDate] = useState(() => dateAfterDays(14));
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        setPeople(readReportPeople());

        const savedItems = window.localStorage.getItem(ITEMS_KEY);
        let seededItems = false;
        let currentItems: LibraryItem[];
        if (savedItems) {
          const parsedItems: unknown = JSON.parse(savedItems);
          if (!Array.isArray(parsedItems) || !parsedItems.every(isLibraryItem)) {
            throw new Error("Saved catalog data has an unexpected format.");
          }
          currentItems = parsedItems;
        } else {
          currentItems = createMockItems();
          window.localStorage.setItem(ITEMS_KEY, JSON.stringify(currentItems));
          seededItems = true;
        }
        setItems(currentItems);

        const savedEvents = window.localStorage.getItem(EVENTS_KEY);
        if (savedEvents) {
          const parsedEvents: unknown = JSON.parse(savedEvents);
          if (!Array.isArray(parsedEvents) || !parsedEvents.every(isLibraryItemEvent)) {
            throw new Error("Saved borrowing history has an unexpected format.");
          }
          setEvents(parsedEvents);
        } else {
          const initialEvents = seededItems ? createMockEvents() : [];
          window.localStorage.setItem(EVENTS_KEY, JSON.stringify(initialEvents));
          setEvents(initialEvents);
        }
      } catch (error) {
        setLoadError(
          error instanceof Error ? error.message : "Unable to load checkout data.",
        );
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const availableItems = useMemo(
    () => items.filter((item) => item.status === "Available" && item.borrowable === "Y"),
    [items],
  );

  const activeLoans = useMemo(
    () =>
      borrower
        ? events
            .filter(
              (event) =>
                event.type === "Loan" &&
                event.responsiblePersonId === borrower.id &&
                event.timestampReturn === null,
            )
            .map((event) => ({
              event,
              item: items.find((item) => item.id === event.itemId),
            }))
        : [],
    [borrower, events, items],
  );

  function lookupBorrower(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoadError("");
    setNotice("");
    setBorrower(null);
    setSelectedItemId("");

    const query = identifier.trim().toLocaleLowerCase();
    if (!query) {
      setLoadError("Enter a student or staff ID.");
      return;
    }
    const matchedPerson = people.find(
      (person) =>
        person.admissionNo.toLocaleLowerCase() === query ||
        person.studentId?.toLocaleLowerCase() === query,
    );
    if (!matchedPerson) {
      setLoadError("No student or staff member was found with that ID.");
      return;
    }
    setBorrower(matchedPerson);
  }

  function checkoutItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoadError("");
    setNotice("");
    if (!borrower) {
      setLoadError("Look up a student or staff member before checking out an item.");
      return;
    }

    const itemId = Number(selectedItemId);
    const checkoutInput: CheckoutInput = {
      personId: borrower.id,
      itemIds: [itemId],
      dueDate,
      returnAction: "Make Available",
      requestId: globalThis.crypto.randomUUID(),
    };
    if (!Number.isSafeInteger(checkoutInput.personId) || !checkoutInput.itemIds.length) {
      setLoadError("Select a borrower and an item before checking out.");
      return;
    }

    try {
      const storedItems = window.localStorage.getItem(ITEMS_KEY);
      const storedEvents = window.localStorage.getItem(EVENTS_KEY);
      const currentItems: unknown = storedItems ? JSON.parse(storedItems) : items;
      const currentEvents: unknown = storedEvents ? JSON.parse(storedEvents) : events;
      if (!Array.isArray(currentItems) || !currentItems.every(isLibraryItem)) {
        throw new Error("Saved catalog data has an unexpected format.");
      }
      if (!Array.isArray(currentEvents) || !currentEvents.every(isLibraryItemEvent)) {
        throw new Error("Saved borrowing history has an unexpected format.");
      }
      const target = currentItems.find((item) => item.id === checkoutInput.itemIds[0]);
      if (!target) throw new Error("The selected catalog item no longer exists.");
      if (target.status !== "Available" || target.borrowable !== "Y") {
        throw new Error("The selected item is no longer available for checkout.");
      }

      const now = new Date().toISOString();
      const nextItems = currentItems.map((item) =>
        item.id === target.id
          ? {
              ...item,
              status: "On Loan",
              statusResponsiblePersonId: checkoutInput.personId,
              statusRecorderPersonId: 1,
              statusAt: now,
              returnExpected: checkoutInput.dueDate,
              returnAction: checkoutInput.returnAction,
              updatedByPersonId: 1,
              updatedAt: now,
            }
          : item,
      );
      const eventId =
        currentEvents.reduce((highest, current) => Math.max(highest, current.id), 0) + 1;
      const nextEvent: LibraryItemEvent = {
        id: eventId,
        itemId: target.id,
        type: "Loan",
        status: "On Loan",
        responsiblePersonId: checkoutInput.personId,
        recordedOutByPersonId: 1,
        timestampOut: now,
        returnExpected: checkoutInput.dueDate,
        returnAction: checkoutInput.returnAction,
        returnActionPersonId: null,
        timestampReturn: null,
        recordedInByPersonId: null,
      };
      const nextEvents = [...currentEvents, nextEvent];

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
      setSelectedItemId("");
      setNotice(`${target.accessionId} was checked out to ${borrower.displayName}.`);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to check out the selected item.");
    }
  }

  function returnItem(eventId: number) {
    if (!window.confirm("Mark this item as returned?")) return;
    const now = new Date().toISOString();
    try {
      const storedItems = window.localStorage.getItem(ITEMS_KEY);
      const storedEvents = window.localStorage.getItem(EVENTS_KEY);
      const currentItems: unknown = storedItems ? JSON.parse(storedItems) : items;
      const currentEvents: unknown = storedEvents ? JSON.parse(storedEvents) : events;
      if (!Array.isArray(currentItems) || !currentItems.every(isLibraryItem)) {
        throw new Error("Saved catalog data has an unexpected format.");
      }
      if (!Array.isArray(currentEvents) || !currentEvents.every(isLibraryItemEvent)) {
        throw new Error("Saved borrowing history has an unexpected format.");
      }
      const activeEvent = currentEvents.find(
        (entry) => entry.id === eventId && entry.timestampReturn === null,
      );
      if (!activeEvent) throw new Error("This loan is no longer active.");
      const nextItems = currentItems.map((item) =>
        item.id === activeEvent.itemId
          ? {
              ...item,
              status: "Available",
              statusResponsiblePersonId: null,
              returnExpected: null,
              returnAction: null,
              updatedAt: now,
            }
          : item,
      );
      const nextEvents = currentEvents.map((entry) =>
        entry.id === eventId
          ? {
              ...entry,
              status: "Returned" as const,
              timestampReturn: now,
              recordedInByPersonId: 1,
            }
          : entry,
      );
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
      setNotice("Item returned successfully.");
      setLoadError("");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to return the selected item.");
    }
  }

  return (
    <div className={styles.singleCheckoutPage}>
      <form className={styles.singleCheckoutLookup} onSubmit={lookupBorrower}>
        <label htmlFor="single-checkout-person-id">ID *</label>
        <input
          id="single-checkout-person-id"
          required
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          placeholder="Put Student or Staff ID"
        />
        <button className={styles.primaryButton} type="submit">
          Go
        </button>
      </form>

      {loadError && (
        <p className={styles.singleCheckoutError} role="alert">
          {loadError}
        </p>
      )}
      {notice && (
        <p className={styles.singleCheckoutSuccess} role="status">
          {notice}
        </p>
      )}

      {borrower && (
        <section className={styles.singleCheckoutDetails} aria-label="Single checkout">
          <div className={styles.singleCheckoutBorrower}>
            <h2>{borrower.displayName}</h2>
            <span>
              {borrower.kind} · ID {borrower.admissionNo}
              {borrower.classLabel ? ` · ${borrower.classLabel}` : ""}
            </span>
          </div>

          <form className={styles.singleCheckoutForm} onSubmit={checkoutItem}>
            <label className={styles.filterField}>
              <span>Available Item *</span>
              <select
                required
                value={selectedItemId}
                onChange={(event) => setSelectedItemId(event.target.value)}
              >
                <option value="">Select an available item</option>
                {availableItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.accessionId} — {item.name} ({item.libraryType || item.libraryBookType || "Uncategorized"})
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
            <button className={styles.primaryButton} type="submit" disabled={!selectedItemId}>
              Check Out
            </button>
          </form>

          {!availableItems.length && (
            <p className={styles.singleCheckoutEmpty}>
              No available, borrowable catalog items are currently stored in this browser.
            </p>
          )}

          <section className={styles.singleCheckoutLoans} aria-labelledby="active-loans-heading">
            <h3 id="active-loans-heading">Current Loans</h3>
            {activeLoans.length ? (
              <div className={styles.tableScroller}>
                <table className={styles.bulkCheckoutTable}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Due Date</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeLoans.map(({ event: loan, item }) => (
                      <tr key={loan.id}>
                        <td>{item?.accessionId ?? "—"}</td>
                        <td>{item?.name ?? "Catalog item unavailable"}</td>
                        <td>{displayDate(loan.returnExpected)}</td>
                        <td>{loan.status}</td>
                        <td>
                          <button
                            className={styles.singleCheckoutReturn}
                            type="button"
                            onClick={() => returnItem(loan.id)}
                          >
                            Return
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className={styles.singleCheckoutEmpty}>This person has no current loans.</p>
            )}
          </section>
        </section>
      )}
    </div>
  );
}
