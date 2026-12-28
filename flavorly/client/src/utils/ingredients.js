/**
 * Utilities for scaling recipe ingredient quantities, categorizing items,
 * and merging duplicate ingredients when units are compatible.
 */

const FRACTION_MAP = [
  { value: 0.25, label: '1/4' },
  { value: 0.33, label: '1/3' },
  { value: 0.5, label: '1/2' },
  { value: 0.67, label: '2/3' },
  { value: 0.75, label: '3/4' },
];

function parseQuantity(raw) {
  const trimmed = raw.trim();
  const mixedMatch = trimmed.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixedMatch) {
    return Number(mixedMatch[1]) + Number(mixedMatch[2]) / Number(mixedMatch[3]);
  }
  const fracMatch = trimmed.match(/^(\d+)\/(\d+)$/);
  if (fracMatch) {
    return Number(fracMatch[1]) / Number(fracMatch[2]);
  }
  const num = Number(trimmed);
  return Number.isNaN(num) ? null : num;
}

function formatQuantity(value) {
  if (value <= 0) return '0';
  const whole = Math.floor(value);
  const remainder = value - whole;

  if (remainder < 0.08) {
    return String(whole);
  }
  if (remainder > 0.92) {
    return String(whole + 1);
  }

  let closest = FRACTION_MAP[0];
  let smallestDiff = Math.abs(remainder - closest.value);
  for (const frac of FRACTION_MAP) {
    const diff = Math.abs(remainder - frac.value);
    if (diff < smallestDiff) {
      smallestDiff = diff;
      closest = frac;
    }
  }

  if (smallestDiff < 0.09) {
    return whole > 0 ? `${whole} ${closest.label}` : closest.label;
  }

  return Number(value.toFixed(1)).toString();
}

export function scaleIngredient(ingredient, baseServings, targetServings) {
  if (!baseServings || baseServings === targetServings) {
    return ingredient;
  }

  const ratio = targetServings / baseServings;
  const match = ingredient.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(\s+.*)$/);
  if (!match) {
    return ingredient;
  }

  const qty = parseQuantity(match[1]);
  if (qty === null) {
    return ingredient;
  }

  return `${formatQuantity(qty * ratio)}${match[2]}`;
}

export function extractIngredientParts(ingredient) {
  const match = ingredient.match(
    /^((?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)\s*(?:tbsp|tsp|cups?|lbs?|oz|cloves?|sprigs?|cans?|slices?|fillets?|heads?|bunches?|pinch|handful)?)\s*(?:of\s+)?(.+)$/i
  );

  if (!match) {
    return { name: ingredient.trim(), quantity: '1' };
  }

  return {
    quantity: match[1].trim() || '1',
    name: match[2].trim().replace(/,.*$/, ''),
  };
}

function normalizeUnit(unitRaw) {
  const u = (unitRaw || '').trim().toLowerCase();
  if (!u) return '';
  if (u === 'cup' || u === 'cups') return 'cup';
  if (u === 'lb' || u === 'lbs') return 'lb';
  if (u === 'clove' || u === 'cloves') return 'clove';
  if (u === 'sprig' || u === 'sprigs') return 'sprig';
  if (u === 'can' || u === 'cans') return 'can';
  if (u === 'slice' || u === 'slices') return 'slice';
  if (u === 'fillet' || u === 'fillets') return 'fillet';
  if (u === 'head' || u === 'heads') return 'head';
  if (u === 'bunch' || u === 'bunches') return 'bunch';
  if (u === 'pc' || u === 'pcs') return 'pc';
  return u;
}

function formatUnit(amount, unit) {
  if (!unit) return formatQuantity(amount);
  const pluralMap = {
    cup: 'cups',
    lb: 'lbs',
    clove: 'cloves',
    sprig: 'sprigs',
    can: 'cans',
    slice: 'slices',
    fillet: 'fillets',
    head: 'heads',
    bunch: 'bunches',
    pc: 'pcs',
  };
  const label = amount > 1 && pluralMap[unit] ? pluralMap[unit] : unit;
  return `${formatQuantity(amount)} ${label}`;
}

/**
 * Combines two quantity strings when their units match (e.g. "2 tbsp" + "1 tbsp" -> "3 tbsp").
 * Falls back to joining with " + " if units are incompatible.
 */
export function mergeQuantities(existingQty, addedQty) {
  const a = String(existingQty || '').trim();
  const b = String(addedQty || '').trim();
  if (!a) return b || '1';
  if (!b) return a;

  const parsePart = (str) => {
    const m = str.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)\s*(.*)$/);
    if (!m) return null;
    const amount = parseQuantity(m[1]);
    if (amount === null) return null;
    return { amount, unit: normalizeUnit(m[2]) };
  };

  const partA = parsePart(a);
  const partB = parsePart(b);

  if (partA && partB && partA.unit === partB.unit) {
    return formatUnit(partA.amount + partB.amount, partA.unit);
  }

  return `${a} + ${b}`;
}

export const SHOPPING_GROUPS = [
  'Vegetables & Produce',
  'Dairy',
  'Meat & Seafood',
  'Bakery',
  'Pantry',
  'Others',
];

export function categorizeIngredient(name) {
  const lower = String(name || '').toLowerCase();

  if (
    /(potato|tomato|spinach|avocado|cucumber|onion|garlic|shallot|lemon|orange|mango|berry|berries|strawberr|blueberr|raspberr|basil|parsley|rosemary|thyme|mint|arugula|microgreen|broccoli|pepper|snap pea|mushroom|olive)/.test(
      lower
    )
  ) {
    return 'Vegetables & Produce';
  }

  if (
    /(cheese|feta|parmesan|ricotta|halloumi|milk|cream|buttermilk|butter|yogurt|egg)/.test(
      lower
    )
  ) {
    return 'Dairy';
  }

  if (/(chicken|salmon|beef|turkey|pork|shrimp|fish|tofu)/.test(lower)) {
    return 'Meat & Seafood';
  }

  if (/(bread|sourdough|loaf|baguette|bun|roll|crust)/.test(lower)) {
    return 'Bakery';
  }

  if (
    /(quinoa|rice|flour|sugar|oil|vinegar|honey|maple|soy|tahini|mustard|broth|wine|spice|paprika|cumin|salt|pepper|chia|granola|coconut|cocoa|chocolate|vanilla|chickpea|curry|pistachio)/.test(
      lower
    )
  ) {
    return 'Pantry';
  }

  return 'Others';
}
