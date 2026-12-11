// src/app/api/applications/[id]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET /api/applications/:id
export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const application = await prisma.application.findUnique({ where: { id } });
    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }
    return NextResponse.json(application);
  } catch (error) {
    console.error('GET /api/applications/:id error:', error);
    return NextResponse.json({ error: 'Failed to fetch application' }, { status: 500 });
  }
}

// PUT /api/applications/:id
export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const data = await request.json();
    const updated = await prisma.application.update({
      where: { id },
      data,
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error('PUT /api/applications/:id error:', error);
    return NextResponse.json({ error: 'Failed to update application' }, { status: 500 });
  }
}

// DELETE /api/applications/:id
export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    await prisma.application.delete({ where: { id } });
    return NextResponse.json({ message: 'Application deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('DELETE /api/applications/:id error:', error);
    return NextResponse.json({ error: 'Failed to delete application' }, { status: 500 });
  }
}

