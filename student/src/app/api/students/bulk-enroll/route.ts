// src/app/api/students/bulk-enroll/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { studentIds, program, className, section, academicYear } = await request.json();

    if (!Array.isArray(studentIds) || studentIds.length === 0) {
      return NextResponse.json({ error: 'No students selected for enrollment' }, { status: 400 });
    }

    if (!program || !className) {
      return NextResponse.json({ error: 'Program and Class are required' }, { status: 400 });
    }

    const cleanClass = className.replace(/^CBSE-/i, '').replace(/^ICSE-/i, '').replace(/-[A-Z]$/i, '');
    const fullClassName = `${program}-${cleanClass}${section ? `-${section}` : ''}`;

    // Update all selected students in PostgreSQL database
    const updateResult = await prisma.student.updateMany({
      where: {
        id: { in: studentIds },
      },
      data: {
        program,
        className: fullClassName,
        section: section || '',
        academicYear: academicYear || '2026-2027',
      },
    });

    return NextResponse.json({
      message: `Successfully enrolled ${updateResult.count} students in ${fullClassName}`,
      count: updateResult.count,
    });
  } catch (error) {
    console.error('POST /api/students/bulk-enroll error:', error);
    return NextResponse.json({ error: 'Failed to bulk enrol students in database' }, { status: 500 });
  }
}

