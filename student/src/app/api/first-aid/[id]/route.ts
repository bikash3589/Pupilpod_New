// src/app/api/first-aid/[id]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET /api/first-aid/:id – fetch single record
export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const record = await prisma.firstAidRecord.findUnique({
      where: { id },
      include: { student: true },
    });
    if (!record) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    }
    return NextResponse.json(record);
  } catch (error) {
    console.error('GET /api/first-aid/:id error:', error);
    return NextResponse.json({ error: 'Failed to fetch first aid record' }, { status: 500 });
  }
}

// DELETE /api/first-aid/:id – delete a record
export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    await prisma.firstAidRecord.delete({ where: { id } });
    return NextResponse.json({ message: 'First aid record deleted successfully' });
  } catch (error) {
    console.error('DELETE /api/first-aid/:id error:', error);
    return NextResponse.json({ error: 'Failed to delete record' }, { status: 500 });
  }
}

