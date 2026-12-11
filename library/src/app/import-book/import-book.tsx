"use client";

import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import styles from "../page.module.css";

type ImportField = {
  key: string;
  label: string;
  kind?: "date" | "boolean" | "status" | "ownership" | "imageType";
  customField?: boolean;
};

type StagedItem = {
  rowNumber: number;
  accessionId: string;
  values: Record<string, string>;
};

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const ITEMS_KEY = "library.catalog.items.v1";

const FIELDS: ImportField[] = [
  { key: "name", label: "Name" },
  { key: "id", label: "Id (Must be unique.)" },
  { key: "producer", label: "Author/Brand" },
  { key: "vendor", label: "Vendor" },
  { key: "purchaseDate", label: "Purchase Date", kind: "date" },
  { key: "arrivalDate", label: "Arrival Date", kind: "date" },
  { key: "invoiceNumber", label: "Invoice Number" },
  { key: "callNo", label: "Call Number" },
  { key: "rackNo", label: "Rack Number" },
  { key: "barcode", label: "Barcode" },
  { key: "imageType", label: "Image Type", kind: "imageType" },
  { key: "imageLocation", label: "Image Location" },
  { key: "comment", label: "Comments" },
  { key: "locationDetail", label: "Location" },
  { key: "ownershipType", label: "Ownership Type", kind: "ownership" },
  { key: "department", label: "Department" },
  { key: "replacement", label: "Replacement", kind: "boolean" },
  { key: "replacementCost", label: "Replacement Cost" },
  { key: "physicalCondition", label: "Physical Condition" },
  { key: "borrowable", label: "Borrowable", kind: "boolean" },
  { key: "bookable", label: "Bookable", kind: "boolean" },
  { key: "status", label: "Status", kind: "status" },
  { key: "returnExpected", label: "Return Expected", kind: "date" },
  { key: "libraryBookType", label: "Book Type" },
  { key: "price", label: "Price" },
  { key: "semester", label: "Semester" },
  { key: "course", label: "Course" },
  { key: "libraryType", label: "Type" },
  { key: "librarySubType", label: "Sub Type" },
  { key: "noOfCopies", label: "No Of Copies" },
  { key: "publisherPlaceYear", label: "Publisher/Place/Year" },
  { key: "mediaType", label: "Media Type" },
  { key: "bookCategory", label: "Category" },
  { key: "billDate", label: "Bill Date", kind: "date" },
  { key: "Edition", label: "Edition", customField: true },
  { key: "Language", label: "Language", customField: true },
  { key: "Format", label: "Format", customField: true },
  { key: "Duration", label: "Duration", customField: true },
];

const FIELD_BY_KEY = new Map(FIELDS.map((field) => [field.key, field]));

const STATUSES = [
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

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (inQuotes) {
      if (character === '"' && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') {
        inQuotes = false;
      } else {
        cell += character;
      }
    } else if (character === '"' && cell.length === 0) {
      inQuotes = true;
    } else if (character === ",") {
      row.push(cell);
      cell = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }

  if (inQuotes) throw new Error("The CSV contains an unclosed quoted value.");
  if (cell.length || row.length) {
    row.push(cell);
    if (row.some((value) => value.trim())) rows.push(row);
  }
  return rows;
}

function csvCell(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

function validateFieldValue(field: ImportField, value: string, rowNumber: number): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (field.kind === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `Row ${rowNumber}: ${field.label} must use YYYY-MM-DD format.`;
  }
  if (field.kind === "status" && !STATUSES.includes(trimmed)) {
    return `Row ${rowNumber}: ${field.label} is not a recognized catalog status.`;
  }
  if (
    field.kind === "boolean" &&
    !["Y", "N", "Yes", "No", "true", "false", "1", "0"].includes(trimmed)
  ) {
    return `Row ${rowNumber}: ${field.label} must be Y or N.`;
  }
  if (field.kind === "ownership" && !["School", "Individual"].includes(trimmed)) {
    return `Row ${rowNumber}: ${field.label} must be School or Individual.`;
  }
  if (field.kind === "imageType" && !["Link", "File"].includes(trimmed)) {
    return `Row ${rowNumber}: ${field.label} must be Link or File.`;
  }
  return null;
}

function normalizeYesNo(value: string | undefined, fallback: "Y" | "N"): "Y" | "N" {
  if (!value?.trim()) return fallback;
  return ["Y", "Yes", "true", "1"].includes(value.trim()) ? "Y" : "N";
}

function fieldValue(values: Record<string, string>, key: string): string | undefined {
  return values[key];
}

export default function ImportBook() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [selectedFields, setSelectedFields] = useState<string[]>(["name", "id", "producer"]);
  const [file, setFile] = useState<File | null>(null);
  const [stagedItems, setStagedItems] = useState<StagedItem[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [isReading, setIsReading] = useState(false);

  const selectedDefinitions = useMemo(
    () =>
      selectedFields
        .map((key) => FIELD_BY_KEY.get(key))
        .filter((field): field is ImportField => Boolean(field)),
    [selectedFields],
  );

  function downloadTemplate() {
    if (!selectedDefinitions.length) {
      setMessage("");
      setErrors(["Select at least one field to download a template."]);
      return;
    }
    const header = selectedDefinitions.map((field) => csvCell(`[${field.key}]`)).join(",");
    const content = `\uFEFF${header}\r\n`;
    const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "library-book-import-template.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    setFile(event.target.files?.[0] ?? null);
    setStagedItems([]);
    setErrors([]);
    setMessage("");
  }

  async function stageImport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors([]);
    setMessage("");
    setStagedItems([]);

    if (!selectedFields.includes("name") || !selectedFields.includes("id")) {
      setErrors(["Select both Name [name] and Id [id] before importing."]);
      return;
    }
    if (!file) {
      setErrors(["Choose a CSV file to import."]);
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setErrors(["The selected file exceeds the 25 MB size limit."]);
      return;
    }
    if (!file.name.toLocaleLowerCase().endsWith(".csv")) {
      setErrors(["Choose a CSV file."]);
      return;
    }

    setIsReading(true);
    try {
      const text = (await file.text()).replace(/^\uFEFF/, "");
      const rows = parseCsv(text);
      if (rows.length < 2) throw new Error("The CSV must include a header and at least one data row.");

      const expectedHeaders = selectedDefinitions.map((field) => `[${field.key}]`);
      const actualHeaders = rows[0].map((header) => header.trim());
      if (
        actualHeaders.length !== expectedHeaders.length ||
        actualHeaders.some((header, index) => header !== expectedHeaders[index])
      ) {
        throw new Error(`CSV headers must match the selected fields in order: ${expectedHeaders.join(", ")}`);
      }

      let existingIds = new Set<string>();
      const stored = window.localStorage.getItem(ITEMS_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (!Array.isArray(parsed)) throw new Error("Saved catalog data has an unexpected format.");
        existingIds = new Set(
          parsed
            .filter(
              (item): item is { accessionId: string } =>
                typeof item === "object" &&
                item !== null &&
                "accessionId" in item &&
                typeof item.accessionId === "string",
            )
            .map((item) => item.accessionId.toLocaleLowerCase()),
        );
      }

      const staged: StagedItem[] = [];
      const foundErrors: string[] = [];
      const seenIds = new Set<string>();

      for (const [index, cells] of rows.slice(1).entries()) {
        const rowNumber = index + 2;
        if (cells.length !== expectedHeaders.length) {
          foundErrors.push(`Row ${rowNumber}: expected ${expectedHeaders.length} columns but found ${cells.length}.`);
          continue;
        }

        const values = Object.fromEntries(
          selectedDefinitions.map((field, column) => [field.key, cells[column].trim()]),
        );
        const name = values.name?.trim();
        const accessionId = values.id?.trim();
        if (!name) foundErrors.push(`Row ${rowNumber}: Name is required.`);
        if (!accessionId) foundErrors.push(`Row ${rowNumber}: Id is required.`);
        if (accessionId) {
          const normalizedId = accessionId.toLocaleLowerCase();
          if (existingIds.has(normalizedId) || seenIds.has(normalizedId)) {
            foundErrors.push(`Row ${rowNumber}: Id "${accessionId}" is already in use.`);
          }
          seenIds.add(normalizedId);
        }
        for (const field of selectedDefinitions) {
          const validationError = validateFieldValue(field, values[field.key] ?? "", rowNumber);
          if (validationError) foundErrors.push(validationError);
        }
        staged.push({ rowNumber, accessionId, values });
      }

      if (foundErrors.length) {
        setErrors(foundErrors);
        return;
      }
      setStagedItems(staged);
      setMessage(`${staged.length} row${staged.length === 1 ? "" : "s"} validated. Review and import to the catalog.`);
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Unable to read the selected CSV file."]);
    } finally {
      setIsReading(false);
    }
  }

  function commitImport() {
    if (!stagedItems.length) return;

    try {
      const stored = window.localStorage.getItem(ITEMS_KEY);
      const currentItems: unknown = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(currentItems)) {
        throw new Error("Saved catalog data has an unexpected format.");
      }

      const existingIds = new Set(
        currentItems
          .filter(
            (item): item is { accessionId: string } =>
              typeof item === "object" &&
              item !== null &&
              "accessionId" in item &&
              typeof item.accessionId === "string",
          )
          .map((item) => item.accessionId.toLocaleLowerCase()),
      );
      if (stagedItems.some((item) => existingIds.has(item.accessionId.toLocaleLowerCase()))) {
        throw new Error("The catalog changed after validation. Validate the CSV again to check duplicate IDs.");
      }

      const now = new Date().toISOString();
      let nextId = currentItems.reduce<number>(
        (highest, item) =>
          typeof item === "object" &&
          item !== null &&
          "id" in item &&
          typeof item.id === "number"
            ? Math.max(highest, item.id)
            : highest,
        0,
      );
      const importedItems = stagedItems.map(({ accessionId, values }) => {
        nextId += 1;
        const typeName = values.libraryType?.trim() || "Print Publication";
        const typeId = typeName === "Digital Media" ? 2 : 1;
        const producer = values.producer?.trim() ?? "";
        const status = values.status?.trim() || "Available";
        const boolField = (key: string, fallback: "Y" | "N") =>
          normalizeYesNo(fieldValue(values, key), fallback);

        return {
          id: nextId,
          typeId,
          accessionId,
          name: values.name.trim(),
          producer,
          author: producer || null,
          vendor: values.vendor?.trim() ?? "",
          purchaseDate: values.purchaseDate?.trim() || null,
          arrivalDate: values.arrivalDate?.trim() || null,
          invoiceNumber: values.invoiceNumber?.trim() ?? "",
          callNo: values.callNo?.trim() || null,
          rackNo: values.rackNo?.trim() || null,
          barcode: values.barcode?.trim() || accessionId,
          imageType: (values.imageType?.trim() || "") as "" | "Link" | "File",
          imageLocation: values.imageLocation?.trim() ?? "",
          comment: values.comment?.trim() ?? "",
          spaceId: null,
          locationDetail: values.locationDetail?.trim() ?? "",
          ownershipType: (values.ownershipType?.trim() || "School") as "School" | "Individual",
          ownerPersonId: null,
          departmentId: null,
          replacement: boolField("replacement", "N"),
          replacementCost: values.replacementCost?.trim() || null,
          replacementSchoolYearId: null,
          physicalCondition: values.physicalCondition?.trim() || "",
          bookable: boolField("bookable", "Y"),
          borrowable: boolField("borrowable", "Y"),
          status,
          statusResponsiblePersonId: null,
          statusRecorderPersonId: 1,
          statusAt: now,
          returnExpected: values.returnExpected?.trim() || null,
          returnAction: null,
          returnActionPersonId: null,
          libraryBookType: values.libraryBookType?.trim() || "Print",
          department: values.department?.trim() ?? "",
          price: values.price?.trim() ?? "",
          semester: values.semester?.trim() ?? "",
          course: values.course?.trim() ?? "",
          libraryType: values.libraryType?.trim() || "Print Publication",
          librarySubType: values.librarySubType?.trim() || null,
          noOfCopies: values.noOfCopies?.trim() || "1",
          publisherPlaceYear: values.publisherPlaceYear?.trim() ?? "",
          mediaType: values.mediaType?.trim() || null,
          bookCategory: values.bookCategory?.trim() || null,
          billDate: values.billDate?.trim() || null,
          customFields: Object.fromEntries(
            selectedDefinitions
              .filter((field) => field.customField)
              .map((field) => [field.key, values[field.key] ?? ""]),
          ),
          createdByPersonId: 1,
          createdAt: now,
          updatedByPersonId: null,
          updatedAt: null,
        };
      });

      window.localStorage.setItem(ITEMS_KEY, JSON.stringify([...currentItems, ...importedItems]));
      setStagedItems([]);
      setFile(null);
      setErrors([]);
      setMessage(`${importedItems.length} catalog item${importedItems.length === 1 ? "" : "s"} imported successfully.`);
      if (fileInput.current) fileInput.current.value = "";
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Unable to import catalog items."]);
    }
  }

  return (
    <div className={styles.importBook}>
      <div className={styles.importNotice}>
        <p>Please make sure CSV headers match the bracketed values shown in the Field dropdown.</p>
        <p>Imported records are saved to this browser&apos;s catalog storage.</p>
      </div>

      <form className={styles.importForm} onSubmit={stageImport}>
        <div className={styles.importFormGrid}>
          <div className={styles.importFieldDescription}>
            <label htmlFor="import-fields">Field *</label>
            <span>Use Control, Command and/or Shift to select multiple.</span>
          </div>
          <select
            id="import-fields"
            className={styles.importFieldSelect}
            multiple
            required
            value={selectedFields}
            onChange={(event) =>
              setSelectedFields(
                Array.from(event.currentTarget.selectedOptions, (option) => option.value),
              )
            }
          >
            {FIELDS.map((field) => (
              <option key={field.key} value={field.key}>
                {field.label} [{field.key}]
              </option>
            ))}
          </select>

          <div className={styles.importFileDescription}>
            <label htmlFor="import-file">File *</label>
            <span>See Notes below for specification.</span>
          </div>
          <div className={styles.importFileInput}>
            <input
              ref={fileInput}
              id="import-file"
              type="file"
              accept=".csv,text/csv"
              required
              onChange={chooseFile}
            />
            <span>Maximum file size: 25MB</span>
            {file && <span className={styles.importSelectedFile}>{file.name}</span>}
            <button className={styles.primaryButton} type="submit" disabled={isReading}>
              {isReading ? "Reading CSV…" : "Submit"}
            </button>
          </div>
        </div>
        <p className={styles.importRequiredNote}>* denotes a required field</p>

        {errors.length > 0 && (
          <div className={styles.importErrors} role="alert">
            <strong>Import could not be completed:</strong>
            <ul>
              {errors.map((error, index) => (
                <li key={`${index}-${error}`}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {message && (
          <p className={styles.importSuccess} role="status">
            {message}
          </p>
        )}

        {stagedItems.length > 0 && (
          <section className={styles.importPreview} aria-label="CSV import preview">
            <h2>Preview ({stagedItems.length} records)</h2>
            <div className={styles.tableScroller}>
              <table className={styles.circulationTable}>
                <thead>
                  <tr>
                    <th>Row</th>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Producer</th>
                  </tr>
                </thead>
                <tbody>
                  {stagedItems.slice(0, 10).map((item) => (
                    <tr key={item.rowNumber}>
                      <td>{item.rowNumber}</td>
                      <td>{item.accessionId}</td>
                      <td>{item.values.name}</td>
                      <td>{item.values.producer || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {stagedItems.length > 10 && <p>Showing the first 10 rows.</p>}
            <button className={styles.primaryButton} type="button" onClick={commitImport}>
              Import {stagedItems.length} record{stagedItems.length === 1 ? "" : "s"}
            </button>
          </section>
        )}
      </form>

      <div className={styles.importTemplate}>
        <button className={styles.secondaryButton} type="button" onClick={downloadTemplate}>
          ↓ Download Template
        </button>
      </div>

      <section className={styles.importNotes}>
        <h2>Notes</h2>
        <ul>
          <li>Select the fields included in the CSV and download a matching template.</li>
          <li>Use the bracketed field keys as the CSV headers, in the same order as selected.</li>
          <li>Name and Id are required; each Id must be unique in the catalog and the import file.</li>
          <li>Dates must use YYYY-MM-DD format. The maximum file size is 25MB.</li>
          <li>Rows are validated and previewed before they are added to the catalog.</li>
        </ul>
      </section>
    </div>
  );
}
