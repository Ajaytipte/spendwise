import { promises as fs } from 'node:fs';
import path from 'node:path';

// Local, single-process storage. No database server required.
const file = path.resolve(process.env.DATA_FILE || './data/transactions.json');
const state = globalThis;

async function read() {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return { nextId: 1, items: [] };
    throw e;
  }
}

async function write(data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, file);
}

function mutate(fn) {
  const task = (state.spendwiseQueue || Promise.resolve()).then(async () => {
    const data = await read();
    const result = await fn(data);
    await write(data);
    return result;
  });
  state.spendwiseQueue = task.catch(() => {});
  return task;
}

export async function allTransactions(userId) {
  const data = await read();
  return data.items
    .filter((t) => Number(t.userId) === Number(userId))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

export async function oneTransaction(id, userId) {
  const item = (await read()).items.find(
    (t) => t.id === Number(id) && Number(t.userId) === Number(userId)
  );
  return item || null;
}

export async function createTransaction(t, userId) {
  return mutate((d) => {
    const id = d.nextId++;
    d.items.push({ ...t, userId: Number(userId), id });
    return id;
  });
}

export async function updateTransaction(id, t, userId) {
  return mutate((d) => {
    const i = d.items.findIndex(
      (x) => x.id === Number(id) && Number(x.userId) === Number(userId)
    );
    if (i < 0) return false;
    d.items[i] = { ...t, userId: Number(userId), id: Number(id) };
    return true;
  });
}

export async function deleteTransaction(id, userId) {
  return mutate((d) => {
    const i = d.items.findIndex(
      (x) => x.id === Number(id) && Number(x.userId) === Number(userId)
    );
    if (i < 0) return false;
    d.items.splice(i, 1);
    return true;
  });
}

export async function seedDemoTransactions(demoUserId) {
  return mutate((d) => {
    // Attach any legacy unowned transactions to the demo user
    let demoCount = 0;
    for (const item of d.items) {
      if (item.userId == null) {
        item.userId = Number(demoUserId);
      }
      if (Number(item.userId) === Number(demoUserId)) {
        demoCount++;
      }
    }

    if (demoCount <= 1) {
      const samples = [
        { title: 'Monthly Salary', type: 'income', category: 'Salary', amount: 85000, date: '2026-12-01' },
        { title: 'Freelance UI Project', type: 'income', category: 'Salary', amount: 24000, date: '2026-12-10' },
        { title: 'Apartment Rent', type: 'expense', category: 'Bills', amount: 18500, date: '2026-12-03' },
        { title: 'Groceries & Dining', type: 'expense', category: 'Food', amount: 6200, date: '2026-12-08' },
        { title: 'Metro & Cab', type: 'expense', category: 'Travel', amount: 2800, date: '2026-12-14' },
        { title: 'Winter Jacket', type: 'expense', category: 'Shopping', amount: 4500, date: '2026-12-16' },
        { title: 'Monthly Salary', type: 'income', category: 'Salary', amount: 85000, date: '2026-11-01' },
        { title: 'Apartment Rent', type: 'expense', category: 'Bills', amount: 18500, date: '2026-11-03' },
        { title: 'Health Checkup', type: 'expense', category: 'Health', amount: 3400, date: '2026-11-12' },
        { title: 'Dining Out', type: 'expense', category: 'Food', amount: 5400, date: '2026-11-19' },
        { title: 'Flight Ticket', type: 'expense', category: 'Travel', amount: 8900, date: '2026-11-24' },
        { title: 'Monthly Salary', type: 'income', category: 'Salary', amount: 82000, date: '2026-10-01' },
        { title: 'Apartment Rent', type: 'expense', category: 'Bills', amount: 18500, date: '2026-10-03' },
        { title: 'Online Course', type: 'expense', category: 'Education', amount: 4999, date: '2026-10-15' },
        { title: 'Groceries', type: 'expense', category: 'Food', amount: 4800, date: '2026-10-21' },
      ];
      for (const s of samples) {
        d.items.push({ ...s, userId: Number(demoUserId), id: d.nextId++ });
      }
    }
    return true;
  });
}

export function validate(data) {
  const title = String(data.title || '').trim();
  const type = data.type;
  const category = String(data.category || '').trim();
  const date = data.date;
  const amount = Number(data.amount);
  if (
    !title ||
    title.length > 120 ||
    !['income', 'expense'].includes(type) ||
    !category ||
    category.length > 60 ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > 9999999999.99 ||
    (Math.round(amount * 100) !== amount * 100 &&
      Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001) ||
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    date < '1000-01-01' ||
    date > '9999-12-31' ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  ) {
    throw new Error('Please enter valid transaction details.');
  }
  return { title, type, category, amount, date };
}
