const DEFAULT_CAT_ACCENT = "#00d4ff";
const DEFAULT_ITEM_ACCENT = "#00d4ff";

function slug(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "cat";
}

let idSeq = 0;
function uniqueId(prefix) {
  idSeq += 1;
  return `${prefix}-${Date.now().toString(36)}-${idSeq}`;
}

/**
 * Validates and normalizes imported menu JSON to the shape MenuGrid expects.
 * Fills missing ids and accents.
 */
export function normalizeMenu(raw) {
  if (!raw || typeof raw !== "object") throw new Error("Menu must be a JSON object.");
  const cats = raw.categories;
  if (!Array.isArray(cats) || cats.length === 0) {
    throw new Error('Menu must include a non-empty "categories" array.');
  }

  const usedCatIds = new Set();
  const usedItemIds = new Set();

  const categories = cats.map((cat, ci) => {
    if (!cat || typeof cat !== "object") throw new Error(`Invalid category at index ${ci}.`);
    const label = String(cat.label ?? cat.name ?? "").trim() || `Category ${ci + 1}`;
    let id = String(cat.id ?? "").trim();
    if (!id) id = slug(label);
    while (usedCatIds.has(id)) id = uniqueId("c");
    usedCatIds.add(id);

    const accent = typeof cat.accent === "string" && cat.accent ? cat.accent : DEFAULT_CAT_ACCENT;
    const itemsIn = cat.items;
    if (!Array.isArray(itemsIn) || itemsIn.length === 0) {
      throw new Error(`Category "${label}" must have at least one item.`);
    }

    const items = itemsIn.map((it, ii) => {
      if (!it || typeof it !== "object") throw new Error(`Invalid item in "${label}" at index ${ii}.`);
      const name = String(it.name ?? "").trim();
      if (!name) throw new Error(`Item in "${label}" needs a name.`);
      const price = Number(it.price);
      if (!Number.isFinite(price) || price < 0) throw new Error(`Invalid price for "${name}".`);
      let itemId = String(it.id ?? "").trim();
      if (!itemId) itemId = uniqueId("i");
      while (usedItemIds.has(itemId)) itemId = uniqueId("i");
      usedItemIds.add(itemId);
      const itemAccent =
        typeof it.accent === "string" && it.accent ? it.accent : accent;
      return { id: itemId, name, price: Math.round(price * 100) / 100, accent: itemAccent };
    });

    return { id, label, accent, items };
  });

  const establishmentName =
    typeof raw.establishmentName === "string" && raw.establishmentName.trim()
      ? raw.establishmentName.trim()
      : undefined;

  return { establishmentName, categories };
}

export function parseMenuJson(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Invalid JSON. Check brackets and quotes.");
  }
  return normalizeMenu(data);
}
