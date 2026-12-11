# Library Module - PHP to Next.js Migration and Implementation Plan

**Source of truth:** the legacy screens and handlers in `modules/Library`, the library gateway in `src/Domain/Library/LibraryGateway.php`, and the schema snapshots `pupilpod_table_structure.sql` and `pupilsight.sql`.

**Target:** Next.js App Router, TypeScript, the application's existing authentication/authorization and school master data, a typed server-side data layer, and the current MySQL database.

**Status:** implementation specification; this repository does not currently contain a Next.js Library application. Route and API paths below are proposed contracts, not existing endpoints.

**Schema warning:** the two checked-in SQL snapshots are not identical and neither provides definitions for every table used by the PHP module. Confirm the live production DDL before generating migrations or running a data conversion. Do not drop, rename, or normalize legacy columns until this comparison is complete.

---

## 1. Goal and Scope

Replace the PHP Library module with a role-aware Next.js module while retaining catalog management, search and discovery, lending, return and renewal, circulation history, memberships, wishlists, stock checks, numbering series, reporting, imports, exports, and Library settings. Reuse the existing person, enrolment, school-year, program, department, room/space, and permission systems; do not create parallel copies of those master-data domains.

The client renders the permitted actions and collects filters and form values. The server remains authoritative for user identity, role/school scope, ownership, item availability, loan transitions, permissions, file validation, and reporting scope. Never treat hidden controls, URL parameters, student IDs, or submitted role IDs as authorization.

### Migration outcomes

- Preserve a unique accession/item ID and barcode per physical item.
- Preserve configured type-specific catalog fields and their required/value/option definitions.
- Preserve both current item status and the full event history.
- Make checkout, return, renewal, and bulk operations transactional and race-safe.
- Keep staff, student, and parent experiences scoped to their permitted records.
- Preserve report filters and result meaning, and provide predictable CSV download behavior.
- Keep audit actor/timestamps and return disposition for every relevant state change.
- Explicitly identify and resolve schema differences before writing data or deploying.

---

## 2. Existing Legacy Surfaces and Feature Inventory

The active feature families below are all present under `modules/Library`. Files ending in `Process.php` or `_process.php` are PHP form handlers today; they become protected server actions or API operations, not client-side database calls. The old `library_manage_catalog-old*.php`, `library_manage_catalog_add-new.php`, `library_manage_catalog_addProcess-new.php`, `library_manage_catalog_edit-new.php`, `library_manage_catalog_editProcess-new.php`, and `report_studentBorrowingRecord-old.php` are legacy/alternate versions; inspect the live menu and installed tenant before deciding whether any version-specific behavior is still in use. The migration must retain the currently deployed behavior, not every obsolete implementation branch.

| Feature family | Existing PHP surface | Next.js capability |
|---|---|---|
| Catalog list and maintenance | `library_manage_catalog.php`, `library_manage_catalog_new.php`, `library_manage_catalog_add.php`, `library_manage_catalog_addProcess.php`, `library_manage_catalog_edit.php`, `library_manage_catalog_editProcess.php`, `library_manage_catalog_delete.php`, `library_manage_catalog_deleteProcess.php`, `library_manage_catalog_duplicate.php`, `library_manage_catalog_duplicateProcess.php`, `library_manage_catalog_idCheckAjax.php`, `library_manage_catalog_fields_ajax.php` | Search/filter/paginate; add/edit/delete/duplicate; unique accession validation; dynamic type fields; preserve filters on navigation. |
| Catalog exports | `library_manage_catalog_for_export.php`, `library_manage_catalog_for_export_new.php` | Download the filtered catalog in CSV/XLSX as supported by the replacement application; keep export columns and field serialization documented. |
| Catalog types and library setup | `library_manage.php`, `library_manage_add.php`, `library_manage_addProcess.php`, `library_manage_edit.php`, `library_manage_editProcess.php`, `library_manage_delete.php`, `library_manage_deleteProcess.php`, `library_manage_catalog_add.php` | Manage library records/settings and active/inactive catalog types, including configured type-specific fields. Resolve exact deployed settings-table schema before porting. |
| Search and browse | `library_browse.php`, `book_search.php` | Public-to-authorized-user discovery with title, author/producer, category/collection, accession/barcode and tenant-used classification filters; show monthly top five and newest titles where enabled. |
| Lending/circulation | `library_lending.php`, `library_lending_item.php`, `library_lending_item_edit.php`, `library_lending_item_editProcess.php`, `library_lending_item_renew.php`, `library_lending_item_renewProcess.php`, `library_lending_item_return.php`, `library_lending_item_returnProcess.php`, `library_lending_item_signout.php`, `library_lending_item_signoutProcess.php`, `library_single_checkout.php`, `library_single_checkout_process.php`, `library_bulk_checkout.php`, `library_bulk_checkout_process.php`, `update_book_status.php` | Filter items by accession/name/producer, type, space, category, department, classification and status; view/edit a loan; sign out, renew, return, apply return action, single/batch checkout and status updates. |
| Student/parent checkout view | `student_library_details.php`, `app/student_library_details.php` | Show a user's/authorized child's current loans and borrowing history. Avoid exposing another student's record by changing the submitted ID. |
| Membership/assignment | `assign_library_membership.php`, `assign_library_add.php`, `assign_library_add_process.php` | Assign a person/student to a library and academic year; list current membership; prevent duplicate active assignment. Verify target's exact library and assignment schema. |
| Wishlist | `library_wishlist.php`, `library_wishlist_report.php` | Student/parent wishlist; parent selects only linked children; authorized staff report/filter and manage wishlist entries. |
| Stock checking | `stock_checking_manage.php`, `stock_checking_manage_add.php`, `stock_checking_manage_addProcess.php`, `stock_checking_manage_edit.php`, `stock_checking_manage_editProcess.php`, `stock_checking_manage_delete.php`, `stock_checking_manage_deleteProcess.php`, `stock_checking_book_scanning.php`, `stock_checking_report.php` | Create/edit/delete a stock-check exercise, scoped to academic year/program/classes/date window/status; scan or enter item barcode/accession; view expected/scanned/missing/extra results and report. |
| Number series | `library_series_manage.php`, `library_series_manage_add.php`, `library_series_manage_addProcess.php`, `library_series_manage_edit.php`, `library_series_manage_editProcess.php`, `library_series_manage_delete.php`, `library_series_manage_deleteProcess.php` | Configure year-scoped series name, format, description and ordered number/character format parts; prevent duplicate series name within year and unsafe deletion when in use. |
| Reports and overdue processes | `report_catalogSummary.php`, `report_catalogSummaryExport.php`, `report_catalogSummaryExportContents.php`, `report_studentBorrowingRecord.php`, `report_viewOverdueItems.php`, `book_defaulters_list.php`, `library_collection_report.php`, `library_wishlist_report.php`, `cli/library_overdueNotification.php` | Catalog summary, detailed catalog export, student borrowing record, overdue/defaulter lists, collection report, wishlist report, and scheduled overdue notifications. |
| Shared module behavior | `moduleFunctions.php`, `modules/Library/js/module.js`, `modules/Library/css/module.css`, `LibraryGateway.php` | Port shared validators, calculations, configurable-field handling and query behavior into typed server services; replace legacy script interactions with shared accessible UI components. |
| School configuration | `modules/School Admin/librarySettings.php`, `modules/School Admin/librarySettingsProcess.php` | Preserve the library browse presentation settings (`browseBGColor`, `browseBGImage`) and any additional active Library settings discovered in the live configuration. Keep this page under School Admin permission scope. |

### Tenant-specific behavior to make configurable

Legacy code branches on host/domain names to expose fields and options. Observed optional values include book category `Gift | Incentives | Purchased | Donated`, library classification `Junior | Senior` or `PG | DEGREE`, department, semester, course, and rack/call-number fields. Do not copy host-name substring checks to Next.js. Determine which schools use each option, move them to tenant/library configuration or a managed option set, and retain the fields for imported historical records.

---

## 3. Proposed Next.js Routes and Screens

Use App Router pages under `/library`; exact source tree location depends on the Next.js application and its conventions (there is no existing Next.js application structure in this repository). Keep search/filter state in URL search parameters where it should survive refresh, browser back, and export.

| Proposed route | Screen and behavior |
|---|---|
| `/library` | Role-aware landing/dashboard. Links are permission-filtered; server authorization still guards every route. |
| `/library/catalog` | Catalog search/list, filters, paging/sorting, row actions, add/edit/duplicate/delete and export. |
| `/library/catalog/new` | Add item. Select active type first; render configured custom fields; validate unique `id` and, where enabled, barcode. |
| `/library/catalog/[itemId]` | Item detail: bibliographic/inventory data, availability, current borrower/status, and event timeline. |
| `/library/catalog/[itemId]/edit` | Edit item while preserving item ID and dynamic type-field values. Prevent changes that corrupt an active loan. |
| `/library/catalog/[itemId]/duplicate` | Create a new physical item from an existing item's descriptive fields, with new unique accession/barcode and reset status/event/audit state. |
| `/library/browse` | Discovery, collection/category filters, monthly top-five and newest titles when enabled, and pagination. |
| `/library/search` | Operational book search by title, author/producer, accession/barcode and configured classifications; link to details/current loan. |
| `/library/circulation` | Staff circulation list/search with status and inventory filters; access check, pagination, and actions. |
| `/library/circulation/checkout` | Checkout one or multiple items to an authorized person, using item scan/search; show validation per requested item. |
| `/library/circulation/[eventId]` | Loan/event detail with edit, renew, return, and allowed status actions. |
| `/library/my-loans` | Signed-in user's current items and loan history. No free-form student selector. |
| `/library/people/[personId]/loans` | Staff view of a person’s loans; staff permissions and school scope checked on server. |
| `/library/memberships` | Search/list library memberships/assignments, add/remove as permitted. |
| `/library/wishlists` | Signed-in student's wishlist, or parent view with authorized child selector only. |
| `/library/reports/wishlists` | Permission-protected wishlist report. |
| `/library/stock-checks` | Stock-check list/filter by academic year/program/date/status, plus create/edit/delete. |
| `/library/stock-checks/[stockCheckId]/scan` | Barcode/accession scanner/manual scan interface; duplicate/missing/unknown item feedback. |
| `/library/stock-checks/[stockCheckId]/report` | Reconciliation results and export. |
| `/library/series` | List year-scoped series; add/edit/delete where not in use. |
| `/library/reports/catalog-summary` | Catalog summary filters, totals and export. |
| `/library/reports/borrowing` | Borrowing history by person/date/item and export. |
| `/library/reports/overdue` | Overdue and defaulter list, with item/person/due-date/status and authorized actions. |
| `/library/reports/collection` | Collection/stock-check report. |
| `/school-admin/library-settings` | Browse appearance and other verified Library settings; School Admin-only. |

Provide shared `LibraryFilters`, `CatalogItemForm`, `DynamicTypeFields`, `ItemStatusBadge`, `LoanTimeline`, `BarcodeInput`, `PersonPicker`, `ChildPicker`, `DateRangePicker`, `PermissionGate`, `ConfirmDialog`, `ExportButton`, and `Empty/Error/Loading` states. Use accessible labels, keyboard operation for barcode flows, clear conflict messages, and destructive-action confirmation.

---

## 4. Frontend Functional Contracts and TypeScript Data Types

Use ISO `YYYY-MM-DD` strings for date-only values and ISO-8601 UTC timestamps for datetime values across JSON APIs. Convert to localized presentation at the UI boundary; never parse a date-only due date as a timezone-shifting timestamp. IDs must be numeric only where the verified existing database identifier is numeric and within JavaScript's safe integer range; serialize large/bigint identifiers as decimal strings. Preserve legacy zero-filled identifier formatting only for display if it is still required.

```ts
type Id = number; // Use string for BigInt or IDs exceeding Number.MAX_SAFE_INTEGER.
type DateOnly = string; // YYYY-MM-DD
type DateTimeISO = string;
type YesNo = "Y" | "N";

type ItemStatus =
  | "Available" | "In Use" | "Decommissioned" | "Lost" | "On Loan"
  | "Repair" | "Reserved" | "Weeded Out" | "Discarded";
type EventType = "Decommission" | "Loss" | "Loan" | "Repair" | "Reserve" | "Other";
type EventStatus =
  | "Available" | "Decommissioned" | "Lost" | "On Loan" | "Repair"
  | "Reserved" | "Returned";
type ReturnAction = "Make Available" | "Decommission" | "Repair" | "Reserve";
type PhysicalCondition = "" | "As New" | "Lightly Worn" | "Moderately Worn" | "Damaged" | "Unusable";
type ImageType = "" | "Link" | "File";
type OwnershipType = "School" | "Individual";

type LibraryTypeFieldDefinition = {
  name: string;
  description?: string;
  type: "Text" | "Textarea" | "Select" | "Date" | "Checkbox" | "Number";
  options?: string; // Parse/normalize legacy comma-delimited options at migration boundary.
  default?: string | null;
  required: YesNo;
};

type LibraryItem = {
  id: Id; // pupilsightLibraryItemID
  typeId: Id;
  accessionId: string; // legacy column `id`, unique
  name: string;
  producer: string; // Legacy label often Author/Brand/Publisher.
  author: string | null; // Present in the newer table snapshot/tenant code.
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
  replacementCost: string | null; // Decimal as string in JSON to avoid floating-point loss.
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
  price: string; // Legacy varchar; convert only after business-approved currency/precision rule.
  semester: string;
  course: string;
  libraryType: string | null;
  librarySubType?: string | null; // Used in import/forms; verify live storage column.
  noOfCopies: string | null; // Legacy field is varchar, not a number in the current schema.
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
  responsiblePersonId: Id | null; // Borrower or person responsible for non-loan event.
  recordedOutByPersonId: Id | null;
  timestampOut: DateTimeISO | null;
  returnExpected: DateOnly | null;
  returnAction: ReturnAction | null;
  returnActionPersonId: Id | null;
  timestampReturn: DateTimeISO | null;
  recordedInByPersonId: Id | null;
};

type CatalogSearch = {
  q?: string; // Search accession/name/producer per screen behavior.
  typeId?: Id;
  spaceId?: Id;
  status?: ItemStatus;
  barcodeFrom?: string;
  barcodeTo?: string;
  ownerPersonId?: Id;
  bookCategory?: string;
  libraryBookType?: string;
  libraryType?: string;
  department?: string;
  customFields?: Record<string, string>;
  page: number;
  pageSize: number;
  sort?: "name" | "accessionId" | "producer" | "status" | "createdAt";
  direction?: "asc" | "desc";
};

type CheckoutInput = {
  personId: Id;
  itemIds: Id[];
  dueDate?: DateOnly;
  returnAction?: ReturnAction | null;
  returnActionPersonId?: Id | null;
  requestId: string; // Idempotency key for retried/bulk submissions.
};

type LoanSummary = {
  event: LibraryItemEvent;
  item: Pick<LibraryItem, "id" | "accessionId" | "barcode" | "name" | "producer" | "status">;
  borrower: { id: Id; displayName: string };
  overdue: boolean;
};

type StockCheck = {
  id: Id;
  name: string;
  schoolYearId: Id;
  programId: Id | null;
  classIds: Id[];
  startDate: DateOnly;
  endDate: DateOnly;
  status: string; // Derive allowed values from live database and current screens.
};
type StockCheckScanInput = { stockCheckId: Id; barcodeOrAccession: string; scannedAt?: DateTimeISO };
type StockCheckReportRow = {
  itemId: Id | null;
  accessionId: string | null;
  barcode: string | null;
  itemName: string | null;
  scanState: "SCANNED" | "EXPECTED_NOT_SCANNED" | "UNEXPECTED" | "DUPLICATE";
};

type LibrarySeries = {
  id: string; // fn_library_series.id is unsigned bigint; use decimal-string JSON/API ID.
  type: "Library";
  seriesName: string;
  description: string;
  format: string;
  formatValue: string;
  startNumber: string | null;
  digits: number | null;
  startChar: string | null;
  schoolYearId: Id;
  programId: Id | null;
  classIds: Id[];
  numberParts: Array<{
    id: Id;
    type: "numberwise" | "charwise";
    order: number;
    startNumber: string | null;
    digits: number | null;
    lastNumber: string | null;
    startChar: string | null;
  }>;
};

type ApiError = {
  error: { code: string; message: string; fieldErrors?: Record<string, string[]>; requestId?: string };
};
```

### Frontend behavior details

1. Catalog filters are shareable and preserved on add/edit/duplicate return navigation. Empty states distinguish "no items" from "no results for these filters."
2. Changing item type loads its field definitions and validates every required custom field with the type's declared type/options. Do not deserialize PHP serialized strings in the browser.
3. When creating/duplicating, accession ID is checked on the server at save time; the availability check endpoint is only advisory and must not replace the database unique constraint.
4. A checkout must display selected borrower identity, items, due date if configured, and per-item status/errors before/after submission. Disable submit during a request but also rely on transaction/idempotency on server.
5. Renewal updates the active event and the item's current due date consistently. Return closes the current event and either marks the item Available or creates the configured follow-up event (Reserve, Repair, or Decommission).
6. Scanning reports duplicate scans, unknown barcodes, out-of-scope items, and items that are not expected as separate outcomes. Do not silently mark unknown or duplicate items successful.
7. Parent/student pages derive person identity/child relationships from the authenticated session. A query parameter can select only a child the authenticated parent is allowed to access.
8. Exports use the exact active filter, are authorized server-side, escape formula-leading values in spreadsheet-compatible formats, and never return files for a broader scope than the screen results.

---

## 5. Backend API Contract (Proposed)

All JSON mutations require authenticated session/token, CSRF protection where cookie-authenticated, permission checks, input validation, structured errors, audit actor, and server-derived tenant/school context. Prefer API route handlers when the application needs reusable endpoints or scanner/import integrations; server actions are also acceptable for same-app mutations provided they call the same domain services. Never expose database credentials or direct database access to client components.

| Method and route | Purpose / request | Success |
|---|---|---|
| `GET /api/library/catalog` | `CatalogSearch`; return filtered page and total | `{ items: LibraryItemSummary[], page, pageSize, total }` |
| `GET /api/library/catalog/[id]` | Item detail plus active loan and paged event history | `{ item, activeLoan, events }` |
| `POST /api/library/catalog` | Create item and custom fields | `201 { item }`; conflict on duplicate accession/barcode |
| `PATCH /api/library/catalog/[id]` | Update permitted metadata | `{ item }`; reject stale/invalid status edits |
| `DELETE /api/library/catalog/[id]` | Delete only if allowed and no active event/history integrity conflict; otherwise prefer archive/weed status | `204` or explicit conflict |
| `POST /api/library/catalog/[id]/duplicate` | Copy descriptive metadata; new accession/barcode required | `201 { item }` |
| `GET /api/library/catalog/validate-id?value=...` | Advisory unique-ID check | `{ available: boolean }`; authoritative uniqueness still enforced at write |
| `GET /api/library/types` | Active types and parsed field definitions | `{ types: LibraryType[] }` |
| `POST /api/library/types` / `PATCH /api/library/types/[id]` | Manage types/field definitions if role has setup permission | `{ type }` |
| `GET /api/library/browse` | User-authorized browse filters, collection/category, page | `{ items, facets, monthlyTopFive, newestTitles, page, total }` |
| `GET /api/library/search` | Search inventory and optionally status/availability | `{ items, page, total }` |
| `GET /api/library/loans` | Staff loan filter by item/person/dates/status/overdue | `{ loans, page, total }` |
| `GET /api/library/my-loans` | Current user's current loans/history | `{ activeLoans, history }` |
| `GET /api/library/people/[personId]/loans` | Staff-authorized person loan history | `{ activeLoans, history }` |
| `POST /api/library/checkout` | `CheckoutInput`; one or many items | `201 { results: [{ itemId, eventId, status }] }`; per-item rejection details; atomic by default |
| `PATCH /api/library/events/[eventId]` | Edit permitted active-event fields, including due date | `{ event, item }` |
| `POST /api/library/events/[eventId]/renew` | `{ dueDate: DateOnly }` | `{ event, item }` |
| `POST /api/library/events/[eventId]/return` | `{ returnAction?: ReturnAction, returnActionPersonId?: Id }` | `{ closedEvent, item, followupEvent? }` |
| `POST /api/library/events/[eventId]/signout` | Confirm/record signout where legacy signout action is enabled | `{ event }`; verify signout meaning in current deployment first |
| `POST /api/library/items/[id]/status` | `{ status, responsiblePersonId?, reason? }` | `{ item, event? }`; only valid transitions |
| `GET /api/library/memberships` / `POST /api/library/memberships` | List/create assignment using person, library and year | `{ items }` / `201 { membership }` |
| `DELETE /api/library/memberships/[id]` | End/remove membership per retention policy | `204` |
| `GET /api/library/wishlists` | Current student's or authorized parent/staff's wishlist | `{ entries }` |
| `POST /api/library/wishlists` | Add wishlist entry; accept catalog item reference or validated free-text only if legacy supports it | `201 { entry }` |
| `DELETE /api/library/wishlists/[id]` | Remove own/authorized entry | `204` |
| `GET /api/library/stock-checks` | Filter by year/program/dates/status | `{ items, page, total }` |
| `POST /api/library/stock-checks` / `PATCH /api/library/stock-checks/[id]` | Create/update check metadata | `{ stockCheck }` |
| `DELETE /api/library/stock-checks/[id]` | Delete only before scans/finalization or per explicit retention policy | `204` / conflict |
| `POST /api/library/stock-checks/[id]/scans` | `StockCheckScanInput[]`; validate scan within operation | `{ results: StockCheckReportRow[] }` |
| `GET /api/library/stock-checks/[id]/report` | Expected vs scanned reconciliation | `{ rows, totals }` |
| `GET /api/library/series` / `POST /api/library/series` | List/create year-scoped number series and ordered parts | `{ items }` / `201 { series }` |
| `PATCH /api/library/series/[id]` / `DELETE /api/library/series/[id]` | Update/delete unused series and parts | `{ series }` / `204` |
| `GET /api/library/reports/catalog-summary` | Authorized catalog aggregate with filters | `{ rows, totals }` |
| `GET /api/library/reports/borrowing` | Authorized borrowing-history report with filters | `{ rows, totals }` |
| `GET /api/library/reports/overdue` | Active loans where due date is before school-local today | `{ rows, totals }` |
| `GET /api/library/reports/collection` | Authorized collection/stock-check result | `{ rows, totals }` |
| `GET /api/library/reports/wishlists` | Authorized wishlist report | `{ rows, totals }` |
| `POST /api/library/imports/catalog` | Upload CSV to staging; size/type/encoding/column validation; never silently insert partial rows | `202 { importId, status }` |
| `GET /api/library/imports/[importId]` | Staged row validation/errors and completion state | `{ status, rows, errors }` |
| `POST /api/library/imports/[importId]/commit` | Commit validated rows idempotently with row-level results | `{ inserted, rejected, errors }` |
| `GET /api/library/exports/catalog` and report export equivalents | Same permission/scope/filter as corresponding list/report | CSV stream with safe filename/content type |
| `GET /api/library/settings` / `PATCH /api/library/settings` | Browse color/image and verified tenant Library settings | `{ settings }` |

Return status codes: `400` invalid shape/values, `401` unauthenticated, `403` forbidden, `404` inaccessible or missing record, `409` uniqueness/state/concurrency conflict, `413` file too large, `422` row-level/domain validation, and `500` unexpected failure with a request ID. Return useful errors; do not convert database exceptions into success redirects.

### Domain service operations

- `CatalogService`: typed field parsing/validation, search, create/edit/duplicate, unique IDs, export.
- `CirculationService`: availability check and atomic checkout/renew/return/state transition; event history and idempotency.
- `MembershipService`: membership scope and lifecycle.
- `WishlistService`: ownership and parent-child authorization.
- `StockCheckService`: scan normalization, reconciliation, and finalization.
- `LibrarySeriesService`: ordered format parts, collision-safe number allocation, and usage-aware deletion.
- `LibraryReportService`: shared filtered query definitions for pages and exports.
- `LibraryImportService`: CSV staging, row-level validation, deduplication, safe commit and audit.

---

## 6. Database Schema and Mapping Plan

### 6.1 Verified legacy tables

The newer `pupilpod_table_structure.sql` defines the following Library tables:

#### `pupilsightLibraryItem` - one row per catalog/inventory item

| Legacy column | SQL type/shape | Next.js/domain type | Notes |
|---|---|---|---|
| `pupilsightLibraryItemID` | unsigned auto-increment int, primary key | `id: number` | Use string if actual production IDs exceed JS safe integer. |
| `pupilsightLibraryTypeID` | unsigned int, required | `typeId: number` | References `pupilsightLibraryType`. |
| `id` | `varchar(255)`, required, unique | `accessionId: string` | Legacy item/accession ID; unique index exists in snapshot. |
| `name`, `producer` | `varchar(255)`, required | `string` | `producer` is author/brand/publisher depending on tenant/type. |
| `fields` | `text`, required | `customFields: JSON object` in API | Currently PHP serialized type-field values; migrate safely, retaining original if parse fails. |
| `vendor` | `varchar(100)`, required | `vendor: string` | Supplier. |
| `author` | `varchar(255)`, nullable | `author: string \| null` | Present in newer structure snapshot, absent in `pupilsight.sql`. |
| `purchaseDate`, `arrivalDate`, `bill_date` | `date`, nullable | `DateOnly \| null` | Date-only, no timezone. |
| `callNo`, `rackNo` | `varchar(256)`, nullable | `string \| null` | Shelf/call number. |
| `invoiceNumber` | `varchar(50)`, required | `string` | Purchase source reference. |
| `imageType` | enum `''/Link/File` | `ImageType` | Validate location and safe file storage separately. |
| `imageLocation` | `varchar(255)`, required | `string` | Legacy URL/path; verify storage conventions before copy. |
| `comment` | `text`, required | `string` | Notes. |
| `pupilsightSpaceID` | unsigned int, nullable | `number \| null` | Existing room/space master. |
| `locationDetail` | `varchar(255)`, required | `string` | Additional location detail. |
| `ownershipType` | enum `School/Individual` | `OwnershipType` |  |
| `pupilsightPersonIDOwnership` | unsigned int, nullable | `number \| null` | Owner person. |
| `pupilsightDepartmentID` | unsigned int, nullable | `number \| null` | Department managing item. |
| `replacement` | enum `Y/N` | `YesNo` | Replacement policy. |
| `replacementCost` | `decimal(10,2)`, nullable | decimal string/null | Never use JS float for persisted currency. |
| `pupilsightSchoolYearIDReplacement` | unsigned int, nullable | `number \| null` | Existing academic year. |
| `physicalCondition` | enum empty/As New/Lightly Worn/Moderately Worn/Damaged/Unusable | `PhysicalCondition` |  |
| `bookable`, `borrowable` | enum `Y/N` | `YesNo` | Distinct facility-booking and library-borrowing flags. |
| `status` | enum Available/In Use/Decommissioned/Lost/On Loan/Repair/Reserved/Weeded Out/Discarded | `ItemStatus` | Current snapshot includes tenant additions absent from older SQL. |
| `pupilsightPersonIDStatusResponsible`, `pupilsightPersonIDStatusRecorder` | unsigned int, nullable | `number \| null` | Responsible person and status recorder. |
| `timestampStatus` | datetime, nullable | `DateTimeISO \| null` | Status audit timestamp. |
| `returnExpected` | date, nullable | `DateOnly \| null` | Current due date. |
| `returnAction` | enum Make Available/Decommission/Repair/Reserve, nullable | `ReturnAction \| null` | Follow-up action after the current event. |
| `pupilsightPersonIDReturnAction` | unsigned int, nullable | `number \| null` | Person responsible for the return action. |
| `pupilsightPersonIDCreator`, `timestampCreator` | unsigned int required / datetime required | creator and timestamp |  |
| `pupilsightPersonIDUpdate`, `timestampUpdate` | unsigned int/datetime, nullable | updater and timestamp |  |
| `barcode` | `varchar(100)`, nullable | `string \| null` | Newer structure snapshot only. Determine uniqueness requirement before adding a constraint. |
| `library_book_type`, `library_type` | `varchar(50)`, nullable | `string \| null` | Tenant-specific classifications. |
| `department`, `price`, `semester`, `course` | `varchar(255)`, required | `string` | Legacy denormalized text values. |
| `no_of_copies` | `varchar(25)`, nullable | `string \| null` | Despite the name, legacy storage is a string. Confirm whether it means physical rows or aggregate copies. |
| `publisher_place_year`, `media_type`, `book_category` | `varchar(50)`, nullable | `string \| null` | Tenant-specific catalog metadata. |

#### `pupilsightLibraryItemEvent` - durable item event/loan history

| Legacy column | SQL type/shape | Next.js/domain type | Notes |
|---|---|---|---|
| `pupilsightLibraryItemEventID` | unsigned auto-increment int, primary key | `id: number` |  |
| `pupilsightLibraryItemID` | unsigned int, required | `itemId: number` | References one item. Snapshot does not declare an explicit FK. |
| `type` | enum Decommission/Loss/Loan/Repair/Reserve/Other | `EventType` | Defaults to Other. |
| `status` | enum Available/Decommissioned/Lost/On Loan/Repair/Reserved/Returned | `EventStatus` | Terminal loan state recorded as Returned. |
| `pupilsightPersonIDStatusResponsible` | unsigned int, nullable | `number \| null` | Borrower/assigned person. |
| `pupilsightPersonIDOut`, `timestampOut` | unsigned int/datetime, nullable | actor ID/timestamp | Event creation/out action audit. |
| `returnExpected` | date, nullable | `DateOnly \| null` | Due date. |
| `returnAction` | enum Make Available/Decommission/Repair/Reserve, nullable | `ReturnAction \| null` |  |
| `pupilsightPersonIDReturnAction` | unsigned int, nullable | `number \| null` |  |
| `timestampReturn` | datetime, nullable | `DateTimeISO \| null` |  |
| `pupilsightPersonIDIn` | unsigned int, nullable | `number \| null` | Return recorder. |

#### `pupilsightLibraryType` - catalog type and dynamic form schema

| Legacy column | SQL type/shape | Next.js/domain type | Notes |
|---|---|---|---|
| `pupilsightLibraryTypeID` | unsigned auto-increment int, primary key | `id: number` |  |
| `name` | `varchar(30)`, required | `name: string` |  |
| `active` | enum `Y/N` | `active: boolean` | Inactive types should remain readable on existing items. |
| `fields` | `text`, required | `fields: LibraryTypeFieldDefinition[]` | Legacy PHP serialized definitions; import/convert to validated JSON while retaining unknown type fields. Types observed in code/data include Text, Textarea, Select, and Date. |

#### `fn_library_series` - academic-year number-series header

Snapshot fields: `id` unsigned `bigint` auto-increment primary key; `type` enum `Library` nullable; `series_name varchar(256)`; `description varchar(512)`; `format varchar(256)`; `formatval varchar(256)`; `start_number varchar(128)` nullable; `no_of_digit int` nullable; `start_char varchar(128)` nullable; `pupilsightSchoolYearID int unsigned`; `pupilsightProgramID int` nullable; `classIds varchar(255)` nullable; `cdt` and `udt` datetime required. The PHP screens select by academic year and create numberwise/charwise components. Parse `classIds` only after verifying its delimiter/meaning; normalize to a join table in a later migration if safely possible.

#### `fn_library_series_number_format` - ordered number/character components

Snapshot fields: `id int` auto-increment primary key; `fn_library_series_id bigint`; `type varchar(255)` nullable (`numberwise`/`charwise` observed); `order_wise int`; `start_number varchar(128)` nullable; `no_of_digit int` nullable; `last_no varchar(128)` nullable; `start_char varchar(256)` nullable. The series ID is a BigInt and must be string-safe in JSON. Do not allocate accession numbers concurrently without transaction/locking or an atomic sequence mechanism.

### 6.2 Tables referenced by PHP but missing definitions in the available snapshots

The module code also uses these tables, but the checked-in `pupilpod_table_structure.sql` and `pupilsight.sql` do not contain their `CREATE TABLE` definitions. Treat names/fields here as evidence of runtime use, not a complete schema contract. Obtain the deployed DDL and constraints before writing Prisma models or migrations:

| Table | Observed use | Required discovery before implementation |
|---|---|---|
| `pupilsightLibrary` | Library records used by library setup and membership selection. | Full columns, scope/year rules, primary key, uniqueness and whether this table is still active. |
| `pupilsightLibraryAssign` | Person/library/year membership assignment in `assign_library_add_process.php`. | Exact key/cardinality, active/delete state, dates, duplicate constraints and role behavior. |
| `pupilsightLibraryWishlist` | Student/parent wishlist listing/report. | Whether entries reference catalog item or free text, timestamps/status/owner columns, and retention. |
| `pupilsightLibraryStockChecking` | Gateway and stock-check screens; visible fields include ID, name, academic year, date range, status, plus program/class scope. | Exact column types, valid status values, relations and lifecycle. |
| `pupilsightLibraryStockCheckingScanned` | Stock-check scan/reconciliation workflow. | Scan columns, uniqueness/dedup rules, barcode/item resolution, audit identity and cleanup rules. |
| `pupilsightSetting` | Library browse background color/image settings. | Existing key names, scope rules and settings APIs. |

Other referenced master tables are owned outside Library: `pupilsightPerson`, `pupilsightStudentEnrolment`, `pupilsightFamilyAdult`, `pupilsightFamilyChild`, `pupilsightSchoolYear`, `pupilsightSchoolYearTerm`, `pupilsightProgram`, `pupilsightYearGroup`, `pupilsightRollGroup`, `pupilsightDepartment`, `pupilsightSpace`, and role/permission tables. Keep these relations pointed to the existing master data.

### 6.3 Data model direction for new code

Initially map the verified catalog, event, type and series tables to typed application models with explicit column mappings. Reuse the existing item row as one physical copy unless discovery proves `no_of_copies` is a separate aggregate concept. Recommended later normalization (after data profiling and approved migration) includes:

- JSON `customFields` instead of PHP-serialized `fields`, with a safe converter and quarantine report for unparseable rows.
- Separate physical copy/inventory rows if current data stores multiple copies in one item record.
- An explicit membership model for verified assignment data and an item-reference wishlist model.
- Explicit stock-check header and scan models, with unique `(stockCheckId, itemId)` if duplicate scans are represented as a counter/audit list instead.
- Normalized class scope for series and stock checks instead of delimited `classIds`.
- Optional separate item-status transition/event model only if needed; do not discard the current `pupilsightLibraryItemEvent` audit history.

First migration must be additive and reversible: add required indexes/constraints only after checking duplicates and orphan references; copy/transform into staging; compare row counts and checksums; preserve original IDs and event history; switch reads only after verification. Avoid renumbering accession IDs, series IDs, or event IDs.

### 6.4 Schema discrepancies that must be reconciled

- `pupilsight.sql` contains an older/smaller Library schema. Its `pupilsightLibraryItem` omits fields present in `pupilpod_table_structure.sql`, including `author`, `arrivalDate`, `callNo`, `rackNo`, `barcode`, classification/department/price/semester/course, copy count, publishing/media/category metadata, and `bill_date`.
- `pupilsight.sql` does not include the newer `Weeded Out` and `Discarded` item statuses present in the structure snapshot.
- The `pupilsightLibraryType` sample rows embed serialized field definitions; live custom types may differ.
- Neither snapshot documents all runtime tables `pupilsightLibrary`, `pupilsightLibraryAssign`, `pupilsightLibraryWishlist`, `pupilsightLibraryStockChecking`, or `pupilsightLibraryStockCheckingScanned`.
- Several status, type, and additional metadata values are tenant-specific and not necessarily exhaustive.

Production schema snapshot must be captured from every active environment/tenant that has materially different Library configuration. The final Prisma schema/database migration is blocked until these discrepancies are resolved.

---

## 7. Core Workflows and Transaction Rules

### 7.1 Catalog create/edit/duplicate/delete

1. Authenticate and check catalog permission.
2. Load active type definition on server; validate required fields and accepted custom-field types/options.
3. Validate required accession ID, unique accession ID and configured barcode rule.
4. Validate referenced space/person/department/year IDs against the current school and allowed scope.
5. Write item and audit actor/timestamp in a transaction. A duplicate copies descriptive/inventory metadata only; always assign a new accession ID, clear current borrower/return values, set a permitted initial status, and do not copy event history.
6. Deletion must not orphan events or erase loan/audit history. Where history exists, use status/soft archive (`Weeded Out`/`Discarded` or an agreed archived flag) rather than destructive delete.

### 7.2 Checkout, renew and return

Checkout transaction: lock each selected item row in deterministic ID order; verify item exists, `borrowable = Y`, status is `Available` (or another explicitly approved eligible state), no active event exists, borrower is in authorized scope, and request ID has not already been applied. Insert `Loan` event with `On Loan`, borrower, checkout actor/time and due date; update item status/responsible/recorder/time/due/return-action fields. Commit the batch consistently; return per-item errors without leaving half-created event/current status pairs. Either all items commit or none; choose any partial-success business requirement explicitly before relaxing atomicity.

Renew transaction: lock and revalidate the active event and item; update due date on event and item; retain event identity unless policy explicitly requires renewal history events. Record the renewing actor if available in the current schema/audit layer.

Return transaction: lock current event and item; reject already-returned/stale events; mark loan event Returned with timestamp and receiving user. For default action set the item Available and clear responsible/due/return-action fields. For Reserve/Repair/Decommission, close the loan, insert a follow-up event for the next responsible user/status, and update the item consistently. On any failure, roll back the complete transition.

Status transition policy is centralized server-side. Never update item status independently of its event when the operation represents a loan, loss, reserve, repair, return, or decommission event.

### 7.3 Stock-check scanning

Resolve scan input against barcode and accession ID using exact matching. Verify the stock check is open, user is allowed to scan, and item is in configured scope. Store scan actor/time and prevent a duplicate from increasing the scanned count twice unless a deliberate repeated-scan audit is required. Reports distinguish expected scanned, expected not scanned, unknown/out-of-scope, and duplicate scans. Closing/finalizing a check must be an explicit authorized transition.

### 7.4 CSV import/export

Retain template generation and selected-field mapping from `book_bulk_upload.php`, including core fields and dynamic fields. Validate upload extension/MIME/size, CSV encoding/header count and every row before commit. Report duplicate IDs and invalid reference lookups per row. Stage first and provide a preview; never auto-create spaces/departments from untrusted values without an explicit, separately authorized option. Import must not silently skip failures or show success for partial inserts. Export shares list/report filters and scopes.

### 7.5 Overdue notification

Port `cli/library_overdueNotification.php` to a scheduled worker/job, not an HTTP request. Compute overdue against configured school-local timezone, idempotently record notification delivery, use current recipient/contact preferences and template configuration, and log attempted/sent/failed outcome. Notification provider failure must not mutate loan state; retries must not send duplicates unintentionally.

---

## 8. Authorization, Validation, Reliability and Security

- Enforce the existing Library action permissions for catalog view/edit/delete, lending/return/renew, reports, membership, wishlists, stock checking, series, settings and import/export. Translate each `isActionAccessible` check to named permission keys and verify legacy inverted checks before porting.
- A student can access only their own record; a parent can access only children linked through the current family relationships; staff scope comes from current assignments/permissions. Resolve scope on the server for every endpoint, including exports and reports.
- Validate all enums, strings, IDs, date windows, custom fields and file inputs with shared schemas. Parameterize queries; never concatenate user input into SQL, `LIKE`, `IN` lists, sort clauses or file paths.
- Use transactions, row locks/optimistic version checks, unique constraints and idempotency for circulation, series sequence allocation, stock scans and import commits.
- Enforce unique accession ID at the database and service levels. Decide barcode uniqueness only after checking deployed data and requirements.
- Escape catalog text in the UI and CSV; validate external image URLs and serve uploaded files through approved storage. Do not allow arbitrary file paths from imported/request data.
- Log actor, request ID, entity and action without logging secrets or unnecessary student/parent personal data. Audit denied/failed state-changing operations appropriately.
- Use explicit errors for inaccessible/missing records, invalid state transitions and per-row bulk/import outcomes. No empty catch blocks, success-shaped fallback, or raw database messages in client responses.
- Rate-limit lookup/scanner endpoints where appropriate; protect uploads with size limits and safe storage/retention policy.

---

## 9. Migration and Delivery Phases

### Phase 0 - Production behavior/schema discovery (blocking)

- Inventory active Library menu entries and enabled pages per tenant; compare with the feature table in this plan.
- Capture `SHOW CREATE TABLE` and indexes for all Library and referenced master tables from each target environment.
- Resolve discrepancies between `pupilpod_table_structure.sql`, `pupilsight.sql`, and live DDL.
- Inspect full `librarySettings`, membership, wishlist, and stock-check flows; confirm list of allowed staff/student/parent actions.
- Profile data: duplicate accession IDs/barcodes, invalid enum values, active events per item, orphan person/item/year references, serialized custom-field parsing, date/time assumptions, and aggregate-copy interpretation.
- Agree on Next.js app root, routing/auth conventions, database ORM, and export/file/notification services.

### Phase 1 - Shared contracts and backend foundation

- Define TypeScript API models, runtime validators, domain errors and permission keys.
- Add typed repositories/models for the verified Library tables and reuse existing master-data models.
- Implement transaction, audit and idempotency helpers.
- Add test fixtures from anonymized representative Library records and each catalog type.

### Phase 2 - Catalog and discovery

- Implement types/custom-field parsing; list/search/detail; create/edit/duplicate/delete/archive; unique ID validation; browse; CSV import staging and catalog exports.
- Verify field-level validation and filter parity against actual active catalog screens.

### Phase 3 - Circulation and member experiences

- Implement current loans, checkout, edit, renew, return disposition, signout semantics, bulk checkout, item status transitions, and student/parent views.
- Backfill/compare active loans with current item status and preserve the complete event history.

### Phase 4 - Membership, wishlists and settings

- Port library assignment and role-specific wishlist views/reports; enforce family/student authorization.
- Port Library browse settings and tenant-configurable classification/options.

### Phase 5 - Stock check, number series and reporting

- Implement stock-check lifecycle/scanner/reconciliation; series component management and collision-safe allocation; reports/exports; overdue job.
- Compare every report total and representative row with the PHP output for matching filters.

### Phase 6 - Cutover and decommission

- Run a read-only shadow comparison of catalog, active loans, events, stock checks, wishlists and report counts.
- Migrate only after backup, dry run, rollback plan and data reconciliation sign-off.
- Cut over writes to one application at a time; prevent PHP and Next.js from simultaneously mutating the same records.
- Monitor conflicts, failed transitions, import errors, scheduled notification outcome and authorization denials.
- Retain PHP read-only until acceptance; remove it only after stakeholder sign-off and retention review.

---

## 10. Required Tests and Acceptance Criteria

### Unit tests

- Dynamic type field conversion/validation for every field type used in live configuration.
- Catalog enum/field validation, accession and barcode uniqueness, CSV cell escaping.
- Loan eligibility/status transition matrix, overdue calculation by school timezone, return action mapping.
- Series format parsing and concurrent next-number allocation.
- Stock-check duplicate/unknown/out-of-scope reconciliation.
- Parent-child ownership and staff-scope policy.

### Integration tests

- Create/edit/duplicate/archive item; reject duplicate accession ID and verify dynamic fields persist.
- Checkout available item; reject unavailable/non-borrowable item and two simultaneous checkout attempts.
- Bulk checkout rollback behavior and idempotent retry.
- Renew active loan; return default and each configured follow-up action; verify event and current item always agree after failures.
- Student/parent access to own/linked records; reject arbitrary person/child IDs in detail, report, and export routes.
- Create/scan/finalize stock check and verify report classifications.
- Catalog CSV preview/commit with valid, malformed, duplicate, and unresolved-reference rows.
- Verify API permissions and CSRF protection for every write.

### End-to-end and parity acceptance

- All active legacy feature families in Section 2 have Next.js route/action coverage or an explicitly signed-off removal.
- Search filters, paging, sorting, dynamic fields, actionable empty/error states, and state preserved on back navigation.
- Current loan totals, overdue results, catalog summaries, borrowing history, wishlists and stock-check results reconcile against PHP on a stable database snapshot.
- No active event can coexist with an Available item after a committed checkout; no open loan remains after a committed return.
- Import/export filters and authorized scope match the on-screen results; exports have safe filenames and spreadsheet-safe cells.
- Keyboard-only barcode workflow is usable, and parent/student screens expose only permitted identities/records.
- Performance tested on production-scale catalog/loan counts; all list and report queries are paginated/indexed.
- Cutover rollback and restore have been rehearsed.

---

## 11. Key Legacy References

- Library pages and handlers: `modules/Library/`
- Overdue notification CLI: `cli/library_overdueNotification.php`
- Library query gateway: `src/Domain/Library/LibraryGateway.php`
- Library settings: `modules/School Admin/librarySettings.php` and `librarySettingsProcess.php`
- Newer schema snapshot: `pupilpod_table_structure.sql`
- Older schema snapshot: `pupilsight.sql`

