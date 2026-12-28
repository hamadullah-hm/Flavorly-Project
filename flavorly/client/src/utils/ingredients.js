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
  if (value >= 10) return String(Math.round(value));

  const whole = Math.floor(value);
  const remainder = value - whole;

  if (remainder < 0.08) return String(whole);
  if (remainder > 0.92) return String(whole + 1);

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

  // Format 1: "Basmati Rice – 500g" or "Cooking Oil – 100ml" or "Onions – 3 medium"
  const dashMatch = ingredient.match(
    /^(.+?\s+[–-]\s+)(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(.*)$/
  );
  if (dashMatch) {
    const qty = parseQuantity(dashMatch[2]);
    if (qty !== null) {
      return `${dashMatch[1]}${formatQuantity(qty * ratio)}${dashMatch[3]}`;
    }
  }

  // Format 2: "2 tbsp olive oil" or "500g chicken"
  const prefixMatch = ingredient.match(
    /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(\s*.*)$/
  );
  if (prefixMatch) {
    const qty = parseQuantity(prefixMatch[1]);
    if (qty !== null) {
      return `${formatQuantity(qty * ratio)}${prefixMatch[2]}`;
    }
  }

  return ingredient;
}

export function extractIngredientParts(ingredient) {
  // Handle "Basmati Rice – 500g" format
  const dashSplit = ingredient.split(/\s+[–-]\s+/);
  if (dashSplit.length === 2) {
    return {
      name: dashSplit[0].trim().replace(/,.*$/, ''),
      quantity: dashSplit[1].trim() || '1',
    };
  }

  const match = ingredient.match(
    /^((?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)\s*(?:kg|g|ml|l|tbsp|tablespoons?|tsp|teaspoons?|cups?|lbs?|oz|cloves?|sprigs?|cans?|slices?|fillets?|heads?|bunches?|bunch|pinch|handful|medium|large)?)\s*(?:of\s+)?(.+)$/i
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
  if (u === 'tablespoon' || u === 'tablespoons' || u === 'tbsp') return 'tbsp';
  if (u === 'teaspoon' || u === 'teaspoons' || u === 'tsp') return 'tsp';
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
  const noSpaceUnits = new Set(['g', 'kg', 'ml', 'l', 'oz']);
  if (noSpaceUnits.has(unit)) {
    return `${formatQuantity(amount)}${unit}`;
  }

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
    /(potato|tomato|spinach|avocado|cucumber|onion|garlic|ginger|chili|green chill|shallot|lemon|lime|orange|mango|apple|banana|berry|berries|strawberr|blueberr|raspberr|basil|coriander|cilantro|parsley|rosemary|thyme|mint|arugula|lettuce|cabbage|carrot|broccoli|pepper|capsicum|snap pea|mushroom|olive|celery|corn|spring onion)/.test(
      lower
    )
  ) {
    return 'Vegetables & Produce';
  }

  if (
    /(cheese|mozzarella|cheddar|parmesan|cream cheese|feta|ricotta|halloumi|milk|cream|buttermilk|butter|ghee|yogurt|egg|paneer|khoya|condensed milk)/.test(
      lower
    )
  ) {
    return 'Dairy';
  }

  if (/(chicken|beef|mutton|lamb|mince|keema|salmon|beef patty|turkey|pork|shrimp|fish|tofu)/.test(lower)) {
    return 'Meat & Seafood';
  }

  if (/(bread|sourdough|bun|loaf|baguette|roll|crust|pizza dough|pastry|wrap|tortilla|sheet)/.test(lower)) {
    return 'Bakery';
  }

  if (
    /(rice|basmati|pasta|spaghetti|fettuccine|noodle|lasagna|daal|lentil|atta|flour|oats|oatmeal|sugar|oil|vinegar|ketchup|mayonnaise|honey|maple|soy|tahini|mustard|broth|stock|masala|spice|turmeric|cumin|coriander powder|paprika|salt|pepper|cardamom|cinnamon|chia|granola|coconut|cocoa|chocolate|vanilla|chickpea|curry|pistachio|almond|semolina|vermicelli)/.test(
      lower
    )
  ) {
    return 'Pantry';
  }

  return 'Others';
}
