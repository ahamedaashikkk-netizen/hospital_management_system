/* KIOTCARE front end: sign in, routing, dashboard, reports and all CRUD modules */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CUR = '₹';
const PAGE = 10;

/* ---------- Icons ---------- */
const P = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  doctor: '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/>',
  layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  clip: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
  pkg: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
  card: '<rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
  dollar: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  flask: '<path d="M9 3h6"/><path d="M10 3v6L4.5 19a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9V3"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  chart: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  down: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  print: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  up: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
  dn: '<polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  check: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  pulse: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  bed: '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M2 16h20"/><path d="M6 10V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4"/>',
};
const ic = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

/* ---------- Helpers ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => CUR + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
const kfmt = (v) => CUR + (v >= 1e7 ? (v / 1e7).toFixed(1) + 'Cr' : v >= 1e5 ? (v / 1e5).toFixed(1) + 'L' : v >= 1e3 ? +(v / 1e3).toFixed(1) + 'k' : v);
const num = (n) => Number(n || 0).toLocaleString('en-IN');
const pad2 = (n) => String(n).padStart(2, '0');
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
const fdate = (s) => (s ? new Date(String(s).slice(0, 10) + 'T00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
const ftime = (s) => { if (!s) return '—'; const [h, m] = s.split(':'); const H = +h; return `${((H + 11) % 12) + 1}:${m} ${H < 12 ? 'AM' : 'PM'}`; };
const ago = (s) => {
  if (!s) return 'Never';
  const m = Math.max(0, Math.round((Date.now() - new Date(String(s).replace(' ', 'T'))) / 60000));
  if (m < 1) return 'Just now'; if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} hr ago`;
  return `${Math.round(m / 1440)} days ago`;
};
const initials = (n) => String(n || '?').replace(/^Dr\.?\s*/i, '').split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const hue = (n) => [...String(n)].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360;
const avatar = (n, sub) => `<div class="who"><span class="av" style="--h:${hue(n)}">${esc(initials(n))}</span><div><b>${esc(n)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div></div>`;
const BG = {
  ok: ['Active', 'Completed', 'Paid', 'Confirmed', 'Available'],
  warn: ['Pending', 'Scheduled', 'Partial', 'In Progress', 'Admitted', 'On Leave'],
  bad: ['Cancelled', 'Overdue', 'Inactive', 'Low stock'],
};
const badge = (v) => `<span class="badge ${Object.keys(BG).find((k) => BG[k].includes(v)) || 'info'}">${esc(v ?? '—')}</span>`;

function toast(msg, type = 'ok') {
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `${ic(type === 'ok' ? 'check' : 'alert', 18)}<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(t);
  setTimeout(() => { t.style.transition = '.3s'; t.style.opacity = 0; t.style.transform = 'translateX(24px)'; setTimeout(() => t.remove(), 300); }, 3200);
}

/* ---------- API ---------- */
let token = localStorage.getItem('kc_token');
let me = JSON.parse(localStorage.getItem('kc_user') || 'null');
async function api(path, opt = {}) {
  const r = await fetch('/api' + path, {
    method: opt.method || 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: opt.body ? JSON.stringify(opt.body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && !opt.login) { signOut(true); throw new Error('Please sign in again.'); }
  if (!r.ok) throw new Error(j.error || 'Something went wrong. Try again.');
  return j;
}

/* ---------- Modules ---------- */
const T = (k, l) => ({ k, l });
const D = (k, l) => ({ k, l, r: (r) => `<span style="white-space:nowrap">${fdate(r[k])}</span>` });
const B = (k, l) => ({ k, l, r: (r) => badge(r[k]) });
const Mo = (k, l) => ({ k, l, r: (r) => `<span class="money">${fmt(r[k])}</span>` });
const A = (k, l, sub) => ({ k, l, r: (r) => avatar(r[k], sub ? r[sub] : '') });
const F = (n, l, t = 'text', x = {}) => ({ n, l, t, ...x });
const GENDER = ['Male', 'Female', 'Other'];
const BLOOD = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

const MODS = {
  patients: {
    title: 'Patients', one: 'Patient', sub: 'Registrations, profiles and admission status', status: 'status',
    cols: [A('name', 'Patient', 'phone'), T('age', 'Age'), T('gender', 'Gender'), T('blood_group', 'Blood group'), T('email', 'Email'), D('registered_on', 'Registered'), B('status', 'Status')],
    fields: [F('name', 'Full name', 'text', { req: 1 }), F('age', 'Age', 'number', { min: 0, max: 120 }), F('gender', 'Gender', 'select', { opts: GENDER }), F('blood_group', 'Blood group', 'select', { opts: BLOOD }), F('phone', 'Phone', 'tel'), F('email', 'Email', 'email'), F('address', 'Address', 'textarea', { full: 1 }), F('status', 'Status', 'select', { opts: ['Active', 'Admitted', 'Discharged'], def: 'Active' }), F('registered_on', 'Registered on', 'date', { def: 'today' })],
  },
  doctors: {
    title: 'Doctors', one: 'Doctor', sub: 'Medical staff, specialties and consultation fees', status: 'status',
    cols: [A('name', 'Doctor', 'specialty'), T('department', 'Department'), T('phone', 'Phone'), { k: 'experience_years', l: 'Experience', r: (r) => `${r.experience_years || 0} yrs` }, Mo('fee', 'Fee'), { k: 'rating', l: 'Rating', r: (r) => `<span class="star">★</span> ${Number(r.rating).toFixed(1)}` }, B('status', 'Status')],
    fields: [F('name', 'Full name', 'text', { req: 1 }), F('specialty', 'Specialty'), F('department_id', 'Department', 'select', { ref: 'departments' }), F('phone', 'Phone', 'tel'), F('email', 'Email', 'email'), F('experience_years', 'Experience (years)', 'number', { min: 0 }), F('fee', 'Consultation fee', 'number', { min: 0 }), F('rating', 'Rating', 'number', { min: 0, max: 5, step: '0.1' }), F('status', 'Status', 'select', { opts: ['Active', 'On Leave', 'Inactive'], def: 'Active' })],
  },
  departments: {
    title: 'Departments', one: 'Department', sub: 'Hospital wards, department heads and locations',
    cols: [T('name', 'Department'), T('head', 'Head of department'), T('location', 'Location'), T('phone', 'Phone'), T('doctors', 'Doctors'), T('description', 'About')],
    fields: [F('name', 'Department name', 'text', { req: 1 }), F('head', 'Head of department'), F('location', 'Location'), F('phone', 'Phone', 'tel'), F('description', 'About', 'textarea', { full: 1 })],
  },
  appointments: {
    title: 'Appointments', one: 'Appointment', sub: 'Book, track and update patient visits', status: 'status',
    cols: [A('patient', 'Patient', 'reason'), A('doctor', 'Doctor', 'specialty'), D('appt_date', 'Date'), { k: 'appt_time', l: 'Time', r: (r) => ftime(r.appt_time) }, B('status', 'Status')],
    fields: [F('patient_id', 'Patient', 'select', { ref: 'patients', req: 1 }), F('doctor_id', 'Doctor', 'select', { ref: 'doctors', req: 1 }), F('appt_date', 'Date', 'date', { req: 1, def: 'today' }), F('appt_time', 'Time', 'time', { req: 1 }), F('reason', 'Reason for visit', 'text', { full: 1 }), F('status', 'Status', 'select', { opts: ['Scheduled', 'Confirmed', 'Completed', 'Cancelled'], def: 'Scheduled' })],
  },
  records: {
    title: 'Medical Records', one: 'Medical record', sub: 'Diagnoses, treatments and clinical notes',
    cols: [A('patient', 'Patient', 'doctor'), T('diagnosis', 'Diagnosis'), T('treatment', 'Treatment'), D('record_date', 'Date')],
    fields: [F('patient_id', 'Patient', 'select', { ref: 'patients', req: 1 }), F('doctor_id', 'Doctor', 'select', { ref: 'doctors' }), F('diagnosis', 'Diagnosis', 'text', { req: 1, full: 1 }), F('treatment', 'Treatment', 'text', { full: 1 }), F('notes', 'Clinical notes', 'textarea', { full: 1 }), F('record_date', 'Record date', 'date', { def: 'today' })],
  },
  prescriptions: {
    title: 'Prescriptions', one: 'Prescription', sub: 'Medicines prescribed to patients',
    cols: [A('patient', 'Patient', 'doctor'), T('medicine', 'Medicine'), T('dosage', 'Dosage'), T('duration', 'Duration'), D('prescribed_on', 'Date')],
    fields: [F('patient_id', 'Patient', 'select', { ref: 'patients', req: 1 }), F('doctor_id', 'Doctor', 'select', { ref: 'doctors' }), F('medicine_id', 'Medicine', 'select', { ref: 'medicines', req: 1 }), F('dosage', 'Dosage'), F('duration', 'Duration'), F('prescribed_on', 'Prescribed on', 'date', { def: 'today' }), F('notes', 'Notes', 'text', { full: 1 })],
  },
  medicines: {
    title: 'Medicines', one: 'Medicine', sub: 'Pharmacy stock, prices and expiry dates',
    cols: [T('name', 'Medicine'), T('category', 'Category'), Mo('price', 'Price'), { k: 'stock', l: 'In stock', r: (r) => `<span style="white-space:nowrap">${num(r.stock)} ${esc(r.unit || '')}${r.stock <= 20 ? ' ' + badge('Low stock') : ''}</span>` }, { k: 'expiry_date', l: 'Expires', r: (r) => { const soon = r.expiry_date && new Date(r.expiry_date) - Date.now() < 60 * 864e5; return `<span style="${soon ? 'color:var(--bad);font-weight:600' : ''}">${fdate(r.expiry_date)}</span>`; } }],
    fields: [F('name', 'Medicine name', 'text', { req: 1, full: 1 }), F('category', 'Category', 'select', { opts: ['Analgesic', 'Antibiotic', 'Antacid', 'Antidiabetic', 'Cardiac', 'Vitamin', 'Other'] }), F('unit', 'Unit', 'select', { opts: ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment'] }), F('price', 'Price per unit', 'number', { min: 0, step: '0.01' }), F('stock', 'Stock quantity', 'number', { min: 0 }), F('expiry_date', 'Expiry date', 'date')],
  },
  billing: {
    title: 'Billing', one: 'Bill', sub: 'Invoices, amounts paid and due dates', status: 'display_status',
    cols: [{ k: 'id', l: 'Invoice', r: (r) => `<b>INV-${String(r.id).padStart(4, '0')}</b>` }, A('patient', 'Patient', 'description'), Mo('amount', 'Amount'), Mo('paid', 'Paid'), D('bill_date', 'Billed'), D('due_date', 'Due'), B('display_status', 'Status')],
    fields: [F('patient_id', 'Patient', 'select', { ref: 'patients', req: 1 }), F('description', 'Service description', 'text', { full: 1 }), F('amount', 'Amount', 'number', { req: 1, min: 0, step: '0.01' }), F('bill_date', 'Bill date', 'date', { def: 'today' }), F('due_date', 'Due date', 'date')],
  },
  payments: {
    title: 'Payments', one: 'Payment', sub: 'Money received against invoices',
    cols: [{ k: 'id', l: 'Receipt', r: (r) => `<b>PAY-${String(r.id).padStart(4, '0')}</b>` }, A('patient', 'Patient', ''), { k: 'bill_id', l: 'Invoice', r: (r) => `INV-${String(r.bill_id).padStart(4, '0')}` }, Mo('amount', 'Amount'), T('method', 'Method'), D('paid_on', 'Paid on'), T('reference', 'Reference')],
    fields: [F('bill_id', 'Invoice', 'select', { ref: 'billing', req: 1, full: 1 }), F('amount', 'Amount', 'number', { req: 1, min: 0, step: '0.01' }), F('method', 'Method', 'select', { opts: ['Cash', 'Card', 'UPI', 'Insurance', 'Bank Transfer'], def: 'Cash' }), F('paid_on', 'Paid on', 'date', { def: 'today' }), F('reference', 'Reference number')],
  },
  labtests: {
    title: 'Lab Tests', one: 'Lab test', sub: 'Orders, progress and results', status: 'status',
    cols: [A('patient', 'Patient', 'doctor'), T('test_name', 'Test'), Mo('price', 'Price'), D('test_date', 'Date'), B('status', 'Status'), { k: 'result', l: 'Result', r: (r) => esc(r.result || '—') }],
    fields: [F('patient_id', 'Patient', 'select', { ref: 'patients', req: 1 }), F('doctor_id', 'Ordered by', 'select', { ref: 'doctors' }), F('test_name', 'Test name', 'text', { req: 1, list: ['Complete Blood Count', 'Lipid Profile', 'HbA1c', 'Liver Function Test', 'Thyroid Profile', 'Chest X-Ray', 'MRI Brain', 'ECG', 'Urine Routine', 'Kidney Function Test'] }), F('price', 'Price', 'number', { min: 0 }), F('test_date', 'Test date', 'date', { def: 'today' }), F('status', 'Status', 'select', { opts: ['Pending', 'In Progress', 'Completed'], def: 'Pending' }), F('result', 'Result', 'textarea', { full: 1 })],
  },
  users: {
    title: 'Users', one: 'User', sub: 'Staff accounts and access roles', status: 'status',
    cols: [A('name', 'User', 'email'), B('role', 'Role'), B('status', 'Status'), { k: 'last_login', l: 'Last sign in', r: (r) => ago(r.last_login) }],
    fields: [F('name', 'Full name', 'text', { req: 1 }), F('email', 'Email', 'email', { req: 1 }), F('role', 'Role', 'select', { opts: ['Admin', 'Doctor', 'Nurse', 'Receptionist', 'Pharmacist', 'Accountant'], def: 'Receptionist' }), F('status', 'Status', 'select', { opts: ['Active', 'Inactive'], def: 'Active' }), F('password', 'Password', 'password', { createReq: 1, full: 1 })],
  },
};

const NAV = [
  ['Overview', [['dashboard', 'Dashboard', 'grid']]],
  ['Hospital', [['patients', 'Patients', 'users'], ['doctors', 'Doctors', 'doctor'], ['departments', 'Departments', 'layers'], ['appointments', 'Appointments', 'calendar']]],
  ['Clinical', [['records', 'Medical Records', 'file'], ['prescriptions', 'Prescriptions', 'clip'], ['medicines', 'Medicines', 'pkg'], ['labtests', 'Lab Tests', 'flask']]],
  ['Finance', [['billing', 'Billing', 'card'], ['payments', 'Payments', 'dollar']]],
  ['Administration', [['users', 'Users', 'shield'], ['reports', 'Reports', 'chart']]],
];

/* ---------- Shell ---------- */
const view = $('#view');
let charts = [];
let S = { key: null };
let pendingQ = '';

function buildShell() {
  const admin = me.role === 'Admin';
  $('#nav').innerHTML = NAV.map(([g, items]) => `<div class="nav-group">${g}</div>` + items.filter(([k]) => admin || k !== 'users').map(([k, t, i]) => `<a class="nav-item" href="#/${k}" data-k="${k}">${ic(i, 19)}<span>${t}</span></a>`).join('')).join('');
  $('#menuBtn').innerHTML = ic('menu', 20);
  $('#searchIc').innerHTML = ic('search', 17);
  $('#bellBtn').insertAdjacentHTML('afterbegin', ic('bell', 19));
  $('#addBtn').innerHTML = `${ic('plus', 17)}<span>Quick add</span>`;
  $('#addMenu').innerHTML = [['patients', 'New patient', 'users'], ['appointments', 'New appointment', 'calendar'], ['billing', 'New bill', 'card'], ['prescriptions', 'New prescription', 'clip']].map(([k, t, i]) => `<button class="dd-item" data-add="${k}">${ic(i, 17)}${t}</button>`).join('');
  $('#userBtn').innerHTML = `<span class="av" style="--h:${hue(me.name)}">${esc(initials(me.name))}</span><span><b>${esc(me.name)}</b><small>${esc(me.role)}</small></span>`;
  $('#userMenu').innerHTML = `<div class="dd-head"><b>${esc(me.name)}</b><small>${esc(me.email)}</small></div><button class="dd-item" id="outBtn">${ic('out', 17)}Sign out</button>`;
}

document.addEventListener('click', (e) => {
  const dd = e.target.closest('.dd');
  $$('.dd.open').forEach((d) => { if (d !== dd) d.classList.remove('open'); });
  if (dd && e.target.closest('#addBtn,#bellBtn,#userBtn')) dd.classList.toggle('open');
  else if (dd && e.target.closest('.dd-item,a')) dd.classList.remove('open');
  const add = e.target.closest('[data-add]');
  if (add) openForm(add.dataset.add);
  if (e.target.closest('#outBtn')) signOut();
  if (e.target.closest('#menuBtn')) document.body.classList.add('menu-open');
  if (e.target.id === 'scrim' || e.target.closest('.nav-item')) document.body.classList.remove('menu-open');
});
$('#globalSearch').addEventListener('submit', (e) => {
  e.preventDefault();
  pendingQ = $('input', e.target).value.trim();
  if (location.hash === '#/patients') route(); else location.hash = '#/patients';
});

async function refreshBell() {
  try {
    const list = await api('/notifications');
    renderBell(list);
  } catch {}
}
function renderBell(list) {
  const n = $('#bellCount');
  n.hidden = !list.length; n.textContent = list.length;
  const icon = { bad: 'alert', warn: 'clock', info: 'pulse' };
  $('#bellMenu').innerHTML = `<div class="dd-head"><b>Notifications</b><small>${list.length} need your attention</small></div><div class="list">${list.length ? list.map((x) => notifHTML(x, icon)).join('') : '<div class="empty">You are all caught up.</div>'}</div>`;
}
const notifHTML = (x, icon = { bad: 'alert', warn: 'clock', info: 'pulse' }) => `<div class="li"><a class="li-link" href="${x.link}"><span class="li-ic ${x.type}">${ic(icon[x.type], 18)}</span><span><b>${esc(x.title)}</b><small>${esc(x.text)}</small></span></a></div>`;

/* ---------- Auth ---------- */
const setSession = (r) => {
  token = r.token; me = r.user;
  localStorage.setItem('kc_token', token); localStorage.setItem('kc_user', JSON.stringify(me));
  showApp();
};
document.querySelectorAll('.swap').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  const toReg = a.dataset.to === 'register';
  $('#loginForm').hidden = toReg; $('#registerForm').hidden = !toReg;
  $('#loginErr').textContent = ''; $('#regErr').textContent = '';
}));
$('#registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('button', e.target), d = Object.fromEntries(new FormData(e.target));
  $('#regErr').textContent = '';
  if (d.password !== d.confirm) { $('#regErr').textContent = 'Passwords do not match.'; return; }
  btn.disabled = true;
  try {
    setSession(await api('/auth/register', { method: 'POST', body: { name: d.name, email: d.email, password: d.password }, login: 1 }));
    e.target.reset();
  } catch (err) { $('#regErr').textContent = err.message === 'Failed to fetch' ? 'Cannot reach the server. Is it running?' : err.message; }
  btn.disabled = false;
});
$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('button', e.target);
  btn.disabled = true; $('#loginErr').textContent = '';
  try {
    const r = await api('/auth/login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)), login: 1 });
    setSession(r);
  } catch (err) { $('#loginErr').textContent = err.message === 'Failed to fetch' ? 'Cannot reach the server. Is it running?' : err.message; }
  btn.disabled = false;
});
function signOut(expired) {
  if (token && !expired) fetch('/api/auth/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + token } });
  token = null; me = null;
  localStorage.removeItem('kc_token'); localStorage.removeItem('kc_user');
  $('#app').hidden = true; $('#login').hidden = false;
  if (expired) $('#loginErr').textContent = 'Your session ended. Please sign in again.';
}
function showApp() {
  $('#login').hidden = true; $('#app').hidden = false;
  buildShell(); refreshBell();
  if (!location.hash) location.hash = '#/dashboard'; else route();
}

/* ---------- Router ---------- */
window.addEventListener('hashchange', () => { if (token) route(); });
async function route() {
  charts.forEach((c) => c.destroy()); charts = [];
  const key = location.hash.replace('#/', '') || 'dashboard';
  const all = NAV.flatMap(([, i]) => i);
  const item = all.find(([k]) => k === key);
  if (!item) { location.hash = '#/dashboard'; return; }
  $$('.nav-item').forEach((a) => a.classList.toggle('active', a.dataset.k === key));
  $('#pageTitle').textContent = item[1];
  document.title = `${item[1]} | KIOTCARE`;
  S = { key: null };
  view.innerHTML = '<div class="g"><div class="skel c3" style="height:110px"></div><div class="skel c3" style="height:110px"></div><div class="skel c3" style="height:110px"></div><div class="skel c3" style="height:110px"></div><div class="skel c8" style="height:320px"></div><div class="skel c4" style="height:320px"></div></div>';
  try {
    if (key === 'dashboard') await renderDashboard();
    else if (key === 'reports') await renderReports();
    else await renderModule(key);
  } catch (err) {
    view.innerHTML = `<div class="card"><div class="empty"><div class="ring">${ic('alert', 28)}</div><h4>This page could not load</h4><p>${esc(err.message)}</p><br><button class="btn primary" onclick="route()">Try again</button></div></div>`;
  }
  const rv = $('.reveal'); if (rv) [...rv.children].forEach((el, i) => (el.style.animationDelay = i * 55 + 'ms'));
  window.scrollTo(0, 0);
}

/* ---------- Charts ---------- */
const PAL = ['#2563eb', '#0a1f44', '#38bdf8', '#14b8a6', '#f59e0b', '#8b5cf6', '#ef4444', '#64748b'];
const STATUS_COL = { Completed: '#2563eb', Confirmed: '#38bdf8', Scheduled: '#f59e0b', Cancelled: '#ef4444' };
if (typeof Chart !== 'undefined') { Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif"; Chart.defaults.color = '#64748b'; }
function mk(id, cfg) {
  const el = document.getElementById(id);
  if (!el || typeof Chart === 'undefined') { if (el) el.parentElement.innerHTML = '<div class="empty">Charts need an internet connection to load.</div>'; return; }
  charts.push(new Chart(el, cfg));
}
const grad = (c, hex) => { const g = c.chart.ctx.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, hex + '44'); g.addColorStop(1, hex + '00'); return g; };
const tip = { backgroundColor: '#0a1f44', padding: 12, cornerRadius: 10, titleFont: { weight: '700' }, boxPadding: 4 };
const leg = { position: 'top', align: 'end', labels: { usePointStyle: true, boxWidth: 8, padding: 16 } };
const axes = (money) => ({ x: { grid: { display: false }, border: { display: false } }, y: { beginAtZero: true, border: { display: false }, grid: { color: '#edf1f8' }, ticks: { callback: (v) => (money ? kfmt(v) : v), maxTicksLimit: 6 } } });
const donut = (id, rows, colors) => mk(id, { type: 'doughnut', data: { labels: rows.map((r) => r.label || 'Unknown'), datasets: [{ data: rows.map((r) => r.value), backgroundColor: rows.map((r, i) => (colors && colors[r.label]) || PAL[i % PAL.length]), borderWidth: 3, borderColor: '#fff', hoverOffset: 6 }] }, options: { responsive: true, maintainAspectRatio: false, cutout: '70%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 14 } }, tooltip: tip } } });
function countUp() {
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count, money = el.dataset.fmt === 'cur', t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / 900), v = end * (1 - Math.pow(1 - p, 3)); el.textContent = money ? fmt(v) : num(Math.round(v)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
const delta = (c, p, label = 'vs last month') => {
  if (!p) return `<em class="delta flat">${c ? 'New activity this month' : 'No change yet'}</em>`;
  const v = ((c - p) / p) * 100, up = v >= 0;
  return `<em class="delta ${up ? 'up' : 'down'}">${ic(up ? 'up' : 'dn', 14)}${Math.abs(v).toFixed(1)}% ${label}</em>`;
};
const kpiCard = (icon, label, val, sub, color, f = 'num') => `<div class="card kpi c3" style="--c:${color}"><div class="kpi-ic">${ic(icon, 23)}</div><div><span>${label}</span><h3 data-count="${val}" data-fmt="${f}">0</h3>${sub}</div></div>`;

/* ---------- Dashboard ---------- */
async function renderDashboard() {
  const d = await api('/dashboard');
  renderBell(d.notifications);
  const k = d.kpi, b = d.billing;
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const rate = b.billed ? Math.round((b.collected / b.billed) * 100) : 0;
  const outstanding = Math.max(0, b.billed - b.collected);
  const isToday = (s) => s.slice(0, 10) === todayStr();

  view.innerHTML = `<div class="reveal">
  <section class="band">
    <div>
      <h2>${greet}, ${esc(me.name.split(' ')[0])}</h2>
      <p>${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
      <div class="band-nums">
        <div><b>${k.appts_done} of ${k.appts_today}</b><span>appointments completed today</span></div>
        <div><b>${k.admitted}</b><span>patients admitted</span></div>
        <div><b>${k.doctors}</b><span>doctors on duty</span></div>
      </div>
    </div>
    <div class="band-actions">
      <button class="btn glass" data-add="patients">${ic('plus', 17)}Add patient</button>
      <button class="btn primary" data-add="appointments">${ic('calendar', 17)}Book appointment</button>
    </div>
  </section>

  <div class="g">
    ${kpiCard('users', 'Total patients', k.patients, delta(k.patients_new, k.patients_prev, 'new vs last month'), '#2563eb')}
    ${kpiCard('calendar', 'Appointments today', k.appts_today, `<em class="delta flat">${k.appts_done} completed</em>`, '#0ea5e9')}
    ${kpiCard('dollar', 'Revenue this month', k.revenue, delta(k.revenue, k.revenue_prev), '#1e3a8a', 'cur')}
    ${kpiCard('doctor', 'Active doctors', k.doctors, `<em class="delta flat">${k.doctors_total} on staff</em>`, '#0f9488')}
  </div>

  <div class="g">
    <div class="card c8"><div class="card-h"><div><h3>Revenue overview</h3><small>Collected payments and billed amount, last 6 months</small></div></div><div class="card-b"><div class="chart-box"><canvas id="chRev"></canvas></div></div></div>
    <div class="card c4"><div class="card-h"><div><h3>Appointment status</h3><small>All bookings by outcome</small></div></div><div class="card-b"><div class="chart-box"><canvas id="chAppt"></canvas></div></div></div>
  </div>

  <div class="g">
    <div class="card c6"><div class="card-h"><div><h3>Patient analytics</h3><small>New registrations and visits per month</small></div></div><div class="card-b"><div class="chart-box sm"><canvas id="chPat"></canvas></div></div></div>
    <div class="card c6"><div class="card-h"><div><h3>Billing summary</h3><small>Across all invoices</small></div><a href="#/billing">View billing</a></div><div class="card-b">
      <div class="bill-top"><div><span>Total billed</span><b>${fmt(b.billed)}</b></div><div><span>Collected</span><b style="color:var(--ok)">${fmt(b.collected)}</b></div><div><span>Outstanding</span><b style="color:var(--warn)">${fmt(outstanding)}</b></div></div>
      <div style="display:flex;justify-content:space-between;margin-bottom:8px"><span class="muted">Collection rate</span><b>${rate}%</b></div>
      <div class="bar"><i id="rateBar" data-w="${rate}"></i></div>
      <div class="bill-split"><div><b>${b.paid_n}</b><small>Paid invoices</small></div><div><b>${b.pending_n}</b><small>Awaiting payment</small></div><div><b style="color:var(--bad)">${b.overdue_n}</b><small>Overdue</small></div></div>
    </div></div>
  </div>

  <div class="g">
    <div class="card c8"><div class="card-h"><div><h3>Upcoming appointments</h3><small>Next visits on the schedule</small></div><a href="#/appointments">View all</a></div>
      <div class="tbl-wrap" style="margin-top:14px"><table class="tbl flush"><thead><tr><th>Patient</th><th>Doctor</th><th>When</th><th>Status</th></tr></thead><tbody>
      ${d.upcoming.length ? d.upcoming.map((a) => `<tr><td>${avatar(a.patient, a.reason)}</td><td>${esc(a.doctor || '—')}<br><small>${esc(a.specialty || '')}</small></td><td><b>${isToday(a.appt_date) ? 'Today' : fdate(a.appt_date)}</b><br><small>${ftime(a.appt_time)}</small></td><td>${badge(a.status)}</td></tr>`).join('') : `<tr><td colspan="4"><div class="empty"><h4>No upcoming appointments</h4><p>Book one to see it here.</p></div></td></tr>`}
      </tbody></table></div></div>
    <div class="card c4"><div class="card-h"><div><h3>Notifications</h3><small>Items that need attention</small></div></div><div class="card-b"><div class="list">${d.notifications.length ? d.notifications.map((n) => notifHTML(n)).join('') : '<div class="empty">You are all caught up.</div>'}</div></div></div>
  </div>

  <div class="g">
    <div class="card c8"><div class="card-h"><div><h3>Recent patient activity</h3><small>Latest registrations</small></div><a href="#/patients">View all</a></div>
      <div class="tbl-wrap" style="margin-top:14px"><table class="tbl flush"><thead><tr><th>Patient</th><th>Age and gender</th><th>Registered</th><th>Status</th></tr></thead><tbody>
      ${d.recentPatients.map((p) => `<tr><td>${avatar(p.name, '#' + p.id)}</td><td>${p.age ?? '—'} yrs, ${esc(p.gender || '—')}</td><td>${fdate(p.registered_on)}</td><td>${badge(p.status)}</td></tr>`).join('')}
      </tbody></table></div></div>
    <div class="card c4"><div class="card-h"><div><h3>Recent activities</h3><small>What your team did lately</small></div></div><div class="card-b"><div class="tl">${d.activities.map((a) => `<div class="li"><span><b>${esc(a.text)}</b><small>${ago(a.created_at)}</small></span></div>`).join('')}</div></div></div>
  </div>

  <div class="card"><div class="card-h"><div><h3>Doctor performance</h3><small>Completed appointments and patient rating</small></div><a href="#/doctors">View doctors</a></div><div class="card-b"><div class="docs">
    ${d.doctors.map((x) => { const pc = x.total ? Math.round((x.completed / x.total) * 100) : 0; return `<div class="doc">${avatar(x.name, x.specialty)}<div class="row"><span>Completed</span><b>${x.completed} of ${x.total}</b></div><div class="bar"><i data-w="${pc}"></i></div><div class="row" style="margin-top:10px"><span>Patient rating</span><b><span class="star">★</span> ${Number(x.rating).toFixed(1)}</b></div></div>`; }).join('')}
  </div></div></div>`;

  countUp();
  requestAnimationFrame(() => setTimeout(() => $$('[data-w]').forEach((el) => (el.style.width = el.dataset.w + '%')), 80));
  const labels = d.revenue.map((r) => r.label);
  mk('chRev', { data: { labels, datasets: [
    { type: 'bar', label: 'Collected', data: d.revenue.map((r) => r.value), backgroundColor: '#2563eb', borderRadius: 8, maxBarThickness: 36 },
    { type: 'line', label: 'Billed', data: d.billed.map((r) => r.value), borderColor: '#0a1f44', backgroundColor: '#0a1f44', tension: 0.38, borderWidth: 2.5, pointRadius: 4, pointBackgroundColor: '#fff', pointBorderWidth: 2 },
  ] }, options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: leg, tooltip: { ...tip, callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y)}` } } }, scales: axes(true) } });
  donut('chAppt', d.apptStatus, STATUS_COL);
  mk('chPat', { type: 'line', data: { labels, datasets: [
    { label: 'New patients', data: d.newPatients.map((r) => r.value), borderColor: '#2563eb', backgroundColor: (c) => grad(c, '#2563eb'), fill: true, tension: 0.4, borderWidth: 2.5, pointRadius: 3.5, pointBackgroundColor: '#fff', pointBorderWidth: 2 },
    { label: 'Appointments', data: d.apptMonthly.map((r) => r.value), borderColor: '#0a1f44', borderDash: [6, 5], tension: 0.4, borderWidth: 2, pointRadius: 0 },
  ] }, options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: leg, tooltip: tip }, scales: axes(false) } });
}

/* ---------- Reports ---------- */
async function renderReports() {
  const r = await api('/reports');
  const t = r.totals, rate = t.billed ? Math.round((t.collected / t.billed) * 100) : 0;
  view.innerHTML = `<div class="reveal">
  <div class="page-head"><div><h2>Reports</h2><p class="muted">Financial, clinical and stock reports from live data</p></div><div class="tools"><button class="btn ghost" onclick="window.print()">${ic('print', 16)}Print report</button></div></div>
  <div class="g">
    ${kpiCard('users', 'Patients', t.patients, '<em class="delta flat">All registered</em>', '#2563eb')}
    ${kpiCard('calendar', 'Appointments', t.appointments, '<em class="delta flat">All time</em>', '#0ea5e9')}
    ${kpiCard('card', 'Total billed', t.billed, '<em class="delta flat">All invoices</em>', '#1e3a8a', 'cur')}
    ${kpiCard('dollar', 'Collected', t.collected, `<em class="delta up">${rate}% collection rate</em>`, '#0f9488', 'cur')}
  </div>
  <div class="g">
    <div class="card c8"><div class="card-h"><div><h3>Revenue, last 12 months</h3><small>Collected versus billed</small></div></div><div class="card-b"><div class="chart-box"><canvas id="rRev"></canvas></div></div></div>
    <div class="card c4"><div class="card-h"><div><h3>Payment methods</h3><small>Share of money received</small></div></div><div class="card-b"><div class="chart-box"><canvas id="rPay"></canvas></div></div></div>
  </div>
  <div class="g">
    <div class="card c4"><div class="card-h"><div><h3>Patients by gender</h3></div></div><div class="card-b"><div class="chart-box sm"><canvas id="rGen"></canvas></div></div></div>
    <div class="card c4"><div class="card-h"><div><h3>Visits by department</h3></div></div><div class="card-b"><div class="chart-box sm"><canvas id="rDep"></canvas></div></div></div>
    <div class="card c4"><div class="card-h"><div><h3>Lab tests by status</h3></div></div><div class="card-b"><div class="chart-box sm"><canvas id="rLab"></canvas></div></div></div>
  </div>
  <div class="g">
    <div class="card c7"><div class="card-h"><div><h3>Top doctors</h3><small>Ranked by completed appointments</small></div></div><div class="tbl-wrap" style="margin-top:14px"><table class="tbl flush"><thead><tr><th>Doctor</th><th>Appointments</th><th>Completed</th><th class="r">Fees earned</th></tr></thead><tbody>
      ${r.topDoctors.map((d) => `<tr><td>${avatar(d.name, d.specialty)}</td><td>${d.appointments}</td><td>${d.completed}</td><td class="r money">${fmt(d.earned)}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="card c5"><div class="card-h"><div><h3>Stock to review</h3><small>Low stock or expiring within 60 days</small></div></div><div class="tbl-wrap" style="margin-top:14px"><table class="tbl flush" style="min-width:0"><thead><tr><th>Medicine</th><th>Stock</th><th>Expires</th></tr></thead><tbody>
      ${r.lowStock.length ? r.lowStock.map((m) => `<tr><td><b>${esc(m.name)}</b></td><td>${m.stock <= 20 ? badge('Low stock') + ' ' : ''}${m.stock}</td><td>${fdate(m.expiry_date)}</td></tr>`).join('') : '<tr><td colspan="3"><div class="empty">Stock looks healthy.</div></td></tr>'}</tbody></table></div></div>
  </div>
  <div class="card"><div class="card-h"><div><h3>Export data</h3><small>Download any module as a CSV file for Excel</small></div></div><div class="card-b" style="display:flex;gap:10px;flex-wrap:wrap">
    ${Object.entries(MODS).filter(([k]) => me.role === 'Admin' || k !== 'users').map(([k, m]) => `<button class="btn ghost" data-export="${k}">${ic('down', 16)}${m.title}</button>`).join('')}
  </div></div></div>`;
  countUp();
  const labels = r.revenue.map((x) => x.label);
  mk('rRev', { data: { labels, datasets: [
    { type: 'bar', label: 'Collected', data: r.revenue.map((x) => x.value), backgroundColor: '#2563eb', borderRadius: 7, maxBarThickness: 30 },
    { type: 'line', label: 'Billed', data: r.billed.map((x) => x.value), borderColor: '#0a1f44', backgroundColor: '#0a1f44', tension: 0.38, borderWidth: 2.5, pointRadius: 3 },
  ] }, options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: leg, tooltip: { ...tip, callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y)}` } } }, scales: axes(true) } });
  donut('rPay', r.methods);
  donut('rGen', r.gender);
  mk('rDep', { type: 'bar', data: { labels: r.deptLoad.map((x) => x.label), datasets: [{ data: r.deptLoad.map((x) => x.value), backgroundColor: '#2563eb', borderRadius: 6, maxBarThickness: 18 }] }, options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: tip }, scales: { x: { grid: { color: '#edf1f8' }, border: { display: false } }, y: { grid: { display: false }, border: { display: false } } } } });
  mk('rLab', { type: 'bar', data: { labels: r.labs.map((x) => x.label), datasets: [{ data: r.labs.map((x) => x.value), backgroundColor: ['#38bdf8', '#f59e0b', '#2563eb'], borderRadius: 8, maxBarThickness: 44 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: tip }, scales: axes(false) } });
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-export]'); if (!b) return;
  try { await exportCSV(b.dataset.export); } catch (err) { toast(err.message, 'err'); }
});
async function exportCSV(key) {
  const M = MODS[key], rows = await api('/' + key);
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [M.cols.map((c) => q(c.l)).join(','), ...rows.map((r) => M.cols.map((c) => q(r[c.k])).join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' }));
  a.download = `kiotcare-${key}-${todayStr()}.csv`; a.click();
  toast(`${M.title} exported`);
}

/* ---------- Module pages ---------- */
async function renderModule(key) {
  const M = MODS[key];
  S = { key, q: pendingQ, page: 1, filter: 'All', rows: [] }; pendingQ = '';
  view.innerHTML = `<div class="reveal">
    <div class="page-head"><div><h2>${M.title}</h2><p class="muted">${M.sub}</p></div>
      <div class="tools"><label class="search">${ic('search', 16)}<input id="mq" type="search" placeholder="Search ${M.title.toLowerCase()}" value="${esc(S.q)}"></label>
      <button class="btn ghost" data-export="${key}">${ic('down', 16)}Export CSV</button>
      <button class="btn primary" id="addNew">${ic('plus', 16)}Add ${M.one.toLowerCase()}</button></div></div>
    <div class="card"><div id="chips" class="chips"></div><div id="tbl"><div class="skel" style="height:300px;margin:16px"></div></div></div></div>`;
  $('#addNew').onclick = () => openForm(key);
  let t; $('#mq').oninput = (e) => { clearTimeout(t); t = setTimeout(() => { S.q = e.target.value.trim(); S.page = 1; loadRows(); }, 250); };
  $('#tbl').onclick = onTableClick; $('#chips').onclick = (e) => { const c = e.target.closest('[data-f]'); if (c) { S.filter = c.dataset.f; S.page = 1; drawTable(); } };
  await loadRows();
}
async function loadRows() {
  const key = S.key;
  const rows = await api(`/${key}${S.q ? '?q=' + encodeURIComponent(S.q) : ''}`);
  if (S.key !== key) return;
  S.rows = rows; drawTable();
}
function drawTable() {
  const M = MODS[S.key];
  if (M.status) {
    const counts = {}; S.rows.forEach((r) => (counts[r[M.status]] = (counts[r[M.status]] || 0) + 1));
    if (S.filter !== 'All' && !counts[S.filter]) S.filter = 'All';
    $('#chips').innerHTML = `<button class="chip ${S.filter === 'All' ? 'on' : ''}" data-f="All">All<em>${S.rows.length}</em></button>` + Object.keys(counts).sort().map((k) => `<button class="chip ${S.filter === k ? 'on' : ''}" data-f="${esc(k)}">${esc(k)}<em>${counts[k]}</em></button>`).join('');
  } else $('#chips').style.display = 'none';
  const rows = S.filter === 'All' ? S.rows : S.rows.filter((r) => r[M.status] === S.filter);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  S.page = Math.min(S.page, pages);
  const from = (S.page - 1) * PAGE, slice = rows.slice(from, from + PAGE);
  if (!rows.length) {
    $('#tbl').innerHTML = `<div class="empty"><div class="ring">${ic('search', 28)}</div><h4>${S.q ? 'No matches found' : `No ${M.title.toLowerCase()} yet`}</h4><p>${S.q ? 'Try a different search word.' : `Add your first ${M.one.toLowerCase()} to get started.`}</p><br>${S.q ? '' : `<button class="btn primary" onclick="openForm('${S.key}')">${ic('plus', 16)}Add ${M.one.toLowerCase()}</button>`}</div>`;
    return;
  }
  const win = []; for (let i = Math.max(1, S.page - 2); i <= Math.min(pages, S.page + 2); i++) win.push(i);
  $('#tbl').innerHTML = `<div class="tbl-wrap"><table class="tbl flush"><thead><tr>${M.cols.map((c) => `<th>${c.l}</th>`).join('')}<th class="r">Actions</th></tr></thead><tbody>
    ${slice.map((r) => `<tr>${M.cols.map((c) => `<td>${c.r ? c.r(r) : esc(r[c.k] ?? '—')}</td>`).join('')}<td class="r"><button class="act" data-edit="${r.id}" aria-label="Edit">${ic('edit', 17)}</button><button class="act del" data-del="${r.id}" aria-label="Delete">${ic('trash', 17)}</button></td></tr>`).join('')}
    </tbody></table></div>
    <div class="pager"><span>Showing ${from + 1} to ${from + slice.length} of ${rows.length}</span><div>
      <button class="pg" data-pg="${S.page - 1}" ${S.page === 1 ? 'disabled' : ''} aria-label="Previous page">‹</button>
      ${win.map((p) => `<button class="pg ${p === S.page ? 'on' : ''}" data-pg="${p}">${p}</button>`).join('')}
      <button class="pg" data-pg="${S.page + 1}" ${S.page === pages ? 'disabled' : ''} aria-label="Next page">›</button></div></div>`;
}
async function onTableClick(e) {
  const pg = e.target.closest('[data-pg]'), ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
  const M = MODS[S.key];
  if (pg) { S.page = +pg.dataset.pg; drawTable(); }
  if (ed) openForm(S.key, S.rows.find((r) => r.id == ed.dataset.edit));
  if (del) {
    const row = S.rows.find((r) => r.id == del.dataset.del);
    const name = row.name || row.patient || row.test_name || row.diagnosis || '#' + row.id;
    if (!(await confirmBox(`Delete this ${M.one.toLowerCase()}?`, `${esc(name)} will be removed for good. This cannot be undone.`, `Delete ${M.one.toLowerCase()}`))) return;
    try { await api(`/${S.key}/${row.id}`, { method: 'DELETE' }); toast(`${M.one} deleted`); loadRows(); refreshBell(); } catch (err) { toast(err.message, 'err'); }
  }
}

/* ---------- Modal and forms ---------- */
const modal = $('#modal');
function openModal(html) { modal.innerHTML = html; modal.hidden = false; document.body.style.overflow = 'hidden'; modal.onclick = (e) => { if (e.target === modal) closeModal(); }; const f = $('input,select,textarea', modal); if (f) f.focus(); }
function closeModal() { modal.hidden = true; modal.innerHTML = ''; document.body.style.overflow = ''; }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
const confirmBox = (title, text, yes) => new Promise((res) => {
  openModal(`<div class="dialog sm"><div class="dialog-h"><h3>${title}</h3></div><div class="dialog-b"><p>${text}</p></div><div class="dialog-f"><button class="btn ghost" id="cNo">Keep it</button><button class="btn danger" id="cYes">${yes}</button></div></div>`);
  $('#cNo').onclick = () => { closeModal(); res(false); };
  $('#cYes').onclick = () => { closeModal(); res(true); };
  modal.onclick = (e) => { if (e.target === modal) { closeModal(); res(false); } };
});

async function openForm(key, row) {
  const M = MODS[key], edit = !!row, refs = {};
  try { await Promise.all(M.fields.filter((f) => f.ref).map(async (f) => { refs[f.ref] = refs[f.ref] || (await api(`/${f.ref}/options`)); })); } catch (err) { return toast(err.message, 'err'); }
  const field = (f) => {
    let v = row ? row[f.n] : f.def === 'today' ? todayStr() : f.def ?? '';
    if (v == null) v = '';
    if (f.t === 'time') v = String(v).slice(0, 5);
    if (f.t === 'date') v = String(v).slice(0, 10);
    const req = f.req || (f.createReq && !edit);
    let input;
    if (f.t === 'select') {
      const opts = f.ref ? refs[f.ref].map((o) => [o.id, o.label]) : f.opts.map((o) => [o, o]);
      input = `<select name="${f.n}" ${req ? 'required' : ''}><option value="">Select ${esc(f.l.toLowerCase())}</option>${opts.map(([val, lab]) => `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`).join('')}</select>`;
    } else if (f.t === 'textarea') input = `<textarea name="${f.n}" rows="3">${esc(v)}</textarea>`;
    else input = `<input type="${f.t}" name="${f.n}" value="${esc(f.t === 'password' ? '' : v)}" ${req ? 'required' : ''} ${f.step ? `step="${f.step}"` : ''} ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} ${f.list ? `list="dl_${f.n}"` : ''} ${f.t === 'password' ? `autocomplete="new-password" placeholder="${edit ? 'Leave blank to keep current password' : 'At least 6 characters'}" minlength="${edit ? 0 : 6}"` : ''}>${f.list ? `<datalist id="dl_${f.n}">${f.list.map((o) => `<option value="${esc(o)}">`).join('')}</datalist>` : ''}`;
    return `<label class="fld ${f.full ? 'full' : ''}"><span>${f.l}${req ? ' <i>*</i>' : ''}</span>${input}</label>`;
  };
  openModal(`<form class="dialog" id="kForm"><div class="dialog-h"><h3>${edit ? 'Edit' : 'Add'} ${M.one.toLowerCase()}</h3><button type="button" class="act" id="xBtn" aria-label="Close">${ic('x', 18)}</button></div>
    <div class="dialog-b"><div class="form-grid">${M.fields.map(field).join('')}</div><div class="form-err" id="formErr" style="margin-top:14px"></div></div>
    <div class="dialog-f"><button type="button" class="btn ghost" id="cancelBtn">Cancel</button><button class="btn primary" id="saveBtn" type="submit">${edit ? 'Save changes' : 'Add ' + M.one.toLowerCase()}</button></div></form>`);
  $('#xBtn').onclick = $('#cancelBtn').onclick = closeModal;
  $('#kForm').onsubmit = async (e) => {
    e.preventDefault();
    const btn = $('#saveBtn'); btn.disabled = true; $('#formErr').textContent = '';
    try {
      await api(`/${key}${edit ? '/' + row.id : ''}`, { method: edit ? 'PUT' : 'POST', body: Object.fromEntries(new FormData(e.target)) });
      closeModal(); toast(`${M.one} ${edit ? 'updated' : 'added'}`); refreshBell();
      if (S.key === key) loadRows(); else if (location.hash === '#/dashboard' || location.hash === '#/reports') route();
    } catch (err) { $('#formErr').textContent = err.message; btn.disabled = false; }
  };
}

/* ---------- Start ---------- */
if (token && me) showApp();
