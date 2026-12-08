// Import synchronous file read/write functions from Node's built-in 'fs' module
import { writeFileSync, readFileSync } from 'node:fs';

// Create an array of 5 fictional patient objects with synthetic vital sign readings
const patients = [
  {
    // Unique numeric identifier for the fictional patient
    id: 1,
    // Fictional patient's full name
    name: 'Elena Vance',
    // Year of birth
    birthYear: 1978,
    // Fictional health condition label
    condition: 'Hypertension',
    // Array of synthetic vital sign objects for this patient
    readings: [
      { systolic: 138, diastolic: 86, heartRate: 72 },
      { systolic: 145, diastolic: 92, heartRate: 78 },
      { systolic: 141, diastolic: 89, heartRate: 75 }
    ]
  },
  {
    id: 2,
    name: 'Marcus Sterling',
    birthYear: 1985,
    condition: 'Healthy Baseline',
    readings: [
      { systolic: 118, diastolic: 76, heartRate: 64 },
      { systolic: 121, diastolic: 78, heartRate: 68 },
      { systolic: 116, diastolic: 74, heartRate: 62 }
    ]
  },
  {
    id: 3,
    name: 'Priya Nair',
    birthYear: 1964,
    condition: 'Arrhythmia Monitoring',
    readings: [
      { systolic: 132, diastolic: 82, heartRate: 88 },
      { systolic: 142, diastolic: 88, heartRate: 94 },
      { systolic: 129, diastolic: 80, heartRate: 85 }
    ]
  },
  {
    id: 4,
    name: 'David Morales',
    birthYear: 1992,
    condition: 'Post-Exercise Check',
    readings: [
      { systolic: 124, diastolic: 79, heartRate: 70 },
      { systolic: 128, diastolic: 81, heartRate: 74 },
      { systolic: 122, diastolic: 77, heartRate: 69 }
    ]
  },
  {
    id: 5,
    name: 'Hannah Lindqvist',
    birthYear: 1971,
    condition: 'Borderline Elevated',
    readings: [
      { systolic: 139, diastolic: 85, heartRate: 71 },
      { systolic: 140, diastolic: 87, heartRate: 73 },
      { systolic: 136, diastolic: 84, heartRate: 70 }
    ]
  }
];

// Filter the patients array to keep only those who have at least one reading with systolic >= 140
const highSystolicPatients = patients.filter((patient) =>
  // Check if 'some' (at least one) reading in the patient's readings array has systolic >= 140
  patient.readings.some((reading) => reading.systolic >= 140)
);

// Print a header label to the console
console.log('Fictional patients with at least one systolic reading >= 140:');
// Loop through the filtered patients and print each matching name
highSystolicPatients.forEach((patient) => console.log(`- ${patient.name}`));

// Transform each patient object using map and parameter destructuring ({ name, readings })
const averageHeartRates = patients.map(({ name, readings }) => {
  // Sum all heartRate values in the readings array using reduce and destructuring ({ heartRate })
  const totalHeartRate = readings.reduce((sum, { heartRate }) => sum + heartRate, 0);
  // Divide the total by the number of readings and round to 1 decimal place
  const avgHeartRate = (totalHeartRate / readings.length).toFixed(1);
  // Return a new summary object containing the patient's name and calculated average heart rate
  return { name, avgHeartRate };
});

// Print a blank line and header label for average heart rates
console.log('\nAverage heart rate per fictional patient:');
// Destructure name and avgHeartRate in forEach and print each formatted line
averageHeartRates.forEach(({ name, avgHeartRate }) => {
  console.log(`- ${name}: ${avgHeartRate} bpm`);
});

// Define the output file path relative to the current working directory
const filePath = new URL('./patients.json', import.meta.url);

// Convert the patients array into a formatted JSON string (2-space indentation)
const jsonString = JSON.stringify(patients, null, 2);

// Write the JSON string synchronously to patients.json using UTF-8 encoding
writeFileSync(filePath, jsonString, 'utf8');
// Confirm that the file was written
console.log('\nSaved patients array to warmup/patients.json.');

// Read the raw JSON text back from patients.json as a UTF-8 string
const rawFileContent = readFileSync(filePath, 'utf8');

// Parse the JSON string back into a standard JavaScript array of objects
const parsedPatients = JSON.parse(rawFileContent);

// Verify the round-trip by printing the count and first patient's name from the parsed data
console.log(`Read back ${parsedPatients.length} patients from JSON. First patient: ${parsedPatients[0].name}`);