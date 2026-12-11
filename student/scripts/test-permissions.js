const { Client } = require('pg');
require('dotenv').config();

const buttonList = [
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

const initialStaff = [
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

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  // 1. Seed Staff if empty
  const staffCountRes = await client.query('SELECT count(*) FROM "Staff";');
  const staffCount = parseInt(staffCountRes.rows[0].count, 10);
  console.log('Current Staff count in PostgreSQL:', staffCount);

  if (staffCount === 0) {
    for (const s of initialStaff) {
      await client.query(
        `INSERT INTO "Staff" ("id", "staffCode", "name", "email", "phone", "role", "department", "isActive", "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, true, NOW(), NOW())
         ON CONFLICT ("staffCode") DO NOTHING;`,
        [s.staffCode, s.name, s.email, s.phone, s.role, s.department]
      );
    }
    console.log('Seeded 9 staff members into PostgreSQL "Staff" table.');
  }

  // 2. Seed ButtonPermissions if empty
  const btnCountRes = await client.query('SELECT count(*) FROM "ButtonPermission";');
  const btnCount = parseInt(btnCountRes.rows[0].count, 10);
  console.log('Current ButtonPermission count in PostgreSQL:', btnCount);

  for (const name of buttonList) {
    await client.query(
      `INSERT INTO "ButtonPermission" ("id", "role", "buttonName", "staff", "category", "isEnabled", "createdAt", "updatedAt")
       VALUES (gen_random_uuid(), 'Administrator', $1, '', 'Student View', true, NOW(), NOW())
       ON CONFLICT ("role", "buttonName") DO NOTHING;`,
      [name]
    );
  }
  console.log('Seeded 23 buttons into PostgreSQL "ButtonPermission" table.');

  // Print results
  const staffRes = await client.query('SELECT "staffCode", "name", "role", "department" FROM "Staff" ORDER BY "name";');
  console.log('\n--- Staff in Database ---');
  console.table(staffRes.rows);

  const btnRes = await client.query('SELECT "buttonName", "staff", "isEnabled" FROM "ButtonPermission" WHERE "role" = \'Administrator\';');
  console.log('\n--- Button Permissions in Database (count: ' + btnRes.rows.length + ') ---');
  console.table(btnRes.rows.slice(0, 10));

  await client.end();
}

main().catch(console.error);
