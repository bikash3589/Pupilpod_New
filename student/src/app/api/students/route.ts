// src/app/api/students/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import type { Student } from '@/app/student-data';

// GET /api/students – list all students
export async function GET() {
  try {
    const students = await prisma.student.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(students);
  } catch (error) {
    console.error('GET /api/students error:', error);
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 });
  }
}

// POST /api/students – create a new student
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<Student>;

    if (!body.name) {
      return NextResponse.json(
        { error: 'Student name is required' },
        { status: 400 }
      );
    }

    const created = await prisma.student.create({
      data: {
        name: body.name,
        admissionNo: body.admissionNo || `ADM-${Date.now()}`,
        erpId: body.erpId || '',
        username: body.username || '',
        phone: body.phone || '',
        email: body.email || '',
        program: body.program || 'CBSE',
        className: body.className || '',
        section: body.section || '',
        academicYear: body.academicYear || '2026-2027',
        fatherName: body.fatherName || '',
        fatherPhone: body.fatherPhone || '',
        motherName: body.motherName || '',
        motherPhone: body.motherPhone || '',
        motherEmail: body.motherEmail || '',
        siblings: Number(body.siblings) || 0,
        elective: body.elective || '',
        studentCode: body.admissionNo || `ADM-${Date.now()}`,
        firstName: body.name,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST /api/students error:', error);
    return NextResponse.json({ error: 'Failed to create student' }, { status: 500 });
  }
}
