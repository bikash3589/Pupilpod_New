"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import LibraryNavigation from "./library-navigation";
import styles from "./page.module.css";

type Id = number;
type DateOnly = string;
type DateTimeISO = string;
type YesNo = "Y" | "N";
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
type EventType = "Decommission" | "Loss" | "Loan" | "Repair" | "Reserve" | "Other";
type EventStatus =
  | "Available"
  | "Decommissioned"
  | "Lost"
  | "On Loan"
  | "Repair"
  | "Reserved"
  | "Returned";
type ReturnAction = "Make Available" | "Decommission" | "Repair" | "Reserve";
type PhysicalCondition =
  | ""
  | "As New"
  | "Lightly Worn"
  | "Moderately Worn"
  | "Damaged"
  | "Unusable";
type ImageType = "" | "Link" | "File";
type OwnershipType = "School" | "Individual";

type LibraryTypeFieldDefinition = {
  name: string;
  description?: string;
  type: "Text" | "Textarea" | "Select" | "Date" | "Checkbox" | "Number";
  options?: string;
  default?: string | null;
  required: YesNo;
};

type LibraryType = {
  id: Id;
  name: string;
  active: YesNo;
  fields: LibraryTypeFieldDefinition[];
};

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
  imageType: ImageType;
  imageLocation: string;
  comment: string;
  spaceId: Id | null;
  locationDetail: string;
  ownershipType: OwnershipType;
  ownerPersonId: Id | null;
  departmentId: Id | null;
  replacement: YesNo;
  replacementCost: string | null;
  replacementSchoolYearId: Id | null;
  physicalCondition: PhysicalCondition;
  bookable: YesNo;
  borrowable: YesNo;
  status: ItemStatus;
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

type CatalogSearch = {
  q: string;
  typeId: string;
  spaceId: string;
  status: string;
  barcodeFrom: string;
  barcodeTo: string;
  customField: string;
  page: number;
  pageSize: number;
  sort: "name" | "accessionId" | "producer" | "status" | "createdAt";
  direction: "asc" | "desc";
};

type CatalogForm = {
  accessionId: string;
  typeId: string;
  name: string;
  producer: string;
  barcode: string;
  locationDetail: string;
  status: ItemStatus;
  borrowable: YesNo;
  bookable: YesNo;
  customFields: Record<string, string | number | boolean | null>;
};

const STORAGE_ITEMS = "library.catalog.items.v1";
const STORAGE_EVENTS = "library.catalog.events.v1";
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
const EVENT_STATUSES: EventStatus[] = [
  "Available",
  "Decommissioned",
  "Lost",
  "On Loan",
  "Repair",
  "Reserved",
  "Returned",
];
const TYPE_DEFINITIONS: LibraryType[] = [
  {
    id: 1,
    name: "Print Publication",
    active: "Y",
    fields: [
      { name: "Edition", type: "Text", required: "N" },
      {
        name: "Language",
        type: "Select",
        options: "English, Sinhala, Tamil",
        required: "N",
      },
    ],
  },
  {
    id: 2,
    name: "Digital Media",
    active: "Y",
    fields: [
      { name: "Format", type: "Select", options: "DVD, CD, USB", required: "Y" },
      { name: "Duration", type: "Number", required: "N" },
    ],
  },
];

const INITIAL_ITEMS: LibraryItem[] = [
  createSeedItem({
    id: 1,
    accessionId: "te01",
    name: "test",
    producer: "",
    locationDetail: "Main Library",
    status: "On Loan",
    customFields: { Edition: "", Language: "English" },
  }),
  createSeedItem({
    id: 2,
    accessionId: "1111",
    name: "International Maths Olympiad",
    producer: "Prasoon Kumar",
    locationDetail: "Main Library",
    status: "Available",
    customFields: { Edition: "2025", Language: "English" },
  }),
  createSeedItem({
    id: 3,
    accessionId: "1122",
    name: "High School English Grammar & Composition",
    producer: "Wren & Martin",
    locationDetail: "Room 2",
    status: "Available",
    customFields: { Edition: "New Edition", Language: "English" },
  }),
];

function createSeedItem(
  values: Pick<
    LibraryItem,
    | "id"
    | "accessionId"
    | "name"
    | "producer"
    | "locationDetail"
    | "status"
    | "customFields"
  >,
): LibraryItem {
  return {
    ...values,
    typeId: 1,
    author: values.producer || null,
    vendor: "",
    purchaseDate: null,
    arrivalDate: null,
    invoiceNumber: "",
    callNo: null,
    rackNo: null,
    barcode: values.accessionId,
    imageType: "",
    imageLocation: "",
    comment: "",
    spaceId: values.locationDetail === "Main Library" ? 1 : 2,
    ownershipType: "School",
    ownerPersonId: null,
    departmentId: null,
    replacement: "N",
    replacementCost: null,
    replacementSchoolYearId: null,
    physicalCondition: "Lightly Worn",
    bookable: "Y",
    borrowable: "Y",
    statusResponsiblePersonId: values.status === "On Loan" ? 2 : null,
    statusRecorderPersonId: 1,
    statusAt: "2026-09-20T09:00:00.000Z",
    returnExpected: values.status === "On Loan" ? "2026-10-12" : null,
    returnAction: null,
    returnActionPersonId: null,
    libraryBookType: "Print",
    department: "",
    price: "",
    semester: "",
    course: "",
    libraryType: "Print Publication",
    noOfCopies: "1",
    publisherPlaceYear: "",
    mediaType: null,
    bookCategory: null,
    billDate: null,
    createdByPersonId: 1,
    createdAt: "2026-09-20T09:00:00.000Z",
    updatedByPersonId: null,
    updatedAt: null,
  };
}

const INITIAL_EVENTS: LibraryItemEvent[] = [
  {
    id: 1,
    itemId: 1,
    type: "Loan",
    status: "On Loan",
    responsiblePersonId: 2,
    recordedOutByPersonId: 1,
    timestampOut: "2026-09-20T09:00:00.000Z",
    returnExpected: "2026-10-12",
    returnAction: "Make Available",
    returnActionPersonId: null,
    timestampReturn: null,
    recordedInByPersonId: null,
  },
];

const EMPTY_SEARCH: CatalogSearch = {
  q: "",
  typeId: "",
  spaceId: "",
  status: "",
  barcodeFrom: "",
  barcodeTo: "",
  customField: "",
  page: 1,
  pageSize: 100,
  sort: "accessionId",
  direction: "asc",
};

const EMPTY_FORM: CatalogForm = {
  accessionId: "",
  typeId: "1",
  name: "",
  producer: "",
  barcode: "",
  locationDetail: "",
  status: "Available",
  borrowable: "Y",
  bookable: "Y",
  customFields: {},
};

function isItemStatus(value: unknown): value is ItemStatus {
  return typeof value === "string" && ITEM_STATUSES.includes(value as ItemStatus);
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
    isItemStatus(item.status) &&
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
    EVENT_STATUSES.includes(event.status as EventStatus)
  );
}

function statusEventType(status: ItemStatus): EventType {
  if (status === "Lost") return "Loss";
  if (status === "Repair") return "Repair";
  if (status === "Reserved") return "Reserve";
  if (status === "Decommissioned" || status === "Discarded" || status === "Weeded Out") {
    return "Decommission";
  }
  return "Other";
}

function eventStatusForItem(status: ItemStatus): EventStatus {
  if (status === "Discarded" || status === "Weeded Out") return "Decommissioned";
  if (status === "In Use") return "Available";
  return status;
}

function createCatalogItem(form: CatalogForm, id: Id): LibraryItem {
  const now = new Date().toISOString();
  const type = TYPE_DEFINITIONS.find((entry) => entry.id === Number(form.typeId));
  return {
    ...createSeedItem({
      id,
      accessionId: form.accessionId.trim(),
      name: form.name.trim(),
      producer: form.producer.trim(),
      locationDetail: form.locationDetail.trim(),
      status: form.status,
      customFields: form.customFields,
    }),
    typeId: Number(form.typeId),
    author: form.producer.trim() || null,
    barcode: form.barcode.trim() || null,
    libraryType: type?.name ?? null,
    bookable: form.bookable,
    borrowable: form.borrowable,
    statusResponsiblePersonId: form.status === "On Loan" ? 2 : null,
    statusAt: now,
    createdAt: now,
  };
}

function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(`${value.slice(0, 10)}T12:00:00`));
}

export default function Home() {
  const [items, setItems] = useState<LibraryItem[]>(INITIAL_ITEMS);
  const [events, setEvents] = useState<LibraryItemEvent[]>(INITIAL_EVENTS);
  const [savedSearch, setSavedSearch] = useState(EMPTY_SEARCH);
  const [appliedSearch, setAppliedSearch] = useState(EMPTY_SEARCH);
  const [selectedIds, setSelectedIds] = useState<Id[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(false);
  const [notice, setNotice] = useState("");
  const [quickSearch, setQuickSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LibraryItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [statusTargetIds, setStatusTargetIds] = useState<Id[] | null>(null);
  const [nextStatus, setNextStatus] = useState<ItemStatus>("Available");
  const [detailItem, setDetailItem] = useState<LibraryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LibraryItem | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const storedItems = window.localStorage.getItem(STORAGE_ITEMS);
        const storedEvents = window.localStorage.getItem(STORAGE_EVENTS);
        const parsedItems: unknown = storedItems ? JSON.parse(storedItems) : INITIAL_ITEMS;
        const parsedEvents: unknown = storedEvents ? JSON.parse(storedEvents) : INITIAL_EVENTS;

        if (
          !Array.isArray(parsedItems) ||
          !parsedItems.every(isLibraryItem) ||
          !Array.isArray(parsedEvents) ||
          !parsedEvents.every(isLibraryEvent)
        ) {
          throw new Error("Saved catalog data has an unexpected format.");
        }

        setItems(parsedItems);
        setEvents(parsedEvents);
        setStorageAvailable(true);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unable to read saved catalog data.";
        setNotice(`${message} Saved data was left unchanged.`);
      } finally {
        setIsLoaded(true);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!isLoaded || !storageAvailable) return;
    try {
      window.localStorage.setItem(STORAGE_ITEMS, JSON.stringify(items));
      window.localStorage.setItem(STORAGE_EVENTS, JSON.stringify(events));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to save catalog data.";
      window.queueMicrotask(() =>
        setNotice(`Local storage could not save your changes: ${message}`),
      );
    }
  }, [events, isLoaded, items, storageAvailable]);

  const locations = useMemo(
    () => Array.from(new Set(items.map((item) => item.locationDetail).filter(Boolean))),
    [items],
  );
  const selectedType = TYPE_DEFINITIONS.find(
    (type) => type.id === Number(savedSearch.typeId),
  );

  const matchingItems = useMemo(() => {
    const query = appliedSearch.q.trim().toLowerCase();
    const quickQuery = quickSearch.trim().toLowerCase();
    return items
      .filter((item) => {
        const fields = [item.accessionId, item.name, item.producer, item.barcode ?? ""];
        if (query && !fields.some((value) => value.toLowerCase().includes(query))) return false;
        if (quickQuery && !fields.some((value) => value.toLowerCase().includes(quickQuery))) {
          return false;
        }
        if (appliedSearch.typeId && item.typeId !== Number(appliedSearch.typeId)) return false;
        if (
          appliedSearch.spaceId &&
          item.spaceId !== Number(appliedSearch.spaceId) &&
          item.locationDetail !== appliedSearch.spaceId
        ) {
          return false;
        }
        if (appliedSearch.status && item.status !== appliedSearch.status) return false;
        if (
          appliedSearch.barcodeFrom &&
          (!item.barcode || item.barcode < appliedSearch.barcodeFrom)
        ) {
          return false;
        }
        if (
          appliedSearch.barcodeTo &&
          (!item.barcode || item.barcode > appliedSearch.barcodeTo)
        ) {
          return false;
        }
        if (appliedSearch.customField) {
          const fieldQuery = appliedSearch.customField.trim().toLowerCase();
          const customValues = Object.values(item.customFields).map((value) =>
            String(value ?? "").toLowerCase(),
          );
          if (!customValues.some((value) => value.includes(fieldQuery))) return false;
        }
        return true;
      })
      .sort((left, right) => {
        const a = left[appliedSearch.sort];
        const b = right[appliedSearch.sort];
        const result = String(a ?? "").localeCompare(String(b ?? ""), undefined, {
          numeric: true,
          sensitivity: "base",
        });
        return appliedSearch.direction === "asc" ? result : -result;
      });
  }, [appliedSearch, items, quickSearch]);

  const pageCount = Math.max(1, Math.ceil(matchingItems.length / appliedSearch.pageSize));
  const currentPage = Math.min(appliedSearch.page, pageCount);
  const visibleItems = matchingItems.slice(
    (currentPage - 1) * appliedSearch.pageSize,
    currentPage * appliedSearch.pageSize,
  );
  const selectedAllVisible =
    visibleItems.length > 0 && visibleItems.every((item) => selectedIds.includes(item.id));
  const currentEvents = detailItem
    ? events
        .filter((event) => event.itemId === detailItem.id)
        .sort((a, b) => (b.timestampOut ?? "").localeCompare(a.timestampOut ?? ""))
    : [];

  function updateSearch(field: keyof CatalogSearch, value: string | number) {
    setSavedSearch((current) => ({ ...current, [field]: value, page: 1 }));
  }

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch({ ...savedSearch, page: 1 });
  }

  function clearSearch() {
    setSavedSearch(EMPTY_SEARCH);
    setAppliedSearch(EMPTY_SEARCH);
    setQuickSearch("");
  }

  function changeSort(sort: CatalogSearch["sort"]) {
    const direction: CatalogSearch["direction"] =
      appliedSearch.sort === sort && appliedSearch.direction === "asc" ? "desc" : "asc";
    const next = { ...appliedSearch, sort, direction, page: 1 };
    setAppliedSearch(next);
    setSavedSearch((current) => ({ ...current, sort, direction, page: 1 }));
  }

  function toggleItem(id: Id) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((selected) => selected !== id) : [...current, id],
    );
  }

  function toggleVisibleItems() {
    const visibleIds = visibleItems.map((item) => item.id);
    setSelectedIds((current) =>
      selectedAllVisible
        ? current.filter((id) => !visibleIds.includes(id))
        : Array.from(new Set([...current, ...visibleIds])),
    );
  }

  function openAddForm() {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setIsFormOpen(true);
  }

  function openEditForm(item: LibraryItem) {
    setEditingItem(item);
    setForm({
      accessionId: item.accessionId,
      typeId: String(item.typeId),
      name: item.name,
      producer: item.producer,
      barcode: item.barcode ?? "",
      locationDetail: item.locationDetail,
      status: item.status,
      borrowable: item.borrowable,
      bookable: item.bookable,
      customFields: { ...item.customFields },
    });
    setFormError("");
    setIsFormOpen(true);
  }

  function openDuplicateForm(item: LibraryItem) {
    setEditingItem(null);
    setForm({
      accessionId: "",
      typeId: String(item.typeId),
      name: item.name,
      producer: item.producer,
      barcode: "",
      locationDetail: item.locationDetail,
      status: "Available",
      borrowable: item.borrowable,
      bookable: item.bookable,
      customFields: { ...item.customFields },
    });
    setFormError("");
    setIsFormOpen(true);
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const accessionId = form.accessionId.trim();
    if (!accessionId || !form.name.trim()) {
      setFormError("Accession ID and name are required.");
      return;
    }
    const duplicateAccession = items.some(
      (item) =>
        item.accessionId.toLowerCase() === accessionId.toLowerCase() &&
        item.id !== editingItem?.id,
    );
    if (duplicateAccession) {
      setFormError("That accession ID is already in use.");
      return;
    }
    const type = TYPE_DEFINITIONS.find((entry) => entry.id === Number(form.typeId));
    const missingField = type?.fields.find(
      (field) =>
        field.required === "Y" &&
        String(form.customFields[field.name] ?? "").trim() === "",
    );
    if (missingField) {
      setFormError(`${missingField.name} is required for ${type?.name}.`);
      return;
    }

    if (editingItem) {
      const updated: LibraryItem = {
        ...createCatalogItem(form, editingItem.id),
        ...editingItem,
        typeId: Number(form.typeId),
        accessionId,
        name: form.name.trim(),
        producer: form.producer.trim(),
        author: form.producer.trim() || null,
        barcode: form.barcode.trim() || null,
        locationDetail: form.locationDetail.trim(),
        status: form.status,
        statusResponsiblePersonId: form.status === "On Loan" ? 2 : null,
        borrowable: form.borrowable,
        bookable: form.bookable,
        spaceId:
          items.find((item) => item.locationDetail === form.locationDetail.trim())?.spaceId ?? null,
        libraryType: type?.name ?? null,
        customFields: form.customFields,
        updatedByPersonId: 1,
        updatedAt: new Date().toISOString(),
      };
      setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      if (editingItem.status !== updated.status) {
        const now = new Date().toISOString();
        setEvents((current) => [
          {
            id: current.reduce((highest, event) => Math.max(highest, event.id), 0) + 1,
            itemId: updated.id,
            type: statusEventType(updated.status),
            status: eventStatusForItem(updated.status),
            responsiblePersonId: updated.statusResponsiblePersonId,
            recordedOutByPersonId: 1,
            timestampOut: now,
            returnExpected: updated.returnExpected,
            returnAction: null,
            returnActionPersonId: null,
            timestampReturn: null,
            recordedInByPersonId: null,
          },
          ...current,
        ]);
      }
      setNotice(`Updated catalog item ${updated.accessionId}.`);
    } else {
      const id = items.reduce((highest, item) => Math.max(highest, item.id), 0) + 1;
      const created = createCatalogItem(form, id);
      setItems((current) => [created, ...current]);
      setNotice(`Added catalog item ${created.accessionId}.`);
    }
    setAppliedSearch(EMPTY_SEARCH);
    setSavedSearch(EMPTY_SEARCH);
    setIsFormOpen(false);
  }

  function updateStatus() {
    const targets = statusTargetIds ?? selectedIds;
    if (targets.length === 0) return;
    const now = new Date().toISOString();
    setItems((current) =>
      current.map((item) =>
        targets.includes(item.id)
          ? {
              ...item,
              status: nextStatus,
              statusAt: now,
              statusResponsiblePersonId: null,
              statusRecorderPersonId: 1,
              updatedByPersonId: 1,
              updatedAt: now,
            }
          : item,
      ),
    );
    const affected = items.filter((item) => targets.includes(item.id));
    const newEvents = affected.map<LibraryItemEvent>((item, index) => ({
      id: events.reduce((highest, event) => Math.max(highest, event.id), 0) + index + 1,
      itemId: item.id,
      type: statusEventType(nextStatus),
      status: eventStatusForItem(nextStatus),
      responsiblePersonId: null,
      recordedOutByPersonId: 1,
      timestampOut: now,
      returnExpected: null,
      returnAction: null,
      returnActionPersonId: null,
      timestampReturn: null,
      recordedInByPersonId: null,
    }));
    setEvents((current) => [...newEvents, ...current]);
    setSelectedIds((current) => current.filter((id) => !targets.includes(id)));
    setNotice(`Updated status for ${targets.length} catalog item${targets.length === 1 ? "" : "s"}.`);
    setStatusTargetIds(null);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setItems((current) => current.filter((item) => item.id !== id));
    setEvents((current) => current.filter((event) => event.itemId !== id));
    setSelectedIds((current) => current.filter((selected) => selected !== id));
    setNotice(`Deleted catalog item ${deleteTarget.accessionId}.`);
    setDeleteTarget(null);
  }

  function renderTypeField(field: LibraryTypeFieldDefinition, value: string) {
    const fieldValue = String(form.customFields[field.name] ?? "");
    const onChange = (nextValue: string) =>
      setForm((current) => ({
        ...current,
        customFields: { ...current.customFields, [field.name]: nextValue },
      }));

    return (
      <label className={styles.formField} key={field.name}>
        <span>
          {field.name}
          {field.required === "Y" ? " *" : ""}
        </span>
        {field.type === "Select" ? (
          <select value={fieldValue} onChange={(event) => onChange(event.target.value)}>
            <option value="">Please Select</option>
            {(field.options ?? "").split(",").filter(Boolean).map((option) => (
              <option key={option.trim()} value={option.trim()}>
                {option.trim()}
              </option>
            ))}
          </select>
        ) : field.type === "Textarea" ? (
          <textarea value={fieldValue} onChange={(event) => onChange(event.target.value)} />
        ) : field.type === "Checkbox" ? (
          <input
            type="checkbox"
            checked={fieldValue === "true"}
            onChange={(event) => onChange(String(event.target.checked))}
          />
        ) : (
          <input
            type={field.type === "Date" ? "date" : field.type === "Number" ? "number" : "text"}
            value={value || fieldValue}
            onChange={(event) => onChange(event.target.value)}
          />
        )}
      </label>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <h1>Manage Catalog</h1>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <a href="#home">Home</a>
          <span>/</span>
          <a href="#learn">Learn</a>
          <span>/</span>
          <a href="#library">Library</a>
          <span>/</span>
          <span>Manage Catalog</span>
        </nav>
      </header>

      <section className={styles.workspace}>
        <LibraryNavigation />

        {notice && (
          <div className={styles.notice} role="status">
            <span>{notice}</span>
            <button type="button" aria-label="Dismiss message" onClick={() => setNotice("")}>
              ×
            </button>
          </div>
        )}

        <form className={styles.filterForm} onSubmit={applySearch}>
          <h2>Search &amp; Filter</h2>
          <div className={styles.filterGrid}>
            <label className={styles.filterField}>
              <span>ID/Name/Producer</span>
              <input
                value={savedSearch.q}
                onChange={(event) => updateSearch("q", event.target.value)}
                type="search"
              />
            </label>
            <label className={styles.filterField}>
              <span>Type</span>
              <select
                value={savedSearch.typeId}
                onChange={(event) => updateSearch("typeId", event.target.value)}
              >
                <option value="">Please Select</option>
                {TYPE_DEFINITIONS.filter((type) => type.active === "Y").map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.filterField}>
              <span>Location</span>
              <select
                value={savedSearch.spaceId}
                onChange={(event) => updateSearch("spaceId", event.target.value)}
              >
                <option value="">All Locations</option>
                {locations.map((location, index) => (
                  <option key={location} value={items.find((item) => item.locationDetail === location)?.spaceId ?? index}>
                    {location}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.filterField}>
              <span>Status</span>
              <select
                value={savedSearch.status}
                onChange={(event) => updateSearch("status", event.target.value)}
              >
                <option value="">All Statuses</option>
                {ITEM_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className={styles.secondaryFilters}>
            <label className={styles.filterField}>
              <span>Type-Specific Fields</span>
              <input
                value={savedSearch.customField}
                onChange={(event) => updateSearch("customField", event.target.value)}
                placeholder={selectedType ? selectedType.fields.map((field) => field.name).join(", ") : ""}
              />
            </label>
            <label className={styles.filterField}>
              <span>Barcode From</span>
              <input
                value={savedSearch.barcodeFrom}
                onChange={(event) => updateSearch("barcodeFrom", event.target.value)}
              />
            </label>
            <label className={styles.filterField}>
              <span>Barcode To</span>
              <input
                value={savedSearch.barcodeTo}
                onChange={(event) => updateSearch("barcodeTo", event.target.value)}
              />
            </label>
          </div>

          <div className={styles.filterActions}>
            <div className={styles.actionGroup}>
              <button className={styles.primaryButton} type="button" onClick={openAddForm}>
                Add <span className={styles.plusIcon}>+</span>
              </button>
              <button
                className={styles.primaryButton}
                type="button"
                disabled={selectedIds.length === 0}
                onClick={() => {
                  setStatusTargetIds(selectedIds);
                  setNextStatus("Available");
                }}
              >
                Update Status
              </button>
            </div>
            <div className={styles.searchActions}>
              <button className={styles.linkButton} type="button" onClick={clearSearch}>
                Clear Search
              </button>
              <button className={styles.primaryButton} type="submit">
                Go
              </button>
            </div>
          </div>
        </form>

        <section className={styles.results} aria-labelledby="view-heading">
          <div className={styles.resultsHeading}>
            <h2 id="view-heading">
              View <small>{matchingItems.length} record(s) in current view</small>
            </h2>
          </div>

          <div className={styles.tableControls}>
            <label className={styles.pageSizeControl}>
              <span>Show</span>
              <select
                value={appliedSearch.pageSize}
                onChange={(event) => {
                  const pageSize = Number(event.target.value);
                  setAppliedSearch((current) => ({ ...current, pageSize, page: 1 }));
                  setSavedSearch((current) => ({ ...current, pageSize, page: 1 }));
                }}
              >
                {[10, 25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <span>entries</span>
            </label>
            <label className={styles.quickSearch}>
              <span>Search:</span>
              <input
                value={quickSearch}
                onChange={(event) => {
                  setQuickSearch(event.target.value);
                  setAppliedSearch((current) => ({ ...current, page: 1 }));
                }}
              />
            </label>
          </div>

          <div className={styles.tableMeta}>
            <span>
              Showing {matchingItems.length === 0 ? 0 : (currentPage - 1) * appliedSearch.pageSize + 1} to{" "}
              {Math.min(currentPage * appliedSearch.pageSize, matchingItems.length)} of{" "}
              {matchingItems.length} entries
            </span>
            <div className={styles.pagination} aria-label="Table pages">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setAppliedSearch((current) => ({ ...current, page: currentPage - 1 }))}
              >
                Previous
              </button>
              <span className={styles.currentPage}>{currentPage}</span>
              <button
                type="button"
                disabled={currentPage >= pageCount}
                onClick={() => setAppliedSearch((current) => ({ ...current, page: currentPage + 1 }))}
              >
                Next
              </button>
            </div>
          </div>

          <div className={styles.tableScroller}>
            <table className={styles.catalogTable}>
              <thead>
                <tr>
                  <th className={styles.checkColumn}>
                    <input
                      aria-label="Select all visible catalog items"
                      type="checkbox"
                      checked={selectedAllVisible}
                      onChange={toggleVisibleItems}
                    />
                  </th>
                  <SortableHeader
                    label="School ID"
                    sublabel="Type"
                    active={appliedSearch.sort === "accessionId"}
                    direction={appliedSearch.direction}
                    onClick={() => changeSort("accessionId")}
                  />
                  <SortableHeader
                    label="Name"
                    sublabel="Producer"
                    active={appliedSearch.sort === "name"}
                    direction={appliedSearch.direction}
                    onClick={() => changeSort("name")}
                  />
                  <th>Location</th>
                  <th>
                    Ownership <small>User/Owner</small>
                  </th>
                  <SortableHeader
                    label="Status"
                    sublabel="Borrowable"
                    active={appliedSearch.sort === "status"}
                    direction={appliedSearch.direction}
                    onClick={() => changeSort("status")}
                  />
                  <th className={styles.actionsHeader}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item) => {
                  const itemType = TYPE_DEFINITIONS.find((type) => type.id === item.typeId);
                  return (
                    <tr key={item.id}>
                      <td className={styles.checkColumn}>
                        <input
                          aria-label={`Select ${item.accessionId}`}
                          type="checkbox"
                          checked={selectedIds.includes(item.id)}
                          onChange={() => toggleItem(item.id)}
                        />
                      </td>
                      <td>
                        <button
                          className={styles.accessionButton}
                          type="button"
                          onClick={() => setDetailItem(item)}
                        >
                          {item.accessionId}
                        </button>
                        <em>{itemType?.name ?? item.libraryType ?? "Uncategorized"}</em>
                      </td>
                      <td>
                        <strong>{item.name}</strong>
                        {item.producer && <em>{item.producer}</em>}
                      </td>
                      <td>{item.locationDetail || "—"}</td>
                      <td>
                        <span>{item.ownershipType}</span>
                        {item.ownerPersonId && <em>Person #{item.ownerPersonId}</em>}
                      </td>
                      <td>
                        <span className={`${styles.status} ${styles[`status${item.status.replaceAll(" ", "")}`] ?? ""}`}>
                          {item.status}
                        </span>
                        <em>{item.borrowable === "Y" ? "Yes" : "No"}</em>
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          <button
                            className={styles.iconButton}
                            type="button"
                            aria-label={`Edit ${item.accessionId}`}
                            title="Edit item"
                            onClick={() => openEditForm(item)}
                          >
                            <EditIcon />
                          </button>
                          <button
                            className={styles.iconButton}
                            type="button"
                            aria-label={`View details for ${item.accessionId}`}
                            title="View details and history"
                            onClick={() => setDetailItem(item)}
                          >
                            <PersonIcon />
                          </button>
                          <button
                            className={styles.iconButton}
                            type="button"
                            aria-label={`Delete ${item.accessionId}`}
                            title="Delete item"
                            onClick={() => setDeleteTarget(item)}
                          >
                            <TrashIcon />
                          </button>
                          <button
                            className={styles.iconButton}
                            type="button"
                            aria-label={`Duplicate ${item.accessionId}`}
                            title="Duplicate item"
                            onClick={() => openDuplicateForm(item)}
                          >
                            <CopyIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {visibleItems.length === 0 && (
                  <tr>
                    <td className={styles.emptyState} colSpan={7}>
                      {items.length === 0
                        ? "No catalog items yet. Use Add to create the first item."
                        : "No catalog items match the current filters."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </section>

      {isFormOpen && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsFormOpen(false);
        }}>
          <section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="form-title">
            <div className={styles.modalHeader}>
              <h2 id="form-title">{editingItem ? "Edit Catalog Item" : "Add Catalog Item"}</h2>
              <button type="button" className={styles.closeButton} onClick={() => setIsFormOpen(false)} aria-label="Close">
                ×
              </button>
            </div>
            <form onSubmit={submitForm}>
              <div className={styles.modalFields}>
                <label className={styles.formField}>
                  <span>Accession ID *</span>
                  <input
                    required
                    value={form.accessionId}
                    onChange={(event) => setForm((current) => ({ ...current, accessionId: event.target.value }))}
                  />
                </label>
                <label className={styles.formField}>
                  <span>Type *</span>
                  <select
                    value={form.typeId}
                    onChange={(event) => setForm((current) => ({
                      ...current,
                      typeId: event.target.value,
                      customFields: {},
                    }))}
                  >
                    {TYPE_DEFINITIONS.filter((type) => type.active === "Y").map((type) => (
                      <option key={type.id} value={type.id}>{type.name}</option>
                    ))}
                  </select>
                </label>
                <label className={styles.formField}>
                  <span>Name *</span>
                  <input
                    required
                    value={form.name}
                    onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  />
                </label>
                <label className={styles.formField}>
                  <span>Producer</span>
                  <input
                    value={form.producer}
                    onChange={(event) => setForm((current) => ({ ...current, producer: event.target.value }))}
                  />
                </label>
                <label className={styles.formField}>
                  <span>Barcode</span>
                  <input
                    value={form.barcode}
                    onChange={(event) => setForm((current) => ({ ...current, barcode: event.target.value }))}
                  />
                </label>
                <label className={styles.formField}>
                  <span>Location</span>
                  <input
                    value={form.locationDetail}
                    onChange={(event) => setForm((current) => ({ ...current, locationDetail: event.target.value }))}
                    list="library-locations"
                  />
                  <datalist id="library-locations">
                    {locations.map((location) => <option key={location} value={location} />)}
                  </datalist>
                </label>
                <label className={styles.formField}>
                  <span>Status</span>
                  <select
                    value={form.status}
                    onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as ItemStatus }))}
                  >
                    {ITEM_STATUSES.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </label>
                <label className={styles.formField}>
                  <span>Borrowable</span>
                  <select
                    value={form.borrowable}
                    onChange={(event) => setForm((current) => ({ ...current, borrowable: event.target.value as YesNo }))}
                  >
                    <option value="Y">Yes</option>
                    <option value="N">No</option>
                  </select>
                </label>
                <label className={styles.formField}>
                  <span>Bookable</span>
                  <select
                    value={form.bookable}
                    onChange={(event) => setForm((current) => ({ ...current, bookable: event.target.value as YesNo }))}
                  >
                    <option value="Y">Yes</option>
                    <option value="N">No</option>
                  </select>
                </label>
                {TYPE_DEFINITIONS.find((type) => type.id === Number(form.typeId))?.fields.map((field) =>
                  renderTypeField(field, String(form.customFields[field.name] ?? "")),
                )}
              </div>
              {formError && <p className={styles.formError} role="alert">{formError}</p>}
              <div className={styles.modalActions}>
                <button className={styles.secondaryButton} type="button" onClick={() => setIsFormOpen(false)}>
                  Cancel
                </button>
                <button className={styles.primaryButton} type="submit">
                  {editingItem ? "Save Changes" : "Add Item"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {statusTargetIds && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setStatusTargetIds(null);
        }}>
          <section className={styles.confirmDialog} role="dialog" aria-modal="true" aria-labelledby="status-title">
            <h2 id="status-title">Update Item Status</h2>
            <p>Choose a status for {statusTargetIds.length} selected item{statusTargetIds.length === 1 ? "" : "s"}.</p>
            <label className={styles.formField}>
              <span>New status</span>
              <select value={nextStatus} onChange={(event) => setNextStatus(event.target.value as ItemStatus)}>
                {ITEM_STATUSES.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <div className={styles.modalActions}>
              <button className={styles.secondaryButton} type="button" onClick={() => setStatusTargetIds(null)}>
                Cancel
              </button>
              <button className={styles.primaryButton} type="button" onClick={updateStatus}>
                Update Status
              </button>
            </div>
          </section>
        </div>
      )}

      {detailItem && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDetailItem(null);
        }}>
          <section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="detail-title">
            <div className={styles.modalHeader}>
              <h2 id="detail-title">{detailItem.name}</h2>
              <button type="button" className={styles.closeButton} onClick={() => setDetailItem(null)} aria-label="Close">
                ×
              </button>
            </div>
            <dl className={styles.detailGrid}>
              <dt>Accession ID</dt><dd>{detailItem.accessionId}</dd>
              <dt>Type</dt><dd>{TYPE_DEFINITIONS.find((type) => type.id === detailItem.typeId)?.name ?? "—"}</dd>
              <dt>Producer</dt><dd>{detailItem.producer || "—"}</dd>
              <dt>Barcode</dt><dd>{detailItem.barcode || "—"}</dd>
              <dt>Location</dt><dd>{detailItem.locationDetail || "—"}</dd>
              <dt>Status</dt><dd>{detailItem.status}</dd>
              <dt>Return expected</dt><dd>{formatDate(detailItem.returnExpected)}</dd>
            </dl>
            <h3 className={styles.historyHeading}>Status &amp; circulation history</h3>
            {currentEvents.length ? (
              <ul className={styles.eventList}>
                {currentEvents.map((event) => (
                  <li key={event.id}>
                    <strong>{event.status}</strong>
                    <span>{event.type} · {formatDate(event.timestampOut)}</span>
                    {event.returnExpected && <small>Due {formatDate(event.returnExpected)}</small>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.noHistory}>No history recorded for this item.</p>
            )}
            <div className={styles.modalActions}>
              <button className={styles.secondaryButton} type="button" onClick={() => setDetailItem(null)}>
                Close
              </button>
              <button
                className={styles.primaryButton}
                type="button"
                onClick={() => {
                  openEditForm(detailItem);
                  setDetailItem(null);
                }}
              >
                Edit Item
              </button>
            </div>
          </section>
        </div>
      )}

      {deleteTarget && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDeleteTarget(null);
        }}>
          <section className={styles.confirmDialog} role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <h2 id="delete-title">Delete catalog item?</h2>
            <p>
              This will remove <strong>{deleteTarget.accessionId}</strong> and its local status history.
              This action cannot be undone.
            </p>
            <div className={styles.modalActions}>
              <button className={styles.secondaryButton} type="button" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button className={styles.dangerButton} type="button" onClick={confirmDelete}>
                Delete Item
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function SortableHeader({
  label,
  sublabel,
  active,
  direction,
  onClick,
}: {
  label: string;
  sublabel?: string;
  active: boolean;
  direction: "asc" | "desc";
  onClick: () => void;
}) {
  return (
    <th>
      <button className={styles.sortButton} type="button" onClick={onClick}>
        <span>{label}{sublabel && <small>{sublabel}</small>}</span>
        <span className={`${styles.sortIndicator} ${active ? styles.sortActive : ""}`}>
          {active ? (direction === "asc" ? "▲" : "▼") : "↕"}
        </span>
      </button>
    </th>
  );
}

function EditIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.8 3.3 16.7 7.2M3.5 16.5l3.4-.7L16 6.7a1.8 1.8 0 0 0-2.6-2.6l-9.1 9.1-.8 3.3ZM2.5 2.5h15v15h-8" /></svg>;
}

function PersonIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.4" /><circle cx="10" cy="7.3" r="2.5" /><path d="M4.7 15.7c.8-2.2 2.6-3.3 5.3-3.3s4.5 1.1 5.3 3.3" /></svg>;
}

function TrashIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 5.5h13M7 5.5V3.3h6v2.2m-7.7 0 .8 11.2h7.8l.8-11.2M8.3 8.3v5.6m3.4-5.6v5.6" /></svg>;
}

function CopyIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="6.3" y="2.5" width="11" height="13" rx="1" /><path d="M3.2 5v12.2h10.2" /></svg>;
}
