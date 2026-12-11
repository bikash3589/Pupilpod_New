// src/app/api/medical-forms/[id]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET /api/medical-forms/:id – fetch single medical form
export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const form = await prisma.medicalForm.findUnique({
      where: { id },
      include: { student: true },
    });
    if (!form) {
      return NextResponse.json({ error: 'Medical form not found' }, { status: 404 });
    }
    return NextResponse.json(form);
  } catch (error) {
    console.error('GET /api/medical-forms/:id error:', error);
    return NextResponse.json({ error: 'Failed to fetch medical form' }, { status: 500 });
  }
}

// DELETE /api/medical-forms/:id – delete a medical form
export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    await prisma.medicalForm.delete({ where: { id } });
    return NextResponse.json({ message: 'Medical form deleted successfully' });
  } catch (error) {
    console.error('DELETE /api/medical-forms/:id error:', error);
    return NextResponse.json({ error: 'Failed to delete medical form' }, { status: 500 });
  }
}

