// src/app/api/applications/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/applications – fetch all admissions applications
export async function GET() {
  try {
    const applications = await prisma.application.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(applications);
  } catch (error) {
    console.error('GET /api/applications error:', error);
    return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 });
  }
}

// POST /api/applications – submit an admissions application
export async function POST(request: Request) {
  try {
    const data = await request.json();

    const applicationNo = data.applicationNo || `APP-${Date.now().toString().slice(-6)}`;

    const created = await prisma.application.create({
      data: {
        applicationNo,
        academicYear: data.academicYear || '2026-2027',
        status: data.status || 'Pending',
        surname: data.surname || '',
        firstName: data.firstName || '',
        preferredName: data.preferredName || '',
        officialName: data.officialName || '',
        nameInCharacters: data.nameInCharacters || '',
        gender: data.gender || '',
        dob: data.dob || '',
        homeLanguagePrimary: data.homeLanguagePrimary || '',
        homeLanguageSecondary: data.homeLanguageSecondary || '',
        firstLanguage: data.firstLanguage || '',
        secondLanguage: data.secondLanguage || '',
        thirdLanguage: data.thirdLanguage || '',
        countryOfBirth: data.countryOfBirth || '',
        citizenship: data.citizenship || '',
        anticipatedYearOfEntry: data.anticipatedYearOfEntry || '',
        intendedStartDate: data.intendedStartDate || '',
        yearGroupAtEntry: data.yearGroupAtEntry || '',
        currentSchoolRefEmail: data.currentSchoolRefEmail || '',
        previousSchools: data.previousSchools || [],
        homeAddress: data.homeAddress || '',
        homeAddressDistrict: data.homeAddressDistrict || '',
        homeAddressCountry: data.homeAddressCountry || '',
        parentTitle: data.parentTitle || '',
        parentSurname: data.parentSurname || '',
        parentFirstName: data.parentFirstName || '',
        parentPreferredName: data.parentPreferredName || '',
        parentOfficialName: data.parentOfficialName || '',
        parentNameInCharacters: data.parentNameInCharacters || '',
        parentGender: data.parentGender || '',
        parentRelationship: data.parentRelationship || '',
        parentFirstLanguage: data.parentFirstLanguage || '',
        parentSecondLanguage: data.parentSecondLanguage || '',
        parentCitizenship: data.parentCitizenship || '',
        parentNationalId: data.parentNationalId || '',
        parentResidencyVisaType: data.parentResidencyVisaType || '',
        parentVisaExpiry: data.parentVisaExpiry || '',
        parentEmail: data.parentEmail || '',
        parentPhone1Type: data.parentPhone1Type || '',
        parentPhone1Code: data.parentPhone1Code || '',
        parentPhone1Number: data.parentPhone1Number || '',
        parentPhone2Type: data.parentPhone2Type || '',
        parentPhone2Code: data.parentPhone2Code || '',
        parentPhone2Number: data.parentPhone2Number || '',
        parentProfession: data.parentProfession || '',
        parentEmployer: data.parentEmployer || '',
        noSecondParent: Boolean(data.noSecondParent),
        parent2Title: data.parent2Title || '',
        parent2Surname: data.parent2Surname || '',
        parent2FirstName: data.parent2FirstName || '',
        parent2PreferredName: data.parent2PreferredName || '',
        parent2OfficialName: data.parent2OfficialName || '',
        parent2NameInCharacters: data.parent2NameInCharacters || '',
        parent2Gender: data.parent2Gender || '',
        parent2Relationship: data.parent2Relationship || '',
        parent2FirstLanguage: data.parent2FirstLanguage || '',
        parent2SecondLanguage: data.parent2SecondLanguage || '',
        parent2Citizenship: data.parent2Citizenship || '',
        parent2NationalId: data.parent2NationalId || '',
        parent2ResidencyVisaType: data.parent2ResidencyVisaType || '',
        parent2VisaExpiry: data.parent2VisaExpiry || '',
        parent2Email: data.parent2Email || '',
        parent2Phone1Type: data.parent2Phone1Type || '',
        parent2Phone1Code: data.parent2Phone1Code || '',
        parent2Phone1Number: data.parent2Phone1Number || '',
        parent2Phone2Type: data.parent2Phone2Type || '',
        parent2Phone2Code: data.parent2Phone2Code || '',
        parent2Phone2Number: data.parent2Phone2Number || '',
        parent2Profession: data.parent2Profession || '',
        parent2Employer: data.parent2Employer || '',
        siblings: data.siblings || [],
        languageChoice: data.languageChoice || '',
        languageChoiceExperience: data.languageChoiceExperience || '',
        scholarshipInterest: data.scholarshipInterest || 'No',
        scholarshipRequired: data.scholarshipRequired || 'No',
        howDidYouHear: data.howDidYouHear || '',
        agreeToTerms: Boolean(data.agreeToTerms),
        skipNotificationEmail: Boolean(data.skipNotificationEmail),
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST /api/applications error:', error);
    return NextResponse.json({ error: 'Failed to create application' }, { status: 500 });
  }
}

