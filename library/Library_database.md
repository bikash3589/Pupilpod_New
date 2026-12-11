# Library Module: MySQL to PostgreSQL Database Schema & Migration Reference

This document provides the complete, authoritative database reference and migration specification for transitioning the **Library Module** from MySQL/InnoDB to **PostgreSQL 15+**.

---

## 1. Executive Summary & Architectural Modernization

The Library module manages catalog items, circulation events (loans, returns, renewals), dynamic item classifications, barcode/accession numbering series, physical stock auditing sessions, user library assignments, and student wishlists.

### Core Architectural Changes

| Feature | Legacy MySQL / MariaDB | Target PostgreSQL (v15+) | Technical Rationale & Migration Rule |
| :--- | :--- | :--- | :--- |
| **Primary Keys** | `INT / BIGINT UNSIGNED AUTO_INCREMENT` | `BIGINT GENERATED ALWAYS AS IDENTITY` | Standard SQL-compliant identity sequences; eliminates `AUTO_INCREMENT` quirks. |
| **Boolean Flags** | `ENUM('Y', 'N')` | `BOOLEAN DEFAULT TRUE / FALSE` | 1-byte storage; native boolean expressions (`WHERE borrowable`). |
| **Dynamic Fields** | `TEXT` with PHP `serialize()` | `JSONB` | Native querying, GIN indexing, and schema independence from PHP. |
| **Item Price** | `VARCHAR(255)` | `NUMERIC(12, 2) DEFAULT 0.00` | Cleaned of currency strings and cast to high-precision decimal. |
| **Number of Copies**| `VARCHAR(25)` | `INTEGER DEFAULT 1` | Numeric casting; invalid text entries defaulted to 1. |
| **Dates** | `DATE` with `'0000-00-00'` | `DATE NULL` | Strict date compliance; zero-dates converted to `NULL`. |
| **Timestamps** | `DATETIME` (no timezone) | `TIMESTAMPTZ` (UTC) | Eliminates timezone ambiguities across multi-campus installations. |
| **Lifecycle Enums** | Column-level string enums | Native `CREATE TYPE ... AS ENUM` | Centralized domain definitions reused across items and event tables. |
| **Foreign Keys** | Absent in legacy DDL | Declarative `FOREIGN KEY ... ON DELETE` | Engine-enforced referential integrity prevents orphaned circulation events. |

---

## 2. Table Specifications & Datatype Mappings

### 2.1. `pupilsightLibraryItem` -> `pupilsight_library_item`
Catalog items and copies. Represents an inventory unit and stores its current circulation status.

| Legacy Field (MySQL) | MySQL Type & Attributes | Target PostgreSQL Type | Notes & Transformation |
| :--- | :--- | :--- | :--- |
| `pupilsightLibraryItemID` | `int(10) unsigned AUTO_INCREMENT PK` | `BIGINT GENERATED ALWAYS AS IDENTITY PK` | Primary catalog item identifier. |
| `pupilsightLibraryTypeID` | `int(5) unsigned NOT NULL` | `BIGINT NOT NULL REFERENCES pupilsight_library_type` | Reference to item dynamic classification. |
| `id` | `varchar(255) NOT NULL UNIQUE` | `VARCHAR(255) NOT NULL UNIQUE` | Unique catalog/accession identifier. |
| `name` | `varchar(255) NOT NULL` | `VARCHAR(255) NOT NULL` | Title / item name. Trigram indexed. |
| `producer` | `varchar(255) NOT NULL` | `VARCHAR(255) NOT NULL DEFAULT ''` | Author / manufacturer. |
| `fields` | `text NOT NULL` | `JSONB NOT NULL DEFAULT '{}'::jsonb` | Serialized PHP array converted to native JSONB. |
| `vendor` | `varchar(100) NOT NULL` | `VARCHAR(100) NOT NULL DEFAULT ''` | Supplier name. |
| `author` | `varchar(255) NULL` | `VARCHAR(255)` | Primary author. Trigram indexed. |
| `purchaseDate` | `date NULL` | `DATE` | Sanitized; `'0000-00-00'` mapped to `NULL`. |
| `arrivalDate` | `date NULL` | `DATE` | Sanitized; `'0000-00-00'` mapped to `NULL`. |
| `bill_date` | `date NULL` | `DATE` | Invoice / billing date. |
| `callNo` | `varchar(256) NULL` | `VARCHAR(256)` | Library call number classification. |
| `rackNo` | `varchar(256) NULL` | `VARCHAR(256)` | Shelf / rack physical location. |
| `invoiceNumber` | `varchar(50) NOT NULL` | `VARCHAR(50) NOT NULL DEFAULT ''` | Purchasing invoice code. |
| `imageType` | `enum('', 'Link', 'File')` | `library_image_type DEFAULT 'None'` | PostgreSQL custom ENUM (`'None'`, `'Link'`, `'File'`). |
| `imageLocation` | `varchar(255) NOT NULL` | `VARCHAR(255) NOT NULL DEFAULT ''` | URL or relative disk file path. |
| `comment` | `text NOT NULL` | `TEXT NOT NULL DEFAULT ''` | Item remarks / notes. |
| `pupilsightSpaceID` | `int(5) unsigned NULL` | `BIGINT` | Physical room/building identifier. |
| `locationDetail` | `varchar(255) NOT NULL` | `VARCHAR(255) NOT NULL DEFAULT ''` | Granular physical placement note. |
| `ownershipType` | `enum('School', 'Individual')` | `library_ownership_type DEFAULT 'School'` | PostgreSQL custom ENUM. |
| `pupilsightPersonIDOwnership` | `int(10) unsigned NULL` | `BIGINT` | Individual owner reference. |
| `pupilsightDepartmentID` | `int(4) unsigned NULL` | `BIGINT` | Owning academic/administrative department. |
| `replacement` | `enum('Y', 'N') DEFAULT 'Y'` | `BOOLEAN NOT NULL DEFAULT TRUE` | Whether item must be replaced on loss. |
| `replacementCost` | `decimal(10,2) NULL` | `NUMERIC(10,2)` | Monetary value required for lost replacement. |
| `pupilsightSchoolYearIDReplacement` | `int(3) unsigned NULL` | `BIGINT` | Target school year for replacement cost. |
| `physicalCondition` | `enum(...) NOT NULL` | `library_physical_condition` | `'Unspecified'`, `'As New'`, `'Lightly Worn'`, `'Moderately Worn'`, `'Damaged'`, `'Unusable'`. |
| `bookable` | `enum('N', 'Y') DEFAULT 'N'` | `BOOLEAN NOT NULL DEFAULT FALSE` | Flag allowing reservation booking. |
| `borrowable` | `enum('Y', 'N') DEFAULT 'Y'` | `BOOLEAN NOT NULL DEFAULT TRUE` | Flag allowing lending checkout. |
| `status` | `enum(...) DEFAULT 'Available'` | `library_item_status NOT NULL DEFAULT 'Available'` | Current item lifecycle state. |
| `pupilsightPersonIDStatusResponsible` | `int(10) unsigned NULL` | `BIGINT` | Borrower or holding user ID. |
| `pupilsightPersonIDStatusRecorder` | `int(10) unsigned NULL` | `BIGINT` | Staff member who logged the last state change. |
| `timestampStatus` | `datetime NULL` | `TIMESTAMPTZ` | Timestamp when current status took effect. |
| `returnExpected` | `date NULL` | `DATE` | Expected return date for items on loan. |
| `returnAction` | `enum(...) NULL` | `library_return_action` | Action on return: `'Make Available'`, `'Decommission'`, `'Repair'`, `'Reserve'`. |
| `pupilsightPersonIDReturnAction` | `int(10) unsigned NULL` | `BIGINT` | Target person associated with post-return action. |
| `pupilsightPersonIDCreator` | `int(10) unsigned NOT NULL` | `BIGINT NOT NULL` | Staff member who entered the catalog record. |
| `timestampCreator` | `datetime NOT NULL` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Creation audit timestamp. |
| `pupilsightPersonIDUpdate` | `int(10) unsigned NULL` | `BIGINT` | Staff member who last edited the record. |
| `timestampUpdate` | `datetime NULL` | `TIMESTAMPTZ` | Auto-updated via trigger. |
| `barcode` | `varchar(100) NULL` | `VARCHAR(100)` | Barcode identifier; B-Tree indexed. |
| `library_book_type` | `varchar(50) NULL` | `VARCHAR(50)` | Book type category (e.g. Reference, Text). |
| `department` | `varchar(255) NOT NULL` | `VARCHAR(255) NOT NULL DEFAULT ''` | Department tag. |
| `price` | `varchar(255) NOT NULL` | `NUMERIC(12,2) NOT NULL DEFAULT 0.00` | Sanitized from string to exact decimal. |
| `semester` | `varchar(255) NOT NULL` | `VARCHAR(255) NOT NULL DEFAULT ''` | Semester association. |
| `course` | `varchar(255) NOT NULL` | `VARCHAR(255) NOT NULL DEFAULT ''` | Academic course association. |
| `library_type` | `varchar(50) NULL` | `VARCHAR(50)` | Secondary type label. |
| `no_of_copies` | `varchar(25) NULL` | `INTEGER NOT NULL DEFAULT 1` | Converted from varchar to integer. |
| `publisher_place_year` | `varchar(50) NULL` | `VARCHAR(50)` | Publisher, city, and publication year. |
| `media_type` | `varchar(50) NULL` | `VARCHAR(50)` | Media type (Book, CD, Journal, Periodical). |
| `book_category` | `varchar(50) NULL` | `VARCHAR(50)` | Category tag. |

---

### 2.2. `pupilsightLibraryItemEvent` -> `pupilsight_library_item_event`
Historical log of circulation activity, checkouts, returns, losses, and renewals.

| Legacy Field (MySQL) | MySQL Type & Attributes | Target PostgreSQL Type | Notes & Transformation |
| :--- | :--- | :--- | :--- |
| `pupilsightLibraryItemEventID` | `int(14) unsigned AUTO_INCREMENT PK` | `BIGINT GENERATED ALWAYS AS IDENTITY PK` | Primary event record ID. |
| `pupilsightLibraryItemID` | `int(10) unsigned NOT NULL` | `BIGINT NOT NULL REFERENCES pupilsight_library_item ON DELETE CASCADE` | Associated catalog item. |
| `type` | `enum(...) NOT NULL DEFAULT 'Other'` | `library_event_type NOT NULL DEFAULT 'Other'` | Event classification: `'Decommission'`, `'Loss'`, `'Loan'`, `'Repair'`, `'Reserve'`, `'Other'`. |
| `status` | `enum(...) NOT NULL DEFAULT 'Available'` | `library_event_status NOT NULL DEFAULT 'Available'` | Circulation state: `'Available'`, `'Decommissioned'`, `'Lost'`, `'On Loan'`, `'Repair'`, `'Reserved'`, `'Returned'`. |
| `pupilsightPersonIDStatusResponsible` | `int(10) unsigned NULL` | `BIGINT` | Active borrower or custodian. Partial indexed when `'On Loan'`. |
| `pupilsightPersonIDOut` | `int(10) unsigned NULL` | `BIGINT` | Issuing librarian / staff ID. |
| `timestampOut` | `datetime NULL` | `TIMESTAMPTZ` | Timestamp when item was issued. |
| `returnExpected` | `date NULL` | `DATE` | Due date for return. |
| `returnAction` | `enum(...) NULL` | `library_return_action` | Action scheduled when returned. |
| `pupilsightPersonIDReturnAction` | `int(10) unsigned NULL` | `BIGINT` | Person associated with return action. |
| `timestampReturn` | `datetime NULL` | `TIMESTAMPTZ` | Timestamp when return was recorded. |
| `pupilsightPersonIDIn` | `int(10) unsigned NULL` | `BIGINT` | Receiving librarian / staff ID. |

---

### 2.3. `pupilsightLibraryType` -> `pupilsight_library_type`
Catalog classifications specifying dynamic custom attribute templates.

| Legacy Field (MySQL) | MySQL Type & Attributes | Target PostgreSQL Type | Notes & Transformation |
| :--- | :--- | :--- | :--- |
| `pupilsightLibraryTypeID` | `int(5) unsigned AUTO_INCREMENT PK` | `BIGINT GENERATED ALWAYS AS IDENTITY PK` | Primary type ID. |
| `name` | `varchar(30) NOT NULL` | `VARCHAR(50) NOT NULL UNIQUE` | Unique classification name. |
| `active` | `enum('Y', 'N') DEFAULT 'Y'` | `BOOLEAN NOT NULL DEFAULT TRUE` | Active status indicator. |
| `fields` | `text NOT NULL` | `JSONB NOT NULL DEFAULT '[]'::jsonb` | Field definition schema converted from PHP serialize to JSONB. |
| `created_at` | *(new in PG)* | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Audit timestamp. |

---

### 2.4. `fn_library_series`
Accession number and barcode generation series configuration, scoped to school year and program.

| Legacy Field (MySQL) | MySQL Type & Attributes | Target PostgreSQL Type | Notes & Transformation |
| :--- | :--- | :--- | :--- |
| `id` | `bigint(20) unsigned AUTO_INCREMENT PK` | `BIGINT GENERATED ALWAYS AS IDENTITY PK` | Primary series identifier. |
| `type` | `enum('Library') NULL` | `library_series_type DEFAULT 'Library'` | Series module category. |
| `series_name` | `varchar(256) NOT NULL` | `VARCHAR(256) NOT NULL` | Human-readable series title. |
| `description` | `varchar(512) NOT NULL` | `VARCHAR(512) NOT NULL DEFAULT ''` | Series notes. |
| `format` | `varchar(256) NOT NULL` | `VARCHAR(256) NOT NULL` | Formatter mask (e.g. `LIB-[YYYY]-[NUM]`). |
| `formatval` | `varchar(256) NOT NULL` | `VARCHAR(256) NOT NULL` | Computed format configuration. |
| `start_number` | `varchar(128) NULL` | `VARCHAR(128)` | Starting accession sequence number. |
| `no_of_digit` | `int(11) NULL` | `INTEGER` | Zero-padding length. |
| `start_char` | `varchar(128) NULL` | `VARCHAR(128)` | Optional alpha prefix. |
| `pupilsightSchoolYearID` | `int(3) unsigned NOT NULL` | `BIGINT NOT NULL` | Academic year scoping. Unique together with `series_name`. |
| `pupilsightProgramID` | `int(11) NULL` | `BIGINT` | Optional program scope. |
| `classIds` | `varchar(255) NULL` | `VARCHAR(255)` | Optional class scope. |
| `cdt` | `datetime NOT NULL` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Creation datetime. |
| `udt` | `datetime NOT NULL` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Update datetime. |

---

### 2.5. `fn_library_series_number_format`
Ordered breakdown of component parts for a series.

| Legacy Field (MySQL) | MySQL Type & Attributes | Target PostgreSQL Type | Notes & Transformation |
| :--- | :--- | :--- | :--- |
| `id` | `int(11) AUTO_INCREMENT PK` | `BIGINT GENERATED ALWAYS AS IDENTITY PK` | Primary component identifier. |
| `fn_library_series_id` | `bigint(20) NOT NULL` | `BIGINT NOT NULL REFERENCES fn_library_series(id) ON DELETE CASCADE` | Cascade deletion with parent series. |
| `type` | `varchar(255) NULL` | `VARCHAR(255)` | Component type (e.g., prefix, counter, year). |
| `order_wise` | `int(11) NULL` | `INTEGER` | Display/evaluation sequence order. |
| `start_number` | `varchar(128) NULL` | `VARCHAR(128)` | Component starting integer. |
| `no_of_digit` | `int(11) NULL` | `INTEGER` | Segment padding. |
| `last_no` | `varchar(128) NULL` | `VARCHAR(128)` | Last generated number in series. |
| `start_char` | `varchar(256) NULL` | `VARCHAR(256)` | Segment character literal. |

---

### 2.6. `pupilsightLibrary` -> `pupilsight_library`
Operational settings, limits, and barcode linkages per school year.

| Field | Target PostgreSQL Type | Notes |
| :--- | :--- | :--- |
| `pupilsight_library_id` | `BIGINT GENERATED ALWAYS AS IDENTITY PK` | Primary library configuration ID. |
| `name` | `VARCHAR(255) NOT NULL` | Library branch / facility name. |
| `pupilsight_school_year_id` | `BIGINT NOT NULL` | Scoped academic school year. Unique with `name`. |
| `code` | `VARCHAR(50)` | Internal library code. |
| `max_reservation_waiting` | `INTEGER NOT NULL DEFAULT 0` | Days a reserved item is held before release. |
| `barcode_series` | `VARCHAR(100)` | Series key for accession barcodes. |
| `fn_fee_structure_id` | `BIGINT` | Associated fine/fee calculation table. |
| `checkout_limit` | `INTEGER NOT NULL DEFAULT 5` | Maximum concurrent loans per patron. |
| `renewal_limit` | `INTEGER NOT NULL DEFAULT 2` | Maximum renewals allowed per loan. |
| `reservation_limit` | `INTEGER NOT NULL DEFAULT 3` | Maximum active reservations allowed per patron. |
| `created_at` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Audit creation timestamp. |
| `updated_at` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Audit update timestamp. |

---

### 2.7. `pupilsightLibraryAssign` -> `pupilsight_library_assign`
Membership assignments connecting staff or students to a library for a given academic year.

| Field | Target PostgreSQL Type | Notes |
| :--- | :--- | :--- |
| `pupilsight_library_assign_id` | `BIGINT GENERATED ALWAYS AS IDENTITY PK` | Primary assignment ID. |
| `pupilsight_person_id` | `BIGINT NOT NULL` | Assigned person (student or staff). |
| `pupilsight_library_id` | `BIGINT NOT NULL REFERENCES pupilsight_library ON DELETE CASCADE` | Assigned library facility. |
| `pupilsight_school_year_id` | `BIGINT NOT NULL` | Active school year. Unique with `(person_id, library_id)`. |
| `assigned_by` | `BIGINT NOT NULL` | Staff member who authorized the assignment. |
| `assigned_at` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Timestamp of assignment. |

---

### 2.8. `pupilsightLibraryStockChecking` -> `pupilsight_library_stock_checking`
Inventory physical audit sessions.

| Field | Target PostgreSQL Type | Notes |
| :--- | :--- | :--- |
| `pupilsight_library_stock_checking_id` | `BIGINT GENERATED ALWAYS AS IDENTITY PK` | Session identifier. |
| `name` | `VARCHAR(255) NOT NULL` | Stock check session label. |
| `pupilsight_school_year_id` | `BIGINT NOT NULL` | School year scope. Unique with `name`. |
| `status` | `VARCHAR(50) NOT NULL DEFAULT 'Active'` | Session status (`'Active'`, `'Closed'`, `'Reconciled'`). |
| `created_by` | `BIGINT NOT NULL` | Staff member who initiated the session. |
| `start_date` | `DATE NOT NULL` | Session start date. |
| `end_date` | `DATE` | Session completion date. |
| `created_at` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Audit timestamp. |

---

### 2.9. `pupilsightLibraryStockCheckingScanned` -> `pupilsight_library_stock_checking_scanned`
Individual scan results captured during an inventory check.

| Field | Target PostgreSQL Type | Notes |
| :--- | :--- | :--- |
| `pupilsight_library_stock_checking_scanned_id` | `BIGINT GENERATED ALWAYS AS IDENTITY PK` | Scan row ID. |
| `pupilsight_library_stock_checking_id` | `BIGINT NOT NULL REFERENCES pupilsight_library_stock_checking ON DELETE CASCADE` | Audit session. |
| `pupilsight_library_item_id` | `BIGINT NOT NULL REFERENCES pupilsight_library_item` | Verified catalog item. |
| `item_name` | `VARCHAR(255) NOT NULL` | Item title snapshot at time of scan. |
| `item_author` | `VARCHAR(255)` | Author snapshot at time of scan. |
| `item_barcode` | `VARCHAR(100)` | Barcode snapshot at time of scan. |
| `item_status` | `VARCHAR(50)` | Item status observed at time of scan. |
| `is_active` | `BOOLEAN NOT NULL DEFAULT TRUE` | Scan validity flag. |
| `scanned_at` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Exact scan timestamp. |

---

### 2.10. `pupilsightLibraryWishlist` -> `pupilsight_library_wishlist`
Patron-requested items and acquisition suggestions.

| Field | Target PostgreSQL Type | Notes |
| :--- | :--- | :--- |
| `pupilsight_library_wishlist_id` | `BIGINT GENERATED ALWAYS AS IDENTITY PK` | Wishlist row ID. |
| `pupilsight_school_year_id` | `BIGINT NOT NULL` | Academic year context. |
| `pupilsight_program_id` | `BIGINT` | Academic program context. |
| `pupilsight_year_group_id` | `BIGINT` | Academic year group context. |
| `pupilsight_roll_group_id` | `BIGINT` | Class / section / roll group context. |
| `login_id` | `VARCHAR(100)` | User login account. |
| `student_id` | `BIGINT NOT NULL` | Student requester ID. |
| `wishlist_type` | `VARCHAR(100) NOT NULL` | Acquisition type (Book, Periodical, Media). |
| `wishlist_sub_type` | `VARCHAR(100)` | Subcategory or genre. |
| `wishlist_name` | `VARCHAR(255) NOT NULL` | Requested title / material description. |
| `created_at` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Date request was entered. |

---

## 3. PostgreSQL Complete DDL Script

```sql
-- ============================================================================
-- Complete PostgreSQL 15+ DDL for Library Module
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Custom ENUM Types
CREATE TYPE library_item_status AS ENUM (
    'Available', 'In Use', 'Decommissioned', 'Lost', 
    'On Loan', 'Repair', 'Reserved', 'Weeded Out', 'Discarded'
);

CREATE TYPE library_event_type AS ENUM (
    'Decommission', 'Loss', 'Loan', 'Repair', 'Reserve', 'Other'
);

CREATE TYPE library_event_status AS ENUM (
    'Available', 'Decommissioned', 'Lost', 'On Loan', 'Repair', 'Reserved', 'Returned'
);

CREATE TYPE library_return_action AS ENUM (
    'Make Available', 'Decommission', 'Repair', 'Reserve'
);

CREATE TYPE library_physical_condition AS ENUM (
    'Unspecified', 'As New', 'Lightly Worn', 'Moderately Worn', 'Damaged', 'Unusable'
);

CREATE TYPE library_ownership_type AS ENUM ('School', 'Individual');
CREATE TYPE library_image_type AS ENUM ('None', 'Link', 'File');
CREATE TYPE library_series_type AS ENUM ('Library');

-- 1. pupilsight_library
CREATE TABLE pupilsight_library (
    pupilsight_library_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    pupilsight_school_year_id BIGINT NOT NULL,
    code VARCHAR(50),
    max_reservation_waiting INTEGER DEFAULT 0 NOT NULL,
    barcode_series VARCHAR(100),
    fn_fee_structure_id BIGINT,
    checkout_limit INTEGER DEFAULT 5 NOT NULL,
    renewal_limit INTEGER DEFAULT 2 NOT NULL,
    reservation_limit INTEGER DEFAULT 3 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_library_name_year UNIQUE (name, pupilsight_school_year_id)
);

-- 2. pupilsight_library_type
CREATE TABLE pupilsight_library_type (
    pupilsight_library_type_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    active BOOLEAN DEFAULT TRUE NOT NULL,
    fields JSONB DEFAULT '[]'::jsonb NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 3. fn_library_series
CREATE TABLE fn_library_series (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    type library_series_type DEFAULT 'Library',
    series_name VARCHAR(256) NOT NULL,
    description VARCHAR(512) DEFAULT '' NOT NULL,
    format VARCHAR(256) NOT NULL,
    formatval VARCHAR(256) NOT NULL,
    start_number VARCHAR(128),
    no_of_digit INTEGER,
    start_char VARCHAR(128),
    pupilsight_school_year_id BIGINT NOT NULL,
    pupilsight_program_id BIGINT,
    class_ids VARCHAR(255),
    cdt TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    udt TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_series_name_year UNIQUE (series_name, pupilsight_school_year_id)
);

-- 4. fn_library_series_number_format
CREATE TABLE fn_library_series_number_format (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    fn_library_series_id BIGINT NOT NULL REFERENCES fn_library_series(id) ON DELETE CASCADE,
    type VARCHAR(255),
    order_wise INTEGER,
    start_number VARCHAR(128),
    no_of_digit INTEGER,
    last_no VARCHAR(128),
    start_char VARCHAR(256)
);

-- 5. pupilsight_library_item
CREATE TABLE pupilsight_library_item (
    pupilsight_library_item_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    pupilsight_library_type_id BIGINT NOT NULL REFERENCES pupilsight_library_type(pupilsight_library_type_id),
    id VARCHAR(255) NOT NULL UNIQUE,
    barcode VARCHAR(100),
    name VARCHAR(255) NOT NULL,
    producer VARCHAR(255) NOT NULL DEFAULT '',
    author VARCHAR(255),
    fields JSONB DEFAULT '{}'::jsonb NOT NULL,
    vendor VARCHAR(100) NOT NULL DEFAULT '',
    purchase_date DATE,
    arrival_date DATE,
    bill_date DATE,
    call_no VARCHAR(256),
    rack_no VARCHAR(256),
    invoice_number VARCHAR(50) NOT NULL DEFAULT '',
    image_type library_image_type DEFAULT 'None' NOT NULL,
    image_location VARCHAR(255) NOT NULL DEFAULT '',
    comment TEXT NOT NULL DEFAULT '',
    pupilsight_space_id BIGINT,
    location_detail VARCHAR(255) NOT NULL DEFAULT '',
    ownership_type library_ownership_type DEFAULT 'School' NOT NULL,
    pupilsight_person_id_ownership BIGINT,
    pupilsight_department_id BIGINT,
    replacement BOOLEAN DEFAULT TRUE NOT NULL,
    replacement_cost NUMERIC(10,2),
    pupilsight_school_year_id_replacement BIGINT,
    physical_condition library_physical_condition DEFAULT 'Unspecified' NOT NULL,
    bookable BOOLEAN DEFAULT FALSE NOT NULL,
    borrowable BOOLEAN DEFAULT TRUE NOT NULL,
    status library_item_status DEFAULT 'Available' NOT NULL,
    pupilsight_person_id_status_responsible BIGINT,
    pupilsight_person_id_status_recorder BIGINT,
    timestamp_status TIMESTAMPTZ,
    return_expected DATE,
    return_action library_return_action,
    pupilsight_person_id_return_action BIGINT,
    pupilsight_person_id_creator BIGINT NOT NULL,
    timestamp_creator TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    pupilsight_person_id_update BIGINT,
    timestamp_update TIMESTAMPTZ,
    library_book_type VARCHAR(50),
    department VARCHAR(255) NOT NULL DEFAULT '',
    price NUMERIC(12,2) DEFAULT 0.00 NOT NULL,
    semester VARCHAR(255) NOT NULL DEFAULT '',
    course VARCHAR(255) NOT NULL DEFAULT '',
    library_type VARCHAR(50),
    no_of_copies INTEGER DEFAULT 1 NOT NULL,
    publisher_place_year VARCHAR(50),
    media_type VARCHAR(50),
    book_category VARCHAR(50)
);

-- 6. pupilsight_library_item_event
CREATE TABLE pupilsight_library_item_event (
    pupilsight_library_item_event_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    pupilsight_library_item_id BIGINT NOT NULL REFERENCES pupilsight_library_item(pupilsight_library_item_id) ON DELETE CASCADE,
    type library_event_type DEFAULT 'Other' NOT NULL,
    status library_event_status DEFAULT 'Available' NOT NULL,
    pupilsight_person_id_status_responsible BIGINT,
    pupilsight_person_id_out BIGINT,
    timestamp_out TIMESTAMPTZ,
    return_expected DATE,
    return_action library_return_action,
    pupilsight_person_id_return_action BIGINT,
    timestamp_return TIMESTAMPTZ,
    pupilsight_person_id_in BIGINT
);

-- 7. pupilsight_library_assign
CREATE TABLE pupilsight_library_assign (
    pupilsight_library_assign_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    pupilsight_person_id BIGINT NOT NULL,
    pupilsight_library_id BIGINT NOT NULL REFERENCES pupilsight_library(pupilsight_library_id) ON DELETE CASCADE,
    pupilsight_school_year_id BIGINT NOT NULL,
    assigned_by BIGINT NOT NULL,
    assigned_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_person_lib_year UNIQUE (pupilsight_person_id, pupilsight_library_id, pupilsight_school_year_id)
);

-- 8. pupilsight_library_stock_checking
CREATE TABLE pupilsight_library_stock_checking (
    pupilsight_library_stock_checking_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    pupilsight_school_year_id BIGINT NOT NULL,
    status VARCHAR(50) DEFAULT 'Active' NOT NULL,
    created_by BIGINT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_stock_check_name_school_year UNIQUE (name, pupilsight_school_year_id)
);

-- 9. pupilsight_library_stock_checking_scanned
CREATE TABLE pupilsight_library_stock_checking_scanned (
    pupilsight_library_stock_checking_scanned_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    pupilsight_library_stock_checking_id BIGINT NOT NULL REFERENCES pupilsight_library_stock_checking(pupilsight_library_stock_checking_id) ON DELETE CASCADE,
    pupilsight_library_item_id BIGINT NOT NULL REFERENCES pupilsight_library_item(pupilsight_library_item_id),
    item_name VARCHAR(255) NOT NULL,
    item_author VARCHAR(255),
    item_barcode VARCHAR(100),
    item_status VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    scanned_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 10. pupilsight_library_wishlist
CREATE TABLE pupilsight_library_wishlist (
    pupilsight_library_wishlist_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    pupilsight_school_year_id BIGINT NOT NULL,
    pupilsight_program_id BIGINT,
    pupilsight_year_group_id BIGINT,
    pupilsight_roll_group_id BIGINT,
    login_id VARCHAR(100),
    student_id BIGINT NOT NULL,
    wishlist_type VARCHAR(100) NOT NULL,
    wishlist_sub_type VARCHAR(100),
    wishlist_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Indexes
CREATE INDEX idx_item_barcode ON pupilsight_library_item(barcode);
CREATE INDEX idx_item_id_accession ON pupilsight_library_item(id);
CREATE INDEX idx_item_status ON pupilsight_library_item(status);
CREATE INDEX idx_item_call_no ON pupilsight_library_item(call_no);

CREATE INDEX idx_item_name_trgm ON pupilsight_library_item USING gin (name gin_trgm_ops);
CREATE INDEX idx_item_author_trgm ON pupilsight_library_item USING gin (author gin_trgm_ops);
CREATE INDEX idx_item_fields_gin ON pupilsight_library_item USING gin (fields);

CREATE INDEX idx_item_event_active_loans 
ON pupilsight_library_item_event (pupilsight_person_id_status_responsible, return_expected)
WHERE status = 'On Loan';

CREATE INDEX idx_item_event_item_id ON pupilsight_library_item_event(pupilsight_library_item_id);
CREATE INDEX idx_lib_assign_lookup ON pupilsight_library_assign(pupilsight_person_id, pupilsight_school_year_id);
```

---

## 4. Automation Triggers

```sql
-- 1. Automatic timestamp_update
CREATE OR REPLACE FUNCTION fn_update_item_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.timestamp_update = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_item_updated_at
BEFORE UPDATE ON pupilsight_library_item
FOR EACH ROW
EXECUTE FUNCTION fn_update_item_timestamp();

-- 2. Circulation State Synchronization
CREATE OR REPLACE FUNCTION fn_sync_item_circulation_state()
RETURNS TRIGGER AS $$
BEGIN
    -- Checkout
    IF (TG_OP = 'INSERT') THEN
        IF NEW.type = 'Loan' AND NEW.status = 'On Loan' THEN
            UPDATE pupilsight_library_item
            SET status = 'On Loan',
                pupilsight_person_id_status_responsible = NEW.pupilsight_person_id_status_responsible,
                pupilsight_person_id_status_recorder = NEW.pupilsight_person_id_out,
                timestamp_status = NEW.timestamp_out,
                return_expected = NEW.return_expected,
                return_action = NEW.return_action,
                pupilsight_person_id_return_action = NEW.pupilsight_person_id_return_action
            WHERE pupilsight_library_item_id = NEW.pupilsight_library_item_id;
        END IF;

    -- Return / Renewal
    ELSIF (TG_OP = 'UPDATE') THEN
        IF NEW.status = 'Returned' AND OLD.status <> 'Returned' THEN
            UPDATE pupilsight_library_item
            SET status = CASE 
                    WHEN NEW.return_action = 'Decommission' THEN 'Decommissioned'::library_item_status
                    WHEN NEW.return_action = 'Repair' THEN 'Repair'::library_item_status
                    WHEN NEW.return_action = 'Reserve' THEN 'Reserved'::library_item_status
                    ELSE 'Available'::library_item_status
                END,
                pupilsight_person_id_status_responsible = NULL,
                pupilsight_person_id_status_recorder = NEW.pupilsight_person_id_in,
                timestamp_status = NEW.timestamp_return,
                return_expected = NULL
            WHERE pupilsight_library_item_id = NEW.pupilsight_library_item_id;

        ELSIF NEW.status = 'On Loan' AND NEW.return_expected IS DISTINCT FROM OLD.return_expected THEN
            UPDATE pupilsight_library_item
            SET return_expected = NEW.return_expected
            WHERE pupilsight_library_item_id = NEW.pupilsight_library_item_id;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sync_item_circulation
AFTER INSERT OR UPDATE ON pupilsight_library_item_event
FOR EACH ROW
EXECUTE FUNCTION fn_sync_item_circulation_state();
```

---

## 5. Backwards Compatibility View

```sql
CREATE OR REPLACE VIEW "pupilsightLibraryItem" AS 
SELECT 
    pupilsight_library_item_id AS "pupilsightLibraryItemID",
    pupilsight_library_type_id AS "pupilsightLibraryTypeID",
    id, barcode, name, producer, author, fields, vendor,
    purchase_date AS "purchaseDate",
    arrival_date AS "arrivalDate",
    bill_date AS "billDate",
    call_no AS "callNo",
    rack_no AS "rackNo",
    invoice_number AS "invoiceNumber",
    image_type AS "imageType",
    image_location AS "imageLocation",
    comment,
    pupilsight_space_id AS "pupilsightSpaceID",
    location_detail AS "locationDetail",
    ownership_type AS "ownershipType",
    pupilsight_person_id_ownership AS "pupilsightPersonIDOwnership",
    pupilsight_department_id AS "pupilsightDepartmentID",
    CASE WHEN replacement THEN 'Y' ELSE 'N' END AS replacement,
    replacement_cost AS "replacementCost",
    pupilsight_school_year_id_replacement AS "pupilsightSchoolYearIDReplacement",
    physical_condition AS "physicalCondition",
    CASE WHEN bookable THEN 'Y' ELSE 'N' END AS bookable,
    CASE WHEN borrowable THEN 'Y' ELSE 'N' END AS borrowable,
    status,
    pupilsight_person_id_status_responsible AS "pupilsightPersonIDStatusResponsible",
    pupilsight_person_id_status_recorder AS "pupilsightPersonIDStatusRecorder",
    timestamp_status AS "timestampStatus",
    return_expected AS "returnExpected",
    return_action AS "returnAction",
    pupilsight_person_id_return_action AS "pupilsightPersonIDReturnAction",
    pupilsight_person_id_creator AS "pupilsightPersonIDCreator",
    timestamp_creator AS "timestampCreator",
    pupilsight_person_id_update AS "pupilsightPersonIDUpdate",
    timestamp_update AS "timestampUpdate",
    library_book_type, department, price, semester, course, library_type,
    no_of_copies, publisher_place_year, media_type, book_category
FROM pupilsight_library_item;
```

---

## 6. Sequence Synchronization After Migration

```sql
SELECT setval(
    pg_get_serial_sequence('pupilsight_library_item', 'pupilsight_library_item_id'),
    COALESCE((SELECT MAX(pupilsight_library_item_id) FROM pupilsight_library_item), 1) + 1,
    false
);

SELECT setval(
    pg_get_serial_sequence('pupilsight_library_item_event', 'pupilsight_library_item_event_id'),
    COALESCE((SELECT MAX(pupilsight_library_item_event_id) FROM pupilsight_library_item_event), 1) + 1,
    false
);

SELECT setval(
    pg_get_serial_sequence('pupilsight_library_type', 'pupilsight_library_type_id'),
    COALESCE((SELECT MAX(pupilsight_library_type_id) FROM pupilsight_library_type), 1) + 1,
    false
);

SELECT setval(
    pg_get_serial_sequence('fn_library_series', 'id'),
    COALESCE((SELECT MAX(id) FROM fn_library_series), 1) + 1,
    false
);
```

