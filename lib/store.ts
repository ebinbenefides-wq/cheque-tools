import fs from "node:fs/promises";
import path from "node:path";
import type { User, Bank, ChequeTemplate, Cheque, AuditLog } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");

// In-memory cache. On Vercel's read-only filesystem, writes only update this cache
// (so changes are visible within a single warm function instance but reset on cold start).
// In local dev, writes also persist back to disk.
type Cache = {
  users?: User[];
  banks?: Bank[];
  templates?: ChequeTemplate[];
  cheques?: Cheque[];
  audit?: AuditLog[];
};
const cache: Cache = {};

async function readJSON<T>(file: string): Promise<T> {
  const raw = await fs.readFile(path.join(DATA_DIR, file), "utf-8");
  return JSON.parse(raw) as T;
}

async function writeJSON<T>(file: string, data: T): Promise<void> {
  try {
    await fs.writeFile(
      path.join(DATA_DIR, file),
      JSON.stringify(data, null, 2),
      "utf-8"
    );
  } catch (e) {
    // Vercel production has a read-only filesystem — writes will fail.
    // The in-memory cache still reflects the change for this function instance.
    console.warn(
      `[store] could not persist ${file} to disk (read-only fs?). ` +
      `Change is in-memory only for this instance.`
    );
  }
}

// =====================================================================
// USERS
// =====================================================================
export const usersStore = {
  async all(): Promise<User[]> {
    if (!cache.users) cache.users = await readJSON<User[]>("users.json");
    return cache.users;
  },
  async byId(id: number): Promise<User | undefined> {
    return (await this.all()).find((u) => u.id === id);
  },
  async byEmail(email: string): Promise<User | undefined> {
    return (await this.all()).find((u) => u.email.toLowerCase() === email.toLowerCase());
  },
};

// =====================================================================
// BANKS
// =====================================================================
export const banksStore = {
  async all(): Promise<Bank[]> {
    if (!cache.banks) cache.banks = await readJSON<Bank[]>("banks.json");
    return cache.banks;
  },
  async byId(id: number): Promise<Bank | undefined> {
    return (await this.all()).find((b) => b.id === id);
  },
  async incrementChequeNumber(id: number): Promise<void> {
    const banks = await this.all();
    const b = banks.find((x) => x.id === id);
    if (b) b.currentChequeNo += 1;
    await writeJSON("banks.json", banks);
  },
  async create(data: Omit<Bank, "id">): Promise<Bank> {
    const banks = await this.all();
    const nextId = banks.length ? Math.max(...banks.map((b) => b.id)) + 1 : 1;
    const bank: Bank = { ...data, id: nextId };
    banks.push(bank);
    await writeJSON("banks.json", banks);
    return bank;
  },
};

// =====================================================================
// TEMPLATES
// =====================================================================
export const templatesStore = {
  async all(): Promise<ChequeTemplate[]> {
    if (!cache.templates) cache.templates = await readJSON<ChequeTemplate[]>("templates.json");
    return cache.templates;
  },
  async forBank(bankAccountId: number): Promise<ChequeTemplate | undefined> {
    return (await this.all()).find((t) => t.bankAccountId === bankAccountId);
  },
};

// =====================================================================
// CHEQUES
// =====================================================================
export const chequesStore = {
  async all(): Promise<Cheque[]> {
    if (!cache.cheques) cache.cheques = await readJSON<Cheque[]>("cheques.json");
    return cache.cheques;
  },
  async byId(id: number): Promise<Cheque | undefined> {
    return (await this.all()).find((c) => c.id === id);
  },
  async create(data: Omit<Cheque, "id">): Promise<Cheque> {
    const cheques = await this.all();
    const nextId = cheques.length ? Math.max(...cheques.map((c) => c.id)) + 1 : 1;
    const cheque: Cheque = { ...data, id: nextId };
    cheques.push(cheque);
    await writeJSON("cheques.json", cheques);
    return cheque;
  },
  async update(id: number, patch: Partial<Cheque>): Promise<Cheque | undefined> {
    const cheques = await this.all();
    const idx = cheques.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;
    cheques[idx] = { ...cheques[idx], ...patch };
    await writeJSON("cheques.json", cheques);
    return cheques[idx];
  },
};

// =====================================================================
// AUDIT
// =====================================================================
export const auditStore = {
  async all(): Promise<AuditLog[]> {
    if (!cache.audit) cache.audit = await readJSON<AuditLog[]>("audit.json");
    return cache.audit;
  },
  async append(entry: Omit<AuditLog, "id">): Promise<AuditLog> {
    const logs = await this.all();
    const nextId = logs.length ? Math.max(...logs.map((l) => l.id)) + 1 : 1;
    const log: AuditLog = { ...entry, id: nextId };
    logs.push(log);
    await writeJSON("audit.json", logs);
    return log;
  },
};
