const { Client } = require('pg');
require('dotenv').config();

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  const res = await client.query('SELECT "id", "studentName", "program", "className", "section", "firstAider", "incidentDate", "incidentTime", "description", "actionTaken", "followUp" FROM "FirstAidRecord";');
  console.log('=== FIRST AID RECORDS IN POSTGRESQL DATABASE ===');
  console.table(res.rows);

  await client.end();
}

main().catch(console.error);

