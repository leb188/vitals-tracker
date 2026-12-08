import { DatabaseSync } from 'node:sqlite';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const sql = process.argv[2]?.trim();

if (!sql) {
  console.error('Usage: node query.js "<SQL statement>"');
  process.exit(1);
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, 'data', 'vitals.sqlite');

if (!existsSync(dbPath)) {
  console.error(`Database not found at ${dbPath}. Run "node reset-db.js" first.`);
  process.exit(1);
}

const db = new DatabaseSync(dbPath);

try {
  db.exec('PRAGMA foreign_keys = ON;');
  const stmt = db.prepare(sql);

  if (stmt.columns().length > 0) {
    const rows = stmt.all();
    if (rows.length === 0) {
      console.log('Query returned 0 rows.');
    } else {
      console.table(rows);
    }
  } else {
    const info = stmt.run();
    console.log(`Executed successfully. Changes: ${info.changes}, Last Insert RowID: ${info.lastInsertRowid}`);
  }
} catch (err) {
  console.error(`SQL Error: ${err.message}`);
  process.exit(1);
} finally {
  db.close();
}