import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import path from 'node:path';
import dns from 'node:dns';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';

const app = express();
const port = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.use(express.json({ limit: '25mb' }));

const stateSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, immutable: true },
  recordType: { type: String, required: true, index: true },
  recordId: { type: String },
}, { timestamps: true, strict: false, minimize: false, collection: 'Ali Mohamed' });

const revisionSchema = new mongoose.Schema({
  stateKey: { type: String, required: true, index: true },
  version: { type: Number, required: true },
  data: { type: mongoose.Schema.Types.Mixed, required: true },
}, { timestamps: true, strict: true, minimize: false });

revisionSchema.index({ stateKey: 1, version: 1 }, { unique: true });

// Exact Atlas destination: Cluster0 -> FINE_MPA -> Ali Mohamed
const AppState = mongoose.model('AppState', stateSchema, 'Ali Mohamed');
const StateRevision = mongoose.model('StateRevision', revisionSchema);
const writeOptions = { writeConcern: { w: 'majority', j: true } };

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, lowercase: true },
  email: { type: String, unique: true, sparse: true, trim: true, lowercase: true },
  displayName: { type: String, required: true, trim: true },
  role: { type: String, required: true, default: 'HSE_OFFICER' },
  isActive: { type: Boolean, required: true, default: true },
  permissions: {
    canEdit: { type: Boolean, default: false },
    manageViolations: { type: Boolean, default: false },
    manageWarnings: { type: Boolean, default: false },
    manageFines: { type: Boolean, default: false },
    managePayments: { type: Boolean, default: false },
    manageEvidence: { type: Boolean, default: false },
    viewReports: { type: Boolean, default: true },
    manageSettings: { type: Boolean, default: false },
    manageUsers: { type: Boolean, default: false },
  },
  passwordHash: { type: String, required: true },
  passwordSalt: { type: String, required: true },
  resetCodeHash: String,
  resetCodeExpiresAt: Date,
}, { timestamps: true, collection: 'users' });

const sessionSchema = new mongoose.Schema({
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { timestamps: true, collection: 'sessions' });

const AppUser = mongoose.model('AppUser', userSchema);
const AppSession = mongoose.model('AppSession', sessionSchema);
const hashToken = value => crypto.createHash('sha256').update(value).digest('hex');
const hashPassword = (password, salt) => crypto.scryptSync(password, salt, 64).toString('hex');
const permissionKeys = ['canEdit', 'manageViolations', 'manageWarnings', 'manageFines', 'managePayments', 'manageEvidence', 'viewReports', 'manageSettings', 'manageUsers'];
const administratorPermissions = Object.fromEntries(permissionKeys.map(key => [key, true]));
const officerPermissions = {
  canEdit: true,
  manageViolations: true,
  manageWarnings: true,
  manageFines: false,
  managePayments: false,
  manageEvidence: true,
  viewReports: true,
  manageSettings: false,
  manageUsers: false,
};
const safeUser = user => ({
  id: String(user._id), username: user.username, email: user.email || '', displayName: user.displayName,
  role: user.role, isActive: user.isActive !== false,
  permissions: user.role === 'ADMINISTRATOR' ? administratorPermissions : Object.fromEntries(permissionKeys.map(key => [key, Boolean(user.permissions?.[key])])),
  createdAt: user.createdAt,
});

async function createSession(user) {
  const token = crypto.randomBytes(32).toString('hex');
  await AppSession.create({ tokenHash: hashToken(token), userId: user._id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });
  return token;
}

async function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    if (!token) return res.status(401).json({ error: 'Login is required.' });
    const session = await AppSession.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } }).lean();
    if (!session) return res.status(401).json({ error: 'Session expired. Please log in again.' });
    const user = await AppUser.findById(session.userId).lean();
    if (!user) return res.status(401).json({ error: 'Account no longer exists.' });
    if (user.isActive === false) return res.status(403).json({ error: 'Your account is waiting for Port Administrator approval. You can log in after it is accepted.' });
    req.authUser = user;
    next();
  } catch (error) { next(error); }
}

function requireAdministrator(req, res, next) {
  if (req.authUser?.role !== 'ADMINISTRATOR') return res.status(403).json({ error: 'Only a Port Administrator can manage users and permissions.' });
  next();
}

function normalizeMongoUri(rawUri, databaseName) {
  const uri = rawUri?.trim();
  if (!uri) return null;

  // Preserve credentials and cluster host, while fixing malformed database/query paths.
  // Example result: mongodb+srv://user:password@cluster/FINE_MPA?retryWrites=true&w=majority
  const parts = uri.match(/^(mongodb(?:\+srv)?:\/\/)([^@/]+)@([^/?]+)/i);
  if (!parts) throw new Error('MONGODB_URI format is invalid. Use the Atlas Drivers connection string.');
  const separator = parts[2].indexOf(':');
  if (separator < 1) throw new Error('MONGODB_URI must include the Atlas database username and password.');
  const cleanCredential = value => {
    let decoded = value;
    try { decoded = decodeURIComponent(value); } catch { /* encode the original safely */ }
    if (decoded.startsWith('<') && decoded.endsWith('>')) decoded = decoded.slice(1, -1);
    return encodeURIComponent(decoded);
  };
  const username = cleanCredential(parts[2].slice(0, separator));
  const password = cleanCredential(parts[2].slice(separator + 1));
  const authority = `${parts[1]}${username}:${password}@${parts[3]}`;
  return `${authority}/${encodeURIComponent(databaseName)}?retryWrites=true&w=majority`;
}

app.post('/api/auth/signup', async (req, res, next) => {
  try {
    const username = String(req.body?.username || '').trim().toLowerCase();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const displayName = String(req.body?.displayName || '').trim();
    const password = String(req.body?.password || '');
    if (!/^[\p{L}\p{N}_. -]{3,50}$/u.test(username)) return res.status(400).json({ error: 'Username must be 3-50 letters or numbers. Spaces, dots, dashes, and underscores are allowed.' });
    if (!displayName || displayName.length > 80) return res.status(400).json({ error: 'Enter your full name.' });
    if (email && !/^[^\s@]+@gmail\.com$/i.test(email)) return res.status(400).json({ error: 'Use a valid Gmail address or leave Gmail empty.' });
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return res.status(400).json({ error: 'Password must have at least 8 characters, including a letter and number.' });
    const duplicate = await AppUser.findOne({ $or: [{ username }, ...(email ? [{ email }] : [])] }).lean();
    if (duplicate) return res.status(409).json({ error: duplicate.username === username ? 'Username already exists.' : 'Gmail already has an account.' });
    const role = await AppUser.exists({}) ? 'HSE_OFFICER' : 'ADMINISTRATOR';
    const isActive = true;
    const passwordSalt = crypto.randomBytes(16).toString('hex');
    const permissions = role === 'ADMINISTRATOR' ? administratorPermissions : officerPermissions;
    const user = await AppUser.create({ username, email: email || undefined, displayName, role, isActive, permissions, passwordSalt, passwordHash: hashPassword(password, passwordSalt) });
    const notification = {
      key: `notifications:USER-${user._id}`, recordType: 'notifications', recordId: `USER-${user._id}`,
      id: `USER-${user._id}`, title: 'New User Registration',
      message: `${displayName} registered username @${username}${email ? ` using ${email}` : ''}.`,
      type: 'info', timestamp: new Date().toISOString(), read: false,
    };
    await AppState.updateOne({ key: notification.key }, { $set: notification }, { upsert: true, ...writeOptions });
    const token = await createSession(user);
    res.status(201).json({ pending: false, token, user: safeUser(user) });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ error: 'Username or Gmail already exists.' });
    next(error);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const identifier = String(req.body?.identifier || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const user = await AppUser.findOne({ $or: [{ username: identifier }, { email: identifier }] });
    const valid = user && crypto.timingSafeEqual(Buffer.from(user.passwordHash, 'hex'), Buffer.from(hashPassword(password, user.passwordSalt), 'hex'));
    if (!valid) return res.status(401).json({ error: 'Username/Gmail or password is incorrect.' });
    if (user.isActive === false) return res.status(403).json({ error: 'Your account has been disabled. Contact the Port Administrator.' });
    const token = await createSession(user);
    res.json({ token, user: safeUser(user) });
  } catch (error) { next(error); }
});

app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: safeUser(req.authUser) }));

app.get('/api/users', requireAuth, requireAdministrator, async (_req, res, next) => {
  try {
    const users = await AppUser.find({}).sort({ createdAt: -1 }).lean();
    res.json({ users: users.map(safeUser) });
  } catch (error) { next(error); }
});

app.get('/api/users/pending-count', requireAuth, requireAdministrator, async (_req, res, next) => {
  try {
    const count = await AppUser.countDocuments({ isActive: false });
    res.json({ count });
  } catch (error) { next(error); }
});

app.patch('/api/users/:id', requireAuth, requireAdministrator, async (req, res, next) => {
  try {
    const allowedRoles = ['HSE_OFFICER', 'HSE_MANAGER', 'ADMINISTRATOR'];
    const role = String(req.body?.role || '');
    if (!allowedRoles.includes(role)) return res.status(400).json({ error: 'Select a valid user role.' });
    const target = await AppUser.findById(req.params.id);
    if (!target) return res.status(404).json({ error: 'User was not found.' });
    if (String(target._id) === String(req.authUser._id) && req.body?.isActive === false) return res.status(400).json({ error: 'You cannot disable your own administrator account.' });
    const supplied = req.body?.permissions || {};
    target.role = role;
    target.isActive = req.body?.isActive !== false;
    target.permissions = role === 'ADMINISTRATOR'
      ? administratorPermissions
      : Object.fromEntries(permissionKeys.map(key => [key, Boolean(supplied[key])]));
    await target.save();
    if (!target.isActive) await AppSession.deleteMany({ userId: target._id });
    res.json({ user: safeUser(target) });
  } catch (error) { next(error); }
});

app.post('/api/auth/logout', requireAuth, async (req, res, next) => {
  try {
    const token = req.headers.authorization.replace(/^Bearer\s+/i, '');
    await AppSession.deleteOne({ tokenHash: hashToken(token) });
    res.json({ ok: true });
  } catch (error) { next(error); }
});

app.post('/api/auth/forgot-password', async (req, res, next) => {
  try {
    const identifier = String(req.body?.identifier || '').trim().toLowerCase();
    if (!identifier) return res.status(400).json({ error: 'Enter your Gmail or username.' });
    const user = await AppUser.findOne({ $or: [{ email: identifier }, { username: identifier }] });
    if (!user) return res.status(404).json({ error: 'No account was found with that Gmail or username.' });
    if (!user.email) return res.status(400).json({ error: 'This username has no Gmail for password recovery. Contact the administrator.' });
    const code = String(crypto.randomInt(100000, 1000000));
    user.resetCodeHash = hashToken(code);
    user.resetCodeExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    let delivered = false;
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true', auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await transporter.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: user.email, subject: 'PortSafe password reset', text: `Your username is ${user.username}. Your password reset code is ${code}. It expires in 15 minutes.` });
      delivered = true;
    }
    res.json({ ok: true, message: delivered ? 'Reset code and username sent to your Gmail.' : 'Email is not configured. Development reset code is shown below.', ...(!isProduction && !delivered ? { developmentCode: code, username: user.username } : {}) });
  } catch (error) { next(error); }
});

app.post('/api/auth/reset-password', async (req, res, next) => {
  try {
    const identifier = String(req.body?.identifier || '').trim().toLowerCase();
    const code = String(req.body?.code || '').trim();
    const password = String(req.body?.password || '');
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return res.status(400).json({ error: 'Password must have at least 8 characters, including a letter and number.' });
    if (!identifier || !/^\d{6}$/.test(code)) return res.status(400).json({ error: 'Enter your Gmail/username and the valid 6-digit code.' });
    const user = await AppUser.findOne({ $and: [{ $or: [{ email: identifier }, { username: identifier }] }, { resetCodeHash: hashToken(code) }, { resetCodeExpiresAt: { $gt: new Date() } }] });
    if (!user) return res.status(400).json({ error: 'Reset code is invalid or expired.' });
    user.passwordSalt = crypto.randomBytes(16).toString('hex');
    user.passwordHash = hashPassword(password, user.passwordSalt);
    user.resetCodeHash = undefined;
    user.resetCodeExpiresAt = undefined;
    await user.save();
    await AppSession.deleteMany({ userId: user._id });
    res.json({ ok: true, username: user.username });
  } catch (error) { next(error); }
});

app.get('/api/health', (_req, res) => {
  res.status(mongoose.connection.readyState === 1 ? 200 : 503).json({
    ok: mongoose.connection.readyState === 1,
    database: mongoose.connection.name || null,
  });
});

app.get('/api/state', requireAuth, async (_req, res, next) => {
  try {
    const records = await AppState.find({}).lean();
    if (!records.length) return res.json(null);

    // Backward-compatible first load for the previous single nested snapshot.
    const legacy = records.find(record => record.key === 'port-system' && record.data);
    if (legacy) return res.json({ version: legacy.version || 1, data: legacy.data, updatedAt: legacy.updatedAt });

    const arrayTypes = ['violations', 'warnings', 'fines', 'payments', 'appeals', 'evidenceFiles', 'auditLogs', 'notifications'];
    const data = Object.fromEntries(arrayTypes.map(type => [type, []]));
    for (const record of records) {
      const { _id, __v, key, recordType, recordId, createdAt, updatedAt, ...readableData } = record;
      if (arrayTypes.includes(recordType)) data[recordType].push(readableData);
      else if (recordType === 'fineSettings' || recordType === 'speedRules') data[recordType] = readableData;
    }
    res.json({ version: records.length, data, updatedAt: records[0]?.updatedAt });
  } catch (error) { next(error); }
});

app.put('/api/state', requireAuth, async (req, res, next) => {
  try {
    if (req.authUser.role !== 'ADMINISTRATOR' && !req.authUser.permissions?.canEdit) {
      return res.status(403).json({ error: 'You do not have permission to change system records.' });
    }
    if (!req.body || typeof req.body.data !== 'object' || Array.isArray(req.body.data)) {
      return res.status(400).json({ error: 'Invalid application state.' });
    }

    const latestRevision = await StateRevision.findOne({ stateKey: 'port-system' }).sort({ version: -1 }).select('version').lean();
    const version = (latestRevision?.version || 0) + 1;
    await StateRevision.create([{ stateKey: 'port-system', version, data: req.body.data }], writeOptions);

    const arrayTypes = ['violations', 'warnings', 'fines', 'payments', 'appeals', 'evidenceFiles', 'auditLogs', 'notifications'];
    const idFields = {
      violations: 'id', warnings: 'id', fines: 'id', payments: 'receiptNumber', appeals: 'id',
      evidenceFiles: 'id', auditLogs: 'id', notifications: 'id',
    };
    const documents = [];
    for (const recordType of arrayTypes) {
      for (const [index, item] of (req.body.data[recordType] || []).entries()) {
        const recordId = String(item[idFields[recordType]] || index);
        documents.push({ key: `${recordType}:${recordId}`, recordType, recordId, ...item });
      }
    }
    for (const recordType of ['fineSettings', 'speedRules']) {
      documents.push({ key: recordType, recordType, ...req.body.data[recordType] });
    }

    if (documents.length) {
      await AppState.bulkWrite(documents.map(document => ({
        updateOne: {
          filter: { key: document.key },
          update: { $set: document },
          upsert: true,
        },
      })), { ordered: true, ...writeOptions });
    }
    const activeKeys = documents.map(document => document.key);
    await AppState.deleteMany({ $or: [{ key: { $nin: activeKeys } }, { key: { $exists: false } }] }, writeOptions);
    res.json({ ok: true, version });
  } catch (error) { next(error); }
});

app.get('/api/backup', requireAuth, async (_req, res, next) => {
  try {
    const state = await AppState.find({}).lean();
    if (!state.length) return res.status(404).json({ error: 'No data has been stored yet.' });
    res.setHeader('Content-Disposition', `attachment; filename="port-system-backup-${new Date().toISOString().slice(0, 10)}.json"`);
    res.json({ exportedAt: new Date().toISOString(), records: state });
  } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Database operation failed.' });
});

let databaseConnectionPromise;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (databaseConnectionPromise) return databaseConnectionPromise;

  // Some Windows/router DNS resolvers reject MongoDB Atlas SRV lookups.
  // Stable public resolvers avoid the misleading querySrv ECONNREFUSED error.
  if (process.env.NETLIFY !== 'true') {
    dns.setServers((process.env.DNS_SERVERS || '8.8.8.8,1.1.1.1').split(',').map(value => value.trim()).filter(Boolean));
  }
  const databaseName = process.env.MONGODB_DB_NAME?.trim() || 'FINE_MPA';
  const mongoUri = normalizeMongoUri(process.env.MONGODB_URI, databaseName);
  if (!mongoUri) throw new Error('MONGODB_URI is missing. Add your Atlas Drivers connection string to .env.');
  databaseConnectionPromise = mongoose.connect(mongoUri, {
    dbName: databaseName,
    retryWrites: true,
    w: 'majority',
    serverSelectionTimeoutMS: 10000,
  });
  try {
    await databaseConnectionPromise;

    // This is the designated system owner account and must always retain full access.
    await AppUser.updateOne(
      { $or: [{ email: 'zakiaweys04@gmail.com' }, { username: 'zakiaweys04@gmail.com' }, { username: 'zakiaweys04' }] },
      { $set: { role: 'ADMINISTRATOR', isActive: true, permissions: administratorPermissions } },
    );
    return mongoose.connection;
  } catch (error) {
    databaseConnectionPromise = undefined;
    throw error;
  }
}

async function start() {
  await connectDatabase();

  if (isProduction) {
    const distDirectory = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDirectory));
    app.get('*', (_req, res) => res.sendFile(path.join(distDirectory, 'index.html')));
  } else {
    // Keep Vite out of the Netlify Function production bundle.
    const vitePackage = 'vite';
    const { createServer } = await import(vitePackage);
    const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  }

  app.listen(port, () => console.log(`Port system running at http://localhost:${port}`));
}

// Netlify bundles this module and does not preserve import.meta.url. The CLI entry
// filename remains server.js when this file is run directly.
const isDirectRun = path.basename(process.argv[1] || '') === 'server.js';
if (isDirectRun) {
  start().catch(error => {
    console.error(error.message);
    process.exit(1);
  });
}

export { app };
