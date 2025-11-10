import { promises as fs } from "fs";
import path from "path";

export type StoredFact = {
  subject: string;
  description: string;
  storedAt: string;
};

export type MemoryStore = {
  facts: StoredFact[];
};

const memoryFilePath = path.join(process.cwd(), "data", "nested-memory.json");

async function ensureFile() {
  try {
    await fs.access(memoryFilePath);
  } catch {
    await fs.mkdir(path.dirname(memoryFilePath), { recursive: true });
    const defaultStore: MemoryStore = { facts: [] };
    await fs.writeFile(memoryFilePath, JSON.stringify(defaultStore, null, 2), "utf8");
  }
}

export async function readMemory(): Promise<MemoryStore> {
  await ensureFile();
  try {
    const raw = await fs.readFile(memoryFilePath, "utf8");
    const parsed = JSON.parse(raw) as MemoryStore;
    return {
      facts: Array.isArray(parsed.facts) ? parsed.facts : [],
    };
  } catch (error) {
    console.error("Failed to read nested memory store", error);
    return { facts: [] };
  }
}

export async function writeMemory(store: MemoryStore): Promise<void> {
  await ensureFile();
  await fs.writeFile(memoryFilePath, JSON.stringify(store, null, 2), "utf8");
}

function normalizeSubject(subject: string) {
  return subject.trim().replace(/^"|"$/g, "").replace(/^'|'$/g, "").toLowerCase();
}

export function upsertFact(store: MemoryStore, subject: string, description: string) {
  const normalized = normalizeSubject(subject);
  const factIndex = store.facts.findIndex(
    (fact) => normalizeSubject(fact.subject) === normalized,
  );

  const entry: StoredFact = {
    subject: subject.trim(),
    description: description.trim(),
    storedAt: new Date().toISOString(),
  };

  if (factIndex >= 0) {
    store.facts[factIndex] = entry;
  } else {
    store.facts.push(entry);
  }
}

export function findFact(store: MemoryStore, subject: string) {
  const normalized = normalizeSubject(subject);
  return store.facts.find(
    (fact) => normalizeSubject(fact.subject) === normalized,
  );
}
