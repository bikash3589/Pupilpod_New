const { Client } = require('pg');
require('dotenv').config();

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  const res = await client.query('SELECT * FROM "Application" ORDER BY "createdAt" DESC LIMIT 1;');

  if (res.rows.length === 0) {
    console.log('No applications found in database.');
  } else {
    const app = res.rows[0];
    console.log('=== APPLICATION IN POSTGRESQL DATABASE ===\n');
    console.log('ID:                 ', app.id);
    console.log('Application No:     ', app.applicationNo);
    console.log('Academic Year:      ', app.academicYear);
    console.log('Status:             ', app.status);
    console.log('');
    console.log('--- STUDENT DETAILS ---');
    console.log('Surname:            ', app.surname);
    console.log('First Name:         ', app.firstName);
    console.log('Preferred Name:     ', app.preferredName);
    console.log('Official Name:      ', app.officialName);
    console.log('Name In Characters: ', app.nameInCharacters);
    console.log('Gender:             ', app.gender);
    console.log('DOB:                ', app.dob);
    console.log('Home Language 1:    ', app.homeLanguagePrimary);
    console.log('Home Language 2:    ', app.homeLanguageSecondary);
    console.log('First Language:     ', app.firstLanguage);
    console.log('Second Language:    ', app.secondLanguage);
    console.log('Third Language:     ', app.thirdLanguage);
    console.log('Country of Birth:   ', app.countryOfBirth);
    console.log('Citizenship:        ', app.citizenship);
    console.log('Year of Entry:      ', app.anticipatedYearOfEntry);
    console.log('Start Date:         ', app.intendedStartDate);
    console.log('Year Group:         ', app.yearGroupAtEntry);
    console.log('School Ref Email:   ', app.currentSchoolRefEmail);
    console.log('Previous Schools:   ', JSON.stringify(app.previousSchools, null, 2));
    console.log('Home Address:       ', app.homeAddress);
    console.log('District:           ', app.homeAddressDistrict);
    console.log('Country:            ', app.homeAddressCountry);
    console.log('');
    console.log('--- PARENT/GUARDIAN 1 ---');
    console.log('Title:              ', app.parentTitle);
    console.log('Name:               ', app.parentFirstName, app.parentSurname);
    console.log('Gender:             ', app.parentGender);
    console.log('Relationship:       ', app.parentRelationship);
    console.log('Email:              ', app.parentEmail);
    console.log('Phone 1:            ', app.parentPhone1Code, app.parentPhone1Number, '(' + app.parentPhone1Type + ')');
    console.log('Phone 2:            ', app.parentPhone2Code, app.parentPhone2Number, '(' + app.parentPhone2Type + ')');
    console.log('Profession:         ', app.parentProfession);
    console.log('Employer:           ', app.parentEmployer);
    console.log('');
    console.log('--- PARENT/GUARDIAN 2 ---');
    console.log('No Second Parent:   ', app.noSecondParent);
    console.log('Title:              ', app.parent2Title);
    console.log('Name:               ', app.parent2FirstName, app.parent2Surname);
    console.log('Gender:             ', app.parent2Gender);
    console.log('Relationship:       ', app.parent2Relationship);
    console.log('Email:              ', app.parent2Email);
    console.log('Phone 1:            ', app.parent2Phone1Code, app.parent2Phone1Number, '(' + app.parent2Phone1Type + ')');
    console.log('Profession:         ', app.parent2Profession);
    console.log('Employer:           ', app.parent2Employer);
    console.log('');
    console.log('--- OTHER DETAILS ---');
    console.log('Siblings:           ', JSON.stringify(app.siblings, null, 2));
    console.log('Language Choice:    ', app.languageChoice);
    console.log('Language Experience: ', app.languageChoiceExperience);
    console.log('Scholarship Interest:', app.scholarshipInterest);
    console.log('Scholarship Required:', app.scholarshipRequired);
    console.log('How Did You Hear:   ', app.howDidYouHear);
    console.log('Agreed to Terms:    ', app.agreeToTerms);
    console.log('');
    console.log('Created At:         ', app.createdAt);
    console.log('Updated At:         ', app.updatedAt);
  }

  await client.end();
}

main().catch(console.error);

