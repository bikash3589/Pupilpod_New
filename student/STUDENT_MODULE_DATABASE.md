# Student Module Database Structure and PostgreSQL Migration

## Scope and sources

This document describes the first-party PHP Student module in `modules/Students`, its database operations, the data relations visible in the application, and the work required to move from MySQL to PostgreSQL.

The checked-in MySQL DDL reference is [`pupilpod_table_structure.sql`](./pupilpod_table_structure.sql). Student workflows are implemented in [`modules/Students`](./modules/Students). The repository's Prisma schema is [`prisma/schema.prisma`](./prisma/schema.prisma); it declares a MySQL datasource and models an Admission-focused subset, not the complete Student Information System schema.

The SQL dump does not declare foreign-key constraints for the core Student tables. Relations below are therefore the logical/application-level relations inferred from column names and the PHP joins and writes, not a claim that MySQL currently enforces them. The dump is a schema snapshot, not necessarily the exact schema of every deployed tenant.

## Student data model

### Core records

| Table | Purpose and important columns |
|---|---|
| `pupilsightPerson` | Canonical person/student profile and identity. Primary key `pupilsightPersonID`. Holds names, gender, date of birth, usernames/password data, status/login flags, role IDs, emails, addresses, contact numbers, citizenship/identity details, emergency contacts, student ID, start/end dates, house, class-of year, transport and document references, custom serialized `fields`, soft-delete flag `is_delete`, and many school-specific legacy fields. It is a shared person table, not a student-only table. |
| `pupilsightStudentEnrolment` | Student's placement for a school year. Primary key `pupilsightStudentEnrolmentID`; person, school-year, program, year-group, roll-group and mapping IDs; `rollOrder`, `tc_taken`, `active`, `cdt`. The add workflow checks for an existing `(pupilsightPersonID, pupilsightSchoolYearID)` row, but the dump does not declare a unique constraint for that pair. |
| `pupilsightStudentEnrolmentHistory` | Snapshot/history rows for promotion and detain workflows. Uses enrollment-like person/year/program/year-group/roll-group fields and timestamp; its primary key is named `pupilsightStudentEnrolmentID`, but it is a separate table/key space. |
| `pupilsightSchoolYear` | Academic-year master (`name`, `status`, `sequenceNumber`, `firstDay`, `lastDay`). `name` and `sequenceNumber` are unique. |
| `pupilsightProgram` | Program/level master (`name`, `nameShort`, `sequenceNumber`), unique as a three-column combination. |
| `pupilsightYearGroup` | Grade/class master, with school year, name, short name, sequence, and head-of-year person ID. |
| `pupilsightRollGroup` | Section/homeroom master with school year, name, tutor/assistant person IDs, room, next-group link and attendance flag. |
| `pupilsightProgramClassSectionMapping` | Mapping among school year, program, year group and roll group, referenced by enrollment `pupilsightMappingID`. |
| `pupilsightHouse` | House master, referenced by `pupilsightPerson.pupilsightHouseID`; name and short-name pair is unique. |

### Family and guardians

| Table | Purpose and logical links |
|---|---|
| `pupilsightFamily` | Household record: name, address, status, home languages and sync value. |
| `pupilsightFamilyChild` | Person-to-family link for children; joins `pupilsightFamily` and `pupilsightPerson`. |
| `pupilsightFamilyAdult` | Person-to-family link for adults, with child access and contact permissions/priority. |
| `pupilsightFamilyRelationship` | Directed relationship between two people in a family (`pupilsightPersonID1`, `pupilsightPersonID2`, relationship label). |

### Health, updates and notes

| Table | Purpose and logical links |
|---|---|
| `pupilsightPersonMedical` | Medical summary for a person: blood type, long-term medication, tetanus status and comment. Its person ID is indexed but not declared unique in the dump. |
| `pupilsightPersonMedicalCondition` | Condition details associated with a medical record: alert level, triggers, reaction, response, medication, episode and comments. |
| `pupilsightMedicalCondition` | Condition name lookup list. |
| `pupilsightPersonMedicalUpdate` | School-year medical-update request/status and submitted medical summary, updater and timestamp. |
| `pupilsightPersonMedicalConditionUpdate` | Snapshot of a condition submitted as part of a medical update. |
| `pupilsightPersonMedicalSymptoms` | Dated symptom record, person and staff member recording it. |
| `pupilsightPersonUpdate` | Pending/complete profile-data update snapshot, school year, person, updater/status fields. |
| `pupilsightFamilyUpdate` | Family-data update workflow associated with a family and school year. |
| `pupilsightStudentNote` | Student note: student, optional category, title, body, creator and timestamp. |
| `pupilsightStudentNoteCategory` | Note category/template and active flag. |
| `pupilsightPersonField` | Custom person-field definitions, type/options/required flags and the person/module contexts where each field applies. Profile values are stored in the serialized `pupilsightPerson.fields` column. |

### Transfer, deregistration and adjacent workflows

| Table | Purpose |
|---|---|
| `pupilsightStudentTcTaken` | Transfer-certificate data associated with person, school year, program/year group/roll group, file, remark and timestamp. |
| `pupilsight_deregister_students` | Custom deregistration status log linked by person/enrollment IDs and updater. |
| `pupilsightstudent_transfer` | Custom transfer remarks linked by person/enrollment IDs and updater. |
| `pupilsightAttendanceLogPerson` | Attendance entries for a person, date, code, direction/context and recorder. |
| `pupilsightFirstAid` | First-aid event for a patient/person, school year, class placement, first aider, treatment and follow-up. |
| `pupilsightCourseClassPerson` | Person-to-course-class membership with role and reportable flag. |
| `pupilsightCourseClassMap` | Course-class mapping to roll group/year group; used by optional automatic enrollment. |
| `pupilsightActivityStudent` | Person-to-activity enrollment and status. |
| `pupilsightApplicationForm` and related application-form tables | Legacy admission/application flow that creates or links person records; separate from the core ongoing enrollment flow. |

These related tables are owned/shared with Attendance, Health, Academics, Activities, Family, Finance and Admissions. The Student module contains reports and screens that read some of these tables; their full subsystem schemas remain in the SQL DDL reference.

## Logical relations

```text
pupilsightPerson
  ├──< pupilsightStudentEnrolment >── pupilsightSchoolYear
  │      ├── pupilsightProgram
  │      ├── pupilsightYearGroup
  │      ├── pupilsightRollGroup
  │      └── pupilsightProgramClassSectionMapping
  ├── pupilsightHouse
  ├──< pupilsightFamilyChild >── pupilsightFamily
  ├──< pupilsightFamilyAdult >── pupilsightFamily
  ├──< pupilsightFamilyRelationship >── pupilsightFamily
  ├──< pupilsightPersonMedical ──< pupilsightPersonMedicalCondition
  ├──< pupilsightStudentNote >── pupilsightStudentNoteCategory
  ├──< pupilsightPersonUpdate
  ├──< pupilsightPersonMedicalUpdate
  ├──< pupilsightAttendanceLogPerson
  ├──< pupilsightFirstAid
  └──< pupilsightCourseClassPerson >── pupilsightCourseClass
```

`<` represents a one-to-many or many-to-many link. The actual DDL generally provides indexes/primary keys but not foreign-key enforcement. Some IDs are polymorphic or point to records owned by other modules; validate orphan rows before adding constraints.

## Database operations in the PHP module

| Workflow | Observed database behavior | Main implementation |
|---|---|---|
| Add student | Checks username/student ID; inserts profile into `pupilsightPerson`; creates an initial `pupilsightStudentEnrolment` for the session's school year when available. | `student_addProcess.php` |
| Edit student | Reads and updates profile fields in `pupilsightPerson`; updates the student's current-year enrollment-related values and address fields. | `student_editProcess.php` |
| Health edit | Writes school-specific health fields directly to `pupilsightPerson`. This path does not use only the normalized `pupilsightPersonMedical` tables. | `student_health_editProcess.php` |
| Add enrollment | Requires a `Full` person, checks for an existing enrollment in the selected year, inserts placement fields; optional automatic course-class membership uses `pupilsightCourseClassMap` and `pupilsightCourseClassPerson`. | `studentEnrolment_manage_addProcess.php` |
| Edit/delete enrollment | Updates placement and may reconcile course-class membership; delete removes the selected enrollment row. | `studentEnrolment_manage_editProcess.php`, `studentEnrolment_manage_deleteProcess.php` |
| Promote/detain | Copies a selected/current enrollment to `pupilsightStudentEnrolmentHistory`, then inserts a new enrollment with the requested placement. | `promote_student_addProcess.php`, `detain_student_addProcess.php` |
| Delete student | Soft-deletes the person by setting `pupilsightPerson.is_delete = 1`; it does not physically delete related records. | `student_manage_deleteProcess.php` |
| Import | Imports person/profile data and links/creates enrollment and family/person links; imported values can also touch custom school fields. | `import_student_run.php` and related import screens |
| Reports and details | Primarily reads person, enrollment, academic, family, health, attendance, activity, transport and other shared module data. | `report_*`, `student_*`, `ac_student_information_system*.php` |

Most workflows use prepared PDO statements, but SQL is tightly coupled to MySQL. Some import and custom legacy paths also build SQL by concatenating values; review parameterization as part of the migration rather than copying those statements unchanged.

## Checked-in schema caveats

1. The schema dump has no foreign keys for the Student relations described above. Add PostgreSQL foreign keys only after data cleanup, and preserve intentional nullable/legacy references.
2. Student health code writes custom columns such as `consentforhc`, `seriousillness`, `vaccination`, `blood_group`, `health_remarks`, `student_vision`, and `studen_height` on `pupilsightPerson`. These column names are not present in the checked-in `pupilpod_table_structure.sql`. Compare the target against a current production schema and identify any other tenant-specific fields before migration.
3. `pupilsightPerson` is a very wide, shared legacy table with both normalized fields and school-specific/duplicated legacy fields. Do not treat the partial `Person` model in `prisma/schema.prisma` as its complete column definition.
4. `prisma/schema.prisma` currently says `provider = "mysql"` and explicitly models an Admission slice. It is not a ready-made PostgreSQL model or the complete Student module schema.
5. Student code can refer to adjacent module tables (for example Finance invoices, course classes, attendance and applications). Migrate every table used by enabled features, not only the core SIS tables.

## MySQL-to-PostgreSQL setup and migration

### Current application connection

The bootstrap instantiates `Pupilsight\Database\MySqlConnector` in `pupilsight.php`; the connector constructs a `mysql:` PDO DSN and issues MySQL session/database commands. `config.php` contains database configuration. There is no PostgreSQL connector switch in the inspected Student path, so changing only the DSN or database server will not make the application PostgreSQL-compatible.

### Recommended migration sequence

1. **Inventory the deployed schema.** Take a consistent backup and export the schema from the actual source database. Compare it with `pupilpod_table_structure.sql`, especially `pupilsightPerson`, health fields, custom columns, indexes, views, triggers and any tenant-specific tables.
2. **Freeze or plan writes.** Choose a maintenance window or a tested incremental replication/cutover strategy. Do not migrate live writes from an unsynchronized snapshot.
3. **Create PostgreSQL DDL.** Convert all required tables, indexes, unique constraints and defaults. Normalize table/column names consistently. A practical compatibility convention is unquoted lowercase identifiers because PostgreSQL folds unquoted identifiers to lowercase; update all SQL that currently uses MySQL backticks. Alternatively preserve quoted mixed-case names only if every query consistently quotes them.
4. **Convert MySQL-specific types/definitions.** Typical mappings: `AUTO_INCREMENT` to `GENERATED BY DEFAULT AS IDENTITY`; unsigned integers to a sufficiently wide signed type plus range checks where needed; `ENUM` to `VARCHAR` with `CHECK` constraints or PostgreSQL enums; `TINYINT(1)` to `BOOLEAN` only where it is genuinely boolean; remove `ZEROFILL` and keep display padding in the application; `DATETIME`/`TIMESTAMP` to an intentional `timestamp` or `timestamptz` policy. MySQL `ON UPDATE CURRENT_TIMESTAMP` requires a PostgreSQL trigger or explicit application update.
5. **Load data.** Use a reviewed migration tool or export/import pipeline (for example, `pgloader` after validating its type/name conversions). Preserve IDs, nulls, character encoding, enum values, binary/document references and timestamp semantics. Load referenced/master tables before dependent data if foreign keys are enabled.
6. **Reset sequences.** After preserving explicit IDs, set each identity sequence to at least the table's maximum key before enabling writes.
7. **Validate.** Compare per-table row counts, primary-key ranges, nullability, unique-key violations and orphan references. Check representative student profiles, multi-year enrollment histories, family links, health updates, notes, soft deletes and course-class assignments. Verify every imported sequence generates a new unused ID.
8. **Run application compatibility tests.** Exercise student add/edit, enrollment, promote/detain, import, reports, family/health, and any enabled adjacent features against a PostgreSQL copy before cutover. Keep a tested rollback path.

### Application work required before cutover

- Implement a PostgreSQL connection/bootstrap path and configure `PDO_PGSQL`; do not instantiate `MySqlConnector` for PostgreSQL.
- Remove MySQL-only connector behavior such as `CREATE DATABASE IF NOT EXISTS`, `USE`, MySQL `sql_mode`, and MySQL-specific encoding setup.
- Replace all MySQL SQL syntax across the Student workflows and any invoked shared modules, including `INSERT ... SET`, backtick quoting, `UPDATE ... JOIN`, `ON DUPLICATE KEY`, MySQL-specific functions, and engine/collation assumptions.
- Replace MySQL-generated-ID calls with PostgreSQL-compatible `INSERT ... RETURNING <id>` or the repository's portable connection helper. Verify every `lastInsertID()` consumer.
- Audit `rowCount()` checks after `SELECT`; fetch and test rows explicitly where behavior must be driver-independent.
- Preserve `Y`/`N` string flags if application logic expects them; do not silently change them to booleans. Review enum/status values and case-sensitive comparisons.
- Search beyond `modules/Students`: shared core, import/export, reports and related modules issue queries against the same schema.
- If Prisma is adopted for this application, model the complete target schema, change the datasource provider and generate/test migrations only after deciding Prisma will own schema changes. The existing Admission-only Prisma model is not a substitute for this migration.

## PostgreSQL smoke-check queries

Run equivalent checks in the target database after loading data; adjust identifier casing if a different naming convention is chosen.

```sql
-- Enrollment rows without a student/person.
SELECT e.pupilsightStudentEnrolmentID, e.pupilsightPersonID
FROM pupilsightStudentEnrolment AS e
LEFT JOIN pupilsightPerson AS p
  ON p.pupilsightPersonID = e.pupilsightPersonID
WHERE p.pupilsightPersonID IS NULL;

-- Duplicate student/year enrollments (the legacy application checks this,
-- but the checked-in DDL does not enforce it with a unique constraint).
SELECT pupilsightPersonID, pupilsightSchoolYearID, COUNT(*)
FROM pupilsightStudentEnrolment
GROUP BY pupilsightPersonID, pupilsightSchoolYearID
HAVING COUNT(*) > 1;

-- Profile rows with missing year-group or school-year masters.
SELECT e.pupilsightStudentEnrolmentID
FROM pupilsightStudentEnrolment AS e
LEFT JOIN pupilsightSchoolYear AS sy
  ON sy.pupilsightSchoolYearID = e.pupilsightSchoolYearID
LEFT JOIN pupilsightYearGroup AS yg
  ON yg.pupilsightYearGroupID = e.pupilsightYearGroupID
WHERE sy.pupilsightSchoolYearID IS NULL
   OR yg.pupilsightYearGroupID IS NULL;
```

Do not add a unique `(pupilsightPersonID, pupilsightSchoolYearID)` constraint until duplicate rows have been reviewed and the business rule is confirmed.
