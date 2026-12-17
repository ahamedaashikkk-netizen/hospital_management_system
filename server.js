require('dotenv').config();
const express = require('express');
const path = require('path');
const crypto = require('crypto');
const mysql = require('mysql2/promise');
const { hash, verify } = require('./lib/auth');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/vendor/chart.js', express.static(path.join(__dirname, 'node_modules/chart.js/dist/chart.umd.js')));

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'kiotcare',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  decimalNumbers: true,
});

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch((e) => {
  console.error(e.message);
  let msg = e.sqlMessage || e.message;
  let code = 500;
  if (e.code === 'ER_DUP_ENTRY') { msg = 'This value already exists. Use a different one.'; code = 409; }
  if (e.code === 'ER_NO_SUCH_TABLE') msg = 'Database tables not found. Run: npm run setup';
  res.status(code).json({ error: msg });
});

const pad = (n) => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const monthKeys = (n) => {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
    out.push({ key: `${d.getFullYear()}-${pad(d.getMonth() + 1)}`, label: d.toLocaleString('en', { month: 'short' }) });
  }
  return out;
};
const fillMonths = (n, rows, field = 'total') => {
  const map = Object.fromEntries(rows.map((r) => [r.m, Number(r[field])]));
  return monthKeys(n).map((m) => ({ label: m.label, value: map[m.key] || 0 }));
};
const q = async (sql, p = []) => (await pool.query(sql, p))[0];

/* ---------- Auth ---------- */
const sessions = new Map();

app.post('/api/auth/login', wrap(async (req, res) => {
  const { email, password } = req.body || {};
  const [u] = await q('SELECT * FROM users WHERE email=?', [String(email || '').trim()]);
  if (!u || u.status !== 'Active' || !verify(String(password || ''), u.password)) {
    return res.status(401).json({ error: 'Wrong email or password.' });
  }
  const token = crypto.randomBytes(32).toString('hex');
  const user = { id: u.id, name: u.name, email: u.email, role: u.role };
  sessions.set(token, user);
  await pool.query('UPDATE users SET last_login=NOW() WHERE id=?', [u.id]);
  res.json({ token, user });
}));

app.post('/api/auth/register', wrap(async (req, res) => {
  const name = String((req.body || {}).name || '').trim();
  const email = String((req.body || {}).email || '').trim().toLowerCase();
  const password = String((req.body || {}).password || '');
  if (name.length < 2) return res.status(400).json({ error: 'Please enter your full name.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email.' });
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  const [dup] = await q('SELECT id FROM users WHERE email=?', [email]);
  if (dup) return res.status(409).json({ error: 'This email is already registered. Please sign in.' });
  const [r] = await pool.query("INSERT INTO users (name,email,password,role,status,last_login) VALUES (?,?,?,'Receptionist','Active',NOW())", [name, email, hash(password)]);
  const token = crypto.randomBytes(32).toString('hex');
  const user = { id: r.insertId, name, email, role: 'Receptionist' };
  sessions.set(token, user);
  logAct(`New staff account created: ${name}`, 'user');
  res.status(201).json({ token, user });
}));

app.use('/api', (req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const user = sessions.get(token);
  if (!user) return res.status(401).json({ error: 'Please sign in again.' });
  req.user = user;
  next();
});

app.post('/api/auth/logout', (req, res) => {
  sessions.delete((req.headers.authorization || '').replace('Bearer ', ''));
  res.json({ ok: true });
});

/* ---------- Module definitions ---------- */
const NAME_OPT = (t, extra = '') => `SELECT id, ${extra || 'name'} AS label FROM ${t} ORDER BY name`;
const M = {
  patients: {
    table: 'patients', alias: 'p', singular: 'patient',
    select: 'SELECT p.* FROM patients p',
    fields: ['name', 'age', 'gender', 'blood_group', 'phone', 'email', 'address', 'status', 'registered_on'],
    required: ['name'], today: ['registered_on'], search: ['p.name', 'p.phone', 'p.email'], order: 'p.id DESC',
    options: NAME_OPT('patients', "CONCAT(name,' (#',id,')')"),
  },
  doctors: {
    table: 'doctors', alias: 'd', singular: 'doctor',
    select: 'SELECT d.*, dep.name AS department FROM doctors d LEFT JOIN departments dep ON dep.id=d.department_id',
    fields: ['name', 'specialty', 'department_id', 'phone', 'email', 'experience_years', 'fee', 'rating', 'status'],
    required: ['name'], search: ['d.name', 'd.specialty', 'dep.name'], order: 'd.id DESC',
    options: NAME_OPT('doctors', "CONCAT(name,' - ',IFNULL(specialty,''))"),
  },
  departments: {
    table: 'departments', alias: 'dep', singular: 'department',
    select: 'SELECT dep.*, (SELECT COUNT(*) FROM doctors x WHERE x.department_id=dep.id) AS doctors FROM departments dep',
    fields: ['name', 'head', 'location', 'phone', 'description'],
    required: ['name'], search: ['dep.name', 'dep.head'], order: 'dep.name',
    options: NAME_OPT('departments'),
  },
  appointments: {
    table: 'appointments', alias: 'a', singular: 'appointment',
    select: `SELECT a.*, p.name AS patient, d.name AS doctor, d.specialty FROM appointments a
      LEFT JOIN patients p ON p.id=a.patient_id LEFT JOIN doctors d ON d.id=a.doctor_id`,
    fields: ['patient_id', 'doctor_id', 'appt_date', 'appt_time', 'reason', 'status'],
    required: ['patient_id', 'doctor_id', 'appt_date', 'appt_time'], search: ['p.name', 'd.name', 'a.reason'],
    order: 'a.appt_date DESC, a.appt_time DESC',
  },
  records: {
    table: 'medical_records', alias: 'm', singular: 'medical record',
    select: `SELECT m.*, p.name AS patient, d.name AS doctor FROM medical_records m
      LEFT JOIN patients p ON p.id=m.patient_id LEFT JOIN doctors d ON d.id=m.doctor_id`,
    fields: ['patient_id', 'doctor_id', 'diagnosis', 'treatment', 'notes', 'record_date'],
    required: ['patient_id', 'diagnosis'], today: ['record_date'], search: ['p.name', 'm.diagnosis', 'd.name'], order: 'm.record_date DESC, m.id DESC',
  },
  prescriptions: {
    table: 'prescriptions', alias: 'rx', singular: 'prescription',
    select: `SELECT rx.*, p.name AS patient, d.name AS doctor, md.name AS medicine FROM prescriptions rx
      LEFT JOIN patients p ON p.id=rx.patient_id LEFT JOIN doctors d ON d.id=rx.doctor_id LEFT JOIN medicines md ON md.id=rx.medicine_id`,
    fields: ['patient_id', 'doctor_id', 'medicine_id', 'dosage', 'duration', 'notes', 'prescribed_on'],
    required: ['patient_id', 'medicine_id'], today: ['prescribed_on'], search: ['p.name', 'd.name', 'md.name'], order: 'rx.prescribed_on DESC, rx.id DESC',
  },
  medicines: {
    table: 'medicines', alias: 'm', singular: 'medicine',
    select: 'SELECT m.* FROM medicines m',
    fields: ['name', 'category', 'price', 'stock', 'unit', 'expiry_date'],
    required: ['name'], search: ['m.name', 'm.category'], order: 'm.name',
    options: NAME_OPT('medicines'),
  },
  billing: {
    table: 'bills', alias: 'b', singular: 'bill',
    select: `SELECT b.*, p.name AS patient,
      IFNULL((SELECT SUM(x.amount) FROM payments x WHERE x.bill_id=b.id),0) AS paid,
      CASE WHEN b.status<>'Paid' AND b.due_date<CURDATE() THEN 'Overdue' ELSE b.status END AS display_status
      FROM bills b LEFT JOIN patients p ON p.id=b.patient_id`,
    fields: ['patient_id', 'description', 'amount', 'bill_date', 'due_date'],
    required: ['patient_id', 'amount'], today: ['bill_date'], search: ['p.name', 'b.description'], order: 'b.id DESC',
    options: `SELECT b.id, CONCAT('INV-',LPAD(b.id,4,'0'),' - ',p.name,' - ₹',FORMAT(b.amount,0)) AS label
      FROM bills b JOIN patients p ON p.id=b.patient_id ORDER BY b.id DESC`,
  },
  payments: {
    table: 'payments', alias: 'pay', singular: 'payment',
    select: `SELECT pay.*, p.name AS patient, b.amount AS bill_amount FROM payments pay
      LEFT JOIN bills b ON b.id=pay.bill_id LEFT JOIN patients p ON p.id=b.patient_id`,
    fields: ['bill_id', 'amount', 'method', 'paid_on', 'reference'],
    required: ['bill_id', 'amount'], today: ['paid_on'], search: ['p.name', 'pay.reference', 'pay.method'], order: 'pay.id DESC',
  },
  labtests: {
    table: 'lab_tests', alias: 'l', singular: 'lab test',
    select: `SELECT l.*, p.name AS patient, d.name AS doctor FROM lab_tests l
      LEFT JOIN patients p ON p.id=l.patient_id LEFT JOIN doctors d ON d.id=l.doctor_id`,
    fields: ['patient_id', 'doctor_id', 'test_name', 'price', 'status', 'result', 'test_date'],
    required: ['patient_id', 'test_name'], today: ['test_date'], search: ['p.name', 'l.test_name', 'd.name'], order: 'l.test_date DESC, l.id DESC',
  },
  users: {
    table: 'users', alias: 'u', singular: 'user', adminOnly: true,
    select: 'SELECT u.id,u.name,u.email,u.role,u.status,u.last_login FROM users u',
    fields: ['name', 'email', 'role', 'status'], required: ['name', 'email'],
    search: ['u.name', 'u.email', 'u.role'], order: 'u.id DESC',
  },
};

const logAct = (text, type) => pool.query('INSERT INTO activities (text,type) VALUES (?,?)', [text.slice(0, 250), type]).catch(() => {});

async function syncBill(id) {
  if (!id) return;
  const [b] = await q('SELECT amount FROM bills WHERE id=?', [id]);
  if (!b) return;
  const [s] = await q('SELECT IFNULL(SUM(amount),0) t FROM payments WHERE bill_id=?', [id]);
  const st = s.t >= b.amount ? 'Paid' : s.t > 0 ? 'Partial' : 'Pending';
  await pool.query('UPDATE bills SET status=? WHERE id=?', [st, id]);
}

/* ---------- Notifications ---------- */
async function notifications() {
  const out = [];
  const low = await q('SELECT name,stock FROM medicines WHERE stock<=20 ORDER BY stock LIMIT 3');
  if (low.length) out.push({ type: 'bad', title: 'Low medicine stock', text: low.map((m) => `${m.name} (${m.stock})`).join(', '), link: '#/medicines' });
  const [od] = await q(`SELECT COUNT(*) c FROM bills WHERE status<>'Paid' AND due_date<CURDATE()`);
  if (od.c) out.push({ type: 'warn', title: `${od.c} overdue invoices`, text: 'Payments are past the due date. Follow up with patients.', link: '#/billing' });
  const [lab] = await q(`SELECT COUNT(*) c FROM lab_tests WHERE status IN ('Pending','In Progress')`);
  if (lab.c) out.push({ type: 'info', title: `${lab.c} lab tests waiting`, text: 'Results are pending or in progress.', link: '#/labtests' });
  const [ex] = await q('SELECT COUNT(*) c FROM medicines WHERE expiry_date<=DATE_ADD(CURDATE(),INTERVAL 60 DAY)');
  if (ex.c) out.push({ type: 'warn', title: `${ex.c} medicines expire soon`, text: 'Check stock expiring in the next 60 days.', link: '#/medicines' });
  const [ap] = await q(`SELECT COUNT(*) c FROM appointments WHERE appt_date=CURDATE() AND status IN ('Scheduled','Confirmed')`);
  if (ap.c) out.push({ type: 'info', title: `${ap.c} appointments left today`, text: 'Scheduled or confirmed visits for today.', link: '#/appointments' });
  return out;
}
app.get('/api/notifications', wrap(async (req, res) => res.json(await notifications())));

/* ---------- Dashboard ---------- */
app.get('/api/dashboard', wrap(async (req, res) => {
  const [k] = await q(`SELECT
    (SELECT COUNT(*) FROM patients) patients,
    (SELECT COUNT(*) FROM patients WHERE DATE_FORMAT(registered_on,'%Y-%m')=DATE_FORMAT(CURDATE(),'%Y-%m')) patients_new,
    (SELECT COUNT(*) FROM patients WHERE DATE_FORMAT(registered_on,'%Y-%m')=DATE_FORMAT(DATE_SUB(CURDATE(),INTERVAL 1 MONTH),'%Y-%m')) patients_prev,
    (SELECT COUNT(*) FROM doctors WHERE status='Active') doctors,
    (SELECT COUNT(*) FROM doctors) doctors_total,
    (SELECT COUNT(*) FROM appointments WHERE appt_date=CURDATE()) appts_today,
    (SELECT COUNT(*) FROM appointments WHERE appt_date=CURDATE() AND status='Completed') appts_done,
    (SELECT IFNULL(SUM(amount),0) FROM payments WHERE DATE_FORMAT(paid_on,'%Y-%m')=DATE_FORMAT(CURDATE(),'%Y-%m')) revenue,
    (SELECT IFNULL(SUM(amount),0) FROM payments WHERE DATE_FORMAT(paid_on,'%Y-%m')=DATE_FORMAT(DATE_SUB(CURDATE(),INTERVAL 1 MONTH),'%Y-%m')) revenue_prev,
    (SELECT COUNT(*) FROM patients WHERE status='Admitted') admitted`);

  const start = `DATE_SUB(DATE_FORMAT(CURDATE(),'%Y-%m-01'),INTERVAL 5 MONTH)`;
  const [rev, billed, newPat, apptM] = await Promise.all([
    q(`SELECT DATE_FORMAT(paid_on,'%Y-%m') m, SUM(amount) total FROM payments WHERE paid_on>=${start} GROUP BY m`),
    q(`SELECT DATE_FORMAT(bill_date,'%Y-%m') m, SUM(amount) total FROM bills WHERE bill_date>=${start} GROUP BY m`),
    q(`SELECT DATE_FORMAT(registered_on,'%Y-%m') m, COUNT(*) total FROM patients WHERE registered_on>=${start} GROUP BY m`),
    q(`SELECT DATE_FORMAT(appt_date,'%Y-%m') m, COUNT(*) total FROM appointments WHERE appt_date>=${start} GROUP BY m`),
  ]);
  const [apptStatus, upcoming, recentPatients, doctors, activities, bill] = await Promise.all([
    q('SELECT status label, COUNT(*) value FROM appointments GROUP BY status'),
    q(`SELECT a.id,a.appt_date,a.appt_time,a.reason,a.status,p.name patient,d.name doctor,d.specialty FROM appointments a
       LEFT JOIN patients p ON p.id=a.patient_id LEFT JOIN doctors d ON d.id=a.doctor_id
       WHERE a.appt_date>=CURDATE() ORDER BY a.appt_date,a.appt_time LIMIT 8`),
    q('SELECT id,name,age,gender,status,registered_on FROM patients ORDER BY id DESC LIMIT 6'),
    q(`SELECT d.id,d.name,d.specialty,d.rating,COUNT(a.id) total,IFNULL(SUM(a.status='Completed'),0) completed
       FROM doctors d LEFT JOIN appointments a ON a.doctor_id=d.id WHERE d.status='Active' GROUP BY d.id ORDER BY completed DESC LIMIT 5`),
    q('SELECT id,text,type,created_at FROM activities ORDER BY id DESC LIMIT 8'),
    q(`SELECT (SELECT IFNULL(SUM(amount),0) FROM bills) billed, (SELECT IFNULL(SUM(amount),0) FROM payments) collected,
       (SELECT COUNT(*) FROM bills WHERE status='Paid') paid_n, (SELECT COUNT(*) FROM bills WHERE status IN ('Pending','Partial') AND due_date>=CURDATE()) pending_n,
       (SELECT COUNT(*) FROM bills WHERE status<>'Paid' AND due_date<CURDATE()) overdue_n`),
  ]);
  res.json({
    kpi: k,
    revenue: fillMonths(6, rev), billed: fillMonths(6, billed),
    newPatients: fillMonths(6, newPat), apptMonthly: fillMonths(6, apptM),
    apptStatus, upcoming, recentPatients, doctors, activities, billing: bill[0],
    notifications: await notifications(),
  });
}));

/* ---------- Reports ---------- */
app.get('/api/reports', wrap(async (req, res) => {
  const start = `DATE_SUB(DATE_FORMAT(CURDATE(),'%Y-%m-01'),INTERVAL 11 MONTH)`;
  const [rev, billed] = await Promise.all([
    q(`SELECT DATE_FORMAT(paid_on,'%Y-%m') m, SUM(amount) total FROM payments WHERE paid_on>=${start} GROUP BY m`),
    q(`SELECT DATE_FORMAT(bill_date,'%Y-%m') m, SUM(amount) total FROM bills WHERE bill_date>=${start} GROUP BY m`),
  ]);
  const [methods, gender, labs, topDoctors, lowStock, totals, deptLoad] = await Promise.all([
    q('SELECT method label, SUM(amount) value FROM payments GROUP BY method ORDER BY value DESC'),
    q('SELECT gender label, COUNT(*) value FROM patients GROUP BY gender'),
    q('SELECT status label, COUNT(*) value FROM lab_tests GROUP BY status'),
    q(`SELECT d.name,d.specialty,COUNT(a.id) appointments,IFNULL(SUM(a.status='Completed'),0) completed,
       IFNULL(SUM(CASE WHEN a.status='Completed' THEN d.fee ELSE 0 END),0) earned
       FROM doctors d LEFT JOIN appointments a ON a.doctor_id=d.id GROUP BY d.id ORDER BY completed DESC LIMIT 8`),
    q(`SELECT name,stock,unit,expiry_date FROM medicines WHERE stock<=20 OR expiry_date<=DATE_ADD(CURDATE(),INTERVAL 60 DAY) ORDER BY stock LIMIT 10`),
    q(`SELECT (SELECT COUNT(*) FROM patients) patients,(SELECT COUNT(*) FROM doctors) doctors,
       (SELECT IFNULL(SUM(amount),0) FROM bills) billed,(SELECT IFNULL(SUM(amount),0) FROM payments) collected,
       (SELECT COUNT(*) FROM appointments) appointments`),
    q(`SELECT dep.name label, COUNT(a.id) value FROM departments dep LEFT JOIN doctors d ON d.department_id=dep.id
       LEFT JOIN appointments a ON a.doctor_id=d.id GROUP BY dep.id ORDER BY value DESC LIMIT 8`),
  ]);
  res.json({ revenue: fillMonths(12, rev), billed: fillMonths(12, billed), methods, gender, labs, topDoctors, lowStock, totals: totals[0], deptLoad });
}));

/* ---------- Generic CRUD ---------- */
const cfgOf = (req, res) => {
  const cfg = M[req.params.module];
  if (!cfg) { res.status(404).json({ error: 'Unknown module' }); return null; }
  if (cfg.adminOnly && req.user.role !== 'Admin') { res.status(403).json({ error: 'Only admins can manage users.' }); return null; }
  return cfg;
};

function readBody(cfg, body) {
  const data = {};
  for (const f of cfg.fields) if (body[f] !== undefined) data[f] = body[f] === '' || body[f] === null ? null : body[f];
  if (cfg.table === 'users' && body.password) data.password = hash(String(body.password));
  return data;
}

app.get('/api/:module/options', wrap(async (req, res) => {
  const cfg = cfgOf(req, res); if (!cfg) return;
  res.json(cfg.options ? await q(cfg.options) : []);
}));

app.get('/api/:module', wrap(async (req, res) => {
  const cfg = cfgOf(req, res); if (!cfg) return;
  const term = String(req.query.q || '').trim();
  const params = [];
  let where = '';
  if (term && cfg.search) {
    where = ' WHERE (' + cfg.search.map((c) => `${c} LIKE ?`).join(' OR ') + ')';
    cfg.search.forEach(() => params.push(`%${term}%`));
  }
  res.json(await q(`${cfg.select}${where} ORDER BY ${cfg.order} LIMIT 1000`, params));
}));

app.get('/api/:module/:id', wrap(async (req, res) => {
  const cfg = cfgOf(req, res); if (!cfg) return;
  const [row] = await q(`${cfg.select} WHERE ${cfg.alias}.id=?`, [req.params.id]);
  row ? res.json(row) : res.status(404).json({ error: 'Record not found' });
}));

app.post('/api/:module', wrap(async (req, res) => {
  const cfg = cfgOf(req, res); if (!cfg) return;
  const data = readBody(cfg, req.body || {});
  (cfg.today || []).forEach((f) => { if (data[f] == null) data[f] = today(); });
  for (const r of cfg.required) if (data[r] == null) return res.status(400).json({ error: `${r.replace(/_id$/, '').replace(/_/g, ' ')} is required.` });
  if (cfg.table === 'users' && !data.password) return res.status(400).json({ error: 'Password is required.' });
  const [r] = await pool.query(`INSERT INTO ${cfg.table} SET ?`, [data]);
  if (cfg.table === 'payments') await syncBill(data.bill_id);
  logAct(`New ${cfg.singular} added${data.name ? ': ' + data.name : ''} by ${req.user.name}`, req.params.module);
  res.status(201).json({ id: r.insertId });
}));

app.put('/api/:module/:id', wrap(async (req, res) => {
  const cfg = cfgOf(req, res); if (!cfg) return;
  const data = readBody(cfg, req.body || {});
  for (const r of cfg.required) if (r in data && data[r] == null) return res.status(400).json({ error: `${r.replace(/_id$/, '').replace(/_/g, ' ')} is required.` });
  let oldBill = null;
  if (cfg.table === 'payments') oldBill = (await q('SELECT bill_id FROM payments WHERE id=?', [req.params.id]))[0]?.bill_id;
  if (Object.keys(data).length) await pool.query(`UPDATE ${cfg.table} SET ? WHERE id=?`, [data, req.params.id]);
  if (cfg.table === 'payments') { await syncBill(oldBill); await syncBill(data.bill_id); }
  if (cfg.table === 'bills') await syncBill(req.params.id);
  logAct(`${cfg.singular[0].toUpperCase() + cfg.singular.slice(1)} #${req.params.id} updated by ${req.user.name}`, req.params.module);
  res.json({ ok: true });
}));

app.delete('/api/:module/:id', wrap(async (req, res) => {
  const cfg = cfgOf(req, res); if (!cfg) return;
  if (cfg.table === 'users' && Number(req.params.id) === req.user.id) return res.status(400).json({ error: 'You cannot delete your own account.' });
  let billId = null;
  if (cfg.table === 'payments') billId = (await q('SELECT bill_id FROM payments WHERE id=?', [req.params.id]))[0]?.bill_id;
  await pool.query(`DELETE FROM ${cfg.table} WHERE id=?`, [req.params.id]);
  if (billId) await syncBill(billId);
  logAct(`${cfg.singular[0].toUpperCase() + cfg.singular.slice(1)} #${req.params.id} removed by ${req.user.name}`, req.params.module);
  res.json({ ok: true });
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

const PORT = process.env.PORT || 3000;
pool.query('SELECT 1').then(() => {
  app.listen(PORT, () => console.log(`\nKIOTCARE is running at http://localhost:${PORT}\n`));
}).catch((e) => {
  console.error('\nCannot connect to MySQL:', e.code || e.message);
  console.error('Fix: start MySQL and check DB_USER, DB_PASSWORD, DB_NAME in .env\n');
  process.exit(1);
});
