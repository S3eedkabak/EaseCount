/**
 * Single IndexedDB database for ClearCount: menus, preferences, and transactions.
 * (localStorage is unreliable for large menus and can fail silently — everything lives here.)
 */

import { getLocalDateKey } from "../utils/dateKey.js";

const DB_NAME = "easecount-db";
const DB_VERSION = 2;

const TX_STORE = "transactions";
const EST_STORE = "establishments";
const META_STORE = "meta";

/** Legacy keys — migrated once into IndexedDB */
const LS_KEY_LIST = "easecount-establishments";
const LS_KEY_ACTIVE = "easecount-active-establishment";

let dbPromise = null;

function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onerror = () => reject(req.error);
      req.onsuccess = () => resolve(req.result);
      req.onupgradeneeded = (ev) => {
        const db = ev.target.result;
        if (!db.objectStoreNames.contains(TX_STORE)) {
          const os = db.createObjectStore(TX_STORE, { keyPath: "id", autoIncrement: true });
          os.createIndex("dateKey", "dateKey", { unique: false });
          os.createIndex("ts", "ts", { unique: false });
        }
        if (!db.objectStoreNames.contains(EST_STORE)) {
          db.createObjectStore(EST_STORE, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(META_STORE)) {
          db.createObjectStore(META_STORE, { keyPath: "key" });
        }
      };
    });
  }
  return dbPromise;
}

async function getMeta(key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(META_STORE, "readonly");
    const req = t.objectStore(META_STORE).get(key);
    req.onsuccess = () => resolve(req.result?.value);
    req.onerror = () => reject(req.error);
  });
}

async function setMeta(key, value) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(META_STORE, "readwrite");
    t.objectStore(META_STORE).put({ key, value });
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}

async function deleteMeta(key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(META_STORE, "readwrite");
    t.objectStore(META_STORE).delete(key);
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}

/**
 * One-time migration from localStorage (menus + active id + prefs) into IndexedDB.
 */
async function migrateLegacyLocalStorage() {
  const done = await getMeta("migrationLegacyLsV1");
  if (done) return;

  try {
    const raw = localStorage.getItem(LS_KEY_LIST);
    if (raw) {
      const list = JSON.parse(raw);
      if (Array.isArray(list)) {
        for (const e of list) {
          if (e?.id && e?.menu) await putEstablishmentInternal(e);
        }
      }
    }
    const active = localStorage.getItem(LS_KEY_ACTIVE);
    if (active) await setMeta("activeEstablishmentId", active);

    const easy = localStorage.getItem("clearcount-easy-mode");
    if (easy !== null) {
      await setMeta("pref_easyMode", easy === "1" || easy === "true");
    }
    const hc = localStorage.getItem("clearcount-high-contrast");
    if (hc !== null) {
      await setMeta("pref_highContrast", hc === "1" || hc === "true");
    }
  } catch (e) {
    console.error("ClearCount: legacy localStorage migration", e);
  }

  await setMeta("migrationLegacyLsV1", true);
  try {
    localStorage.removeItem(LS_KEY_LIST);
    localStorage.removeItem(LS_KEY_ACTIVE);
  } catch {
    /* ignore */
  }
}

let initOnce = null;

/** Call once at app startup; safe to await multiple times. */
export function initDb() {
  if (!initOnce) {
    initOnce = (async () => {
      await openDb();
      await migrateLegacyLocalStorage();
    })();
  }
  return initOnce;
}

/* ---- Establishments (menus) ---- */

async function putEstablishmentInternal(row) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(EST_STORE, "readwrite");
    const rec = {
      id: row.id,
      name: row.name,
      menu: row.menu,
      updatedAt: row.updatedAt ?? Date.now(),
    };
    t.objectStore(EST_STORE).put(rec);
    t.oncomplete = () => resolve(rec);
    t.onerror = () => reject(t.error);
  });
}

export async function getAllEstablishments() {
  await initDb();
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(EST_STORE, "readonly");
    const req = t.objectStore(EST_STORE).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function upsertEstablishment(entry) {
  await initDb();
  const id = entry.id || `est-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  const name = String(entry.name || "").trim() || "Establishment";
  const menu = entry.menu;
  const row = { id, name, menu, updatedAt: Date.now() };
  await putEstablishmentInternal(row);
  await setActiveEstablishmentId(id);
  return row;
}

export async function getEstablishmentById(id) {
  await initDb();
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(EST_STORE, "readonly");
    const req = t.objectStore(EST_STORE).get(id);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function getActiveEstablishmentId() {
  await initDb();
  const v = await getMeta("activeEstablishmentId");
  return v ?? null;
}

export async function setActiveEstablishmentId(id) {
  await initDb();
  if (id) await setMeta("activeEstablishmentId", id);
  else await deleteMeta("activeEstablishmentId");
}

/* ---- UI preferences (persisted in DB) ---- */

export async function getPreference(key, defaultValue) {
  await initDb();
  const v = await getMeta(`pref_${key}`);
  return v !== undefined && v !== null ? v : defaultValue;
}

export async function setPreference(key, value) {
  await initDb();
  await setMeta(`pref_${key}`, value);
}

/* ---- Transactions ---- */

export async function addTransaction(rec) {
  await initDb();
  const db = await openDb();
  const ts = rec.ts ?? Date.now();
  const dateKey = rec.dateKey ?? getLocalDateKey(ts);
  const row = { ...rec, ts, dateKey };
  return new Promise((resolve, reject) => {
    const t = db.transaction(TX_STORE, "readwrite");
    const req = t.objectStore(TX_STORE).add(row);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getTransactionsForDateKey(dateKey) {
  await initDb();
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(TX_STORE, "readonly");
    const idx = t.objectStore(TX_STORE).index("dateKey");
    const req = idx.getAll(dateKey);
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function getSummaryForDateKey(dateKey) {
  const rows = await getTransactionsForDateKey(dateKey);
  let totalTips = 0;
  let totalExTips = 0;
  const itemMap = new Map();

  for (const r of rows) {
    const sub = Number(r.subtotal) || 0;
    const tax = Number(r.tax) || 0;
    const tip = Number(r.tipAmount) || 0;
    totalExTips += Math.round((sub + tax) * 100) / 100;
    totalTips += tip;

    const lines = Array.isArray(r.lines) ? r.lines : [];
    for (const ln of lines) {
      const key = `${ln.id}::${ln.name}`;
      const prev = itemMap.get(key) || { name: ln.name, qty: 0, revenue: 0 };
      const qty = Number(ln.qty) || 0;
      const price = Number(ln.price) || 0;
      prev.qty += qty;
      prev.revenue += Math.round(price * qty * 100) / 100;
      itemMap.set(key, prev);
    }
  }

  const breakdown = [...itemMap.values()].sort((a, b) => b.revenue - a.revenue);

  return {
    dateKey,
    transactionCount: rows.length,
    totalSales: rows.length,
    totalRevenueExcludingTips: Math.round(totalExTips * 100) / 100,
    totalTips: Math.round(totalTips * 100) / 100,
    breakdown,
    transactions: rows,
  };
}
