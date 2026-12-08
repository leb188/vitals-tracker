PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS readings;
DROP TABLE IF EXISTS patients;

CREATE TABLE patients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  birth_year INTEGER NOT NULL CHECK (birth_year BETWEEN 1900 AND 2026),
  condition TEXT NOT NULL DEFAULT 'General Checkup'
);

CREATE TABLE readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL,
  taken_at TEXT NOT NULL CHECK (length(taken_at) >= 19),
  systolic INTEGER NOT NULL CHECK (systolic BETWEEN 50 AND 260),
  diastolic INTEGER NOT NULL CHECK (diastolic BETWEEN 30 AND 160),
  heart_rate INTEGER NOT NULL CHECK (heart_rate BETWEEN 25 AND 240),
  glucose_mg_dl INTEGER CHECK (glucose_mg_dl IS NULL OR glucose_mg_dl BETWEEN 20 AND 600),
  note TEXT DEFAULT '',
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

CREATE INDEX idx_readings_patient_time ON readings(patient_id, taken_at DESC);

-- Seed 6 fictional patients (synthetic demo data only)
INSERT INTO patients (id, name, birth_year, condition) VALUES
  (1, 'Elena Vance', 1978, 'Stage 1 Hypertension'),
  (2, 'Marcus Sterling', 1985, 'Type 2 Diabetes'),
  (3, 'Priya Nair', 1964, 'Atrial Fibrillation Monitoring'),
  (4, 'David Morales', 1992, 'Athletic Baseline'),
  (5, 'Hannah Lindqvist', 1971, 'Gestational / Metabolic Follow-up'),
  (6, 'Samuel Okafor', 1958, 'Cardiovascular Rehab');

-- Seed 48 synthetic readings (8 per fictional patient, including abnormal values)
INSERT INTO readings (patient_id, taken_at, systolic, diastolic, heart_rate, glucose_mg_dl, note) VALUES
  -- Patient 1: Elena Vance (8 readings)
  (1, '2026-12-01T08:00:00.000Z', 136, 86, 72, 94, 'Morning resting'),
  (1, '2026-12-01T20:00:00.000Z', 142, 90, 76, NULL, 'Evening check'),
  (1, '2026-12-02T08:15:00.000Z', 134, 84, 70, 91, 'Fasting morning'),
  (1, '2026-12-02T19:30:00.000Z', 154, 96, 82, NULL, 'Abnormal spike after salty dinner'),
  (1, '2026-12-03T08:05:00.000Z', 138, 88, 74, 96, 'Morning resting'),
  (1, '2026-12-04T08:10:00.000Z', 131, 82, 69, NULL, 'Post-medication'),
  (1, '2026-12-05T18:45:00.000Z', 146, 92, 79, 108, 'Mildly elevated'),
  (1, '2026-12-06T08:30:00.000Z', 129, 81, 68, 92, 'Well-rested baseline'),

  -- Patient 2: Marcus Sterling (8 readings)
  (2, '2026-12-01T07:30:00.000Z', 122, 78, 68, 128, 'Fasting morning'),
  (2, '2026-12-01T13:30:00.000Z', 126, 80, 74, 186, '2h post-lunch'),
  (2, '2026-12-02T07:45:00.000Z', 120, 76, 66, 119, 'Fasting morning'),
  (2, '2026-12-02T14:00:00.000Z', 130, 82, 78, 248, 'Abnormal postprandial hyperglycemia'),
  (2, '2026-12-03T07:30:00.000Z', 118, 75, 65, 114, 'Fasting morning'),
  (2, '2026-12-04T12:15:00.000Z', 124, 79, 71, 61, 'Abnormal mild hypoglycemia pre-lunch'),
  (2, '2026-12-05T08:00:00.000Z', 121, 77, 67, 122, 'Fasting morning'),
  (2, '2026-12-06T08:10:00.000Z', 119, 76, 64, 116, 'Stable morning check'),

  -- Patient 3: Priya Nair (8 readings)
  (3, '2026-12-01T09:00:00.000Z', 128, 80, 84, NULL, 'Morning seated'),
  (3, '2026-12-01T21:00:00.000Z', 132, 82, 92, 102, 'Evening rest'),
  (3, '2026-12-02T10:15:00.000Z', 135, 84, 126, NULL, 'Abnormal tachycardia episode at rest'),
  (3, '2026-12-03T09:10:00.000Z', 124, 78, 76, 98, 'Rate controlled'),
  (3, '2026-12-04T09:00:00.000Z', 126, 79, 79, NULL, 'Morning check'),
  (3, '2026-12-05T16:20:00.000Z', 138, 86, 114, NULL, 'Elevated HR after stairs'),
  (3, '2026-12-06T09:30:00.000Z', 122, 77, 74, 95, 'Normal sinus rhythm'),
  (3, '2026-12-07T08:45:00.000Z', 125, 78, 78, NULL, 'Morning routine'),

  -- Patient 4: David Morales (8 readings)
  (4, '2026-12-01T06:45:00.000Z', 114, 72, 54, 86, 'Morning resting'),
  (4, '2026-12-01T17:30:00.000Z', 134, 78, 132, NULL, 'Immediately post-run'),
  (4, '2026-12-02T07:00:00.000Z', 112, 70, 52, 84, 'Morning resting'),
  (4, '2026-12-03T06:50:00.000Z', 116, 74, 48, 88, 'Low resting athletic bradycardia'),
  (4, '2026-12-04T18:00:00.000Z', 128, 76, 88, NULL, '30 min post-workout'),
  (4, '2026-12-05T07:10:00.000Z', 115, 71, 55, 85, 'Morning check'),
  (4, '2026-12-06T08:00:00.000Z', 118, 73, 56, 90, 'Weekend morning'),
  (4, '2026-12-07T07:15:00.000Z', 113, 70, 53, 87, 'Morning baseline'),

  -- Patient 5: Hannah Lindqvist (8 readings)
  (5, '2026-12-01T08:20:00.000Z', 126, 80, 74, 98, 'Fasting morning'),
  (5, '2026-12-01T19:40:00.000Z', 132, 84, 78, 144, 'Post-dinner'),
  (5, '2026-12-02T08:30:00.000Z', 128, 82, 75, 102, 'Fasting morning'),
  (5, '2026-12-03T15:10:00.000Z', 148, 94, 86, 162, 'Abnormal afternoon BP and glucose'),
  (5, '2026-12-04T08:25:00.000Z', 124, 79, 72, 95, 'Fasting morning'),
  (5, '2026-12-05T08:40:00.000Z', 122, 78, 71, 93, 'Fasting morning'),
  (5, '2026-12-06T13:15:00.000Z', 130, 83, 77, 138, 'Post-lunch check'),
  (5, '2026-12-07T08:15:00.000Z', 125, 80, 73, 96, 'Morning check'),

  -- Patient 6: Samuel Okafor (8 readings)
  (6, '2026-12-01T09:00:00.000Z', 132, 82, 66, 104, 'Morning pre-rehab'),
  (6, '2026-12-02T11:30:00.000Z', 94, 58, 62, 98, 'Abnormal mild hypotension after standing'),
  (6, '2026-12-03T09:15:00.000Z', 128, 80, 65, 101, 'Morning seated'),
  (6, '2026-12-04T14:00:00.000Z', 136, 84, 74, NULL, 'Post-rehab walk'),
  (6, '2026-12-05T09:05:00.000Z', 130, 81, 64, 106, 'Morning seated'),
  (6, '2026-12-06T10:00:00.000Z', 162, 98, 88, 118, 'Abnormal hypertensive reading'),
  (6, '2026-12-06T11:00:00.000Z', 134, 83, 70, NULL, 'Recheck after 1h rest'),
  (6, '2026-12-07T09:10:00.000Z', 129, 79, 65, 102, 'Morning baseline');