// src/app/api/medical-forms/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/medical-forms – fetch all medical forms
export async function GET() {
  try {
    const forms = await prisma.medicalForm.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            admissionNo: true,
            className: true,
            section: true,
            program: true,
          },
        },
      },
    });
    return NextResponse.json(forms);
  } catch (error) {
    console.error('GET /api/medical-forms error:', error);
    return NextResponse.json({ error: 'Failed to fetch medical forms' }, { status: 500 });
  }
}

// POST /api/medical-forms – create a new medical form
export async function POST(request: Request) {
  try {
    const data = await request.json();

    if (!data.studentName && !data.studentId) {
      return NextResponse.json({ error: 'Student is required' }, { status: 400 });
    }

    const rollGroup = data.rollGroup || `${data.program || ''} ${data.className || ''} ${data.section || ''}`.trim();

    const created = await prisma.medicalForm.create({
      data: {
        ...(data.studentId ? { student: { connect: { id: data.studentId } } } : {}),
        studentName: data.studentName || '',
        program: data.program || '',
        className: data.className || '',
        section: data.section || '',
        rollGroup,
        bloodType: data.bloodType || '',
        longTermMedication: data.longTermMedication || 'No',
        tetanus10Years: data.tetanus10Years || 'No',
        comment: data.comment || '',
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST /api/medical-forms error:', error);
    return NextResponse.json({ error: 'Failed to create medical form', details: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

