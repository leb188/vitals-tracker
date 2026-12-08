import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, 'vitals.db');
const schemaPath = join(__dirname, 'schema.sql');

const schemaSql = readFileSync(schemaPath, 'utf8');
const db = new DatabaseSync(dbPath);

try {
  db.exec(schemaSql);

  const patientCount = db.prepare('SELECT COUNT(*) AS count FROM patients').get().count;
  const readingCount = db.prepare('SELECT COUNT(*) AS count FROM readings').get().count;

  console.log(`Database reset at ${dbPath}`);
  console.log(`Seeded ${patientCount} fictional patients and ${readingCount} synthetic readings.`);
} finally {
  db.close();
}