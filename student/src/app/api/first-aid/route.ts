// src/app/api/first-aid/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/first-aid – fetch all first aid records
export async function GET() {
  try {
    const records = await prisma.firstAidRecord.findMany({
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
    return NextResponse.json(records);
  } catch (error) {
    console.error('GET /api/first-aid error:', error);
    return NextResponse.json({ error: 'Failed to fetch first aid records' }, { status: 500 });
  }
}

// POST /api/first-aid – create a new first aid record
export async function POST(request: Request) {
  try {
    const data = await request.json();

    if (!data.studentName && !data.studentId) {
      return NextResponse.json({ error: 'Patient (Student) is required' }, { status: 400 });
    }

    const created = await prisma.firstAidRecord.create({
      data: {
        ...(data.studentId ? { student: { connect: { id: data.studentId } } } : {}),
        studentName: data.studentName || '',
        program: data.program || '',
        className: data.className || '',
        section: data.section || '',
        firstAider: data.firstAider || 'Gopi Gopi',
        incidentDate: data.incidentDate || '',
        incidentTime: data.incidentTime || '',
        treatment: data.treatment || data.actionTaken || '',
        notes: data.notes || data.followUp || '',
        description: data.description || '',
        actionTaken: data.actionTaken || '',
        followUp: data.followUp || '',
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST /api/first-aid error:', error);
    return NextResponse.json({ error: 'Failed to create first aid record', details: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
