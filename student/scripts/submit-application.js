// Script to submit a complete application to PostgreSQL via the API
async function submitApplication() {
  const fullApplication = {
    applicationNo: "APP-2026-001",
    academicYear: "2026-2027",
    status: "Pending",

    // Student Details
    surname: "Krishnamurthy",
    firstName: "Arjun",
    preferredName: "Arjun",
    officialName: "Arjun Krishnamurthy",
    nameInCharacters: "அர்ஜுன் கிருஷ்ணமூர்த்தி",
    gender: "Male",
    dob: "2015-06-12",
    homeLanguagePrimary: "Tamil",
    homeLanguageSecondary: "English",
    firstLanguage: "English",
    secondLanguage: "Hindi",
    thirdLanguage: "Tamil",
    countryOfBirth: "India",
    citizenship: "Indian",
    anticipatedYearOfEntry: "2026",
    intendedStartDate: "2026-06-15",
    yearGroupAtEntry: "Grade 6",
    currentSchoolRefEmail: "principal@delhipublicschool.edu.in",
    previousSchools: [
      {
        name: "Delhi Public School",
        address: "Mathura Road, New Delhi 110003",
        grades: "Grade 1-5",
        language: "English",
        joiningDate: "2021-04-01"
      },
      {
        name: "Little Flower Montessori",
        address: "Anna Nagar, Chennai 600040",
        grades: "Pre-KG to UKG",
        language: "English/Tamil",
        joiningDate: "2018-06-10"
      }
    ],
    homeAddress: "42, Rajaji Nagar, 3rd Cross Street, T. Nagar",
    homeAddressDistrict: "Chennai",
    homeAddressCountry: "India",

    // Parent/Guardian 1 (Mother)
    parentTitle: "Mrs",
    parentSurname: "Krishnamurthy",
    parentFirstName: "Lakshmi",
    parentPreferredName: "Lakshmi",
    parentOfficialName: "Lakshmi Krishnamurthy",
    parentNameInCharacters: "லக்ஷ்மி கிருஷ்ணமூர்த்தி",
    parentGender: "Female",
    parentRelationship: "Mother",
    parentFirstLanguage: "Tamil",
    parentSecondLanguage: "English",
    parentCitizenship: "Indian",
    parentNationalId: "ABCDE1234F",
    parentResidencyVisaType: "Citizen",
    parentVisaExpiry: "",
    parentEmail: "lakshmi.krishnamurthy@gmail.com",
    parentPhone1Type: "Mobile",
    parentPhone1Code: "+91",
    parentPhone1Number: "9845012345",
    parentPhone2Type: "Work",
    parentPhone2Code: "+91",
    parentPhone2Number: "4428765432",
    parentProfession: "Software Architect",
    parentEmployer: "Infosys Technologies Ltd.",

    // Parent/Guardian 2 (Father)
    noSecondParent: false,
    parent2Title: "Mr",
    parent2Surname: "Krishnamurthy",
    parent2FirstName: "Venkatesh",
    parent2PreferredName: "Venkatesh",
    parent2OfficialName: "Venkatesh Krishnamurthy",
    parent2NameInCharacters: "வெங்கடேஷ் கிருஷ்ணமூர்த்தி",
    parent2Gender: "Male",
    parent2Relationship: "Father",
    parent2FirstLanguage: "Tamil",
    parent2SecondLanguage: "English",
    parent2Citizenship: "Indian",
    parent2NationalId: "FGHIJ5678K",
    parent2ResidencyVisaType: "Citizen",
    parent2VisaExpiry: "",
    parent2Email: "venkatesh.k@wipro.com",
    parent2Phone1Type: "Mobile",
    parent2Phone1Code: "+91",
    parent2Phone1Number: "9876543210",
    parent2Phone2Type: "Home",
    parent2Phone2Code: "+91",
    parent2Phone2Number: "4427654321",
    parent2Profession: "Senior Manager",
    parent2Employer: "Wipro Limited",

    // Siblings
    siblings: [
      { name: "Divya Krishnamurthy", dob: "2018-03-20", school: "Delhi Public School", joiningDate: "2023-06-01" },
      { name: "Karthik Krishnamurthy", dob: "2020-11-05", school: "Little Flower Montessori", joiningDate: "2024-06-01" },
      { name: "", dob: "", school: "", joiningDate: "" }
    ],

    // Other Details
    languageChoice: "French",
    languageChoiceExperience: "2 years of French at Delhi Public School with Alliance Française certification",
    scholarshipInterest: "Yes",
    scholarshipRequired: "Yes",
    howDidYouHear: "School Website and Alumni Referral",
    agreeToTerms: true,
    skipNotificationEmail: false
  };

  try {
    const res = await fetch("http://localhost:3000/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fullApplication),
    });
    const result = await res.json();
    if (res.ok) {
      console.log("✅ Application submitted successfully to PostgreSQL!");
      console.log("Application ID:", result.id);
      console.log("Application No:", result.applicationNo);
      console.log("Student:", result.firstName, result.surname);
      console.log("Status:", result.status);
      console.log("Created At:", result.createdAt);
    } else {
      console.error("❌ Failed:", result);
    }
  } catch (err) {
    console.error("❌ Error:", err);
  }
}

submitApplication();

