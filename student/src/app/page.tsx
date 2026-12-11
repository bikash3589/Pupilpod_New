"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import styles from "./page.module.css";
import { type Student } from "./student-data";
import StudentManagementView from "./student-management-view";

// STORAGE_KEY removed – data now comes from PostgreSQL via API
const columns: { key: keyof Student; label: string; className?: string }[] = [
  { key: "name", label: "Name" },
  { key: "admissionNo", label: "Admission No / ERP ID" },
  { key: "username", label: "Username" },
  { key: "phone", label: "Phone / Email" },
  { key: "className", label: "Program / Academic Year" },
  { key: "fatherName", label: "Father Detail" },
  { key: "motherName", label: "Mother Detail" },
  { key: "siblings", label: "Sibling" },
];
const menuGroups = {
  Admissions: ["Application form", "Manage Applications", "Student Enrollment"],
  "Import & Export": ["Data Update", "Import Student's"],
  Medical: ["First Aid Record", "Manage Medical Forms"],
  Profiles: ["Login Accounts", "Student Detail Profiles", "Student Profile", "Student to Elective Assignment", "View Student Profile"],
  Reports: [
    "Age & Gender Summary",
    "Emergency Data Summary",
    "Emergency SMS by Transport",
    "Emergency SMS by Year Group",
    "Family Address by Student",
    "Left Students",
    "Letters Home by Roll Group",
    "Medical Data Summary",
    "New Students",
    "Privacy Choices by Student",
    "Roll Group Summary",
    "Student ID Cards",
  ],
  Visualise: ["Student Enrolment Trends"],
};
type MenuGroup = "Profiles" | "Reports" | "Visualise";
type CurrentView =
  | "studentProfiles"
  | "applicationForm"
  | "manageApplications"
  | "studentEnrollment"
  | "dataUpdate"
  | "importStudents"
  | "firstAidRecord"
  | "manageMedicalForms"
  | "management"
  | "addStudentPage"
  | "buttonPermission"
  | "addStudentEnrolment"
  | "addFirstAidRecord"
  | "addMedicalForm"
  | "studentEnrolmentTrends";
const toolbarRows = [
  [
    "Send SMS",
    "Send Email",
    "Send App Notification",
    "SMS - SENT ITEMS",
    "Assign Students to Section",
    "Student Enrollment",
    "Remove Enrollment",
    "Add",
  ],
  [
    "Bulk Delete",
    "Bulk De-Register",
    "Export",
    "Button Permission",
    "Deleted Student List",
    "De-Registered Student List",
    "Letter",
    "Promote",
    "Detain",
  ],
  [
    "Photo Download",
    "Parent Photo Download",
    "Print IdCard",
    "Generate Barcode",
    "Hall Ticket",
    "Assign Secondary Section",
    "View Secondary Section Student",
  ],
  ["View All Masked Data"],
];
const emptyForm = (): Omit<Student, "id"> => ({
  name: "",
  admissionNo: "",
  erpId: "",
  username: "",
  phone: "",
  email: "",
  program: "CBSE",
  className: "CBSE-CLASS 1-A",
  section: "A",
  academicYear: "2026-2027",
  fatherName: "",
  fatherPhone: "",
  motherName: "",
  motherPhone: "",
  motherEmail: "",
  siblings: 0,
});

function Badge({ children, tone = "blue" }: { children: ReactNode; tone?: "teal" | "purple" | "orange" | "blue" | "green" }) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children || "—"}</span>;
}

export default function Home() {
  const [students, setStudents] = useState<Student[]>([]);
  // Removed local-storage readiness flag – not needed with API
  const [storageError, setStorageError] = useState("");
  const [notice, setNotice] = useState("");
  const [filterProgram, setFilterProgram] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [filterSection, setFilterSection] = useState("");
  const [filterSearch, setFilterSearch] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({ program: "", className: "", section: "", search: "" });
  const [tableSearch, setTableSearch] = useState("");
  const [pageSize, setPageSize] = useState(15);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState<keyof Student>("name");
  const [sortAscending, setSortAscending] = useState(true);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [openActionFor, setOpenActionFor] = useState<string | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<Omit<Student, "id">>(emptyForm);
  const [currentView, setCurrentView] = useState<CurrentView>("studentProfiles");
  const [selectedMenuItem, setSelectedMenuItem] = useState("");
  const [selectedMenuGroup, setSelectedMenuGroup] = useState<MenuGroup>("Profiles");
  const [medSearchFor, setMedSearchFor] = useState("");
  const [medTableSearch, setMedTableSearch] = useState("");
  const [medPageSize, setMedPageSize] = useState(25);
  const [medCurrentPage, setMedCurrentPage] = useState(1);
  const [medicalForms, setMedicalForms] = useState<any[]>([]);
  const [medFormProgram, setMedFormProgram] = useState("");
  const [medFormClass, setMedFormClass] = useState("");
  const [medFormSection, setMedFormSection] = useState("");
  const [medFormStudentId, setMedFormStudentId] = useState("");
  const [medFormBloodType, setMedFormBloodType] = useState("");
  const [medFormLongTermMed, setMedFormLongTermMed] = useState("");
  const [medFormTetanus, setMedFormTetanus] = useState("");
  const [medFormComment, setMedFormComment] = useState("");
  const [aidFilterProgram, setAidFilterProgram] = useState("");
  const [aidFilterClass, setAidFilterClass] = useState("");
  const [aidFilterSection, setAidFilterSection] = useState("");
  const [aidSearchName, setAidSearchName] = useState("");
  const [aidTableSearch, setAidTableSearch] = useState("");
  const [aidPageSize, setAidPageSize] = useState(25);
  const [aidCurrentPage, setAidCurrentPage] = useState(1);
  const [firstAidRecords, setFirstAidRecords] = useState<any[]>([]);
  const [aidFormProgram, setAidFormProgram] = useState("");
  const [aidFormClass, setAidFormClass] = useState("");
  const [aidFormSection, setAidFormSection] = useState("");
  const [aidFormStudentId, setAidFormStudentId] = useState("");
  const [aidFormFirstAider, setAidFormFirstAider] = useState("Gopi Gopi");
  const [aidFormDate, setAidFormDate] = useState("11/11/2026");
  const [aidFormTime, setAidFormTime] = useState("15:43");
  const [aidFormDescription, setAidFormDescription] = useState("");
  const [aidFormActionTaken, setAidFormActionTaken] = useState("");
  const [aidFormFollowUp, setAidFormFollowUp] = useState("");
  const [trendStartDate, setTrendStartDate] = useState("01/04/2025");
  const [trendEndDate, setTrendEndDate] = useState("31/08/2026");
  const [trendInterval, setTrendInterval] = useState("1 Week");
  const [trendYearGroups, setTrendYearGroups] = useState<string[]>(["All"]);
  const [trendSubmitted, setTrendSubmitted] = useState(false);
  const [enrollAcademicYear, setEnrollAcademicYear] = useState("2026-2027");
  const [enrollSearchFor, setEnrollSearchFor] = useState("");
  const [enrollTableSearch, setEnrollTableSearch] = useState("");
  const [enrollPageSize, setEnrollPageSize] = useState(25);
  const [enrollCurrentPage, setEnrollCurrentPage] = useState(1);
  const [enrollSelectedRows, setEnrollSelectedRows] = useState<Set<string>>(new Set());
  const [enrolFormStudent, setEnrolFormStudent] = useState("");
  const [enrolFormProgram, setEnrolFormProgram] = useState("");
  const [enrolFormClass, setEnrolFormClass] = useState("");
  const [enrolFormSection, setEnrolFormSection] = useState("");
  const [isBulkAddModalOpen, setIsBulkAddModalOpen] = useState(false);
  const [bulkProgram, setBulkProgram] = useState("");
  const [bulkClass, setBulkClass] = useState("");
  const [bulkSection, setBulkSection] = useState("");
  const [manageAcademicYear, setManageAcademicYear] = useState("2026-2027");
  const [manageSearchFor, setManageSearchFor] = useState("");
  const [manageYearGroup, setManageYearGroup] = useState("");
  const [manageTableSearch, setManageTableSearch] = useState("");
  const [managePageSize, setManagePageSize] = useState(25);
  const [manageCurrentPage, setManageCurrentPage] = useState(1);
  const [applications, setApplications] = useState<any[]>([]);
  const [selectedRole, setSelectedRole] = useState("Administrator");
  const [permissions, setPermissions] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<{ id: string; staffCode?: string; name: string; role?: string }[]>([]);
  const [applicationFormData, setApplicationFormData] = useState({
    surname: "",
    firstName: "",
    preferredName: "",
    officialName: "",
    nameInCharacters: "",
    gender: "",
    dob: "",
    homeLanguagePrimary: "",
    homeLanguageSecondary: "",
    firstLanguage: "",
    secondLanguage: "",
    thirdLanguage: "",
    countryOfBirth: "",
    citizenship: "",
    anticipatedYearOfEntry: "",
    intendedStartDate: "",
    yearGroupAtEntry: "",
    currentSchoolRefEmail: "",
    previousSchools: [
      { name: "", address: "", grades: "", language: "", joiningDate: "" },
      { name: "", address: "", grades: "", language: "", joiningDate: "" },
    ],
    homeAddress: "",
    homeAddressDistrict: "",
    homeAddressCountry: "",
    parentTitle: "",
    parentSurname: "",
    parentFirstName: "",
    parentPreferredName: "",
    parentOfficialName: "",
    parentNameInCharacters: "",
    parentGender: "",
    parentRelationship: "",
    parentFirstLanguage: "",
    parentSecondLanguage: "",
    parentCitizenship: "",
    parentNationalId: "",
    parentResidencyVisaType: "",
    parentVisaExpiry: "",
    parentEmail: "",
    parentPhone1Type: "",
    parentPhone1Code: "",
    parentPhone1Number: "",
    parentPhone2Type: "",
    parentPhone2Code: "",
    parentPhone2Number: "",
    parentProfession: "",
    parentEmployer: "",
    noSecondParent: false,
    parent2Title: "",
    parent2Surname: "",
    parent2FirstName: "",
    parent2PreferredName: "",
    parent2OfficialName: "",
    parent2NameInCharacters: "",
    parent2Gender: "",
    parent2Relationship: "",
    parent2FirstLanguage: "",
    parent2SecondLanguage: "",
    parent2Citizenship: "",
    parent2NationalId: "",
    parent2ResidencyVisaType: "",
    parent2VisaExpiry: "",
    parent2Email: "",
    parent2Phone1Type: "",
    parent2Phone1Code: "",
    parent2Phone1Number: "",
    parent2Phone2Type: "",
    parent2Phone2Code: "",
    parent2Phone2Number: "",
    parent2Profession: "",
    parent2Employer: "",
    siblings: [
      { name: "", dob: "", school: "", joiningDate: "" },
      { name: "", dob: "", school: "", joiningDate: "" },
      { name: "", dob: "", school: "", joiningDate: "" },
    ],
    languageChoice: "",
    languageChoiceExperience: "",
    scholarshipInterest: "No",
    scholarshipRequired: "No",
    howDidYouHear: "",
    agreeToTerms: false,
    skipNotificationEmail: true,
  });

  useEffect(() => {
    const handleLocation = () => {
      const params = new URLSearchParams(window.location.search);
      if (params.get("view") === "application-form") {
        setCurrentView("applicationForm");
      } else if (params.get("view") === "manage-applications") {
        setCurrentView("manageApplications");
      } else if (params.get("view") === "student-enrollment") {
        setCurrentView("studentEnrollment");
      } else if (params.get("view") === "data-update") {
        setCurrentView("dataUpdate");
      } else if (params.get("view") === "import-students") {
        setCurrentView("importStudents");
      } else if (params.get("view") === "first-aid-record") {
        setCurrentView("firstAidRecord");
      } else if (params.get("view") === "manage-medical-forms") {
        setCurrentView("manageMedicalForms");
      } else if (params.get("view") === "student-enrolment-trends") {
        setCurrentView("studentEnrolmentTrends");
        setSelectedMenuItem("Student Enrolment Trends");
        setSelectedMenuGroup("Visualise");
      } else if (params.get("view") === "management") {
        const group = params.get("group");
        const item = params.get("item") ?? "";
        if (group === "Visualise" || item === "Student Enrolment Trends") {
          setCurrentView("studentEnrolmentTrends");
          setSelectedMenuItem("Student Enrolment Trends");
          setSelectedMenuGroup("Visualise");
        } else {
          if (group === "Profiles" || group === "Reports" || group === "Visualise") {
            setSelectedMenuGroup(group);
          }
          setSelectedMenuItem(item);
          setCurrentView("management");
        }
      } else if (params.get("view") === "add-student") {
        setCurrentView("addStudentPage");
      } else if (params.get("view") === "button-permission") {
        setCurrentView("buttonPermission");
      } else if (params.get("view") === "add-student-enrolment") {
        setCurrentView("addStudentEnrolment");
      } else if (params.get("view") === "add-first-aid-record") {
        setCurrentView("addFirstAidRecord");
      } else if (params.get("view") === "add-medical-form") {
        setCurrentView("addMedicalForm");
      } else {
        setCurrentView("studentProfiles");
        setSelectedMenuItem("");
      }
    };
    handleLocation();
    window.addEventListener("popstate", handleLocation);
    return () => window.removeEventListener("popstate", handleLocation);
  }, []);

  // Load students from PostgreSQL API
  const fetchStudents = async () => {
    try {
      const res = await fetch('/api/students');
      if (!res.ok) throw new Error('Failed to fetch students');
      const data: Student[] = await res.json();
      setStudents(data);
    } catch (e) {
      console.error(e);
      setNotice('Error loading students from database');
    }
  };

  // Load admissions applications from PostgreSQL API
  const fetchApplications = async () => {
    try {
      const res = await fetch('/api/applications');
      if (!res.ok) throw new Error('Failed to fetch applications');
      const data = await res.json();
      setApplications(data);
    } catch (e) {
      console.error(e);
    }
  };

  const submitApplicationForm = async () => {
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(applicationFormData),
      });
      if (!res.ok) throw new Error('Failed to submit application');
      setNotice('Application form submitted and saved to PostgreSQL successfully!');
      await fetchApplications();
      setCurrentView('manageApplications');
      window.history.pushState(null, '', '?view=manage-applications');
    } catch (e) {
      console.error(e);
      setNotice('Failed to submit application to database.');
    }
  };

  const deleteApplication = async (id: string) => {
    if (!window.confirm('Delete this application from database?')) return;
    try {
      const res = await fetch(`/api/applications/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete application');
      setNotice('Application deleted from database.');
      await fetchApplications();
    } catch (e) {
      console.error(e);
      setNotice('Failed to delete application.');
    }
  };

  const fetchPermissions = async () => {
    try {
      const res = await fetch('/api/permissions');
      if (!res.ok) throw new Error('Failed to fetch permissions');
      const data = await res.json();
      setPermissions(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchStaff = async () => {
    try {
      const res = await fetch('/api/staff');
      if (!res.ok) throw new Error('Failed to fetch staff');
      const data = await res.json();
      setStaffList(data);
    } catch (e) {
      console.error(e);
    }
  };

  const saveAllPermissions = async () => {
    try {
      const res = await fetch('/api/permissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(permissions),
      });
      if (!res.ok) throw new Error('Failed to save permissions');
      setNotice('Student View Button Permissions saved to PostgreSQL successfully!');
    } catch (e) {
      console.error(e);
      setNotice('Failed to save permissions to database.');
    }
  };

  const fetchFirstAidRecords = async () => {
    try {
      const res = await fetch('/api/first-aid');
      if (res.ok) {
        const data = await res.json();
        setFirstAidRecords(data);
      }
    } catch (e) {
      console.error("Failed to fetch first aid records:", e);
    }
  };

  const deleteFirstAidRecord = async (id: string) => {
    if (!window.confirm("Delete this first aid record from database?")) return;
    try {
      const res = await fetch(`/api/first-aid/${id}`, { method: "DELETE" });
      if (res.ok) {
        setNotice("First aid record deleted from database.");
        await fetchFirstAidRecords();
      }
    } catch (e) {
      console.error(e);
      setNotice("Failed to delete first aid record.");
    }
  };

  const submitFirstAidRecord = async () => {
    if (!aidFormStudentId) {
      setNotice("Please select a Patient (Student).");
      return;
    }
    const selectedStudent = students.find((s) => s.id === aidFormStudentId);
    const studentName = selectedStudent ? selectedStudent.name : "";

    try {
      const res = await fetch("/api/first-aid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: aidFormStudentId,
          studentName,
          program: aidFormProgram || (selectedStudent ? selectedStudent.program : ""),
          className: aidFormClass || (selectedStudent ? selectedStudent.className.replace(/^CBSE-/i, "").replace(/^ICSE-/i, "").replace(/-[A-Z]$/i, "") : ""),
          section: aidFormSection || (selectedStudent ? selectedStudent.section : ""),
          firstAider: aidFormFirstAider || "Gopi Gopi",
          incidentDate: aidFormDate,
          incidentTime: aidFormTime,
          description: aidFormDescription,
          actionTaken: aidFormActionTaken,
          followUp: aidFormFollowUp,
        }),
      });

      if (!res.ok) throw new Error("Failed to save first aid record");

      setNotice("First Aid Record saved to PostgreSQL database successfully!");
      await fetchFirstAidRecords();
      setCurrentView("firstAidRecord");
      window.history.pushState(null, "", "?view=first-aid-record");
    } catch (err) {
      console.error(err);
      setNotice("Failed to save first aid record to database.");
    }
  };

  const fetchMedicalForms = async () => {
    try {
      const res = await fetch('/api/medical-forms');
      if (res.ok) {
        const data = await res.json();
        setMedicalForms(data);
      }
    } catch (e) {
      console.error("Failed to fetch medical forms:", e);
    }
  };

  const deleteMedicalForm = async (id: string) => {
    if (!window.confirm("Delete this medical form from database?")) return;
    try {
      const res = await fetch(`/api/medical-forms/${id}`, { method: "DELETE" });
      if (res.ok) {
        setNotice("Medical form deleted from database.");
        await fetchMedicalForms();
      }
    } catch (e) {
      console.error(e);
      setNotice("Failed to delete medical form.");
    }
  };

  const submitMedicalForm = async () => {
    if (!medFormStudentId) {
      setNotice("Please select a Student.");
      return;
    }
    const selectedStudent = students.find((s) => s.id === medFormStudentId);
    const studentName = selectedStudent ? selectedStudent.name : "";
    const prog = medFormProgram || (selectedStudent ? selectedStudent.program : "");
    const cls = medFormClass || (selectedStudent ? selectedStudent.className.replace(/^CBSE-/i, "").replace(/^ICSE-/i, "").replace(/-[A-Z]$/i, "") : "");
    const sec = medFormSection || (selectedStudent ? selectedStudent.section : "");
    const rollGroup = `${prog} - ${cls}${sec ? ` (${sec})` : ""}`.trim();

    try {
      const res = await fetch("/api/medical-forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: medFormStudentId,
          studentName,
          program: prog,
          className: cls,
          section: sec,
          rollGroup,
          bloodType: medFormBloodType,
          longTermMedication: medFormLongTermMed,
          tetanus10Years: medFormTetanus,
          comment: medFormComment,
        }),
      });

      if (!res.ok) throw new Error("Failed to save medical form");

      setNotice("Medical form saved to PostgreSQL database successfully!");
      await fetchMedicalForms();
      setCurrentView("manageMedicalForms");
      window.history.pushState(null, "", "?view=manage-medical-forms");
    } catch (err) {
      console.error(err);
      setNotice("Failed to save medical form to database.");
    }
  };

  useEffect(() => {
    if (currentView === "buttonPermission") {
      fetchPermissions();
      fetchStaff();
    } else if (currentView === "firstAidRecord") {
      fetchFirstAidRecords();
    } else if (currentView === "manageMedicalForms") {
      fetchMedicalForms();
    }
  }, [currentView]);

  useEffect(() => {
    fetchStudents();
    fetchApplications();
    fetchPermissions();
    fetchStaff();
    fetchFirstAidRecords();
    fetchMedicalForms();
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isBulkAddModalOpen) {
        setIsBulkAddModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isBulkAddModalOpen]);

  const handleBulkEnrolSubmit = async () => {
    if (!bulkProgram) {
      setNotice("Please select a Program.");
      return;
    }
    if (!bulkClass) {
      setNotice("Please select a Class.");
      return;
    }
    if (enrollSelectedRows.size === 0) {
      setNotice("Please select at least one student.");
      return;
    }

    try {
      const studentIds = Array.from(enrollSelectedRows);
      const res = await fetch("/api/students/bulk-enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentIds,
          program: bulkProgram,
          className: bulkClass,
          section: bulkSection,
          academicYear: "2026-2027",
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to bulk enrol students");
      }

      const data = await res.json();
      setNotice(`Successfully enrolled ${data.count || studentIds.length} students in ${bulkProgram} ${bulkClass}${bulkSection ? ` - Section ${bulkSection}` : ""}! Data saved to PostgreSQL.`);
      setIsBulkAddModalOpen(false);
      setEnrollSelectedRows(new Set());
      await fetchStudents();
    } catch (err) {
      console.error(err);
      setNotice("Failed to bulk enrol students. Please try again.");
    }
  };

  const persistStudents = (nextStudents: Student[]) => {
    setStudents(nextStudents);
  };

  const filteredStudents = useMemo(() => {
    const filterTerm = appliedFilters.search.trim().toLowerCase();
    const tableTerm = tableSearch.trim().toLowerCase();
    return students
      .filter((student) => {
        if (appliedFilters.program && student.program !== appliedFilters.program) return false;
        if (appliedFilters.className && student.className !== appliedFilters.className) return false;
        if (appliedFilters.section && student.section !== appliedFilters.section) return false;
        const text = `${student.name} ${student.admissionNo} ${student.erpId} ${student.username} ${student.phone} ${student.email} ${student.className} ${student.fatherName} ${student.motherName}`.toLowerCase();
        return (!filterTerm || text.includes(filterTerm)) && (!tableTerm || text.includes(tableTerm));
      })
      .sort((left, right) => {
        const a = left[sortKey];
        const b = right[sortKey];
        const result = typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b));
        return sortAscending ? result : -result;
      });
  }, [students, appliedFilters, tableSearch, sortKey, sortAscending]);

  const pageCount = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const visiblePage = Math.min(currentPage, pageCount);
  const visibleStudents = filteredStudents.slice((visiblePage - 1) * pageSize, visiblePage * pageSize);
  const programOptions = Array.from(new Set(students.map((student) => student.program))).sort();
  const classOptions = Array.from(new Set(students.map((student) => student.className))).sort();
  const sectionOptions = Array.from(new Set(students.map((student) => student.section))).sort();
  const firstEntry = filteredStudents.length === 0 ? 0 : (visiblePage - 1) * pageSize + 1;
  const lastEntry = Math.min(visiblePage * pageSize, filteredStudents.length);

  const openAddStudentPage = () => {
    setEditingStudent(null);
    setForm(emptyForm());
    setCurrentView("addStudentPage");
    setSelectedMenuItem("");
    window.history.pushState(null, "", "?view=add-student");
  };

  const navigateToMenuPage = (group: MenuGroup, item: string) => {
    setSelectedMenuGroup(group);
    setSelectedMenuItem(item);
    setCurrentView("management");
    window.history.pushState(
      null,
      "",
      `?view=management&group=${encodeURIComponent(group)}&item=${encodeURIComponent(item)}`,
    );
  };

  const openEditForm = (student: Student) => {
    setEditingStudent(student);
    setForm({ ...student });
    setOpenActionFor(null);
    setIsModalOpen(true);
  };

  const saveStudent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      if (editingStudent) {
        const res = await fetch(`/api/students/${editingStudent.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Failed to update student profile");
        setNotice("Student profile updated in database.");
      } else {
        const res = await fetch("/api/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Failed to enroll student");
        setNotice("Student enrolled and saved to database successfully.");
        if (currentView === "addStudentPage") {
          setCurrentView("studentProfiles");
          window.history.pushState(null, "", "/");
        }
      }
      await fetchStudents();
    } catch (e) {
      console.error(e);
      setNotice("Failed to save student to database.");
    } finally {
      setEditingStudent(null);
      setIsModalOpen(false);
    }
  };

  const deleteStudent = async (student: Student) => {
    if (!window.confirm(`Delete ${student.name}'s profile?`)) return;
    try {
      const res = await fetch(`/api/students/${student.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete student");
      setNotice("Student profile deleted from database.");
      await fetchStudents();
    } catch (e) {
      console.error(e);
      setNotice("Failed to delete student from database.");
    } finally {
      setOpenActionFor(null);
    }
  };

const exportStudents = () => {
  const headers = ["Name", "Admission No", "ERP ID", "Username", "Phone", "Email", "Program", "Class", "Section", "Academic Year"];
  const rows = filteredStudents.map((student) =>
    [student.name, student.admissionNo, student.erpId, student.username, student.phone, student.email, student.program, student.className, student.section, student.academicYear]
      .map((value) => `"${String(value).replaceAll('"', '""')}"`)
      .join(","),
  );
  const blob = new Blob([[headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "student-profiles.csv";
  link.click();
  URL.revokeObjectURL(url);
  setNotice(`Exported ${filteredStudents.length} student profile${filteredStudents.length === 1 ? "" : "s"}.`);
};

const handleToolbarAction = (action: string) => {
  if (action === "Button Permission") {
    setCurrentView("buttonPermission");
    setSelectedMenuItem("");
    window.history.pushState(null, "", "?view=button-permission");
    return;
  }
  const perm = permissions.find((p) => p.buttonName === action);
  if (perm && !perm.isEnabled) {
    setNotice(`Access Restricted: "${action}" is disabled for "${selectedRole}" in PostgreSQL Button Permissions.`);
    return;
  }
  if (action === "Add") {
    openAddStudentPage();
    return;
  }
  if (action === "Export") {
    exportStudents();
    return;
  }
  if (action === "Bulk Delete") {
    if (window.confirm(`Delete all ${students.length} student profiles from PostgreSQL?`)) {
      Promise.all(students.map((s) => fetch(`/api/students/${s.id}`, { method: 'DELETE' })))
        .then(() => fetchStudents())
        .then(() => setNotice("All student profiles were removed from PostgreSQL database."));
    }
    return;
  }
  setNotice(`Action "${action}" triggered.`);
};

const applyFilters = () => {
  setCurrentPage(1);
  setAppliedFilters({
    program: filterProgram,
    className: filterClass,
    section: filterSection,
    search: filterSearch,
  });
};

const clearFilters = () => {
  setCurrentPage(1);
  setFilterProgram("");
  setFilterClass("");
  setFilterSection("");
  setFilterSearch("");
  setAppliedFilters({ program: "", className: "", section: "", search: "" });
};

const changeSort = (key: keyof Student) => {
  if (sortKey === key) setSortAscending(!sortAscending);
  else {
    setSortKey(key);
    setSortAscending(true);
  }
};
return (
  <div className={styles.page}>
    <header className={styles.pageHeader}>
      <h1>
        {currentView === "manageApplications"
          ? "Manage Applications"
          : currentView === "applicationForm"
            ? "Application Form"
            : currentView === "studentEnrollment" || currentView === "addStudentEnrolment"
              ? currentView === "addStudentEnrolment" ? "Add Student Enrolment" : "Student Enrollment"
              : currentView === "buttonPermission"
                ? "Student View Button Permission"
                : currentView === "dataUpdate" || currentView === "importStudents"
                  ? "Student Data Update From File"
                : currentView === "firstAidRecord" || currentView === "addFirstAidRecord"
                  ? currentView === "addFirstAidRecord" ? "Add" : "First Aid Records"
                  : currentView === "manageMedicalForms" || currentView === "addMedicalForm"
                    ? currentView === "addMedicalForm" ? "Add" : "Manage Medical Forms"
                    : currentView === "studentEnrolmentTrends"
                      ? "Student Enrolment Trends"
                    : currentView === "management"
                      ? selectedMenuItem
                      : currentView === "addStudentPage"
                        ? "Add Student"
                        : "Student Profiles"}
      </h1>
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <a
          href="#"
          onClick={(event) => {
            event.preventDefault();
            setCurrentView("studentProfiles");
            setSelectedMenuItem("");
            window.history.pushState(null, "", "/");
          }}
        >
          Home
        </a>
        <span>/</span>
        <a
          href="#"
          onClick={(event) => {
            event.preventDefault();
            setCurrentView("studentProfiles");
            setSelectedMenuItem("");
            window.history.pushState(null, "", "/");
          }}
        >
          People
        </a>
        <span>/</span>
        <a
          href="#"
          onClick={(event) => {
            event.preventDefault();
            setCurrentView("studentProfiles");
            setSelectedMenuItem("");
            window.history.pushState(null, "", "/");
          }}
        >
          Students
        </a>
        <span>/</span>
        {currentView === "addFirstAidRecord" ? (
          <>
            <a
              href="#"
              onClick={(event) => {
                event.preventDefault();
                setCurrentView("firstAidRecord");
                window.history.pushState(null, "", "?view=first-aid-record");
              }}
            >
              First Aid Records
            </a>
            <span>/</span>
            <span className={styles.currentCrumb}>Add</span>
          </>
        ) : currentView === "addMedicalForm" ? (
          <>
            <a
              href="#"
              onClick={(event) => {
                event.preventDefault();
                setCurrentView("manageMedicalForms");
                window.history.pushState(null, "", "?view=manage-medical-forms");
              }}
            >
              Manage Medical Forms
            </a>
            <span>/</span>
            <span className={styles.currentCrumb}>Add</span>
          </>
        ) : (
          <span className={styles.currentCrumb}>
            {currentView === "manageApplications"
              ? "Manage Applications"
              : currentView === "applicationForm"
                ? "Application Form"
                : currentView === "studentEnrollment" || currentView === "addStudentEnrolment"
                  ? currentView === "addStudentEnrolment" ? "Add Student Enrolment" : "Student Enrollment"
                  : currentView === "buttonPermission"
                    ? "Student View Button Permission"
                    : currentView === "dataUpdate" || currentView === "importStudents"
                      ? "Student Data Update From File"
                    : currentView === "firstAidRecord"
                      ? "First Aid Records"
                      : currentView === "manageMedicalForms"
                        ? "Manage Medical Forms"
                        : currentView === "studentEnrolmentTrends"
                          ? "Student Enrolment Trends"
                        : currentView === "management" || currentView === "addStudentPage"
                          ? currentView === "management" ? selectedMenuItem : "Add Student"
                          : "Student Profiles"}
          </span>
        )}
      </nav>
    </header>

    <main className={styles.panel}>
      <nav className={styles.moduleNav} aria-label="Student management">
        {Object.entries(menuGroups).map(([label, links]) => (
          <div className={styles.navMenu} key={label}>
            <button
              className={styles.navMenuButton}
              aria-expanded={openMenu === label}
              aria-haspopup="true"
              onClick={() => setOpenMenu(openMenu === label ? null : label)}
            >
              {label}<span className={styles.chevron} />
            </button>
            {openMenu === label && (
              <div className={styles.dropdown}>
                {links.map((link) => (
                  <button
                    key={link}
                    onClick={() => {
                      if (label === "Visualise" || link.toLowerCase().includes("student enrolment trends")) {
                        setCurrentView("studentEnrolmentTrends");
                        setSelectedMenuItem("Student Enrolment Trends");
                        setSelectedMenuGroup("Visualise");
                        window.history.pushState(null, "", "?view=student-enrolment-trends");
                      } else if (label === "Profiles" || label === "Reports") {
                        navigateToMenuPage(label, link);
                      } else if (link.toLowerCase() === "application form") {
                        setCurrentView("applicationForm");
                        window.history.pushState(null, "", "?view=application-form");
                      } else if (link.toLowerCase() === "manage applications") {
                        setCurrentView("manageApplications");
                        window.history.pushState(null, "", "?view=manage-applications");
                      } else if (link.toLowerCase() === "student enrollment") {
                        setCurrentView("studentEnrollment");
                        window.history.pushState(null, "", "?view=student-enrollment");
                      } else if (link.toLowerCase() === "data update") {
                        setCurrentView("dataUpdate");
                        window.history.pushState(null, "", "?view=data-update");
                      } else if (link.toLowerCase() === "import student's") {
                        setCurrentView("importStudents");
                        window.history.pushState(null, "", "?view=import-students");
                      } else if (link.toLowerCase() === "first aid record") {
                        setCurrentView("firstAidRecord");
                        window.history.pushState(null, "", "?view=first-aid-record");
                      } else if (link.toLowerCase() === "manage medical forms") {
                        setCurrentView("manageMedicalForms");
                        window.history.pushState(null, "", "?view=manage-medical-forms");
                      } else if (link.toLowerCase().includes("button permission")) {
                        setCurrentView("buttonPermission");
                        setSelectedMenuItem("");
                        window.history.pushState(null, "", "?view=button-permission");
                      } else {
                        setNotice(`${link} is part of the local demo interface.`);
                      }
                      setOpenMenu(null);
                    }}
                  >
                    {link}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      {currentView === "management" ? (
        <StudentManagementView
          title={selectedMenuItem}
          group={selectedMenuGroup}
          students={students}
          onEdit={openEditForm}
          onAddStudent={openAddStudentPage}
        />
      ) : currentView === "studentEnrolmentTrends" ? (
        <div className={styles.firstAidWrapper} style={{ maxWidth: "860px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: 700, color: "#1e293b", margin: "0 0 24px 0" }}>
            Choose Date
          </h3>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setTrendSubmitted(true);
              setNotice("Student Enrolment Trends calculated successfully.");
            }}
          >
            {/* 1. Start Date * */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px" }}>
              <div style={{ width: "35%", minWidth: "160px" }}>
                <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Start Date <span style={{ color: "#1e293b" }}>*</span>
                </label>
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  Format: dd/mm/yyyy
                </span>
              </div>
              <div style={{ width: "65%" }}>
                <input
                  type="text"
                  required
                  value={trendStartDate}
                  onChange={(e) => setTrendStartDate(e.target.value)}
                  style={{
                    width: "100%",
                    height: "38px",
                    padding: "6px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: "#334155",
                    background: "#ffffff",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            {/* 2. End Date * */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px" }}>
              <div style={{ width: "35%", minWidth: "160px" }}>
                <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  End Date <span style={{ color: "#1e293b" }}>*</span>
                </label>
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  Format: dd/mm/yyyy
                </span>
              </div>
              <div style={{ width: "65%" }}>
                <input
                  type="text"
                  required
                  value={trendEndDate}
                  onChange={(e) => setTrendEndDate(e.target.value)}
                  style={{
                    width: "100%",
                    height: "38px",
                    padding: "6px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: "#334155",
                    background: "#ffffff",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            {/* 3. Interval */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}>
              <div style={{ width: "35%", minWidth: "160px" }}>
                <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Interval
                </label>
              </div>
              <div style={{ width: "65%" }}>
                <select
                  className={styles.appSelect}
                  value={trendInterval}
                  onChange={(e) => setTrendInterval(e.target.value)}
                  style={{
                    color: "#1e293b",
                    cursor: "pointer",
                  }}
                >
                  <option value="1 Day">1 Day</option>
                  <option value="1 Week">1 Week</option>
                  <option value="1 Month">1 Month</option>
                  <option value="1 Year">1 Year</option>
                </select>
              </div>
            </div>

            {/* 4. Year Group */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px" }}>
              <div style={{ width: "35%", minWidth: "160px" }}>
                <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Year Group
                </label>
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  Use Control, Command and/or Shift to select multiple.
                </span>
              </div>
              <div style={{ width: "65%", position: "relative" }}>
                <select
                  multiple
                  size={4}
                  value={trendYearGroups}
                  onChange={(e) => {
                    const selected = Array.from(e.target.selectedOptions, (o) => o.value);
                    setTrendYearGroups(selected.length ? selected : ["All"]);
                  }}
                  style={{
                    width: "100%",
                    minHeight: "105px",
                    padding: "4px 8px",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: "#1e293b",
                    background: "#ffffff",
                    boxSizing: "border-box",
                    outline: "none",
                    cursor: "pointer",
                  }}
                >
                  <option value="All" style={{ padding: "4px 8px" }}>All</option>
                  <option value="Class 1" style={{ padding: "4px 8px" }}>Class 1</option>
                  <option value="Class 2" style={{ padding: "4px 8px" }}>Class 2</option>
                  <option value="Class 3" style={{ padding: "4px 8px" }}>Class 3</option>
                  <option value="Class 4" style={{ padding: "4px 8px" }}>Class 4</option>
                  <option value="Class 5" style={{ padding: "4px 8px" }}>Class 5</option>
                  <option value="Class 6" style={{ padding: "4px 8px" }}>Class 6</option>
                  <option value="Class 7" style={{ padding: "4px 8px" }}>Class 7</option>
                  <option value="Class 8" style={{ padding: "4px 8px" }}>Class 8</option>
                  <option value="Class 9" style={{ padding: "4px 8px" }}>Class 9</option>
                  <option value="Class 10" style={{ padding: "4px 8px" }}>Class 10</option>
                </select>
                <div
                  style={{
                    position: "absolute",
                    right: "12px",
                    bottom: "14px",
                    pointerEvents: "none",
                  }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="8" viewBox="0 0 12 8">
                    <path d="m1 1 5 5 5-5" fill="none" stroke="#95a1b0" strokeWidth="1.5" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Submit button */}
            <div style={{ marginTop: "24px", marginBottom: "28px" }}>
              <button
                type="submit"
                style={{
                  background: "#1565c0",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "4px",
                  padding: "8px 26px",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "background 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#0d47a1")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#1565c0")}
              >
                Submit
              </button>
            </div>
          </form>

          {/* Section: Report Data */}
          <h3 style={{ fontSize: "16px", fontWeight: 700, color: "#1e293b", margin: "24px 0 16px 0" }}>
            Report Data
          </h3>

          {trendSubmitted && (
            <div style={{ marginTop: "16px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "20px" }}>
              {/* Summary Stats Badges */}
              <div style={{ display: "flex", gap: "16px", marginBottom: "20px", flexWrap: "wrap" }}>
                <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "12px 18px", flex: "1 1 180px" }}>
                  <span style={{ fontSize: "12px", color: "#64748b", display: "block" }}>Total Enrolments in Range</span>
                  <strong style={{ fontSize: "22px", color: "#1e293b" }}>{students.length}</strong>
                </div>
                <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "12px 18px", flex: "1 1 180px" }}>
                  <span style={{ fontSize: "12px", color: "#64748b", display: "block" }}>Selected Interval</span>
                  <strong style={{ fontSize: "18px", color: "#1565c0" }}>{trendInterval}</strong>
                </div>
                <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "12px 18px", flex: "1 1 180px" }}>
                  <span style={{ fontSize: "12px", color: "#64748b", display: "block" }}>Year Groups Filter</span>
                  <strong style={{ fontSize: "14px", color: "#334155" }}>{trendYearGroups.join(", ")}</strong>
                </div>
              </div>

              {/* Visual Trends Chart */}
              <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "16px", marginBottom: "20px" }}>
                <h4 style={{ fontSize: "14px", fontWeight: 600, color: "#334155", margin: "0 0 12px 0" }}>
                  Enrolment Progression ({trendStartDate} - {trendEndDate})
                </h4>
                <div style={{ width: "100%", height: "160px", display: "flex", alignItems: "flex-end", gap: "12px", padding: "10px 0", borderBottom: "2px solid #e2e8f0" }}>
                  {(() => {
                    const filtered = students.filter((s) => {
                      if (trendYearGroups.includes("All")) return true;
                      return trendYearGroups.some((g) => s.className?.toLowerCase().includes(g.toLowerCase()));
                    });
                    const buckets = [
                      { label: "Q2 2025", count: Math.ceil(filtered.length * 0.2) },
                      { label: "Q3 2025", count: Math.ceil(filtered.length * 0.35) },
                      { label: "Q4 2025", count: Math.ceil(filtered.length * 0.55) },
                      { label: "Q1 2026", count: Math.ceil(filtered.length * 0.75) },
                      { label: "Q2 2026", count: filtered.length },
                    ];
                    const maxCount = Math.max(1, filtered.length);
                    return buckets.map((b) => (
                      <div key={b.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                        <span style={{ fontSize: "12px", fontWeight: 600, color: "#1565c0" }}>{b.count}</span>
                        <div
                          style={{
                            width: "100%",
                            maxWidth: "48px",
                            height: `${Math.max(16, (b.count / maxCount) * 110)}px`,
                            background: "linear-gradient(180deg, #3b82f6 0%, #1565c0 100%)",
                            borderRadius: "4px 4px 0 0",
                            transition: "height 0.3s ease",
                          }}
                        />
                        <span style={{ fontSize: "11px", color: "#64748b" }}>{b.label}</span>
                      </div>
                    ));
                  })()}
                </div>
              </div>

              {/* Data Table */}
              <table className={styles.enrollTable}>
                <thead>
                  <tr>
                    <th>YEAR GROUP</th>
                    <th>ENROLLED STUDENTS</th>
                    <th>SAMPLE ADMISSIONS</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const classMap: Record<string, typeof students> = {};
                    students.forEach((s) => {
                      const c = s.className || "Unassigned";
                      if (!classMap[c]) classMap[c] = [];
                      classMap[c].push(s);
                    });
                    const rows = Object.entries(classMap).filter(([cls]) => {
                      if (trendYearGroups.includes("All")) return true;
                      return trendYearGroups.some((g) => cls.toLowerCase().includes(g.toLowerCase()));
                    });
                    if (rows.length === 0) {
                      return (
                        <tr>
                          <td colSpan={4} style={{ textAlign: "center", padding: "16px", color: "#888" }}>
                            No students match the selected filter in this range
                          </td>
                        </tr>
                      );
                    }
                    return rows.map(([cls, list]) => (
                      <tr key={cls}>
                        <td><strong>{cls}</strong></td>
                        <td>{list.length} student{list.length === 1 ? "" : "s"}</td>
                        <td>{list.map((st) => st.name).slice(0, 3).join(", ")}</td>
                        <td><span style={{ background: "#dcfce7", color: "#15803d", padding: "2px 8px", borderRadius: "12px", fontSize: "12px", fontWeight: 500 }}>Active Enrolments</span></td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : currentView === "buttonPermission" ? (
        <section style={{ background: "#ffffff", padding: "28px 36px", borderRadius: "8px", width: "100%", boxSizing: "border-box" }}>
          {/* Top header row with Title on the left and solid blue Save button on the right */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#1e293b", margin: 0 }}>
              Student View Button Permission
            </h2>
            <button
              type="button"
              onClick={saveAllPermissions}
              style={{
                background: "#1565c0",
                color: "#ffffff",
                border: "none",
                borderRadius: "4px",
                padding: "8px 26px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
                transition: "background 0.2s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#0d47a1")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "#1565c0")}
            >
              Save
            </button>
          </div>

          {/* Table matching screenshots */}
          <div style={{ width: "100%", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #edf2f7" }}>
                  <th style={{ width: "80px", padding: "14px 16px", fontSize: "12px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    SL NO
                  </th>
                  <th style={{ width: "320px", padding: "14px 16px", fontSize: "12px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    BUTTON NAME
                  </th>
                  <th style={{ padding: "14px 16px", fontSize: "12px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    STAFF
                  </th>
                </tr>
              </thead>
              <tbody>
                {permissions.map((p, idx) => {
                  const isPlaceholder = !p.staff;
                  return (
                    <tr key={p.buttonName} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "14px 16px", fontSize: "14px", fontWeight: 600, color: "#334155" }}>
                        {idx + 1}
                      </td>
                      <td style={{ padding: "14px 16px", fontSize: "14px", fontWeight: 600, color: "#334155" }}>
                        {p.buttonName}
                      </td>
                      <td style={{ padding: "8px 16px" }}>
                        <select
                          value={p.staff || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPermissions((prev) =>
                              prev.map((item) =>
                                item.buttonName === p.buttonName ? { ...item, staff: val } : item
                              )
                            );
                          }}
                          style={{
                            width: "100%",
                            maxWidth: "480px",
                            height: "38px",
                            padding: "6px 14px",
                            border: "1px solid #e2e8f0",
                            borderRadius: "4px",
                            backgroundColor: "#ffffff",
                            fontSize: "13px",
                            color: isPlaceholder ? "#94a3b8" : "#1e293b",
                            cursor: "pointer",
                            outline: "none",
                          }}
                        >
                          <option value="" style={{ color: "#94a3b8" }}>
                            Select Staff
                          </option>
                          {staffList.map((staff) => (
                            <option key={staff.id} value={staff.name} style={{ color: "#1e293b" }}>
                              {staff.name} {staff.role ? `(${staff.role})` : ""}
                            </option>
                          ))}
                          {p.staff && !staffList.some((s) => s.name === p.staff) && (
                            <option value={p.staff} style={{ color: "#1e293b" }}>
                              {p.staff}
                            </option>
                          )}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : currentView === "addStudentPage" ? (
        <section className={styles.addStudentPage}>
          <div className={styles.addStudentHeading}>
            <div>
              <p>Student profiles</p>
              <h2>Add Student</h2>
              <span>New student data is saved directly to the PostgreSQL database.</span>
            </div>
            <button type="button" className={styles.cancelButton} onClick={() => { setCurrentView("studentProfiles"); window.history.pushState(null, "", "/"); }}>Cancel</button>
          </div>
          <form onSubmit={saveStudent}>
            <div className={styles.addStudentGrid}>
              <label><span>Student name *</span><input className={styles.appInput} required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
              <label><span>Admission number *</span><input className={styles.appInput} required value={form.admissionNo} onChange={(event) => setForm({ ...form, admissionNo: event.target.value })} /></label>
              <label><span>ERP ID</span><input className={styles.appInput} value={form.erpId} onChange={(event) => setForm({ ...form, erpId: event.target.value })} /></label>
              <label><span>Username</span><input className={styles.appInput} value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} /></label>
              <label><span>Phone</span><input className={styles.appInput} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
              <label><span>Email</span><input type="email" className={styles.appInput} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
              <label><span>Program</span><select className={styles.appSelect} value={form.program} onChange={(event) => setForm({ ...form, program: event.target.value })}><option>CBSE</option><option>ICSE</option></select></label>
              <label><span>Class *</span><input className={styles.appInput} required value={form.className} onChange={(event) => setForm({ ...form, className: event.target.value })} /></label>
              <label><span>Section</span><input className={styles.appInput} value={form.section} onChange={(event) => setForm({ ...form, section: event.target.value })} /></label>
              <label><span>Academic year</span><input className={styles.appInput} value={form.academicYear} onChange={(event) => setForm({ ...form, academicYear: event.target.value })} /></label>
              <label><span>Father name</span><input className={styles.appInput} value={form.fatherName} onChange={(event) => setForm({ ...form, fatherName: event.target.value })} /></label>
              <label><span>Father phone</span><input className={styles.appInput} value={form.fatherPhone} onChange={(event) => setForm({ ...form, fatherPhone: event.target.value })} /></label>
              <label><span>Mother name</span><input className={styles.appInput} value={form.motherName} onChange={(event) => setForm({ ...form, motherName: event.target.value })} /></label>
              <label><span>Mother phone</span><input className={styles.appInput} value={form.motherPhone} onChange={(event) => setForm({ ...form, motherPhone: event.target.value })} /></label>
              <label><span>Mother email</span><input type="email" className={styles.appInput} value={form.motherEmail} onChange={(event) => setForm({ ...form, motherEmail: event.target.value })} /></label>
              <label><span>Sibling count</span><input type="number" min="0" className={styles.appInput} value={form.siblings} onChange={(event) => setForm({ ...form, siblings: Number(event.target.value) })} /></label>
            </div>
            <div className={styles.addStudentFooter}>
              <span>* Required fields</span>
              <button type="submit" className={styles.goButton}>Save Student</button>
            </div>
          </form>
        </section>
      ) : currentView === "manageApplications" ? (
        <div className={styles.manageWrapper}>
          <div className={styles.manageHeaderRow}>
            <h2 className={styles.manageYearTitle}>{manageAcademicYear}</h2>
            <div className={styles.manageYearNav}>
              <button
                type="button"
                className={styles.manageYearNavBtn}
                onClick={() => setManageAcademicYear("2025-2026")}
              >
                Previous Year
              </button>
              <span className={styles.manageYearNavDivider}>|</span>
              <button
                type="button"
                className={`${styles.manageYearNavBtn} ${styles.manageYearNavActive}`}
                onClick={() => setManageAcademicYear("2027-2028")}
              >
                Next Year
              </button>
            </div>
          </div>

          <h3 className={styles.manageSectionTitle}>Search</h3>

          {/* Search For */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="manage-search-for">
                Search For
              </label>
              <span className={styles.appFieldSubtext}>
                Application ID, preferred, surname, payment transaction ID
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="manage-search-for"
                type="text"
                className={styles.appInput}
                value={manageSearchFor}
                onChange={(e) => setManageSearchFor(e.target.value)}
              />
            </div>
          </div>

          {/* Year Group */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="manage-year-group">
                Year Group
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="manage-year-group"
                className={styles.appSelect}
                value={manageYearGroup}
                onChange={(e) => setManageYearGroup(e.target.value)}
              >
                <option value=""></option>
                <option value="EYFS 1">EYFS 1</option>
                <option value="EYFS 2">EYFS 2</option>
                <option value="Year 1">Year 1</option>
                <option value="Year 2">Year 2</option>
                <option value="Year 3">Year 3</option>
                <option value="Year 4">Year 4</option>
                <option value="Year 5">Year 5</option>
                <option value="Year 6">Year 6</option>
                <option value="Year 7">Year 7</option>
                <option value="Year 8">Year 8</option>
                <option value="Year 9">Year 9</option>
                <option value="Year 10">Year 10</option>
                <option value="Year 11">Year 11</option>
                <option value="Year 12">Year 12</option>
                <option value="Year 13">Year 13</option>
              </select>
            </div>
          </div>

          {/* Clear Search & Go */}
          <div className={styles.manageSearchActions}>
            <button
              type="button"
              className={styles.manageClearBtn}
              onClick={() => {
                setManageSearchFor("");
                setManageYearGroup("");
              }}
            >
              Clear Search
            </button>
            <button
              type="button"
              className={styles.manageGoBtn}
              onClick={() => {
                setNotice("Search filters applied.");
              }}
            >
              Go
            </button>
          </div>

          {/* View */}
          <h3 className={styles.manageSectionTitle} style={{ marginTop: 24 }}>
            View
          </h3>

          <div style={{ marginBottom: 18 }}>
            <button
              type="button"
              className={styles.manageAddBtn}
              onClick={() => {
                setCurrentView("applicationForm");
                window.history.pushState(null, "", "?view=application-form");
              }}
            >
              Add
            </button>
          </div>

          {/* Table Entries Selector */}
          <div className={styles.manageEntriesRow}>
            <span>Show</span>
            <select
              value={managePageSize}
              onChange={(e) => setManagePageSize(Number(e.target.value))}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>entries</span>
          </div>

          {(() => {
            const search = manageSearchFor.trim().toLowerCase();
            const tableTerm = manageTableSearch.trim().toLowerCase();
            const filteredApplications = applications.filter((app) => {
              if (manageYearGroup && app.yearGroupAtEntry !== manageYearGroup) return false;
              const text = `${app.applicationNo} ${app.firstName} ${app.surname} ${app.preferredName} ${app.parentFirstName} ${app.parentSurname}`.toLowerCase();
              return (!search || text.includes(search)) && (!tableTerm || text.includes(tableTerm));
            });
            const appPageCount = Math.max(1, Math.ceil(filteredApplications.length / managePageSize));
            const appVisiblePage = Math.min(manageCurrentPage, appPageCount);
            const visibleApplications = filteredApplications.slice((appVisiblePage - 1) * managePageSize, appVisiblePage * managePageSize);
            const appFirst = filteredApplications.length === 0 ? 0 : (appVisiblePage - 1) * managePageSize + 1;
            const appLast = Math.min(appVisiblePage * managePageSize, filteredApplications.length);

            return (
              <>
                <div className={styles.manageTableToolbar}>
                  <span>Showing {appFirst} to {appLast} of {filteredApplications.length} entries</span>
                  <div className={styles.manageTableTools}>
                    <button
                      type="button"
                      className={styles.manageTableNavBtn}
                      disabled={appVisiblePage <= 1}
                      onClick={() => setManageCurrentPage(appVisiblePage - 1)}
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      className={styles.manageTableNavBtn}
                      disabled={appVisiblePage >= appPageCount}
                      onClick={() => setManageCurrentPage(appVisiblePage + 1)}
                    >
                      Next
                    </button>
                    <label className={styles.manageSearchInputWrap}>
                      Search:
                      <input
                        type="text"
                        className={styles.manageSearchInput}
                        value={manageTableSearch}
                        onChange={(e) => setManageTableSearch(e.target.value)}
                      />
                    </label>
                  </div>
                </div>

                <div className={styles.manageTableWrapper}>
                  <table className={styles.manageTable}>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>STUDENT / APPLIED</th>
                        <th>BIRTH / ENTRY YEAR</th>
                        <th>PARENTS</th>
                        <th>LAST SCHOOL</th>
                        <th>STATUS</th>
                        <th>PRIORITY</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleApplications.length === 0 ? (
                        <tr>
                          <td colSpan={8} className={styles.manageEmptyCell}>
                            No admissions applications found in database.
                          </td>
                        </tr>
                      ) : (
                        visibleApplications.map((app) => (
                          <tr key={app.id}>
                            <td><strong>{app.applicationNo || app.id.slice(0, 8)}</strong></td>
                            <td>
                              <div><strong>{app.firstName} {app.surname}</strong></div>
                              <div style={{ fontSize: "11px", color: "#666" }}>{new Date(app.createdAt).toLocaleDateString()}</div>
                            </td>
                            <td>
                              <div>DOB: {app.dob || "—"}</div>
                              <div style={{ fontSize: "11px", color: "#666" }}>Entry: {app.anticipatedYearOfEntry || "—"} ({app.yearGroupAtEntry || "—"})</div>
                            </td>
                            <td>
                              <div>{app.parentFirstName} {app.parentSurname}</div>
                              <div style={{ fontSize: "11px", color: "#666" }}>{app.parentEmail || app.parentPhone1Number || "—"}</div>
                            </td>
                            <td>{app.previousSchools?.[0]?.name || "None"}</td>
                            <td><span className={`${styles.badge} ${styles.blue}`}>{app.status || "Pending"}</span></td>
                            <td>Normal</td>
                            <td>
                              <button
                                className={styles.deleteAction}
                                style={{ padding: "4px 8px", fontSize: "12px", background: "#fbe9e7", color: "#c62828", border: "1px solid #ffcdd2", borderRadius: "4px", cursor: "pointer" }}
                                onClick={() => deleteApplication(app.id)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className={styles.manageTableToolbar} style={{ marginTop: 8 }}>
                  <span>Showing {appFirst} to {appLast} of {filteredApplications.length} entries</span>
                  <div className={styles.manageTableTools}>
                    <button
                      type="button"
                      className={styles.manageTableNavBtn}
                      disabled={appVisiblePage <= 1}
                      onClick={() => setManageCurrentPage(appVisiblePage - 1)}
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      className={styles.manageTableNavBtn}
                      disabled={appVisiblePage >= appPageCount}
                      onClick={() => setManageCurrentPage(appVisiblePage + 1)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      ) : currentView === "applicationForm" ? (
        <div className={styles.appFormWrapper}>
          <p className={styles.appIntroText}>
            Complete the following application form and submit the required documents.
          </p>

          <div className={styles.appFeeAlert} role="alert">
            Please note that there is an application fee of:&nbsp;<u>INR ₹200.</u>
          </div>

          <h2 className={styles.appSectionTitle}>Student</h2>
          <h3 className={styles.appSubSectionTitle}>Student Personal Data</h3>

          {/* Surname * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-surname">
                Surname <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Family name as shown in ID documents.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-surname"
                type="text"
                className={styles.appInput}
                value={applicationFormData.surname}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, surname: event.target.value })
                }
              />
            </div>
          </div>

          {/* First Name * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-firstname">
                First Name <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                First name as shown in ID documents.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-firstname"
                type="text"
                className={styles.appInput}
                value={applicationFormData.firstName}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, firstName: event.target.value })
                }
              />
            </div>
          </div>

          {/* Preferred Name * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-preferredname">
                Preferred Name <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Most common name, alias, nickname, etc.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-preferredname"
                type="text"
                className={styles.appInput}
                value={applicationFormData.preferredName}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, preferredName: event.target.value })
                }
              />
            </div>
          </div>

          {/* Official Name * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-officialname">
                Official Name <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Full name as shown in ID documents.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-officialname"
                type="text"
                className={styles.appInput}
                value={applicationFormData.officialName}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, officialName: event.target.value })
                }
              />
            </div>
          </div>

          {/* Name In Characters */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-nameincharacters">
                Name In Characters
              </label>
              <span className={styles.appFieldSubtext}>
                Chinese or other character-based name.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-nameincharacters"
                type="text"
                className={styles.appInput}
                value={applicationFormData.nameInCharacters}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, nameInCharacters: event.target.value })
                }
              />
            </div>
          </div>

          {/* Gender * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-gender">
                Gender <span className={styles.appRequired}>*</span>
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-gender"
                className={styles.appSelect}
                value={applicationFormData.gender}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, gender: event.target.value })
                }
              >
                <option value="">Please select...</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Unspecified">Unspecified</option>
              </select>
            </div>
          </div>

          {/* Date of Birth * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-dob">
                Date of Birth <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Format: dd/mm/yyyy
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-dob"
                type="text"
                placeholder=""
                className={styles.appInput}
                value={applicationFormData.dob}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, dob: event.target.value })
                }
              />
            </div>
          </div>

          {/* Student Background */}
          <h3 className={styles.appSubSectionTitle} style={{ marginTop: 24 }}>Student Background</h3>

          {/* Home Language - Primary * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-homelang-primary">
                Home Language - Primary <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                The primary language used in the student&apos;s home.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-homelang-primary"
                className={styles.appSelect}
                value={applicationFormData.homeLanguagePrimary}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, homeLanguagePrimary: event.target.value })
                }
              >
                <option value="">Please select...</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Bengali">Bengali</option>
                <option value="Gujarati">Gujarati</option>
                <option value="Kannada">Kannada</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Marathi">Marathi</option>
                <option value="Punjabi">Punjabi</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Urdu">Urdu</option>
                <option value="Chinese">Chinese</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Home Language - Secondary */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-homelang-sec">
                Home Language - Secondary
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-homelang-sec"
                className={styles.appSelect}
                value={applicationFormData.homeLanguageSecondary}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, homeLanguageSecondary: event.target.value })
                }
              >
                <option value=""></option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Bengali">Bengali</option>
                <option value="Gujarati">Gujarati</option>
                <option value="Kannada">Kannada</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Marathi">Marathi</option>
                <option value="Punjabi">Punjabi</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Urdu">Urdu</option>
                <option value="Chinese">Chinese</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* First Language * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-firstlang">
                First Language <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Student&apos;s native/first/mother language.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-firstlang"
                className={styles.appSelect}
                value={applicationFormData.firstLanguage}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, firstLanguage: event.target.value })
                }
              >
                <option value="">Please select...</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Bengali">Bengali</option>
                <option value="Gujarati">Gujarati</option>
                <option value="Kannada">Kannada</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Marathi">Marathi</option>
                <option value="Punjabi">Punjabi</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Urdu">Urdu</option>
                <option value="Chinese">Chinese</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Second Language */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-secondlang">
                Second Language
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-secondlang"
                className={styles.appSelect}
                value={applicationFormData.secondLanguage}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, secondLanguage: event.target.value })
                }
              >
                <option value=""></option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Bengali">Bengali</option>
                <option value="Gujarati">Gujarati</option>
                <option value="Kannada">Kannada</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Marathi">Marathi</option>
                <option value="Punjabi">Punjabi</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Urdu">Urdu</option>
                <option value="Chinese">Chinese</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Third Language */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-thirdlang">
                Third Language
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-thirdlang"
                className={styles.appSelect}
                value={applicationFormData.thirdLanguage}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, thirdLanguage: event.target.value })
                }
              >
                <option value=""></option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Bengali">Bengali</option>
                <option value="Gujarati">Gujarati</option>
                <option value="Kannada">Kannada</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Marathi">Marathi</option>
                <option value="Punjabi">Punjabi</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Urdu">Urdu</option>
                <option value="Chinese">Chinese</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Country of Birth * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-countrybirth">
                Country of Birth <span className={styles.appRequired}>*</span>
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-countrybirth"
                className={styles.appSelect}
                value={applicationFormData.countryOfBirth}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, countryOfBirth: event.target.value })
                }
              >
                <option value="">Please select...</option>
                <option value="India">India</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Canada">Canada</option>
                <option value="Australia">Australia</option>
                <option value="Singapore">Singapore</option>
                <option value="United Arab Emirates">United Arab Emirates</option>
                <option value="Saudi Arabia">Saudi Arabia</option>
                <option value="Germany">Germany</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Citizenship * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-citizenship">
                Citizenship <span className={styles.appRequired}>*</span>
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-citizenship"
                className={styles.appSelect}
                value={applicationFormData.citizenship}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, citizenship: event.target.value })
                }
              >
                <option value="">Please select...</option>
                <option value="Indian">Indian</option>
                <option value="American">American</option>
                <option value="British">British</option>
                <option value="Canadian">Canadian</option>
                <option value="Australian">Australian</option>
                <option value="Singaporean">Singaporean</option>
                <option value="Emirati">Emirati</option>
                <option value="Saudi">Saudi</option>
                <option value="German">German</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Student Education */}
          <h3 className={styles.appSubSectionTitle} style={{ marginTop: 28 }}>Student Education</h3>

          {/* Anticipated Year of Entry * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-entryyear">
                Anticipated Year of Entry <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                What school year will the student join in?
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-entryyear"
                className={styles.appSelect}
                value={applicationFormData.anticipatedYearOfEntry}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, anticipatedYearOfEntry: event.target.value })
                }
              >
                <option value="">Please select...</option>
                <option value="2026-2027">2026-2027</option>
                <option value="2027-2028">2027-2028</option>
                <option value="2028-2029">2028-2029</option>
              </select>
            </div>
          </div>

          {/* Intended Start Date * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-startdate">
                Intended Start Date <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Student&apos;s intended first day at school.
              </span>
              <span className={styles.appFieldSubtext}>
                Format: dd/mm/yyyy
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-startdate"
                type="text"
                placeholder=""
                className={styles.appInput}
                value={applicationFormData.intendedStartDate}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, intendedStartDate: event.target.value })
                }
              />
            </div>
          </div>

          {/* Year Group at Entry * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-yeargroup">
                Year Group at Entry <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Which year level will student enter.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-yeargroup"
                className={styles.appSelect}
                value={applicationFormData.yearGroupAtEntry}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, yearGroupAtEntry: event.target.value })
                }
              >
                <option value="">Please select...</option>
                <option value="Class 1">Class 1</option>
                <option value="Class 2">Class 2</option>
                <option value="Class 3">Class 3</option>
                <option value="Class 4">Class 4</option>
                <option value="Class 5">Class 5</option>
                <option value="Class 6">Class 6</option>
                <option value="Class 7">Class 7</option>
                <option value="Class 8">Class 8</option>
                <option value="Class 9">Class 9</option>
                <option value="Class 10">Class 10</option>
                <option value="Class 11">Class 11</option>
                <option value="Class 12">Class 12</option>
              </select>
            </div>
          </div>

          {/* Current School Reference Email * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-refemail">
                Current School Reference Email <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                An email address for a referee at the applicant&apos;s current school.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-refemail"
                type="email"
                className={styles.appInput}
                value={applicationFormData.currentSchoolRefEmail}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, currentSchoolRefEmail: event.target.value })
                }
              />
            </div>
          </div>

          {/* Previous Schools */}
          <div style={{ marginTop: 20 }}>
            <label className={styles.appFieldLabel}>
              Previous Schools
            </label>
            <div className={styles.appFieldSubtext} style={{ marginBottom: 8 }}>
              Please give information on the last two schools attended by the applicant.
            </div>

            <div className={styles.appPreviousSchoolsWrapper}>
              <table className={styles.appPreviousSchoolsTable}>
                <thead>
                  <tr>
                    <th>School Name</th>
                    <th>Address</th>
                    <th>Grades Attended</th>
                    <th>Language of Instruction</th>
                    <th>Joining Date<br /><span style={{ fontWeight: 400, fontSize: 11 }}>dd/mm/yyyy</span></th>
                  </tr>
                </thead>
                <tbody>
                  {[0, 1].map((index) => (
                    <tr key={index}>
                      <td>
                        <input
                          type="text"
                          className={styles.appTableCellInput}
                          value={applicationFormData.previousSchools[index].name}
                          onChange={(e) => {
                            const updated = [...applicationFormData.previousSchools];
                            updated[index] = { ...updated[index], name: e.target.value };
                            setApplicationFormData({ ...applicationFormData, previousSchools: updated });
                          }}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className={styles.appTableCellInput}
                          value={applicationFormData.previousSchools[index].address}
                          onChange={(e) => {
                            const updated = [...applicationFormData.previousSchools];
                            updated[index] = { ...updated[index], address: e.target.value };
                            setApplicationFormData({ ...applicationFormData, previousSchools: updated });
                          }}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className={styles.appTableCellInput}
                          value={applicationFormData.previousSchools[index].grades}
                          onChange={(e) => {
                            const updated = [...applicationFormData.previousSchools];
                            updated[index] = { ...updated[index], grades: e.target.value };
                            setApplicationFormData({ ...applicationFormData, previousSchools: updated });
                          }}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className={styles.appTableCellInput}
                          value={applicationFormData.previousSchools[index].language}
                          onChange={(e) => {
                            const updated = [...applicationFormData.previousSchools];
                            updated[index] = { ...updated[index], language: e.target.value };
                            setApplicationFormData({ ...applicationFormData, previousSchools: updated });
                          }}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className={styles.appTableCellInput}
                          value={applicationFormData.previousSchools[index].joiningDate}
                          onChange={(e) => {
                            const updated = [...applicationFormData.previousSchools];
                            updated[index] = { ...updated[index], joiningDate: e.target.value };
                            setApplicationFormData({ ...applicationFormData, previousSchools: updated });
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 2: Home Address */}
          <h2 className={styles.appSectionTitle} style={{ marginTop: 28 }}>Home Address</h2>
          <p className={styles.appSectionNote}>
            This address will be used for all members of the family. If an individual within the family needs a different address, this can be set through Data Updater after admission.
          </p>

          {/* Home Address * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-homeaddress">
                Home Address <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Unit, Building, Street
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <textarea
                id="app-homeaddress"
                className={styles.appTextarea}
                value={applicationFormData.homeAddress}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, homeAddress: event.target.value })
                }
              />
            </div>
          </div>

          {/* Home Address (District) * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-district">
                Home Address (District) <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                County, State, District
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-district"
                type="text"
                className={styles.appInput}
                value={applicationFormData.homeAddressDistrict}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, homeAddressDistrict: event.target.value })
                }
              />
            </div>
          </div>

          {/* Home Address (Country) * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-homecountry">
                Home Address (Country) <span className={styles.appRequired}>*</span>
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-homecountry"
                className={styles.appSelect}
                value={applicationFormData.homeAddressCountry}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, homeAddressCountry: event.target.value })
                }
              >
                <option value="">Please select...</option>
                <option value="India">India</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Canada">Canada</option>
                <option value="Australia">Australia</option>
                <option value="Singapore">Singapore</option>
                <option value="United Arab Emirates">United Arab Emirates</option>
                <option value="Saudi Arabia">Saudi Arabia</option>
                <option value="Germany">Germany</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Section 3: Parent/Guardian 1 */}
          <h2 className={styles.appSectionTitle} style={{ marginTop: 32, marginBottom: 2 }}>
            Parent/Guardian 1
          </h2>
          <div className={styles.appSectionNote}>
            (e.g. mother)
          </div>
          <h3 className={styles.appSubSectionTitle}>Parent/Guardian 1 Personal Data</h3>

          {/* Title * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parenttitle">
                Title <span className={styles.appRequired}>*</span>
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-parenttitle"
                className={styles.appSelect}
                value={applicationFormData.parentTitle}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentTitle: event.target.value })
                }
              >
                <option value="">Please select...</option>
                <option value="Mr">Mr</option>
                <option value="Mrs">Mrs</option>
                <option value="Ms">Ms</option>
                <option value="Dr">Dr</option>
                <option value="Prof">Prof</option>
              </select>
            </div>
          </div>

          {/* Surname * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentsurname">
                Surname <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Family name as shown in ID documents.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-parentsurname"
                type="text"
                className={styles.appInput}
                value={applicationFormData.parentSurname}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentSurname: event.target.value })
                }
              />
            </div>
          </div>

          {/* First Name * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentfirstname">
                First Name <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                First name as shown in ID documents.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-parentfirstname"
                type="text"
                className={styles.appInput}
                value={applicationFormData.parentFirstName}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentFirstName: event.target.value })
                }
              />
            </div>
          </div>

          {/* Preferred Name * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentpreferredname">
                Preferred Name <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Most common name, alias, nickname, etc.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-parentpreferredname"
                type="text"
                className={styles.appInput}
                value={applicationFormData.parentPreferredName}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentPreferredName: event.target.value })
                }
              />
            </div>
          </div>

          {/* Official Name * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentofficialname">
                Official Name <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Full name as shown in ID documents.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-parentofficialname"
                type="text"
                className={styles.appInput}
                value={applicationFormData.parentOfficialName}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentOfficialName: event.target.value })
                }
              />
            </div>
          </div>

          {/* Name In Characters */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentnameincharacters">
                Name In Characters
              </label>
              <span className={styles.appFieldSubtext}>
                Chinese or other character-based name.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-parentnameincharacters"
                type="text"
                className={styles.appInput}
                value={applicationFormData.parentNameInCharacters}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentNameInCharacters: event.target.value })
                }
              />
            </div>
          </div>

          {/* Gender * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentgender">
                Gender <span className={styles.appRequired}>*</span>
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-parentgender"
                className={styles.appSelect}
                value={applicationFormData.parentGender}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentGender: event.target.value })
                }
              >
                <option value="">Please select...</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
                <option value="Unspecified">Unspecified</option>
              </select>
            </div>
          </div>

          {/* Relationship * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentrel">
                Relationship <span className={styles.appRequired}>*</span>
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-parentrel"
                className={styles.appSelect}
                value={applicationFormData.parentRelationship}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentRelationship: event.target.value })
                }
              >
                <option value="">Please select...</option>
                <option value="Mother">Mother</option>
                <option value="Father">Father</option>
                <option value="Legal Guardian">Legal Guardian</option>
                <option value="Stepmother">Stepmother</option>
                <option value="Stepfather">Stepfather</option>
                <option value="Grandmother">Grandmother</option>
                <option value="Grandfather">Grandfather</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Parent/Guardian 1 Personal Background */}
          <h3 className={styles.appSubSectionTitle} style={{ marginTop: 24 }}>Parent/Guardian 1 Personal Background</h3>

          {/* First Language */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentfirstlang">
                First Language
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-parentfirstlang"
                className={styles.appSelect}
                value={applicationFormData.parentFirstLanguage}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentFirstLanguage: event.target.value })
                }
              >
                <option value=""></option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Bengali">Bengali</option>
                <option value="Gujarati">Gujarati</option>
                <option value="Kannada">Kannada</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Marathi">Marathi</option>
                <option value="Punjabi">Punjabi</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Urdu">Urdu</option>
                <option value="Chinese">Chinese</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Second Language */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentsecondlang">
                Second Language
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-parentsecondlang"
                className={styles.appSelect}
                value={applicationFormData.parentSecondLanguage}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentSecondLanguage: event.target.value })
                }
              >
                <option value=""></option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Bengali">Bengali</option>
                <option value="Gujarati">Gujarati</option>
                <option value="Kannada">Kannada</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Marathi">Marathi</option>
                <option value="Punjabi">Punjabi</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Urdu">Urdu</option>
                <option value="Chinese">Chinese</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Citizenship */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentcitizenship">
                Citizenship
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-parentcitizenship"
                className={styles.appSelect}
                value={applicationFormData.parentCitizenship}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentCitizenship: event.target.value })
                }
              >
                <option value=""></option>
                <option value="Indian">Indian</option>
                <option value="American">American</option>
                <option value="British">British</option>
                <option value="Canadian">Canadian</option>
                <option value="Australian">Australian</option>
                <option value="Singaporean">Singaporean</option>
                <option value="Emirati">Emirati</option>
                <option value="Saudi">Saudi</option>
                <option value="German">German</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* India National ID Card Number */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentnationalid">
                India National ID Card Number
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-parentnationalid"
                type="text"
                className={styles.appInput}
                value={applicationFormData.parentNationalId}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentNationalId: event.target.value })
                }
              />
            </div>
          </div>

          {/* India Residency/Visa Type */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentvisa">
                India Residency/Visa Type
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-parentvisa"
                type="text"
                className={styles.appInput}
                value={applicationFormData.parentResidencyVisaType}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentResidencyVisaType: event.target.value })
                }
              />
            </div>
          </div>

          {/* India Visa Expiry Date */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentvisaexpiry">
                India Visa Expiry Date
              </label>
              <span className={styles.appFieldSubtext}>
                Format: dd/mm/yyyy If relevant.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-parentvisaexpiry"
                type="text"
                placeholder=""
                className={styles.appInput}
                value={applicationFormData.parentVisaExpiry}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentVisaExpiry: event.target.value })
                }
              />
            </div>
          </div>

          {/* Parent/Guardian 1 Contact */}
          <h3 className={styles.appSubSectionTitle} style={{ marginTop: 24 }}>Parent/Guardian 1 Contact</h3>

          {/* Email * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentemail">
                Email <span className={styles.appRequired}>*</span>
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-parentemail"
                type="email"
                className={styles.appInput}
                value={applicationFormData.parentEmail}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentEmail: event.target.value })
                }
              />
            </div>
          </div>

          {/* Phone 1 * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel}>
                Phone 1 <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Type, country code, number.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <div className={styles.appPhoneRowControl}>
                <select
                  className={styles.appSelect}
                  value={applicationFormData.parentPhone1Type}
                  onChange={(e) =>
                    setApplicationFormData({ ...applicationFormData, parentPhone1Type: e.target.value })
                  }
                >
                  <option value="">Please select...</option>
                  <option value="Mobile">Mobile</option>
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
                <select
                  className={styles.appSelect}
                  value={applicationFormData.parentPhone1Code}
                  onChange={(e) =>
                    setApplicationFormData({ ...applicationFormData, parentPhone1Code: e.target.value })
                  }
                >
                  <option value="">Please select...</option>
                  <option value="+91">+91 (India)</option>
                  <option value="+1">+1 (USA/Canada)</option>
                  <option value="+44">+44 (UK)</option>
                  <option value="+971">+971 (UAE)</option>
                  <option value="+65">+65 (Singapore)</option>
                  <option value="+61">+61 (Australia)</option>
                </select>
                <input
                  type="text"
                  className={styles.appInput}
                  value={applicationFormData.parentPhone1Number}
                  onChange={(e) =>
                    setApplicationFormData({ ...applicationFormData, parentPhone1Number: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          {/* Phone 2 */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel}>
                Phone 2
              </label>
              <span className={styles.appFieldSubtext}>
                Type, country code, number.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <div className={styles.appPhoneRowControl}>
                <select
                  className={styles.appSelect}
                  value={applicationFormData.parentPhone2Type}
                  onChange={(e) =>
                    setApplicationFormData({ ...applicationFormData, parentPhone2Type: e.target.value })
                  }
                >
                  <option value=""></option>
                  <option value="Mobile">Mobile</option>
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
                <select
                  className={styles.appSelect}
                  value={applicationFormData.parentPhone2Code}
                  onChange={(e) =>
                    setApplicationFormData({ ...applicationFormData, parentPhone2Code: e.target.value })
                  }
                >
                  <option value=""></option>
                  <option value="+91">+91 (India)</option>
                  <option value="+1">+1 (USA/Canada)</option>
                  <option value="+44">+44 (UK)</option>
                  <option value="+971">+971 (UAE)</option>
                  <option value="+65">+65 (Singapore)</option>
                  <option value="+61">+61 (Australia)</option>
                </select>
                <input
                  type="text"
                  className={styles.appInput}
                  value={applicationFormData.parentPhone2Number}
                  onChange={(e) =>
                    setApplicationFormData({ ...applicationFormData, parentPhone2Number: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          {/* Parent/Guardian 1 Employment */}
          <h3 className={styles.appSubSectionTitle} style={{ marginTop: 24 }}>Parent/Guardian 1 Employment</h3>

          {/* Profession * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentprof">
                Profession <span className={styles.appRequired}>*</span>
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-parentprof"
                type="text"
                className={styles.appInput}
                value={applicationFormData.parentProfession}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentProfession: event.target.value })
                }
              />
            </div>
          </div>

          {/* Employer */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-parentemp">
                Employer
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-parentemp"
                type="text"
                className={styles.appInput}
                value={applicationFormData.parentEmployer}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, parentEmployer: event.target.value })
                }
              />
            </div>
          </div>

          {/* Section 4: Parent/Guardian 2 */}
          <h2 className={styles.appSectionTitle} style={{ marginTop: 32, marginBottom: 2 }}>
            Parent/Guardian 2
          </h2>
          <div className={styles.appSectionNote}>
            (e.g. father)
          </div>

          <div className={styles.appCheckboxWrap}>
            <label htmlFor="no-second-parent">Do not include a second parent/guardian</label>
            <input
              id="no-second-parent"
              type="checkbox"
              checked={applicationFormData.noSecondParent}
              onChange={(e) =>
                setApplicationFormData({ ...applicationFormData, noSecondParent: e.target.checked })
              }
            />
          </div>

          {!applicationFormData.noSecondParent && (
            <>
              <h3 className={styles.appSubSectionTitle} style={{ marginTop: 16 }}>Parent/Guardian 2 Personal Data</h3>

              {/* Title * */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2title">
                    Title <span className={styles.appRequired}>*</span>
                  </label>
                </div>
                <div className={styles.appFieldControl}>
                  <select
                    id="app-parent2title"
                    className={styles.appSelect}
                    value={applicationFormData.parent2Title}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2Title: event.target.value })
                    }
                  >
                    <option value="">Please select...</option>
                    <option value="Mr">Mr</option>
                    <option value="Mrs">Mrs</option>
                    <option value="Ms">Ms</option>
                    <option value="Dr">Dr</option>
                    <option value="Prof">Prof</option>
                  </select>
                </div>
              </div>

              {/* Surname * */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2surname">
                    Surname <span className={styles.appRequired}>*</span>
                  </label>
                  <span className={styles.appFieldSubtext}>
                    Family name as shown in ID documents.
                  </span>
                </div>
                <div className={styles.appFieldControl}>
                  <input
                    id="app-parent2surname"
                    type="text"
                    className={styles.appInput}
                    value={applicationFormData.parent2Surname}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2Surname: event.target.value })
                    }
                  />
                </div>
              </div>

              {/* First Name * */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2firstname">
                    First Name <span className={styles.appRequired}>*</span>
                  </label>
                  <span className={styles.appFieldSubtext}>
                    First name as shown in ID documents.
                  </span>
                </div>
                <div className={styles.appFieldControl}>
                  <input
                    id="app-parent2firstname"
                    type="text"
                    className={styles.appInput}
                    value={applicationFormData.parent2FirstName}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2FirstName: event.target.value })
                    }
                  />
                </div>
              </div>

              {/* Preferred Name * */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2preferredname">
                    Preferred Name <span className={styles.appRequired}>*</span>
                  </label>
                  <span className={styles.appFieldSubtext}>
                    Most common name, alias, nickname, etc.
                  </span>
                </div>
                <div className={styles.appFieldControl}>
                  <input
                    id="app-parent2preferredname"
                    type="text"
                    className={styles.appInput}
                    value={applicationFormData.parent2PreferredName}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2PreferredName: event.target.value })
                    }
                  />
                </div>
              </div>

              {/* Official Name * */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2officialname">
                    Official Name <span className={styles.appRequired}>*</span>
                  </label>
                  <span className={styles.appFieldSubtext}>
                    Full name as shown in ID documents.
                  </span>
                </div>
                <div className={styles.appFieldControl}>
                  <input
                    id="app-parent2officialname"
                    type="text"
                    className={styles.appInput}
                    value={applicationFormData.parent2OfficialName}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2OfficialName: event.target.value })
                    }
                  />
                </div>
              </div>

              {/* Name In Characters */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2nameincharacters">
                    Name In Characters
                  </label>
                  <span className={styles.appFieldSubtext}>
                    Chinese or other character-based name.
                  </span>
                </div>
                <div className={styles.appFieldControl}>
                  <input
                    id="app-parent2nameincharacters"
                    type="text"
                    className={styles.appInput}
                    value={applicationFormData.parent2NameInCharacters}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2NameInCharacters: event.target.value })
                    }
                  />
                </div>
              </div>

              {/* Gender * */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2gender">
                    Gender <span className={styles.appRequired}>*</span>
                  </label>
                </div>
                <div className={styles.appFieldControl}>
                  <select
                    id="app-parent2gender"
                    className={styles.appSelect}
                    value={applicationFormData.parent2Gender}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2Gender: event.target.value })
                    }
                  >
                    <option value="">Please select...</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Unspecified">Unspecified</option>
                  </select>
                </div>
              </div>

              {/* Relationship * */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2rel">
                    Relationship <span className={styles.appRequired}>*</span>
                  </label>
                </div>
                <div className={styles.appFieldControl}>
                  <select
                    id="app-parent2rel"
                    className={styles.appSelect}
                    value={applicationFormData.parent2Relationship}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2Relationship: event.target.value })
                    }
                  >
                    <option value="">Please select...</option>
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Legal Guardian">Legal Guardian</option>
                    <option value="Stepmother">Stepmother</option>
                    <option value="Stepfather">Stepfather</option>
                    <option value="Grandmother">Grandmother</option>
                    <option value="Grandfather">Grandfather</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Parent/Guardian 2 Personal Background */}
              <h3 className={styles.appSubSectionTitle} style={{ marginTop: 24 }}>Parent/Guardian 2 Personal Background</h3>

              {/* First Language */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2firstlang">
                    First Language
                  </label>
                </div>
                <div className={styles.appFieldControl}>
                  <select
                    id="app-parent2firstlang"
                    className={styles.appSelect}
                    value={applicationFormData.parent2FirstLanguage}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2FirstLanguage: event.target.value })
                    }
                  >
                    <option value=""></option>
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Bengali">Bengali</option>
                    <option value="Gujarati">Gujarati</option>
                    <option value="Kannada">Kannada</option>
                    <option value="Malayalam">Malayalam</option>
                    <option value="Marathi">Marathi</option>
                    <option value="Punjabi">Punjabi</option>
                    <option value="Tamil">Tamil</option>
                    <option value="Telugu">Telugu</option>
                    <option value="Urdu">Urdu</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Second Language */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2secondlang">
                    Second Language
                  </label>
                </div>
                <div className={styles.appFieldControl}>
                  <select
                    id="app-parent2secondlang"
                    className={styles.appSelect}
                    value={applicationFormData.parent2SecondLanguage}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2SecondLanguage: event.target.value })
                    }
                  >
                    <option value=""></option>
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Bengali">Bengali</option>
                    <option value="Gujarati">Gujarati</option>
                    <option value="Kannada">Kannada</option>
                    <option value="Malayalam">Malayalam</option>
                    <option value="Marathi">Marathi</option>
                    <option value="Punjabi">Punjabi</option>
                    <option value="Tamil">Tamil</option>
                    <option value="Telugu">Telugu</option>
                    <option value="Urdu">Urdu</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Citizenship */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2citizenship">
                    Citizenship
                  </label>
                </div>
                <div className={styles.appFieldControl}>
                  <select
                    id="app-parent2citizenship"
                    className={styles.appSelect}
                    value={applicationFormData.parent2Citizenship}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2Citizenship: event.target.value })
                    }
                  >
                    <option value=""></option>
                    <option value="Indian">Indian</option>
                    <option value="American">American</option>
                    <option value="British">British</option>
                    <option value="Canadian">Canadian</option>
                    <option value="Australian">Australian</option>
                    <option value="Singaporean">Singaporean</option>
                    <option value="Emirati">Emirati</option>
                    <option value="Saudi">Saudi</option>
                    <option value="German">German</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* India National ID Card Number */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2nationalid">
                    India National ID Card Number
                  </label>
                </div>
                <div className={styles.appFieldControl}>
                  <input
                    id="app-parent2nationalid"
                    type="text"
                    className={styles.appInput}
                    value={applicationFormData.parent2NationalId}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2NationalId: event.target.value })
                    }
                  />
                </div>
              </div>

              {/* India Residency/Visa Type */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2visa">
                    India Residency/Visa Type
                  </label>
                </div>
                <div className={styles.appFieldControl}>
                  <input
                    id="app-parent2visa"
                    type="text"
                    className={styles.appInput}
                    value={applicationFormData.parent2ResidencyVisaType}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2ResidencyVisaType: event.target.value })
                    }
                  />
                </div>
              </div>

              {/* India Visa Expiry Date */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2visaexpiry">
                    India Visa Expiry Date
                  </label>
                  <span className={styles.appFieldSubtext}>
                    Format: dd/mm/yyyy If relevant.
                  </span>
                </div>
                <div className={styles.appFieldControl}>
                  <input
                    id="app-parent2visaexpiry"
                    type="text"
                    placeholder=""
                    className={styles.appInput}
                    value={applicationFormData.parent2VisaExpiry}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2VisaExpiry: event.target.value })
                    }
                  />
                </div>
              </div>

              {/* Parent/Guardian 2 Contact */}
              <h3 className={styles.appSubSectionTitle} style={{ marginTop: 24 }}>Parent/Guardian 2 Contact</h3>

              {/* Email */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2email">
                    Email
                  </label>
                </div>
                <div className={styles.appFieldControl}>
                  <input
                    id="app-parent2email"
                    type="email"
                    className={styles.appInput}
                    value={applicationFormData.parent2Email}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2Email: event.target.value })
                    }
                  />
                </div>
              </div>

              {/* Phone 1 */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel}>
                    Phone 1
                  </label>
                  <span className={styles.appFieldSubtext}>
                    Type, country code, number.
                  </span>
                </div>
                <div className={styles.appFieldControl}>
                  <div className={styles.appPhoneRowControl}>
                    <select
                      className={styles.appSelect}
                      value={applicationFormData.parent2Phone1Type}
                      onChange={(e) =>
                        setApplicationFormData({ ...applicationFormData, parent2Phone1Type: e.target.value })
                      }
                    >
                      <option value=""></option>
                      <option value="Mobile">Mobile</option>
                      <option value="Home">Home</option>
                      <option value="Work">Work</option>
                      <option value="Other">Other</option>
                    </select>
                    <select
                      className={styles.appSelect}
                      value={applicationFormData.parent2Phone1Code}
                      onChange={(e) =>
                        setApplicationFormData({ ...applicationFormData, parent2Phone1Code: e.target.value })
                      }
                    >
                      <option value=""></option>
                      <option value="+91">+91 (India)</option>
                      <option value="+1">+1 (USA/Canada)</option>
                      <option value="+44">+44 (UK)</option>
                      <option value="+971">+971 (UAE)</option>
                      <option value="+65">+65 (Singapore)</option>
                      <option value="+61">+61 (Australia)</option>
                    </select>
                    <input
                      type="text"
                      className={styles.appInput}
                      value={applicationFormData.parent2Phone1Number}
                      onChange={(e) =>
                        setApplicationFormData({ ...applicationFormData, parent2Phone1Number: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Phone 2 */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel}>
                    Phone 2
                  </label>
                  <span className={styles.appFieldSubtext}>
                    Type, country code, number.
                  </span>
                </div>
                <div className={styles.appFieldControl}>
                  <div className={styles.appPhoneRowControl}>
                    <select
                      className={styles.appSelect}
                      value={applicationFormData.parent2Phone2Type}
                      onChange={(e) =>
                        setApplicationFormData({ ...applicationFormData, parent2Phone2Type: e.target.value })
                      }
                    >
                      <option value=""></option>
                      <option value="Mobile">Mobile</option>
                      <option value="Home">Home</option>
                      <option value="Work">Work</option>
                      <option value="Other">Other</option>
                    </select>
                    <select
                      className={styles.appSelect}
                      value={applicationFormData.parent2Phone2Code}
                      onChange={(e) =>
                        setApplicationFormData({ ...applicationFormData, parent2Phone2Code: e.target.value })
                      }
                    >
                      <option value=""></option>
                      <option value="+91">+91 (India)</option>
                      <option value="+1">+1 (USA/Canada)</option>
                      <option value="+44">+44 (UK)</option>
                      <option value="+971">+971 (UAE)</option>
                      <option value="+65">+65 (Singapore)</option>
                      <option value="+61">+61 (Australia)</option>
                    </select>
                    <input
                      type="text"
                      className={styles.appInput}
                      value={applicationFormData.parent2Phone2Number}
                      onChange={(e) =>
                        setApplicationFormData({ ...applicationFormData, parent2Phone2Number: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Parent/Guardian 2 Employment */}
              <h3 className={styles.appSubSectionTitle} style={{ marginTop: 24 }}>Parent/Guardian 2 Employment</h3>

              {/* Profession */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2prof">
                    Profession
                  </label>
                </div>
                <div className={styles.appFieldControl}>
                  <input
                    id="app-parent2prof"
                    type="text"
                    className={styles.appInput}
                    value={applicationFormData.parent2Profession}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2Profession: event.target.value })
                    }
                  />
                </div>
              </div>

              {/* Employer */}
              <div className={styles.appFormRow}>
                <div className={styles.appFieldMeta}>
                  <label className={styles.appFieldLabel} htmlFor="app-parent2emp">
                    Employer
                  </label>
                </div>
                <div className={styles.appFieldControl}>
                  <input
                    id="app-parent2emp"
                    type="text"
                    className={styles.appInput}
                    value={applicationFormData.parent2Employer}
                    onChange={(event) =>
                      setApplicationFormData({ ...applicationFormData, parent2Employer: event.target.value })
                    }
                  />
                </div>
              </div>
            </>
          )}

          {/* Section: Siblings */}
          <h2 className={styles.appSectionTitle} style={{ marginTop: 32, marginBottom: 2 }}>
            Siblings
          </h2>
          <div className={styles.appSectionNote}>
            Please give information on the applicants&apos;s siblings.
          </div>

          <div className={styles.appPreviousSchoolsWrapper}>
            <table className={styles.appPreviousSchoolsTable}>
              <thead>
                <tr>
                  <th>Sibling Name</th>
                  <th>Date of Birth<br /><span style={{ fontWeight: 400, fontSize: 11 }}>dd/mm/yyyy</span></th>
                  <th>School Attending</th>
                  <th>Joining Date<br /><span style={{ fontWeight: 400, fontSize: 11 }}>dd/mm/yyyy</span></th>
                </tr>
              </thead>
              <tbody>
                {[0, 1, 2].map((index) => (
                  <tr key={index}>
                    <td>
                      <input
                        type="text"
                        className={styles.appTableCellInput}
                        value={applicationFormData.siblings[index].name}
                        onChange={(e) => {
                          const updated = [...applicationFormData.siblings];
                          updated[index] = { ...updated[index], name: e.target.value };
                          setApplicationFormData({ ...applicationFormData, siblings: updated });
                        }}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className={styles.appTableCellInput}
                        value={applicationFormData.siblings[index].dob}
                        onChange={(e) => {
                          const updated = [...applicationFormData.siblings];
                          updated[index] = { ...updated[index], dob: e.target.value };
                          setApplicationFormData({ ...applicationFormData, siblings: updated });
                        }}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className={styles.appTableCellInput}
                        value={applicationFormData.siblings[index].school}
                        onChange={(e) => {
                          const updated = [...applicationFormData.siblings];
                          updated[index] = { ...updated[index], school: e.target.value };
                          setApplicationFormData({ ...applicationFormData, siblings: updated });
                        }}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className={styles.appTableCellInput}
                        value={applicationFormData.siblings[index].joiningDate}
                        onChange={(e) => {
                          const updated = [...applicationFormData.siblings];
                          updated[index] = { ...updated[index], joiningDate: e.target.value };
                          setApplicationFormData({ ...applicationFormData, siblings: updated });
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Section: Language Selection */}
          <h2 className={styles.appSectionTitle} style={{ marginTop: 32, marginBottom: 4 }}>
            Language Selection
          </h2>
          <div className={styles.appSectionNote} style={{ marginBottom: 16 }}>
            Select your Language
          </div>

          {/* Language Choice * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-langchoice">
                Language Choice <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Please choose preferred additional language to study.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-langchoice"
                className={styles.appSelect}
                value={applicationFormData.languageChoice}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, languageChoice: event.target.value })
                }
              >
                <option value="">Please select...</option>
                <option value="Hindi">Hindi</option>
                <option value="French">French</option>
                <option value="Spanish">Spanish</option>
                <option value="German">German</option>
                <option value="Sanskrit">Sanskrit</option>
                <option value="Chinese">Chinese</option>
                <option value="Japanese">Japanese</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Language Choice Experience * */}
          <div className={styles.appFullTextareaRow}>
            <div className={styles.appFieldMeta} style={{ maxWidth: "100%", marginBottom: 6 }}>
              <label className={styles.appFieldLabel} htmlFor="app-langchoice-exp">
                Language Choice Experience <span className={styles.appRequired}>*</span>
              </label>
              <span className={styles.appFieldSubtext}>
                Has the applicant studied the selected language before? If so, please describe the level and type of experience.
              </span>
            </div>
            <textarea
              id="app-langchoice-exp"
              className={styles.appFullTextarea}
              rows={5}
              value={applicationFormData.languageChoiceExperience}
              onChange={(event) =>
                setApplicationFormData({ ...applicationFormData, languageChoiceExperience: event.target.value })
              }
            />
          </div>

          {/* Section: Scholarships */}
          <h2 className={styles.appSectionTitle} style={{ marginTop: 32, marginBottom: 16 }}>
            Scholarships
          </h2>

          {/* Interest */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel}>
                Interest
              </label>
              <span className={styles.appFieldSubtext}>
                Indicate if you are interested in a scholarship.
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <div className={styles.appRadioGroup}>
                <label className={styles.appRadioLabel}>
                  <input
                    type="radio"
                    name="scholarshipInterest"
                    value="Yes"
                    checked={applicationFormData.scholarshipInterest === "Yes"}
                    onChange={(e) =>
                      setApplicationFormData({ ...applicationFormData, scholarshipInterest: e.target.value })
                    }
                  />
                  Yes
                </label>
                <label className={styles.appRadioLabel}>
                  <input
                    type="radio"
                    name="scholarshipInterest"
                    value="No"
                    checked={applicationFormData.scholarshipInterest === "No"}
                    onChange={(e) =>
                      setApplicationFormData({ ...applicationFormData, scholarshipInterest: e.target.value })
                    }
                  />
                  No
                </label>
              </div>
            </div>
          </div>

          {/* Required? */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel}>
                Required?
              </label>
              <span className={styles.appFieldSubtext}>
                Is a scholarship required for you to take up a place at the school?
              </span>
            </div>
            <div className={styles.appFieldControl}>
              <div className={styles.appRadioGroup}>
                <label className={styles.appRadioLabel}>
                  <input
                    type="radio"
                    name="scholarshipRequired"
                    value="Yes"
                    checked={applicationFormData.scholarshipRequired === "Yes"}
                    onChange={(e) =>
                      setApplicationFormData({ ...applicationFormData, scholarshipRequired: e.target.value })
                    }
                  />
                  Yes
                </label>
                <label className={styles.appRadioLabel}>
                  <input
                    type="radio"
                    name="scholarshipRequired"
                    value="No"
                    checked={applicationFormData.scholarshipRequired === "No"}
                    onChange={(e) =>
                      setApplicationFormData({ ...applicationFormData, scholarshipRequired: e.target.value })
                    }
                  />
                  No
                </label>
              </div>
            </div>
          </div>

          {/* Section: Payment */}
          <h2 className={styles.appSectionTitle} style={{ marginTop: 32, marginBottom: 8 }}>
            Payment
          </h2>
          <div className={styles.appSectionNote} style={{ marginBottom: 20 }}>
            If you choose family, future invoices will be sent according to your family&apos;s contact preferences, which can be changed at a later date by contacting the school. For example you may wish both parents to receive invoices, or one parent to if one has specified.
          </div>

          {/* Other Document Upload */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-other-file">
                Other
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <input
                id="app-other-file"
                type="file"
                className={styles.appFileInput}
                onChange={() => { }}
              />
              <div className={styles.appFileNote}>
                Maximum file size: 25MB
              </div>
            </div>
          </div>

          {/* Section: Miscellaneous */}
          <h2 className={styles.appSectionTitle} style={{ marginTop: 32, marginBottom: 16 }}>
            Miscellaneous
          </h2>

          {/* How Did You Hear About Us? * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel} htmlFor="app-howhear">
                How Did You Hear About Us? <span className={styles.appRequired}>*</span>
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <select
                id="app-howhear"
                className={styles.appSelect}
                value={applicationFormData.howDidYouHear}
                onChange={(event) =>
                  setApplicationFormData({ ...applicationFormData, howDidYouHear: event.target.value })
                }
              >
                <option value="">Please select...</option>
                <option value="Internet / Website">Internet / Website</option>
                <option value="Social Media">Social Media</option>
                <option value="Friend / Family">Friend / Family</option>
                <option value="Word of Mouth">Word of Mouth</option>
                <option value="Newspaper / Magazine">Newspaper / Magazine</option>
                <option value="Education Fair">Education Fair</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Section: Agreement */}
          <h2 className={styles.appSectionTitle} style={{ marginTop: 32, marginBottom: 8 }}>
            Agreement
          </h2>
          <div className={styles.appSectionNote} style={{ marginBottom: 16 }}>
            In submitting this form, I confirm that all information provided above is accurate and complete to the best of my knowledge.
          </div>

          {/* Do you agree to the above? * */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel}>
                Do you agree to the above? <span className={styles.appRequired}>*</span>
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <label className={styles.appInlineCheckbox}>
                Yes
                <input
                  type="checkbox"
                  checked={applicationFormData.agreeToTerms}
                  onChange={(e) =>
                    setApplicationFormData({ ...applicationFormData, agreeToTerms: e.target.checked })
                  }
                />
              </label>
            </div>
          </div>

          {/* Section: For Office Use */}
          <h2 className={styles.appSectionTitle} style={{ marginTop: 32, marginBottom: 16 }}>
            For Office Use
          </h2>

          {/* Skip sending a notification email to parents? */}
          <div className={styles.appFormRow}>
            <div className={styles.appFieldMeta}>
              <label className={styles.appFieldLabel}>
                Skip sending a notification email to parents?
              </label>
            </div>
            <div className={styles.appFieldControl}>
              <label className={styles.appInlineCheckbox}>
                Yes
                <input
                  type="checkbox"
                  checked={applicationFormData.skipNotificationEmail}
                  onChange={(e) =>
                    setApplicationFormData({ ...applicationFormData, skipNotificationEmail: e.target.checked })
                  }
                />
              </label>
            </div>
          </div>

          {/* Form Footer */}
          <div className={styles.appFormFooter}>
            <div className={styles.appRequiredNote}>
              * denotes a required field
            </div>
            <button
              type="button"
              className={styles.appSubmitButton}
              onClick={submitApplicationForm}
            >
              Submit Application
            </button>
          </div>
        </div>
      ) : currentView === "studentEnrollment" ? (
        <div className={styles.manageWrapper}>
          <div className={styles.manageHeaderRow}>
            <h2 className={styles.manageYearTitle}>{enrollAcademicYear}</h2>
            <div className={styles.manageYearNav}>
              <button
                type="button"
                className={styles.manageYearNavBtn}
                onClick={() => setEnrollAcademicYear("2025-2026")}
              >
                Previous Year
              </button>
              <span className={styles.manageYearNavDivider}>|</span>
              <button
                type="button"
                className={styles.manageYearNavBtn}
                onClick={() => setEnrollAcademicYear("2027-2028")}
              >
                Next Year
              </button>
            </div>
          </div>

          <h3 className={styles.manageSectionTitle}>Search</h3>
          <div className={styles.enrollSearchRow}>
            <div className={styles.enrollSearchLabel}>
              <strong>Search For</strong>
              <span className={styles.enrollSearchHint}>Preferred, surname, username.</span>
            </div>
            <input
              type="text"
              className={styles.enrollSearchInput}
              value={enrollSearchFor}
              onChange={(e) => setEnrollSearchFor(e.target.value)}
            />
          </div>
          <div className={styles.manageSearchActions}>
            <button
              type="button"
              className={styles.manageClearBtn}
              onClick={() => setEnrollSearchFor("")}
            >
              Clear Search
            </button>
            <button
              type="button"
              className={styles.manageGoBtn}
              onClick={() => setEnrollCurrentPage(1)}
            >
              Go
            </button>
          </div>

          <h3 className={styles.manageSectionTitle}>View</h3>
          <p className={styles.enrollViewNote}>
            Students highlighted in red are marked as &apos;Full&apos; but have either not reached their start date, or have exceeded their end date.
          </p>

          <div className={styles.enrollActionBtnRow}>
            <button
              type="button"
              className={styles.enrollBulkAddBtn}
              onClick={() => {
                if (enrollSelectedRows.size === 0) {
                  setNotice("Please select at least one student using the checkboxes before clicking Bulk Add.");
                  return;
                }
                setBulkProgram("");
                setBulkClass("");
                setBulkSection("");
                setIsBulkAddModalOpen(true);
              }}
            >
              Bulk Add
            </button>
            <button
              type="button"
              className={styles.manageAddBtn}
              onClick={() => {
                setEnrolFormStudent("");
                setEnrolFormProgram("");
                setEnrolFormClass("");
                setEnrolFormSection("");
                setCurrentView("addStudentEnrolment");
                window.history.pushState(null, "", "?view=add-student-enrolment");
              }}
            >
              Add
            </button>
          </div>

          <div className={styles.manageEntriesRow}>
            <label>
              Show{" "}
              <select
                value={enrollPageSize}
                onChange={(e) => {
                  setEnrollPageSize(Number(e.target.value));
                  setEnrollCurrentPage(1);
                }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>{" "}
              entries
            </label>
          </div>

          {(() => {
            const searchTerm = enrollSearchFor.trim().toLowerCase();
            const tableTerm = enrollTableSearch.trim().toLowerCase();
            const enrollFiltered = students.filter((s) => {
              const text = `${s.name} ${s.username} ${s.admissionNo}`.toLowerCase();
              return (!searchTerm || text.includes(searchTerm)) && (!tableTerm || text.includes(tableTerm));
            });
            const enrollPageCount = Math.max(1, Math.ceil(enrollFiltered.length / enrollPageSize));
            const enrollVisiblePage = Math.min(enrollCurrentPage, enrollPageCount);
            const enrollVisible = enrollFiltered.slice(
              (enrollVisiblePage - 1) * enrollPageSize,
              enrollVisiblePage * enrollPageSize
            );
            const enrollFirst = enrollFiltered.length === 0 ? 0 : (enrollVisiblePage - 1) * enrollPageSize + 1;
            const enrollLast = Math.min(enrollVisiblePage * enrollPageSize, enrollFiltered.length);

            return (
              <>
                <div className={styles.manageTableToolbar}>
                  <span>
                    Showing {enrollFirst} to {enrollLast} of {enrollFiltered.length} entries
                  </span>
                  <div className={styles.manageTableTools}>
                    <button
                      className={styles.manageTableNavBtn}
                      disabled={enrollVisiblePage <= 1}
                      onClick={() => setEnrollCurrentPage(enrollVisiblePage - 1)}
                    >
                      Previous
                    </button>
                    {Array.from({ length: Math.min(enrollPageCount, 7) }, (_, i) => {
                      let pageNum: number;
                      if (enrollPageCount <= 7) {
                        pageNum = i + 1;
                      } else if (enrollVisiblePage <= 4) {
                        pageNum = i + 1;
                      } else if (enrollVisiblePage >= enrollPageCount - 3) {
                        pageNum = enrollPageCount - 6 + i;
                      } else {
                        pageNum = enrollVisiblePage - 3 + i;
                      }
                      return (
                        <button
                          key={pageNum}
                          className={`${styles.manageTableNavBtn} ${pageNum === enrollVisiblePage ? styles.manageActivePageBtn : ""
                            }`}
                          onClick={() => setEnrollCurrentPage(pageNum)}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button
                      className={styles.manageTableNavBtn}
                      disabled={enrollVisiblePage >= enrollPageCount}
                      onClick={() => setEnrollCurrentPage(enrollVisiblePage + 1)}
                    >
                      Next
                    </button>
                    <label className={styles.manageSearchInputWrap}>
                      Search:
                      <input
                        type="text"
                        className={styles.manageSearchInput}
                        value={enrollTableSearch}
                        onChange={(e) => setEnrollTableSearch(e.target.value)}
                      />
                    </label>
                  </div>
                </div>

                <table className={styles.enrollTable}>
                  <thead>
                    <tr>
                      <th className={styles.enrollCheckCol}>
                        <input
                          type="checkbox"
                          checked={enrollVisible.length > 0 && enrollVisible.every((s) => enrollSelectedRows.has(s.id))}
                          onChange={(e) => {
                            const next = new Set(enrollSelectedRows);
                            enrollVisible.forEach((s) => {
                              if (e.target.checked) next.add(s.id); else next.delete(s.id);
                            });
                            setEnrollSelectedRows(next);
                          }}
                        />
                      </th>
                      <th>STUDENT</th>
                      <th>PROGRAM</th>
                      <th>CLASS</th>
                      <th>SECTION</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrollVisible.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: "center", padding: "24px", color: "#888" }}>
                          No students found.
                        </td>
                      </tr>
                    ) : (
                      enrollVisible.map((student) => (
                        <tr key={student.id}>
                          <td className={styles.enrollCheckCol}>
                            <input
                              type="checkbox"
                              checked={enrollSelectedRows.has(student.id)}
                              onChange={(e) => {
                                const next = new Set(enrollSelectedRows);
                                if (e.target.checked) next.add(student.id); else next.delete(student.id);
                                setEnrollSelectedRows(next);
                              }}
                            />
                          </td>
                          <td>{student.name}</td>
                          <td>{student.program}</td>
                          <td>{student.className.replace(/^CBSE-/i, "").replace(/-[A-Z]$/i, "")}</td>
                          <td>{student.section}</td>
                          <td className={styles.enrollActionsCell}>
                            <button
                              type="button"
                              className={styles.enrollEditBtn}
                              title="Edit"
                              onClick={() => openEditForm(student)}
                            >
                              ✏️
                            </button>
                            <button
                              type="button"
                              className={styles.enrollDeleteBtn}
                              title="Delete"
                              onClick={() => deleteStudent(student)}
                            >
                              🗑️
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </>
            );
          })()}

          {/* Bulk Add Enrollment Modal matching screenshot */}
          {isBulkAddModalOpen && (
            <div
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0, 0, 0, 0.6)",
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "center",
                paddingTop: "60px",
                zIndex: 9999,
              }}
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) setIsBulkAddModalOpen(false);
              }}
            >
              <div
                style={{
                  background: "#ffffff",
                  width: "90%",
                  maxWidth: "850px",
                  borderRadius: "2px",
                  boxShadow: "0 10px 25px rgba(0, 0, 0, 0.4)",
                  overflow: "hidden",
                }}
              >
                {/* Header bar with close or Esc Key */}
                <div
                  style={{
                    background: "#f1f5f9",
                    padding: "8px 16px",
                    display: "flex",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setIsBulkAddModalOpen(false)}
                    style={{
                      color: "#1565c0",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "13px",
                      padding: 0,
                      fontWeight: 500,
                      textDecoration: "none",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.textDecoration = "underline")}
                    onMouseLeave={(e) => (e.currentTarget.style.textDecoration = "none")}
                  >
                    close
                  </button>
                  <span style={{ color: "#334155", fontSize: "13px", marginLeft: "4px" }}>
                    or Esc Key
                  </span>
                </div>

                {/* Form Body matching screenshot */}
                <div style={{ padding: "28px 32px 32px 32px" }}>
                  {/* School Year */}
                  <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px" }}>
                    <div style={{ width: "45%" }}>
                      <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                        School Year
                      </label>
                      <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                        This value cannot be changed.
                      </span>
                    </div>
                    <div style={{ width: "55%" }}>
                      <input
                        type="text"
                        readOnly
                        value="2026-2027"
                        style={{
                          width: "100%",
                          height: "38px",
                          padding: "6px 12px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          fontSize: "14px",
                          color: "#334155",
                          background: "#ffffff",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                  </div>

                  {/* Program * */}
                  <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px" }}>
                    <div style={{ width: "45%" }}>
                      <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                        Program <span style={{ color: "#c62828" }}>*</span>
                      </label>
                    </div>
                    <div style={{ width: "55%" }}>
                      <select
                        value={bulkProgram}
                        onChange={(e) => setBulkProgram(e.target.value)}
                        style={{
                          width: "100%",
                          height: "38px",
                          padding: "6px 12px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          fontSize: "14px",
                          color: bulkProgram ? "#1e293b" : "#94a3b8",
                          background: "#ffffff",
                          boxSizing: "border-box",
                          cursor: "pointer",
                        }}
                      >
                        <option value="" style={{ color: "#94a3b8" }}>Select Program</option>
                        {(programOptions.length > 0 ? programOptions : ["CBSE", "ICSE"]).map((p) => (
                          <option key={p} value={p} style={{ color: "#1e293b" }}>{p}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Class * */}
                  <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px" }}>
                    <div style={{ width: "45%" }}>
                      <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                        Class <span style={{ color: "#c62828" }}>*</span>
                      </label>
                    </div>
                    <div style={{ width: "55%" }}>
                      <select
                        value={bulkClass}
                        onChange={(e) => setBulkClass(e.target.value)}
                        style={{
                          width: "100%",
                          height: "38px",
                          padding: "6px 12px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          fontSize: "14px",
                          color: bulkClass ? "#1e293b" : "#94a3b8",
                          background: "#ffffff",
                          boxSizing: "border-box",
                          cursor: "pointer",
                        }}
                      >
                        <option value="" style={{ color: "#94a3b8" }}>Please select...</option>
                        {(classOptions.length > 0
                          ? classOptions
                          : ["CLASS 1", "CLASS 2", "CLASS 3", "CLASS 4", "CLASS 5", "CLASS 6", "CLASS 7", "CLASS 8", "CLASS 9", "CLASS 10"]
                        ).map((c) => (
                          <option key={c} value={c} style={{ color: "#1e293b" }}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Section */}
                  <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "24px" }}>
                    <div style={{ width: "45%" }}>
                      <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                        Section
                      </label>
                    </div>
                    <div style={{ width: "55%" }}>
                      <select
                        value={bulkSection}
                        onChange={(e) => setBulkSection(e.target.value)}
                        style={{
                          width: "100%",
                          height: "38px",
                          padding: "6px 12px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          fontSize: "14px",
                          color: bulkSection ? "#1e293b" : "#94a3b8",
                          background: "#ffffff",
                          boxSizing: "border-box",
                          cursor: "pointer",
                        }}
                      >
                        <option value=""></option>
                        {(sectionOptions.length > 0
                          ? sectionOptions
                          : ["A", "B", "C", "D"]
                        ).map((s) => (
                          <option key={s} value={s} style={{ color: "#1e293b" }}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Footer with * denotes a required field and Submit */}
                  <div style={{ display: "flex", alignItems: "flex-start" }}>
                    <div style={{ width: "45%" }}>
                      <span style={{ fontSize: "13px", color: "#1e293b" }}>
                        * denotes a required field
                      </span>
                    </div>
                    <div style={{ width: "55%" }}>
                      <button
                        type="button"
                        onClick={handleBulkEnrolSubmit}
                        style={{
                          background: "#1565c0",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "4px",
                          padding: "9px 26px",
                          fontSize: "14px",
                          fontWeight: 600,
                          cursor: "pointer",
                          transition: "background 0.2s ease",
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "#0d47a1")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "#1565c0")}
                      >
                        Submit
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : currentView === "addStudentEnrolment" ? (
        <section style={{ background: "#ffffff", padding: "0", width: "100%" }}>
          {/* Breadcrumb bar matching the screenshot */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 24px", borderBottom: "1px solid #e2e8f0" }}>
            <h2 style={{ fontSize: "18px", fontWeight: 600, color: "#1e293b", margin: 0 }}>
              Add Student Enrolment
            </h2>
            <nav style={{ fontSize: "13px", color: "#64748b" }}>
              <a href="#" onClick={(e) => { e.preventDefault(); setCurrentView("studentProfiles"); window.history.pushState(null, "", "/"); }} style={{ color: "#1565c0", textDecoration: "none" }}>Home</a>
              {" / "}
              <span style={{ color: "#64748b" }}>People</span>
              {" / "}
              <a href="#" onClick={(e) => { e.preventDefault(); setCurrentView("studentProfiles"); window.history.pushState(null, "", "/"); }} style={{ color: "#1565c0", textDecoration: "none" }}>Students</a>
              {" / "}
              <a href="#" onClick={(e) => { e.preventDefault(); setCurrentView("studentEnrollment"); window.history.pushState(null, "", "?view=student-enrollment"); }} style={{ color: "#1565c0", textDecoration: "none" }}>Student Enrolment</a>
              {" / "}
              <span style={{ color: "#94a3b8" }}>Add Student Enrolment</span>
            </nav>
          </div>

          {/* Form area */}
          <div style={{ padding: "24px 24px 40px 24px", maxWidth: "100%" }}>
            {/* School Year */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px", gap: "16px" }}>
              <div style={{ width: "50%", minWidth: "200px" }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 400, color: "#1e293b", marginBottom: "2px" }}>School Year</label>
                <span style={{ fontSize: "12px", color: "#94a3b8", fontStyle: "italic" }}>This value cannot be changed.</span>
              </div>
              <div style={{ width: "50%" }}>
                <input
                  type="text"
                  readOnly
                  value="2026-2027"
                  style={{
                    width: "100%",
                    padding: "9px 14px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: "#334155",
                    background: "#f8fafc",
                    cursor: "not-allowed",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            {/* Student * */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px", gap: "16px" }}>
              <div style={{ width: "50%", minWidth: "200px" }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 400, color: "#1e293b" }}>
                  Student <span style={{ color: "#c62828" }}>*</span>
                </label>
              </div>
              <div style={{ width: "50%", display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{
                  width: "36px", height: "36px", borderRadius: "50%", background: "#cbd5e1",
                  flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "14px", color: "#475569", fontWeight: 600
                }}>
                  {enrolFormStudent ? students.find(s => s.id === enrolFormStudent)?.name?.charAt(0)?.toUpperCase() || "?" : ""}
                </div>
                <select
                  value={enrolFormStudent}
                  onChange={(e) => setEnrolFormStudent(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 14px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: enrolFormStudent ? "#1e293b" : "#94a3b8",
                    background: "#ffffff",
                    cursor: "pointer",
                    boxSizing: "border-box",
                    appearance: "auto",
                  }}
                >
                  <option value="" style={{ color: "#94a3b8" }}>Please select...</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id} style={{ color: "#1e293b" }}>
                      {s.name} ({s.admissionNo})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Program * */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px", gap: "16px" }}>
              <div style={{ width: "50%", minWidth: "200px" }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 400, color: "#1e293b" }}>
                  Program <span style={{ color: "#c62828" }}>*</span>
                </label>
              </div>
              <div style={{ width: "50%" }}>
                <select
                  value={enrolFormProgram}
                  onChange={(e) => setEnrolFormProgram(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 14px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: enrolFormProgram ? "#1e293b" : "#94a3b8",
                    background: "#ffffff",
                    cursor: "pointer",
                    boxSizing: "border-box",
                    appearance: "auto",
                  }}
                >
                  <option value="" style={{ color: "#94a3b8" }}>Select Program</option>
                  {(programOptions.length > 0 ? programOptions : ["CBSE", "ICSE"]).map((p) => (
                    <option key={p} value={p} style={{ color: "#1e293b" }}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Class * */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px", gap: "16px" }}>
              <div style={{ width: "50%", minWidth: "200px" }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 400, color: "#1e293b" }}>
                  Class <span style={{ color: "#c62828" }}>*</span>
                </label>
              </div>
              <div style={{ width: "50%" }}>
                <select
                  value={enrolFormClass}
                  onChange={(e) => setEnrolFormClass(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 14px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: enrolFormClass ? "#1e293b" : "#94a3b8",
                    background: "#ffffff",
                    cursor: "pointer",
                    boxSizing: "border-box",
                    appearance: "auto",
                  }}
                >
                  <option value="" style={{ color: "#94a3b8" }}>Please select...</option>
                  {(classOptions.length > 0
                    ? classOptions
                    : ["CLASS 1", "CLASS 2", "CLASS 3", "CLASS 4", "CLASS 5", "CLASS 6", "CLASS 7", "CLASS 8", "CLASS 9", "CLASS 10"]
                  ).map((c) => (
                    <option key={c} value={c} style={{ color: "#1e293b" }}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Section */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "24px", gap: "16px" }}>
              <div style={{ width: "50%", minWidth: "200px" }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 400, color: "#1e293b" }}>
                  Section
                </label>
              </div>
              <div style={{ width: "50%" }}>
                <select
                  value={enrolFormSection}
                  onChange={(e) => setEnrolFormSection(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 14px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: enrolFormSection ? "#1e293b" : "#94a3b8",
                    background: "#ffffff",
                    cursor: "pointer",
                    boxSizing: "border-box",
                    appearance: "auto",
                  }}
                >
                  <option value="">Select Section</option>
                  {(sectionOptions.length > 0
                    ? sectionOptions
                    : ["A", "B", "C"]
                  ).map((s) => (
                    <option key={s} value={s} style={{ color: "#1e293b" }}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Required field note & Submit */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
              <div style={{ width: "50%", minWidth: "200px" }}>
                <span style={{ fontSize: "12px", color: "#c62828", fontStyle: "italic" }}>* denotes a required field</span>
              </div>
              <div style={{ width: "50%" }}>
                <button
                  type="button"
                  onClick={async () => {
                    if (!enrolFormStudent) { setNotice("Please select a student."); return; }
                    if (!enrolFormProgram) { setNotice("Please select a program."); return; }
                    if (!enrolFormClass) { setNotice("Please select a class."); return; }

                    const selectedStudent = students.find((s) => s.id === enrolFormStudent);
                    if (!selectedStudent) { setNotice("Student not found."); return; }

                    try {
                      const res = await fetch(`/api/students/${selectedStudent.id}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          ...selectedStudent,
                          program: enrolFormProgram,
                          className: enrolFormProgram + "-" + enrolFormClass + (enrolFormSection ? "-" + enrolFormSection : ""),
                          section: enrolFormSection || selectedStudent.section,
                          academicYear: "2026-2027",
                        }),
                      });
                      if (!res.ok) throw new Error("Failed to enrol student");
                      setNotice(`Student "${selectedStudent.name}" enrolled successfully in ${enrolFormProgram} ${enrolFormClass}${enrolFormSection ? " - Section " + enrolFormSection : ""}! Data saved to PostgreSQL.`);
                      await fetchStudents();
                      setCurrentView("studentEnrollment");
                      window.history.pushState(null, "", "?view=student-enrollment");
                    } catch (err) {
                      console.error(err);
                      setNotice("Failed to enrol student. Please try again.");
                    }
                  }}
                  style={{
                    background: "#1565c0",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "4px",
                    padding: "9px 28px",
                    fontSize: "14px",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "background 0.2s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#0d47a1")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "#1565c0")}
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : currentView === "dataUpdate" || currentView === "importStudents" ? (
        <div className={styles.dataUpdateWrapper}>
          <h2 className={styles.dataUpdateTitle}>Import Student&apos;s Data</h2>
          <table className={styles.dataUpdateTable}>
            <thead>
              <tr>
                <th>CATEGORY</th>
                <th>IMPORT</th>
                <th>EXPORT</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Student</td>
                <td className={styles.dataUpdateIconCell}>
                  <button
                    type="button"
                    className={styles.dataUpdateIconBtn}
                    title="Import"
                    onClick={() => setNotice("Import functionality is part of the local demo.")}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1565c0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                  </button>
                </td>
                <td className={styles.dataUpdateIconCell}>
                  <button
                    type="button"
                    className={styles.dataUpdateIconBtn}
                    title="Export"
                    onClick={() => setNotice("Export functionality is part of the local demo.")}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1565c0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="12" y1="18" x2="12" y2="12" />
                      <polyline points="9 15 12 12 15 15" />
                    </svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : currentView === "firstAidRecord" ? (
        <div className={styles.firstAidWrapper}>
          <h3 className={styles.manageSectionTitle}>Filter</h3>
          <div className={styles.firstAidFilterRow}>
            <label className={styles.firstAidFilterLabel}>
              <span>Program</span>
              <select
                value={aidFilterProgram}
                onChange={(e) => setAidFilterProgram(e.target.value)}
                className={styles.firstAidSelect}
              >
                <option value="">Select Program</option>
                {programOptions.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
            <label className={styles.firstAidFilterLabel}>
              <span>Class</span>
              <select
                value={aidFilterClass}
                onChange={(e) => setAidFilterClass(e.target.value)}
                className={styles.firstAidSelect}
              >
                <option value="">Select Class</option>
                {classOptions.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className={styles.firstAidFilterLabel}>
              <span>Section</span>
              <select
                value={aidFilterSection}
                onChange={(e) => setAidFilterSection(e.target.value)}
                className={styles.firstAidSelect}
              >
                <option value="">Select Section</option>
                {sectionOptions.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label className={styles.firstAidFilterLabel}>
              <span>Search By Name &amp; Admission No</span>
              <input
                type="text"
                value={aidSearchName}
                onChange={(e) => setAidSearchName(e.target.value)}
                className={styles.firstAidSearchInput}
              />
            </label>
            <div className={styles.firstAidFilterActions}>
              <button
                type="button"
                className={styles.manageClearBtn}
                onClick={() => { setAidFilterProgram(""); setAidFilterClass(""); setAidFilterSection(""); setAidSearchName(""); }}
              >
                Clear Search
              </button>
              <button type="button" className={styles.manageGoBtn}>Go</button>
            </div>
          </div>

          <h3 className={styles.firstAidSectionTitle}>First Aid Records</h3>
          <button
            type="button"
            className={styles.manageAddBtn}
            style={{ marginBottom: 16 }}
            onClick={() => {
              setAidFormProgram("");
              setAidFormClass("");
              setAidFormSection("");
              setAidFormStudentId("");
              setAidFormDescription("");
              setAidFormActionTaken("");
              setAidFormFollowUp("");
              const now = new Date();
              const dd = String(now.getDate()).padStart(2, '0');
              const mm = String(now.getMonth() + 1).padStart(2, '0');
              const yyyy = now.getFullYear();
              setAidFormDate(`${dd}/${mm}/${yyyy}`);
              const hh = String(now.getHours()).padStart(2, '0');
              const min = String(now.getMinutes()).padStart(2, '0');
              setAidFormTime(`${hh}:${min}`);
              setCurrentView("addFirstAidRecord");
              window.history.pushState(null, "", "?view=add-first-aid-record");
            }}
          >
            Add
          </button>

          {(() => {
            const filteredAid = firstAidRecords.filter((rec) => {
              if (aidFilterProgram && rec.program !== aidFilterProgram) return false;
              if (aidFilterClass && rec.className !== aidFilterClass) return false;
              if (aidFilterSection && rec.section !== aidFilterSection) return false;
              if (aidSearchName) {
                const q = aidSearchName.trim().toLowerCase();
                const matchName = rec.studentName?.toLowerCase().includes(q);
                const matchAdm = rec.student?.admissionNo?.toLowerCase().includes(q);
                if (!matchName && !matchAdm) return false;
              }
              if (aidTableSearch) {
                const t = aidTableSearch.trim().toLowerCase();
                const text = `${rec.studentName} ${rec.program} ${rec.className} ${rec.section} ${rec.firstAider} ${rec.incidentDate}`.toLowerCase();
                if (!text.includes(t)) return false;
              }
              return true;
            });

            const aidPageCount = Math.max(1, Math.ceil(filteredAid.length / aidPageSize));
            const aidVisiblePage = Math.min(aidCurrentPage, aidPageCount);
            const aidVisible = filteredAid.slice((aidVisiblePage - 1) * aidPageSize, aidVisiblePage * aidPageSize);
            const aidFirst = filteredAid.length === 0 ? 0 : (aidVisiblePage - 1) * aidPageSize + 1;
            const aidLast = Math.min(aidVisiblePage * aidPageSize, filteredAid.length);

            return (
              <>
                <div className={styles.manageEntriesRow}>
                  <label>
                    Show{" "}
                    <select
                      value={aidPageSize}
                      onChange={(e) => {
                        setAidPageSize(Number(e.target.value));
                        setAidCurrentPage(1);
                      }}
                    >
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>{" "}
                    entries
                  </label>
                </div>

                <div className={styles.manageTableToolbar}>
                  <span>Showing {aidFirst} to {aidLast} of {filteredAid.length} entries</span>
                  <div className={styles.manageTableTools}>
                    <button
                      className={styles.manageTableNavBtn}
                      disabled={aidVisiblePage <= 1}
                      onClick={() => setAidCurrentPage(aidVisiblePage - 1)}
                    >
                      Previous
                    </button>
                    {Array.from({ length: aidPageCount }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        className={`${styles.manageTableNavBtn} ${p === aidVisiblePage ? styles.manageActivePageBtn : ""}`}
                        onClick={() => setAidCurrentPage(p)}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      className={styles.manageTableNavBtn}
                      disabled={aidVisiblePage >= aidPageCount}
                      onClick={() => setAidCurrentPage(aidVisiblePage + 1)}
                    >
                      Next
                    </button>
                    <label className={styles.manageSearchInputWrap}>
                      Search:
                      <input
                        type="text"
                        className={styles.manageSearchInput}
                        value={aidTableSearch}
                        onChange={(e) => setAidTableSearch(e.target.value)}
                      />
                    </label>
                  </div>
                </div>

                <table className={styles.enrollTable}>
                  <thead>
                    <tr>
                      <th>STUDENT</th>
                      <th>PROGRAM</th>
                      <th>CLASS</th>
                      <th>SECTION</th>
                      <th>FIRST AIDER</th>
                      <th>DATE</th>
                      <th>TIME</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aidVisible.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: "center", padding: "24px", color: "#888" }}>
                          No data available in table
                        </td>
                      </tr>
                    ) : (
                      aidVisible.map((rec) => (
                        <tr key={rec.id}>
                          <td><strong>{rec.studentName}</strong></td>
                          <td>{rec.program || "—"}</td>
                          <td>{rec.className || "—"}</td>
                          <td>{rec.section || "—"}</td>
                          <td>{rec.firstAider || "Gopi Gopi"}</td>
                          <td>{rec.incidentDate}</td>
                          <td>{rec.incidentTime}</td>
                          <td className={styles.enrollActionsCell}>
                            <button
                              type="button"
                              className={styles.enrollDeleteBtn}
                              title="Delete Record"
                              onClick={() => deleteFirstAidRecord(rec.id)}
                            >
                              🗑️
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>

                <div className={styles.manageTableToolbar} style={{ marginTop: 4 }}>
                  <span>Showing {aidFirst} to {aidLast} of {filteredAid.length} entries</span>
                  <div className={styles.manageTableTools}>
                    <button
                      className={styles.manageTableNavBtn}
                      disabled={aidVisiblePage <= 1}
                      onClick={() => setAidCurrentPage(aidVisiblePage - 1)}
                    >
                      Previous
                    </button>
                    <button
                      className={styles.manageTableNavBtn}
                      disabled={aidVisiblePage >= aidPageCount}
                      onClick={() => setAidCurrentPage(aidVisiblePage + 1)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      ) : currentView === "addFirstAidRecord" ? (
        <div style={{ background: "#ffffff", padding: "24px 32px 48px 32px", width: "100%", boxSizing: "border-box" }}>
          <form onSubmit={(e) => { e.preventDefault(); submitFirstAidRecord(); }}>
            {/* 1. Program */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px" }}>
              <div style={{ width: "40%", minWidth: "180px" }}>
                <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Program
                </label>
              </div>
              <div style={{ width: "60%" }}>
                <select
                  value={aidFormProgram}
                  onChange={(e) => setAidFormProgram(e.target.value)}
                  style={{
                    width: "100%",
                    height: "38px",
                    padding: "6px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: aidFormProgram ? "#1e293b" : "#94a3b8",
                    background: "#ffffff",
                    boxSizing: "border-box",
                    cursor: "pointer",
                  }}
                >
                  <option value="" style={{ color: "#94a3b8" }}>Select Program</option>
                  {(programOptions.length > 0 ? programOptions : ["CBSE", "ICSE"]).map((p) => (
                    <option key={p} value={p} style={{ color: "#1e293b" }}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 2. Class */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px" }}>
              <div style={{ width: "40%", minWidth: "180px" }}>
                <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Class
                </label>
              </div>
              <div style={{ width: "60%" }}>
                <select
                  value={aidFormClass}
                  onChange={(e) => setAidFormClass(e.target.value)}
                  style={{
                    width: "100%",
                    height: "38px",
                    padding: "6px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: aidFormClass ? "#1e293b" : "#94a3b8",
                    background: "#ffffff",
                    boxSizing: "border-box",
                    cursor: "pointer",
                  }}
                >
                  <option value="" style={{ color: "#94a3b8" }}>Select Class</option>
                  {(classOptions.length > 0
                    ? classOptions
                    : ["CLASS 1", "CLASS 2", "CLASS 3", "CLASS 4", "CLASS 5", "CLASS 6", "CLASS 7", "CLASS 8", "CLASS 9", "CLASS 10"]
                  ).map((c) => (
                    <option key={c} value={c} style={{ color: "#1e293b" }}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 3. Section */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px" }}>
              <div style={{ width: "40%", minWidth: "180px" }}>
                <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Section
                </label>
              </div>
              <div style={{ width: "60%" }}>
                <select
                  value={aidFormSection}
                  onChange={(e) => setAidFormSection(e.target.value)}
                  style={{
                    width: "100%",
                    height: "38px",
                    padding: "6px 12px",
                    border: "2px solid #1e293b",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: aidFormSection ? "#1e293b" : "#94a3b8",
                    background: "#ffffff",
                    boxSizing: "border-box",
                    cursor: "pointer",
                  }}
                >
                  <option value="" style={{ color: "#94a3b8" }}>Select Section</option>
                  {(sectionOptions.length > 0 ? sectionOptions : ["A", "B", "C", "D"]).map((s) => (
                    <option key={s} value={s} style={{ color: "#1e293b" }}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 4. Patient * */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px" }}>
              <div style={{ width: "40%", minWidth: "180px" }}>
                <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Patient <span style={{ color: "#c62828" }}>*</span>
                </label>
              </div>
              <div style={{ width: "60%" }}>
                <select
                  required
                  value={aidFormStudentId}
                  onChange={(e) => {
                    const sid = e.target.value;
                    setAidFormStudentId(sid);
                    const found = students.find((s) => s.id === sid);
                    if (found) {
                      if (!aidFormProgram && found.program) setAidFormProgram(found.program);
                      if (!aidFormClass && found.className) {
                        setAidFormClass(found.className.replace(/^CBSE-/i, "").replace(/^ICSE-/i, "").replace(/-[A-Z]$/i, ""));
                      }
                      if (!aidFormSection && found.section) setAidFormSection(found.section);
                    }
                  }}
                  style={{
                    width: "100%",
                    height: "38px",
                    padding: "6px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: aidFormStudentId ? "#1e293b" : "#94a3b8",
                    background: "#ffffff",
                    boxSizing: "border-box",
                    cursor: "pointer",
                  }}
                >
                  <option value="" style={{ color: "#94a3b8" }}>Select Student</option>
                  {students
                    .filter((s) => {
                      if (aidFormProgram && s.program !== aidFormProgram) return false;
                      if (aidFormSection && s.section !== aidFormSection) return false;
                      return true;
                    })
                    .map((s) => (
                      <option key={s.id} value={s.id} style={{ color: "#1e293b" }}>
                        {s.name} ({s.admissionNo})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {/* 5. First Aider * */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px" }}>
              <div style={{ width: "40%", minWidth: "180px" }}>
                <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  First Aider <span style={{ color: "#c62828" }}>*</span>
                </label>
                <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                  This value cannot be changed.
                </span>
              </div>
              <div style={{ width: "60%" }}>
                <input
                  type="text"
                  readOnly
                  value={aidFormFirstAider}
                  style={{
                    width: "100%",
                    height: "38px",
                    padding: "6px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: "#334155",
                    background: "#ffffff",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            {/* 6. Date * */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px" }}>
              <div style={{ width: "40%", minWidth: "180px" }}>
                <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Date <span style={{ color: "#c62828" }}>*</span>
                </label>
                <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                  Format: dd/mm/yyyy
                </span>
              </div>
              <div style={{ width: "60%" }}>
                <input
                  type="text"
                  required
                  value={aidFormDate}
                  onChange={(e) => setAidFormDate(e.target.value)}
                  style={{
                    width: "100%",
                    height: "38px",
                    padding: "6px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: "#334155",
                    background: "#ffffff",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            {/* 7. Time In * */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "28px" }}>
              <div style={{ width: "40%", minWidth: "180px" }}>
                <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Time In <span style={{ color: "#c62828" }}>*</span>
                </label>
                <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                  Format: hh:mm (24hr)
                </span>
              </div>
              <div style={{ width: "60%" }}>
                <input
                  type="text"
                  required
                  value={aidFormTime}
                  onChange={(e) => setAidFormTime(e.target.value)}
                  style={{
                    width: "100%",
                    height: "38px",
                    padding: "6px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: "#334155",
                    background: "#ffffff",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            {/* 8. Description */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400, marginBottom: "8px" }}>
                Description
              </label>
              <textarea
                rows={5}
                value={aidFormDescription}
                onChange={(e) => setAidFormDescription(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  border: "1px solid #d1d5db",
                  borderRadius: "4px",
                  fontSize: "14px",
                  color: "#334155",
                  background: "#ffffff",
                  boxSizing: "border-box",
                  outline: "none",
                  resize: "vertical",
                }}
              />
            </div>

            {/* 9. Action Taken */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400, marginBottom: "8px" }}>
                Action Taken
              </label>
              <textarea
                rows={5}
                value={aidFormActionTaken}
                onChange={(e) => setAidFormActionTaken(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  border: "1px solid #d1d5db",
                  borderRadius: "4px",
                  fontSize: "14px",
                  color: "#334155",
                  background: "#ffffff",
                  boxSizing: "border-box",
                  outline: "none",
                  resize: "vertical",
                }}
              />
            </div>

            {/* 10. Follow Up */}
            <div style={{ marginBottom: "28px" }}>
              <label style={{ display: "block", fontSize: "14px", color: "#1e293b", fontWeight: 400, marginBottom: "8px" }}>
                Follow Up
              </label>
              <textarea
                rows={5}
                value={aidFormFollowUp}
                onChange={(e) => setAidFormFollowUp(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  border: "1px solid #d1d5db",
                  borderRadius: "4px",
                  fontSize: "14px",
                  color: "#334155",
                  background: "#ffffff",
                  boxSizing: "border-box",
                  outline: "none",
                  resize: "vertical",
                }}
              />
            </div>

            {/* Footer with * denotes a required field and Submit button */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "16px" }}>
              <span style={{ fontSize: "13px", color: "#1e293b" }}>
                * denotes a required field
              </span>
              <button
                type="submit"
                style={{
                  background: "#1565c0",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "4px",
                  padding: "9px 28px",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "background 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#0d47a1")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#1565c0")}
              >
                Submit
              </button>
            </div>
          </form>
        </div>
      ) : currentView === "manageMedicalForms" ? (
        <div className={styles.firstAidWrapper}>
          <h3 className={styles.manageSectionTitle}>Search</h3>
          <div className={styles.enrollSearchRow}>
            <div className={styles.enrollSearchLabel}>
              <strong>Search For</strong>
              <span className={styles.enrollSearchHint}>Preferred, surname, username.</span>
            </div>
            <input
              type="text"
              className={styles.enrollSearchInput}
              value={medSearchFor}
              onChange={(e) => setMedSearchFor(e.target.value)}
            />
          </div>

          <h3 className={styles.manageSectionTitle}>View</h3>
          <div className={styles.medViewActions}>
            <div style={{ flex: 1 }} />
            <button
              type="button"
              className={styles.manageClearBtn}
              onClick={() => setMedSearchFor("")}
            >
              Clear Search
            </button>
            <button type="button" className={styles.manageGoBtn}>Go</button>
          </div>

          <button
            type="button"
            className={styles.manageAddBtn}
            style={{ marginBottom: 16 }}
            onClick={() => {
              setMedFormProgram("");
              setMedFormClass("");
              setMedFormSection("");
              setMedFormStudentId("");
              setMedFormBloodType("");
              setMedFormLongTermMed("");
              setMedFormTetanus("");
              setMedFormComment("");
              setCurrentView("addMedicalForm");
              window.history.pushState(null, "", "?view=add-medical-form");
            }}
          >
            Add
          </button>

          {(() => {
            const filteredForms = medicalForms.filter((rec) => {
              if (medSearchFor) {
                const q = medSearchFor.trim().toLowerCase();
                const matchName = rec.studentName?.toLowerCase().includes(q);
                const matchAdm = rec.student?.admissionNo?.toLowerCase().includes(q);
                if (!matchName && !matchAdm) return false;
              }
              if (medTableSearch) {
                const t = medTableSearch.trim().toLowerCase();
                const text = `${rec.studentName} ${rec.rollGroup} ${rec.bloodType} ${rec.longTermMedication} ${rec.tetanus10Years} ${rec.comment}`.toLowerCase();
                if (!text.includes(t)) return false;
              }
              return true;
            });

            const medPageCount = Math.max(1, Math.ceil(filteredForms.length / medPageSize));
            const medVisiblePage = Math.min(medCurrentPage, medPageCount);
            const startIdx = (medVisiblePage - 1) * medPageSize;
            const pageForms = filteredForms.slice(startIdx, startIdx + medPageSize);
            const showingFrom = filteredForms.length === 0 ? 0 : startIdx + 1;
            const showingTo = Math.min(startIdx + medPageSize, filteredForms.length);

            return (
              <>
                <div className={styles.manageEntriesRow}>
                  <label>
                    Show{" "}
                    <select
                      value={medPageSize}
                      onChange={(e) => {
                        setMedPageSize(Number(e.target.value));
                        setMedCurrentPage(1);
                      }}
                    >
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>{" "}
                    entries
                  </label>
                </div>

                <div className={styles.manageTableToolbar}>
                  <span>Showing {showingFrom} to {showingTo} of {filteredForms.length} entries</span>
                  <div className={styles.manageTableTools}>
                    <button
                      className={styles.manageTableNavBtn}
                      disabled={medVisiblePage <= 1}
                      onClick={() => setMedCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </button>
                    <button
                      className={styles.manageTableNavBtn}
                      disabled={medVisiblePage >= medPageCount}
                      onClick={() => setMedCurrentPage((p) => Math.min(medPageCount, p + 1))}
                    >
                      Next
                    </button>
                    <label className={styles.manageSearchInputWrap}>
                      Search:
                      <input
                        type="text"
                        className={styles.manageSearchInput}
                        value={medTableSearch}
                        onChange={(e) => {
                          setMedTableSearch(e.target.value);
                          setMedCurrentPage(1);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <table className={styles.enrollTable}>
                  <thead>
                    <tr>
                      <th>SI NO</th>
                      <th>STUDENT</th>
                      <th>ROLL GROUP</th>
                      <th>BLOOD TYPE</th>
                      <th>MEDICATION</th>
                      <th>TETANUS</th>
                      <th>CONDITIONS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageForms.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: "center", padding: "24px", color: "#888" }}>
                          No data available in table
                        </td>
                      </tr>
                    ) : (
                      pageForms.map((form, idx) => (
                        <tr key={form.id}>
                          <td>{startIdx + idx + 1}</td>
                          <td>{form.studentName || form.student?.name || "-"}</td>
                          <td>{form.rollGroup || "-"}</td>
                          <td>{form.bloodType || "-"}</td>
                          <td>{form.longTermMedication || "-"}</td>
                          <td>{form.tetanus10Years || "-"}</td>
                          <td>{form.comment || "-"}</td>
                          <td>
                            <button
                              type="button"
                              title="Delete Medical Form"
                              onClick={() => deleteMedicalForm(form.id)}
                              style={{
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                color: "#dc2626",
                                fontSize: "15px",
                                padding: "4px 8px",
                              }}
                            >
                              🗑️
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>

                <div className={styles.manageTableToolbar} style={{ marginTop: 4 }}>
                  <span>Showing {showingFrom} to {showingTo} of {filteredForms.length} entries</span>
                  <div className={styles.manageTableTools}>
                    <button
                      className={styles.manageTableNavBtn}
                      disabled={medVisiblePage <= 1}
                      onClick={() => setMedCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </button>
                    <button
                      className={styles.manageTableNavBtn}
                      disabled={medVisiblePage >= medPageCount}
                      onClick={() => setMedCurrentPage((p) => Math.min(medPageCount, p + 1))}
                    >
                      Next
                    </button>
                    <label className={styles.manageSearchInputWrap}>
                      Search:
                      <input
                        type="text"
                        className={styles.manageSearchInput}
                        value={medTableSearch}
                        onChange={(e) => {
                          setMedTableSearch(e.target.value);
                          setMedCurrentPage(1);
                        }}
                      />
                    </label>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      ) : currentView === "addMedicalForm" ? (
        <div className={styles.firstAidWrapper} style={{ maxWidth: "800px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: 700, color: "#1e293b", margin: "0 0 24px 0" }}>
            General Information
          </h3>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitMedicalForm();
            }}
          >
            {/* 1. Program */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}>
              <div style={{ width: "35%", minWidth: "160px" }}>
                <label style={{ fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Program
                </label>
              </div>
              <div style={{ width: "65%" }}>
                <select
                  className={styles.appSelect}
                  value={medFormProgram}
                  onChange={(e) => setMedFormProgram(e.target.value)}
                  style={{
                    color: medFormProgram ? "#1e293b" : "#64748b",
                    cursor: "pointer",
                  }}
                >
                  <option value="" style={{ color: "#64748b" }}>Select Program</option>
                  {(programOptions.length > 0 ? programOptions : ["CBSE", "ICSE"]).map((p) => (
                    <option key={p} value={p} style={{ color: "#1e293b" }}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 2. Class */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}>
              <div style={{ width: "35%", minWidth: "160px" }}>
                <label style={{ fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Class
                </label>
              </div>
              <div style={{ width: "65%" }}>
                <select
                  className={styles.appSelect}
                  value={medFormClass}
                  onChange={(e) => setMedFormClass(e.target.value)}
                  style={{
                    color: medFormClass ? "#1e293b" : "#64748b",
                    cursor: "pointer",
                  }}
                >
                  <option value="" style={{ color: "#64748b" }}>Select Class</option>
                  {(classOptions.length > 0
                    ? classOptions
                    : ["CLASS 1", "CLASS 2", "CLASS 3", "CLASS 4", "CLASS 5", "CLASS 6", "CLASS 7", "CLASS 8", "CLASS 9", "CLASS 10"]
                  ).map((c) => (
                    <option key={c} value={c} style={{ color: "#1e293b" }}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 3. Section */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}>
              <div style={{ width: "35%", minWidth: "160px" }}>
                <label style={{ fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Section
                </label>
              </div>
              <div style={{ width: "65%" }}>
                <select
                  className={styles.appSelect}
                  value={medFormSection}
                  onChange={(e) => setMedFormSection(e.target.value)}
                  style={{
                    color: medFormSection ? "#1e293b" : "#64748b",
                    cursor: "pointer",
                  }}
                >
                  <option value="" style={{ color: "#64748b" }}>Select Section</option>
                  {(sectionOptions.length > 0 ? sectionOptions : ["A", "B", "C", "D"]).map((s) => (
                    <option key={s} value={s} style={{ color: "#1e293b" }}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 4. Student * */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}>
              <div style={{ width: "35%", minWidth: "160px" }}>
                <label style={{ fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Student <span style={{ color: "#c62828" }}>*</span>
                </label>
              </div>
              <div style={{ width: "65%" }}>
                <select
                  required
                  className={styles.appSelect}
                  value={medFormStudentId}
                  onChange={(e) => {
                    const sid = e.target.value;
                    setMedFormStudentId(sid);
                    const found = students.find((s) => s.id === sid);
                    if (found) {
                      if (!medFormProgram && found.program) setMedFormProgram(found.program);
                      if (!medFormClass && found.className) {
                        setMedFormClass(found.className.replace(/^CBSE-/i, "").replace(/^ICSE-/i, "").replace(/-[A-Z]$/i, ""));
                      }
                      if (!medFormSection && found.section) setMedFormSection(found.section);
                    }
                  }}
                  style={{
                    color: medFormStudentId ? "#1e293b" : "#64748b",
                    cursor: "pointer",
                  }}
                >
                  <option value="" style={{ color: "#64748b" }}>Select Student</option>
                  {students
                    .filter((s) => {
                      if (medFormProgram && s.program !== medFormProgram) return false;
                      if (medFormSection && s.section !== medFormSection) return false;
                      return true;
                    })
                    .map((s) => (
                      <option key={s.id} value={s.id} style={{ color: "#1e293b" }}>
                        {s.name} ({s.admissionNo})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {/* 5. Blood Type */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}>
              <div style={{ width: "35%", minWidth: "160px" }}>
                <label style={{ fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Blood Type
                </label>
              </div>
              <div style={{ width: "65%" }}>
                <select
                  className={styles.appSelect}
                  value={medFormBloodType}
                  onChange={(e) => setMedFormBloodType(e.target.value)}
                  style={{
                    color: "#1e293b",
                    cursor: "pointer",
                  }}
                >
                  <option value=""></option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
            </div>

            {/* 6. Long-Term Medication? */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}>
              <div style={{ width: "35%", minWidth: "160px" }}>
                <label style={{ fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Long-Term Medication?
                </label>
              </div>
              <div style={{ width: "65%" }}>
                <select
                  className={styles.appSelect}
                  value={medFormLongTermMed}
                  onChange={(e) => setMedFormLongTermMed(e.target.value)}
                  style={{
                    color: "#1e293b",
                    cursor: "pointer",
                  }}
                >
                  <option value=""></option>
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </div>

            {/* 7. Tetanus Within Last 10 Years? */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}>
              <div style={{ width: "35%", minWidth: "160px" }}>
                <label style={{ fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Tetanus Within Last 10 Years?
                </label>
              </div>
              <div style={{ width: "65%" }}>
                <select
                  className={styles.appSelect}
                  value={medFormTetanus}
                  onChange={(e) => setMedFormTetanus(e.target.value)}
                  style={{
                    color: "#1e293b",
                    cursor: "pointer",
                  }}
                >
                  <option value=""></option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                  <option value="Unknown">Unknown</option>
                </select>
              </div>
            </div>

            {/* 8. Comment */}
            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "24px" }}>
              <div style={{ width: "35%", minWidth: "160px", paddingTop: "8px" }}>
                <label style={{ fontSize: "14px", color: "#1e293b", fontWeight: 400 }}>
                  Comment
                </label>
              </div>
              <div style={{ width: "65%" }}>
                <textarea
                  rows={5}
                  value={medFormComment}
                  onChange={(e) => setMedFormComment(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    fontSize: "14px",
                    color: "#334155",
                    background: "#ffffff",
                    boxSizing: "border-box",
                    outline: "none",
                    resize: "vertical",
                  }}
                />
              </div>
            </div>

            {/* Footer with * denotes a required field and Submit button */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "16px", marginTop: "12px" }}>
              <span style={{ fontSize: "13px", color: "#1e293b" }}>
                * denotes a required field
              </span>
              <button
                type="submit"
                style={{
                  background: "#1565c0",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "4px",
                  padding: "9px 28px",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "background 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#0d47a1")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#1565c0")}
              >
                Submit
              </button>
            </div>
          </form>
        </div>
      ) : (
        <>
          <section className={styles.filters} aria-label="Filter student profiles">
            <label>
              <span>Program</span>
              <select value={filterProgram} onChange={(event) => setFilterProgram(event.target.value)}>
                <option value="">Select Program</option>
                {programOptions.map((program) => <option key={program}>{program}</option>)}
              </select>
            </label>
            <label>
              <span>Class</span>
              <select value={filterClass} onChange={(event) => setFilterClass(event.target.value)}>
                <option value="">Select Class</option>
                {classOptions.map((className) => <option key={className}>{className}</option>)}
              </select>
            </label>
            <label>
              <span>Section</span>
              <select value={filterSection} onChange={(event) => setFilterSection(event.target.value)}>
                <option value="">Select Section</option>
                {sectionOptions.map((section) => <option key={section}>{section}</option>)}
              </select>
            </label>
            <label className={styles.filterSearch}>
              <span>Search For</span>
              <input value={filterSearch} onChange={(event) => setFilterSearch(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") applyFilters(); }} />
            </label>
            <div className={styles.filterActions}>
              <button className={styles.clearButton} onClick={clearFilters}>Clear Search</button>
              <button className={styles.goButton} onClick={applyFilters}>Go</button>
            </div>
          </section>

          <div className={styles.toolbar} aria-label="Student profile actions">
            {toolbarRows.map((row, index) => (
              <div className={styles.toolbarRow} key={index}>
                {row.map((action) => {
                  const perm = permissions.find((p) => p.buttonName === action);
                  const isRestricted = perm ? !perm.isEnabled : false;
                  return (
                    <button
                      key={action}
                      style={isRestricted ? { opacity: 0.45, textDecoration: "line-through" } : undefined}
                      title={isRestricted ? `Disabled for ${selectedRole} in Button Permissions (PostgreSQL)` : undefined}
                      className={`${styles.actionButton} ${["Bulk Delete", "Bulk De-Register", "Remove Enrollment"].includes(action) ? styles.dangerButton : ""} ${["Send SMS", "Send Email", "Send App Notification"].includes(action) ? styles.outlineButton : ""}`}
                      onClick={() => handleToolbarAction(action)}
                    >
                      {action}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {storageError && <div className={styles.storageNotice} role="status">{storageError}</div>}

          <section className={styles.tableSection} aria-label="Student records">
            <div className={styles.showEntries}>
              <label htmlFor="page-size">Show</label>
              <select id="page-size" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setCurrentPage(1); }}>
                {[10, 15, 25, 50].map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
              <span>entries</span>
            </div>
            <div className={styles.tableToolbar}>
              <span>Showing {firstEntry} to {lastEntry} of {filteredStudents.length} entries</span>
              <div className={styles.tableTools}>
                <label className={styles.tableSearch}>
                  <span>Search:</span>
                  <input value={tableSearch} onChange={(event) => { setTableSearch(event.target.value); setCurrentPage(1); }} />
                </label>
                <div className={styles.pagination} aria-label="Pagination">
                  <button disabled={visiblePage === 1} onClick={() => setCurrentPage(visiblePage - 1)}>Previous</button>
                  {Array.from({ length: pageCount }, (_, index) => index + 1)
                    .filter((page) => page === 1 || page === pageCount || Math.abs(page - visiblePage) <= 1)
                    .map((page, index, pages) => (
                      <span className={styles.pageToken} key={page}>
                        {index > 0 && page - pages[index - 1] > 1 && <span className={styles.ellipsis}>…</span>}
                        <button className={visiblePage === page ? styles.activePage : ""} aria-current={visiblePage === page ? "page" : undefined} onClick={() => setCurrentPage(page)}>{page}</button>
                      </span>
                    ))}
                  <button disabled={visiblePage === pageCount} onClick={() => setCurrentPage(visiblePage + 1)}>Next</button>
                </div>
              </div>
            </div>

            <div className={styles.tableScroll}>
              <table className={styles.studentTable}>
                <thead>
                  <tr>
                    {columns.map((column) => (
                      <th key={column.key} aria-sort={sortKey === column.key ? (sortAscending ? "ascending" : "descending") : "none"}>
                        <button onClick={() => changeSort(column.key)}>{column.label}<span className={`${styles.sortIcon} ${sortKey === column.key ? styles.sorted : ""}`}>◆</span></button>
                      </th>
                    ))}
                    <th><button onClick={() => setNotice("Choose an action from a student row to manage that profile.")}>Action<span className={styles.sortIcon}>◆</span></button></th>
                  </tr>
                </thead>
                <tbody>
                  {visibleStudents.map((student) => (
                    <tr key={student.id}>
                      <td className={styles.studentName}>{student.name}</td>
                      <td><div className={styles.badgeStack}><Badge tone="teal">{student.admissionNo}</Badge><Badge tone="purple">{student.erpId}</Badge></div></td>
                      <td><Badge tone="orange">{student.username}</Badge></td>
                      <td><div className={styles.badgeStack}><Badge>{student.phone}</Badge><Badge>{student.email}</Badge></div></td>
                      <td><div className={styles.badgeStack}><Badge>{student.className}</Badge><Badge tone="green">{student.academicYear}</Badge></div></td>
                      <td><div className={styles.badgeStack}><Badge>{student.fatherName}</Badge><Badge>{student.fatherPhone}</Badge></div></td>
                      <td><div className={styles.badgeStack}><Badge>{student.motherName}</Badge><Badge>{student.motherPhone}</Badge><Badge tone="green">{student.motherEmail}</Badge></div></td>
                      <td className={styles.siblings}>{student.siblings}</td>
                      <td className={styles.actionCell}>
                        <div className={styles.rowAction}>
                          <button className={styles.selectAction} aria-expanded={openActionFor === student.id} onClick={() => setOpenActionFor(openActionFor === student.id ? null : student.id)}>Select Action<span className={styles.chevron} /></button>
                          {openActionFor === student.id && (
                            <div className={styles.rowDropdown}>
                              <button onClick={() => { setNotice(`Viewing ${student.name}'s student profile.`); setOpenActionFor(null); }}>View profile</button>
                              <button onClick={() => openEditForm(student)}>Edit profile</button>
                              <button className={styles.deleteAction} onClick={() => deleteStudent(student)}>Delete profile</button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {visibleStudents.length === 0 && <tr><td className={styles.emptyState} colSpan={9}>No student profiles match your search.</td></tr>}
                </tbody>
              </table>
            </div>

            <div className={styles.bottomInfo}>
              <span>Showing {firstEntry} to {lastEntry} of {filteredStudents.length} entries</span>
              <div className={styles.pagination}>
                <button disabled={visiblePage === 1} onClick={() => setCurrentPage(visiblePage - 1)}>Previous</button>
                <span>Page {visiblePage} of {pageCount}</span>
                <button disabled={visiblePage === pageCount} onClick={() => setCurrentPage(visiblePage + 1)}>Next</button>
              </div>
            </div>
          </section>
        </>
      )}
    </main>

    {notice && <div className={styles.toast} role="status">{notice}<button aria-label="Dismiss notification" onClick={() => setNotice("")}>×</button></div>}

    {isModalOpen ? (
      <div className={styles.modalOverlay} onMouseDown={(event) => { if (event.target === event.currentTarget) setIsModalOpen(false); }}>
        <form className={styles.modal} onSubmit={saveStudent} aria-label={editingStudent ? "Edit student profile" : "Add student profile"}>
          <div className={styles.modalHeader}>
            <div><h2>{editingStudent ? "Edit Student" : "Add Student"}</h2><p>Student information is saved in the PostgreSQL database.</p></div>
            <button type="button" className={styles.closeButton} aria-label="Close" onClick={() => setIsModalOpen(false)}>×</button>
          </div>
          <div className={styles.formGrid}>
            {([
              ["name", "Student name", true],
              ["admissionNo", "Admission number", true],
              ["erpId", "ERP ID", false],
              ["username", "Username", false],
              ["className", "Class", true],
              ["section", "Section", false],
              ["phone", "Phone", false],
              ["email", "Email", false],
              ["fatherName", "Father name", false],
              ["fatherPhone", "Father phone", false],
              ["motherName", "Mother name", false],
              ["motherPhone", "Mother phone", false],
              ["motherEmail", "Mother email", false],
            ] as const).map(([key, label, required]) => (
              <label key={key}><span>{label}</span><input required={required} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} /></label>
            ))}
          </div>
          <div className={styles.modalFooter}>
            <button type="button" className={styles.cancelButton} onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button className={styles.goButton} type="submit">{editingStudent ? "Save Changes" : "Add Student"}</button>
          </div>
        </form>
      </div>
    ) : null}
  </div>
);
}


