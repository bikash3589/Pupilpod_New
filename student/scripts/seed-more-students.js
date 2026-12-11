const { Client } = require('pg');
require('dotenv').config();

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  const sampleStudents = [
    { name: 'Arjun Sharma', admissionNo: 'ADM-10021', username: 'arjun.s', program: 'CBSE', className: 'CBSE-CLASS 4-A', section: 'A', phone: '9845011011', email: 'arjun@school.edu' },
    { name: 'Priya Patel', admissionNo: 'ADM-10022', username: 'priya.p', program: 'ICSE', className: 'ICSE-CLASS 5-B', section: 'B', phone: '9845011012', email: 'priya@school.edu' },
    { name: 'Rohan Verma', admissionNo: 'ADM-10023', username: 'rohan.v', program: 'CBSE', className: 'CBSE-CLASS 6-A', section: 'A', phone: '9845011013', email: 'rohan@school.edu' },
    { name: 'Ananya Reddy', admissionNo: 'ADM-10024', username: 'ananya.r', program: 'ICSE', className: 'ICSE-CLASS 4-C', section: 'C', phone: '9845011014', email: 'ananya@school.edu' },
  ];

  for (const s of sampleStudents) {
    const check = await client.query('SELECT id FROM "Student" WHERE "admissionNo" = $1;', [s.admissionNo]);
    if (check.rows.length === 0) {
      await client.query(
        `INSERT INTO "Student" ("id", "name", "admissionNo", "studentCode", "firstName", "username", "program", "className", "section", "phone", "email", "academicYear", "isActive", "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, $2, $1, $3, $4, $5, $6, $7, $8, '2026-2027', true, NOW(), NOW());`,
        [s.name, s.admissionNo, s.username, s.program, s.className, s.section, s.phone, s.email]
      );
      console.log('Added student:', s.name);
    }
  }

  const all = await client.query('SELECT id, name, "admissionNo", "program", "className", "section" FROM "Student";');
  console.log('\nTotal Students in Database:', all.rows.length);
  console.table(all.rows);

  await client.end();
}

main().catch(console.error);

