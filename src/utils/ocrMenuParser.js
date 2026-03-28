/**
 * Heuristic parser: turns noisy OCR text into menu JSON.
 * Handles European prices (4,90€) and lines with weight before price (225g ... 4,90€).
 */

import { normalizeMenu } from "./menuSchema.js";

/** Last price on line: 4,90€ 4.90 € or $3.50 — OCR may omit € */
const PRICE_LINE =
  /(\d{1,4}[.,]\d{1,2})\s*(?:€|EUR|\$|£)?\s*$/u;

function parsePriceString(s) {
  let t = String(s).trim();
  t = t.replace(/(\d),\.(\d{2})/, "$1.$2");
  t = t.replace(/(\d)\s*\.\s*(\d{2})/, "$1.$2");
  t = t.replace(",", ".");
  const n = parseFloat(t);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

/**
 * Extract a menu line: name + price from a single line of OCR text.
 */
export function extractPriceFromLine(line) {
  const raw = line.trim();
  if (!raw) return null;

  const m = raw.match(PRICE_LINE);
  if (!m) return null;

  let name = raw.slice(0, m.index).trim();
  const price = parsePriceString(m[1]);
  if (price == null || price > 5000 || price === 0) return null;

  name = name
    .replace(/\s*\.{2,}\s*$/u, "")
    .replace(/\s+\d{2,4}\s*g\s*/giu, " ")
    .replace(/\s+\d+[.,]\d+\s*l\s*/giu, " ")
    .replace(/\s+\d+\s*l\s*/giu, " ")
    .replace(/\s*[|·]\s*[^|]{0,40}$/u, "")
    .replace(/\s+/g, " ")
    .trim();

  name = name.replace(/^[•\-\*]\s*/, "").replace(/\s+/g, " ");
  if (!name || name.length < 2) return null;

  return { name: name.slice(0, 120), price };
}

function looksLikeSectionHeader(line) {
  const t = line.trim();
  if (t.length < 2 || t.length > 56) return false;
  if (/\d{1,4}[.,]\d{2}/.test(t)) return false;
  const upperish = /^[\p{Lu}\s\d|'"„“„«»„.,\-\/\u00A0°]+$/u.test(t);
  const letters = t.replace(/[^\p{L}]/gu, "");
  if (letters.length < 2) return false;
  const upperLetters = letters.replace(/[^\p{Lu}]/gu, "");
  return upperish || upperLetters.length >= letters.length * 0.65;
}

export function parseOcrTextToMenu(ocrText, defaultEstablishmentName) {
  const lines = String(ocrText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const categories = [];
  let current = {
    label: "Menu",
    items: [],
  };

  function flushCategory() {
    if (current.items.length === 0) return;
    categories.push({
      id: "",
      label: current.label,
      accent: "",
      items: current.items,
    });
    current = { label: "More", items: [] };
  }

  for (const line of lines) {
    const extracted = extractPriceFromLine(line);
    if (extracted) {
      current.items.push({
        id: "",
        name: extracted.name,
        price: extracted.price,
        accent: "",
      });
      continue;
    }

    if (looksLikeSectionHeader(line) && current.items.length > 0) {
      flushCategory();
      current.label = line.slice(0, 64);
    } else if (looksLikeSectionHeader(line) && current.items.length === 0) {
      current.label = line.slice(0, 64);
    }
  }

  if (current.items.length > 0) {
    categories.push({
      id: "",
      label: current.label,
      accent: "",
      items: current.items,
    });
  }

  if (categories.length === 0) {
    throw new Error(
      "Could not find any lines with prices (e.g. 4,90€ or 3.50 at the end of a line). Fix the text above or paste JSON."
    );
  }

  const menu = {
    establishmentName: defaultEstablishmentName,
    categories,
  };

  return normalizeMenu(menu);
}
