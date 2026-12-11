// src/app/api/students/[id]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import type { Student } from '@/app/student-data';

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET /api/students/:id – fetch a single student
export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }
    return NextResponse.json(student);
  } catch (error) {
    console.error('GET /api/students/:id error:', error);
    return NextResponse.json({ error: 'Failed to fetch student' }, { status: 500 });
  }
}

// PUT /api/students/:id – update a student record
export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const data = (await request.json()) as Partial<Student>;

    const updated = await prisma.student.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name, firstName: data.name }),
        ...(data.admissionNo !== undefined && { admissionNo: data.admissionNo }),
        ...(data.erpId !== undefined && { erpId: data.erpId }),
        ...(data.username !== undefined && { username: data.username }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.program !== undefined && { program: data.program }),
        ...(data.className !== undefined && { className: data.className }),
        ...(data.section !== undefined && { section: data.section }),
        ...(data.academicYear !== undefined && { academicYear: data.academicYear }),
        ...(data.fatherName !== undefined && { fatherName: data.fatherName }),
        ...(data.fatherPhone !== undefined && { fatherPhone: data.fatherPhone }),
        ...(data.motherName !== undefined && { motherName: data.motherName }),
        ...(data.motherPhone !== undefined && { motherPhone: data.motherPhone }),
        ...(data.motherEmail !== undefined && { motherEmail: data.motherEmail }),
        ...(data.siblings !== undefined && { siblings: Number(data.siblings) || 0 }),
        ...(data.elective !== undefined && { elective: data.elective }),
      },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error('PUT /api/students/:id error:', error);
    return NextResponse.json({ error: 'Failed to update student' }, { status: 500 });
  }
}

// DELETE /api/students/:id – remove a student
export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    await prisma.student.delete({ where: { id } });
    return NextResponse.json({ message: 'Student deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('DELETE /api/students/:id error:', error);
    return NextResponse.json({ error: 'Failed to delete student' }, { status: 500 });
  }
}
