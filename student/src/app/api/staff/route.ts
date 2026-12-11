// src/app/api/staff/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const initialStaffMembers = [
  { staffCode: 'STF-001', name: 'Dr. Rajesh Sharma', role: 'Principal', department: 'Administration', email: 'rajesh.sharma@school.edu', phone: '+91 98450 11001' },
  { staffCode: 'STF-002', name: 'Ananya Iyer', role: 'Vice Principal', department: 'Academics', email: 'ananya.iyer@school.edu', phone: '+91 98450 11002' },
  { staffCode: 'STF-003', name: 'Suresh Kumar', role: 'Admin Officer', department: 'Administration', email: 'suresh.kumar@school.edu', phone: '+91 98450 11003' },
  { staffCode: 'STF-004', name: 'Pooja Verma', role: 'Senior Teacher', department: 'Primary', email: 'pooja.verma@school.edu', phone: '+91 98450 11004' },
  { staffCode: 'STF-005', name: 'Vikram Patel', role: 'Academic Coordinator', department: 'High School', email: 'vikram.patel@school.edu', phone: '+91 98450 11005' },
  { staffCode: 'STF-006', name: 'Meera Nair', role: 'Student Counselor', department: 'Support', email: 'meera.nair@school.edu', phone: '+91 98450 11006' },
  { staffCode: 'STF-007', name: 'Ramesh Rao', role: 'Admissions Incharge', department: 'Admissions', email: 'ramesh.rao@school.edu', phone: '+91 98450 11007' },
  { staffCode: 'STF-008', name: 'Priya Menon', role: 'Examination Officer', department: 'Examinations', email: 'priya.menon@school.edu', phone: '+91 98450 11008' },
  { staffCode: 'STF-009', name: 'Gopi Parentof', role: 'System Administrator', department: 'IT', email: 'admin@parentof.com', phone: '+91 98450 11009' },
];

async function seedDefaultStaff() {
  const count = await prisma.staff.count();
  if (count === 0) {
    await prisma.staff.createMany({
      data: initialStaffMembers,
      skipDuplicates: true,
    });
  }
}

// GET /api/staff – fetch all staff members from PostgreSQL
export async function GET() {
  try {
    await seedDefaultStaff();
    const staffList = await prisma.staff.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(staffList);
  } catch (error) {
    console.error('GET /api/staff error:', error);
    return NextResponse.json({ error: 'Failed to fetch staff from database' }, { status: 500 });
  }
}

// POST /api/staff – add a new staff member to PostgreSQL
export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name) {
      return NextResponse.json({ error: 'Staff name is required' }, { status: 400 });
    }
    const created = await prisma.staff.create({
      data: {
        staffCode: body.staffCode || `STF-${Date.now().toString().slice(-4)}`,
        name: body.name,
        role: body.role || 'Staff',
        department: body.department || 'General',
        email: body.email || '',
        phone: body.phone || '',
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST /api/staff error:', error);
    return NextResponse.json({ error: 'Failed to create staff member' }, { status: 500 });
  }
}

