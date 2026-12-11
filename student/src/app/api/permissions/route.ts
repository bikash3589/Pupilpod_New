// src/app/api/permissions/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const buttonList = [
  'Add',
  'Edit',
  'Delete',
  'Student 360',
  'Change Password',
  'Transfer',
  'Register/De-Register',
  'History',
  'Send SMS',
  'Send Email',
  'Assign Student to Section',
  'Student Enrollment',
  'Remove Enrollment',
  'Field to Show',
  'Button Permission',
  'Deleted Students',
  'De-Register Students',
  'Letter',
  'Promote',
  'Detain',
  'Bulk De-Register',
  'Hall Ticket',
  'View All Masked Value',
];

async function seedDefaultButtons() {
  const existing = await prisma.buttonPermission.findMany({
    where: { role: 'Administrator' },
  });
  const existingMap = new Set(existing.map((e) => e.buttonName));

  const missing = buttonList.filter((b) => !existingMap.has(b));
  if (missing.length > 0) {
    await prisma.buttonPermission.createMany({
      data: missing.map((name) => ({
        role: 'Administrator',
        buttonName: name,
        staff: '',
        category: 'Student View',
        isEnabled: true,
      })),
      skipDuplicates: true,
    });
  }
}

// GET /api/permissions – fetch all permissions with their assigned staff
export async function GET() {
  try {
    await seedDefaultButtons();

    const permissions = await prisma.buttonPermission.findMany({
      where: { role: 'Administrator' },
    });

    // Match exact order of buttonList (1 to 23)
    const sorted = buttonList.map((name) => {
      const match = permissions.find((p) => p.buttonName === name);
      return (
        match || {
          buttonName: name,
          staff: '',
          role: 'Administrator',
          category: 'Student View',
          isEnabled: true,
        }
      );
    });

    return NextResponse.json(sorted);
  } catch (error) {
    console.error('GET /api/permissions error:', error);
    return NextResponse.json({ error: 'Failed to fetch button permissions' }, { status: 500 });
  }
}

// POST /api/permissions – save all permissions and staff assignments to PostgreSQL
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const items = Array.isArray(body) ? body : body.permissions || [body];

    for (const item of items) {
      if (!item.buttonName) continue;
      await prisma.buttonPermission.upsert({
        where: {
          role_buttonName: {
            role: 'Administrator',
            buttonName: item.buttonName,
          },
        },
        update: {
          staff: item.staff !== undefined ? String(item.staff) : '',
          isEnabled: item.isEnabled !== undefined ? Boolean(item.isEnabled) : true,
        },
        create: {
          role: 'Administrator',
          buttonName: item.buttonName,
          staff: item.staff !== undefined ? String(item.staff) : '',
          category: 'Student View',
          isEnabled: item.isEnabled !== undefined ? Boolean(item.isEnabled) : true,
        },
      });
    }

    return NextResponse.json({ message: 'Button permissions saved to PostgreSQL successfully' });
  } catch (error) {
    console.error('POST /api/permissions error:', error);
    return NextResponse.json({ error: 'Failed to save button permissions' }, { status: 500 });
  }
}
