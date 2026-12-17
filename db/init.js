// Creates the database, tables and demo data. Run: npm run setup
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { hash } = require('../lib/auth');

let seed = 20261030;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ri = (a, b) => Math.floor(rnd() * (b - a + 1)) + a;
const pick = (a) => a[ri(0, a.length - 1)];
const pad = (n) => String(n).padStart(2, '0');
const day = (off) => {
  const d = new Date();
  d.setDate(d.getDate() + off);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const recent = (max, bias = 1.4) => -Math.floor(max * Math.pow(rnd(), bias));

const departments = [
  ['Cardiology', 'Dr. Priya Raman', 'Block A, Floor 2', '0422-401-101', 'Heart care, ECG and cardiac surgery support'],
  ['Neurology', 'Dr. Arjun Menon', 'Block A, Floor 3', '0422-401-102', 'Brain, spine and nervous system care'],
  ['Orthopedics', 'Dr. Kavitha Subramanian', 'Block B, Floor 1', '0422-401-103', 'Bone, joint and sports injury treatment'],
  ['Pediatrics', 'Dr. Rahul Verma', 'Block C, Floor 1', '0422-401-104', 'Child health and vaccination'],
  ['Gynecology', 'Dr. Anita Desai', 'Block C, Floor 2', '0422-401-105', 'Women health and maternity care'],
  ['Dermatology', 'Dr. Suresh Kumar', 'Block B, Floor 2', '0422-401-106', 'Skin, hair and cosmetic care'],
  ['Oncology', 'Dr. Meera Nair', 'Block D, Floor 1', '0422-401-107', 'Cancer screening and treatment'],
  ['Radiology', 'Dr. Vikram Singh', 'Block D, Ground', '0422-401-108', 'X-ray, CT and MRI imaging'],
  ['Emergency', 'Dr. Farhan Ali', 'Main Block, Ground', '0422-401-109', '24x7 emergency and trauma care'],
  ['General Medicine', 'Dr. Lakshmi Narayanan', 'Block A, Ground', '0422-401-110', 'Primary care and general consultations'],
];
const doctors = [
  ['Dr. Priya Raman', 'Cardiologist', 1, 15, 1200, 4.9, 'Active'],
  ['Dr. Arjun Menon', 'Neurologist', 2, 12, 1100, 4.7, 'Active'],
  ['Dr. Kavitha Subramanian', 'Orthopedic Surgeon', 3, 18, 1000, 4.8, 'Active'],
  ['Dr. Rahul Verma', 'Pediatrician', 4, 9, 700, 4.6, 'Active'],
  ['Dr. Anita Desai', 'Gynecologist', 5, 14, 900, 4.8, 'Active'],
  ['Dr. Suresh Kumar', 'Dermatologist', 6, 8, 800, 4.5, 'Active'],
  ['Dr. Meera Nair', 'Oncologist', 7, 16, 1500, 4.9, 'Active'],
  ['Dr. Vikram Singh', 'Radiologist', 8, 11, 900, 4.4, 'On Leave'],
  ['Dr. Farhan Ali', 'Emergency Physician', 9, 10, 600, 4.6, 'Active'],
  ['Dr. Lakshmi Narayanan', 'General Physician', 10, 20, 500, 4.7, 'Active'],
  ['Dr. Sanjay Patel', 'Interventional Cardiologist', 1, 13, 1300, 4.7, 'Active'],
  ['Dr. Deepa Iyer', 'Pediatric Specialist', 4, 7, 650, 4.5, 'Active'],
  ['Dr. Karthik Rajan', 'Spine Surgeon', 3, 12, 1100, 4.6, 'Active'],
  ['Dr. Nisha George', 'Neurosurgeon', 2, 10, 1400, 4.8, 'Active'],
].map((d, i) => [d[0], d[1], d[2], `98430${10000 + i * 137}`, `${d[0].replace(/^Dr\. /, '').toLowerCase().replace(/ /g, '.')}@kiotcare.com`, d[3], d[4], d[5], d[6]]);

const male = ['Arun', 'Karthik', 'Vijay', 'Suresh', 'Ramesh', 'Mohan', 'Dinesh', 'Prakash', 'Naveen', 'Sathish', 'Hari', 'Imran', 'Ravi', 'Gokul', 'Ajay'];
const female = ['Priya', 'Divya', 'Lakshmi', 'Meena', 'Kavya', 'Anjali', 'Swathi', 'Nandhini', 'Revathi', 'Pooja', 'Sneha', 'Fathima', 'Deepika', 'Keerthana', 'Bhavani'];
const last = ['Kumar', 'Raj', 'Krishnan', 'Subramanian', 'Pillai', 'Nair', 'Sharma', 'Iyer', 'Reddy', 'Mohan', 'Selvam', 'Murugan', 'Rao', 'Khan', 'Das'];
const areas = ['Gandhi Nagar', 'Anna Nagar', 'RS Puram', 'Race Course Road', 'Periyar Nagar', 'Kamaraj Street', 'Temple Road', 'Lake View Colony'];

(async () => {
  const dbName = process.env.DB_NAME || 'kiotcare';
  const c = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });
  await c.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4`);
  await c.query(`USE \`${dbName}\``);
  await c.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  const ins = (t, cols, rows) => c.query(`INSERT INTO ${t} (${cols.join(',')}) VALUES ?`, [rows]);

  await ins('departments', ['name', 'head', 'location', 'phone', 'description'], departments);
  await ins('doctors', ['name', 'specialty', 'department_id', 'phone', 'email', 'experience_years', 'fee', 'rating', 'status'], doctors);

  const NP = 60;
  const patients = [];
  for (let i = 0; i < NP; i++) {
    const isF = rnd() < 0.5;
    const name = `${pick(isF ? female : male)} ${pick(last)}`;
    const r = rnd();
    patients.push([
      name, ri(2, 82), isF ? 'Female' : 'Male', pick(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-', 'O+', 'B+']),
      `9${ri(100000000, 999999999)}`, `${name.toLowerCase().replace(/ /g, '.')}${ri(1, 99)}@example.com`,
      `${ri(1, 120)}, ${pick(areas)}, Tamil Nadu`, r < 0.12 ? 'Admitted' : r < 0.3 ? 'Discharged' : 'Active', day(recent(180)),
    ]);
  }
  await ins('patients', ['name', 'age', 'gender', 'blood_group', 'phone', 'email', 'address', 'status', 'registered_on'], patients);

  const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
  const reasons = ['General check-up', 'Follow-up visit', 'Chest pain evaluation', 'Fever and cold', 'Back pain', 'Skin rash', 'Routine screening', 'Headache and dizziness', 'Vaccination', 'Pre-surgery consultation'];
  const appts = [];
  for (let i = 0; i < 160; i++) {
    const off = i < 10 ? 0 : ri(-175, 12);
    let st;
    if (off < 0) st = rnd() < 0.84 ? 'Completed' : 'Cancelled';
    else if (off === 0) st = pick(['Completed', 'Confirmed', 'Scheduled', 'Scheduled', 'Confirmed']);
    else st = pick(['Scheduled', 'Confirmed', 'Scheduled']);
    appts.push([ri(1, NP), ri(1, 14), day(off), pick(times), pick(reasons), st]);
  }
  await ins('appointments', ['patient_id', 'doctor_id', 'appt_date', 'appt_time', 'reason', 'status'], appts);

  const dx = [['Hypertension', 'Lifestyle changes and BP medication'], ['Type 2 Diabetes', 'Diet plan and Metformin'], ['Acute Bronchitis', 'Antibiotics and rest'], ['Migraine', 'Pain management and trigger avoidance'], ['Fracture - Radius', 'Cast immobilisation for 6 weeks'], ['Viral Fever', 'Hydration and paracetamol'], ['Gastritis', 'Antacids and diet changes'], ['Anemia', 'Iron supplements'], ['Asthma', 'Inhaler therapy'], ['Skin Allergy', 'Antihistamines and topical cream'], ['Lower Back Pain', 'Physiotherapy and analgesics'], ['Urinary Tract Infection', 'Antibiotic course']];
  const records = [];
  for (let i = 0; i < 48; i++) {
    const [d, t] = pick(dx);
    records.push([ri(1, NP), ri(1, 14), d, t, pick(['Patient is responding well.', 'Review after two weeks.', 'Advised to avoid strenuous activity.', 'Lab reports reviewed and stable.']), day(recent(120))]);
  }
  await ins('medical_records', ['patient_id', 'doctor_id', 'diagnosis', 'treatment', 'notes', 'record_date'], records);

  const meds = [
    ['Paracetamol 500mg', 'Analgesic', 2.5, 420, 'Tablet'], ['Amoxicillin 500mg', 'Antibiotic', 8, 260, 'Capsule'],
    ['Azithromycin 250mg', 'Antibiotic', 22, 18, 'Tablet'], ['Ibuprofen 400mg', 'Analgesic', 3.5, 300, 'Tablet'],
    ['Pantoprazole 40mg', 'Antacid', 6, 210, 'Tablet'], ['Metformin 500mg', 'Antidiabetic', 2, 380, 'Tablet'],
    ['Atorvastatin 10mg', 'Cardiac', 7, 240, 'Tablet'], ['Amlodipine 5mg', 'Cardiac', 3, 15, 'Tablet'],
    ['Cetirizine 10mg', 'Other', 1.8, 330, 'Tablet'], ['Vitamin D3 60K', 'Vitamin', 28, 140, 'Capsule'],
    ['Vitamin B12', 'Vitamin', 12, 160, 'Tablet'], ['Benadryl Cough Syrup', 'Other', 95, 85, 'Syrup'],
    ['Insulin Glargine', 'Antidiabetic', 780, 12, 'Injection'], ['Diclofenac Gel', 'Analgesic', 70, 64, 'Ointment'],
    ['Ceftriaxone 1g', 'Antibiotic', 65, 90, 'Injection'], ['Omeprazole 20mg', 'Antacid', 4, 250, 'Capsule'],
    ['Losartan 50mg', 'Cardiac', 5, 190, 'Tablet'], ['Aspirin 75mg', 'Cardiac', 1.5, 410, 'Tablet'],
    ['ORS Sachet', 'Other', 18, 120, 'Syrup'], ['Dolo 650', 'Analgesic', 2.8, 500, 'Tablet'],
    ['Ondansetron 4mg', 'Other', 5, 110, 'Tablet'], ['Salbutamol Inhaler', 'Other', 160, 19, 'Syrup'],
    ['Clopidogrel 75mg', 'Cardiac', 9, 175, 'Tablet'], ['Calcium + D3', 'Vitamin', 8, 230, 'Tablet'],
  ].map((m, i) => [...m, day(i === 2 ? 25 : i === 12 ? 40 : ri(120, 700))]);
  await ins('medicines', ['name', 'category', 'price', 'stock', 'unit', 'expiry_date'], meds);

  const dosage = ['1-0-1 after food', '1-1-1 after food', '0-0-1 at night', '1-0-0 before food', 'Twice daily'];
  const dur = ['3 days', '5 days', '7 days', '10 days', '1 month'];
  const rx = [];
  for (let i = 0; i < 55; i++) rx.push([ri(1, NP), ri(1, 14), ri(1, meds.length), pick(dosage), pick(dur), pick([null, 'Drink plenty of water', 'Take after meals', 'Avoid cold drinks']), day(recent(90))]);
  await ins('prescriptions', ['patient_id', 'doctor_id', 'medicine_id', 'dosage', 'duration', 'notes', 'prescribed_on'], rx);

  const items = ['Consultation and Registration', 'Lab Diagnostics', 'Minor Surgery Procedure', 'Inpatient Stay (3 days)', 'Pharmacy and Medication', 'MRI Scan', 'Physiotherapy Package', 'Emergency Care', 'Cardiac Evaluation', 'Dental Procedure'];
  const bills = [];
  const pays = [];
  const methods = ['Cash', 'Card', 'UPI', 'Insurance', 'Bank Transfer', 'UPI', 'Card'];
  for (let i = 0; i < 150; i++) {
    const bo = recent(340, 1.0);
    const amount = ri(5, 400) * 100;
    const r = bo < -45 ? rnd() * 0.55 : rnd();
    let status = 'Pending';
    if (r < 0.62) { status = 'Paid'; pays.push([i + 1, amount, pick(methods), day(Math.min(0, bo + ri(0, 10))), `TXN${ri(100000, 999999)}`]); }
    else if (r < 0.78) { status = 'Partial'; pays.push([i + 1, Math.round((amount * ri(3, 7)) / 10 / 10) * 10, pick(methods), day(Math.min(0, bo + ri(0, 8))), `TXN${ri(100000, 999999)}`]); }
    bills.push([ri(1, NP), pick(items), amount, status, day(bo), day(bo + 15)]);
  }
  await ins('bills', ['patient_id', 'description', 'amount', 'status', 'bill_date', 'due_date'], bills);
  await ins('payments', ['bill_id', 'amount', 'method', 'paid_on', 'reference'], pays);

  const tests = [['Complete Blood Count', 350], ['Lipid Profile', 650], ['HbA1c', 500], ['Liver Function Test', 700], ['Thyroid Profile', 600], ['Chest X-Ray', 450], ['MRI Brain', 6500], ['ECG', 300], ['Urine Routine', 150], ['Kidney Function Test', 650]];
  const labs = [];
  for (let i = 0; i < 42; i++) {
    const [n, p] = pick(tests);
    const off = recent(60);
    const st = off > -3 ? pick(['Pending', 'In Progress', 'Pending']) : rnd() < 0.9 ? 'Completed' : 'In Progress';
    labs.push([ri(1, NP), ri(1, 14), n, p, st, st === 'Completed' ? pick(['Within normal range', 'Slightly elevated, review advised', 'Normal']) : null, day(off)]);
  }
  await ins('lab_tests', ['patient_id', 'doctor_id', 'test_name', 'price', 'status', 'result', 'test_date'], labs);

  const users = [
    ['Admin User', 'admin@kiotcare.com', 'Admin@123', 'Admin', 'Active', 1],
    ['Dr. Priya Raman', 'priya.raman@kiotcare.com', 'Kiot@123', 'Doctor', 'Active', 5],
    ['Sneha Thomas', 'sneha.thomas@kiotcare.com', 'Kiot@123', 'Nurse', 'Active', 3],
    ['Arun Prakash', 'arun.prakash@kiotcare.com', 'Kiot@123', 'Receptionist', 'Active', 26],
    ['Imran Sheikh', 'imran.sheikh@kiotcare.com', 'Kiot@123', 'Pharmacist', 'Active', 9],
    ['Divya Lakshmi', 'divya.lakshmi@kiotcare.com', 'Kiot@123', 'Accountant', 'Inactive', 400],
  ];
  const uv = users.map(([n, e, p, r, s, h]) => `(${c.escape(n)},${c.escape(e)},${c.escape(hash(p))},${c.escape(r)},${c.escape(s)},NOW() - INTERVAL ${h} HOUR)`).join(',');
  await c.query(`INSERT INTO users (name,email,password,role,status,last_login) VALUES ${uv}`);

  const acts = [
    ['New patient registered: Kavya Nair', 'patients', 4], ['Appointment completed with Dr. Priya Raman', 'appointments', 18],
    ['Payment received for INV-0042', 'payments', 35], ['Lab result uploaded: HbA1c', 'labtests', 70],
    ['Prescription issued by Dr. Arjun Menon', 'prescriptions', 120], ['Medicine stock updated: Paracetamol 500mg', 'medicines', 190],
    ['New bill generated for Pooja Sharma', 'billing', 300], ['Medical record added: Hypertension', 'records', 480],
  ];
  const av = acts.map(([t, ty, m]) => `(${c.escape(t)},${c.escape(ty)},NOW() - INTERVAL ${m} MINUTE)`).join(',');
  await c.query(`INSERT INTO activities (text,type,created_at) VALUES ${av}`);

  console.log('\nKIOTCARE database is ready.');
  console.log('Login: admin@kiotcare.com  /  Admin@123\n');
  await c.end();
})().catch((e) => {
  console.error('\nSetup failed:', e.code || '', e.message);
  if (e.code === 'ER_ACCESS_DENIED_ERROR') console.error('Fix: check DB_USER and DB_PASSWORD in your .env file.');
  if (e.code === 'ECONNREFUSED') console.error('Fix: start MySQL first, then run this again.');
  process.exit(1);
});
