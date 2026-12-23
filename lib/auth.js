import { promises as fs } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';

const usersFile = path.resolve(process.env.USERS_FILE || './data/users.json');
const secretFile = path.resolve(path.dirname(usersFile), '.auth-secret');
const COOKIE_NAME = 'spendwise_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const state = globalThis;

async function getSecret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  if (state.spendwiseAuthSecret) return state.spendwiseAuthSecret;
  try {
    const existing = (await fs.readFile(secretFile, 'utf8')).trim();
    if (existing) {
      state.spendwiseAuthSecret = existing;
      return existing;
    }
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  const generated = crypto.randomBytes(32).toString('hex');
  await fs.mkdir(path.dirname(secretFile), { recursive: true });
  await fs.writeFile(secretFile, generated, 'utf8');
  state.spendwiseAuthSecret = generated;
  return generated;
}

async function readUsers() {
  try {
    return JSON.parse(await fs.readFile(usersFile, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return { nextId: 1, users: [] };
    throw e;
  }
}

async function writeUsers(data) {
  await fs.mkdir(path.dirname(usersFile), { recursive: true });
  const tmp = usersFile + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, usersFile);
}

function mutateUsers(fn) {
  const task = (state.spendwiseUsersQueue || Promise.resolve()).then(async () => {
    const data = await readUsers();
    const result = await fn(data);
    await writeUsers(data);
    return result;
  });
  state.spendwiseUsersQueue = task.catch(() => {});
  return task;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function validateSignup({ name, email, password }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  if (cleanName.length < 2 || cleanName.length > 80) {
    throw new Error('Full name must be between 2 and 80 characters.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 120) {
    throw new Error('Please enter a valid email address.');
  }
  if (rawPassword.length < 6 || rawPassword.length > 128) {
    throw new Error('Password must be at least 6 characters.');
  }
  return { name: cleanName, email: cleanEmail, password: rawPassword };
}

export async function createUser(input) {
  const { name, email, password } = validateSignup(input);
  return mutateUsers((data) => {
    const exists = data.users.some((u) => u.email === email);
    if (exists) {
      throw new Error('An account with this email already exists.');
    }
    const id = data.nextId++;
    const user = {
      id,
      name,
      email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    data.users.push(user);
    return { id: user.id, name: user.name, email: user.email };
  });
}

export async function authenticateUser(email, password) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');
  if (!cleanEmail || !rawPassword) return null;

  const data = await readUsers();
  const user = data.users.find((u) => u.email === cleanEmail);
  if (!user || !verifyPassword(rawPassword, user.passwordHash)) return null;
  return { id: user.id, name: user.name, email: user.email };
}

export async function findUserById(id) {
  const data = await readUsers();
  const user = data.users.find((u) => u.id === Number(id));
  if (!user) return null;
  return { id: user.id, name: user.name, email: user.email };
}

export async function createSessionToken(user) {
  const secret = await getSecret();
  const payload = Buffer.from(
    JSON.stringify({ uid: user.id, exp: Date.now() + SESSION_TTL_MS })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export async function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const secret = await getSecret();
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.uid || !parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user) {
  const token = await createSessionToken(user);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);
  if (!session) return null;
  return findUserById(session.uid);
}

export async function ensureDemoUser() {
  const demoEmail = 'demo@spendwise.in';
  const data = await readUsers();
  const existing = data.users.find((u) => u.email === demoEmail);
  if (existing) return { id: existing.id, name: existing.name, email: existing.email };

  return mutateUsers((d) => {
    const found = d.users.find((u) => u.email === demoEmail);
    if (found) return { id: found.id, name: found.name, email: found.email };
    const id = d.nextId++;
    const user = {
      id,
      name: 'Demo User',
      email: demoEmail,
      passwordHash: hashPassword('Demo@123'),
      createdAt: new Date().toISOString(),
    };
    d.users.push(user);
    return { id: user.id, name: user.name, email: user.email };
  });
}
