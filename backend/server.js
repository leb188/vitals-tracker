import express from 'express';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.DATA_DIR || __dirname;
const dbPath = join(dataDir, 'vitals.db');

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON;');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Demo credentials & stateless HMAC token signing (synthetic demo only)
const DEMO_USER = {
  username: process.env.DEMO_USERNAME || 'clinician',
  password: process.env.DEMO_PASSWORD || 'vitals2026',
  name: process.env.DEMO_DISPLAY_NAME || 'Dr. Alex Rivera'
};
const TOKEN_SECRET = process.env.TOKEN_SECRET || 'vitals-synthetic-demo-secret-key-2026';

function signToken(payload) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (data.exp && Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const user = verifyToken(token);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized. Please log in.' });
  }
  req.user = user;
  next();
}

// Public health check for hosting provider
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

// Public login route
app.post('/api/login', (req, res) => {
  const { username = '', password = '' } = req.body ?? {};
  if (username.trim() === DEMO_USER.username && password === DEMO_USER.password) {
    const token = signToken({
      username: DEMO_USER.username,
      name: DEMO_USER.name,
      exp: Date.now() + 12 * 60 * 60 * 1000
    });
    return res.json({
      token,
      user: { username: DEMO_USER.username, name: DEMO_USER.name }
    });
  }
  return res.status(401).json({ error: 'Invalid username or password.' });
});

// Protect all other /api routes
app.use('/api', requireAuth);

const getPatientsStmt = db.prepare(`
  SELECT
    p.id,
    p.name,
    p.birth_year,
    p.condition,
    COUNT(r.id) AS reading_count,
    MAX(r.taken_at) AS latest_reading_at
  FROM patients p
  LEFT JOIN readings r ON r.patient_id = p.id
  GROUP BY p.id
  ORDER BY p.id ASC
`);

const getPatientByIdStmt = db.prepare(`
  SELECT id, name, birth_year, condition
  FROM patients
  WHERE id = ?
`);

const getPatientReadingsStmt = db.prepare(`
  SELECT
    id,
    patient_id,
    taken_at,
    systolic,
    diastolic,
    heart_rate,
    glucose_mg_dl,
    note
  FROM readings
  WHERE patient_id = ?
  ORDER BY taken_at DESC, id DESC
`);

const insertReadingStmt = db.prepare(`
  INSERT INTO readings (patient_id, taken_at, systolic, diastolic, heart_rate, glucose_mg_dl, note)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const getReadingByIdStmt = db.prepare(`
  SELECT
    id,
    patient_id,
    taken_at,
    systolic,
    diastolic,
    heart_rate,
    glucose_mg_dl,
    note
  FROM readings
  WHERE id = ?
`);

app.get('/api/patients', (req, res) => {
  try {
    const patients = getPatientsStmt.all();
    res.json(patients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/patients/:id', (req, res) => {
  const patientId = Number(req.params.id);
  if (!Number.isInteger(patientId) || patientId <= 0) {
    return res.status(400).json({ error: 'Invalid patient ID.' });
  }
  try {
    const patient = getPatientByIdStmt.get(patientId);
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found.' });
    }
    res.json(patient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/patients/:id/readings', (req, res) => {
  const patientId = Number(req.params.id);

  if (!Number.isInteger(patientId) || patientId <= 0) {
    return res.status(400).json({ error: 'Invalid patient ID.' });
  }

  try {
    const patient = getPatientByIdStmt.get(patientId);
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found.' });
    }

    const readings = getPatientReadingsStmt.all(patientId);
    res.json(readings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/patients/:id/readings', (req, res) => {
  const patientId = Number(req.params.id);

  if (!Number.isInteger(patientId) || patientId <= 0) {
    return res.status(400).json({ error: 'Invalid patient ID.' });
  }

  try {
    const patient = getPatientByIdStmt.get(patientId);
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found.' });
    }

    const { systolic, diastolic, heart_rate, glucose_mg_dl, note = '' } = req.body ?? {};

    const sys = Number(systolic);
    const dia = Number(diastolic);
    const hr = Number(heart_rate);
    const hasGlucose = glucose_mg_dl !== '' && glucose_mg_dl !== null && glucose_mg_dl !== undefined;
    const glucose = hasGlucose ? Number(glucose_mg_dl) : null;

    if (!Number.isInteger(sys) || sys < 50 || sys > 260) {
      return res.status(400).json({ error: 'Systolic must be an integer between 50 and 260.' });
    }
    if (!Number.isInteger(dia) || dia < 30 || dia > 160) {
      return res.status(400).json({ error: 'Diastolic must be an integer between 30 and 160.' });
    }
    if (!Number.isInteger(hr) || hr < 25 || hr > 240) {
      return res.status(400).json({ error: 'Heart rate must be an integer between 25 and 240.' });
    }
    if (glucose !== null && (!Number.isInteger(glucose) || glucose < 20 || glucose > 600)) {
      return res.status(400).json({ error: 'Glucose must be an integer between 20 and 600 mg/dL.' });
    }

    const takenAt = new Date().toISOString();
    const cleanNote = String(note ?? '').trim().slice(0, 200);

    const info = insertReadingStmt.run(
      patientId,
      takenAt,
      sys,
      dia,
      hr,
      glucose,
      cleanNote
    );

    const created = getReadingByIdStmt.get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Vitals API listening on port ${PORT} (DB: ${dbPath})`);
});