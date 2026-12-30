import type { GroceryDepartment, RecipeIngredient } from '../types/models';

export type UnitFamily = 'volume' | 'weight' | 'count' | 'other';

interface UnitDef {
  canonical: string;
  family: UnitFamily;
  toBase: number; // volume -> ml, weight -> g
  label: string;
}

const UNIT_MAP: Record<string, UnitDef> = {
  tsp: { canonical: 'tsp', family: 'volume', toBase: 4.92892, label: 'tsp' },
  teaspoon: { canonical: 'tsp', family: 'volume', toBase: 4.92892, label: 'tsp' },
  teaspoons: { canonical: 'tsp', family: 'volume', toBase: 4.92892, label: 'tsp' },
  tbsp: { canonical: 'tbsp', family: 'volume', toBase: 14.7868, label: 'tbsp' },
  tablespoon: { canonical: 'tbsp', family: 'volume', toBase: 14.7868, label: 'tbsp' },
  tablespoons: { canonical: 'tbsp', family: 'volume', toBase: 14.7868, label: 'tbsp' },
  'fl oz': { canonical: 'fl oz', family: 'volume', toBase: 29.5735, label: 'fl oz' },
  cup: { canonical: 'cup', family: 'volume', toBase: 236.588, label: 'cup' },
  cups: { canonical: 'cup', family: 'volume', toBase: 236.588, label: 'cup' },
  pt: { canonical: 'pt', family: 'volume', toBase: 473.176, label: 'pt' },
  pint: { canonical: 'pt', family: 'volume', toBase: 473.176, label: 'pt' },
  pints: { canonical: 'pt', family: 'volume', toBase: 473.176, label: 'pt' },
  qt: { canonical: 'qt', family: 'volume', toBase: 946.353, label: 'qt' },
  quart: { canonical: 'qt', family: 'volume', toBase: 946.353, label: 'qt' },
  quarts: { canonical: 'qt', family: 'volume', toBase: 946.353, label: 'qt' },
  gal: { canonical: 'gal', family: 'volume', toBase: 3785.41, label: 'gal' },
  gallon: { canonical: 'gal', family: 'volume', toBase: 3785.41, label: 'gal' },
  gallons: { canonical: 'gal', family: 'volume', toBase: 3785.41, label: 'gal' },
  ml: { canonical: 'ml', family: 'volume', toBase: 1, label: 'ml' },
  l: { canonical: 'l', family: 'volume', toBase: 1000, label: 'l' },
  liter: { canonical: 'l', family: 'volume', toBase: 1000, label: 'l' },
  liters: { canonical: 'l', family: 'volume', toBase: 1000, label: 'l' },

  oz: { canonical: 'oz', family: 'weight', toBase: 28.3495, label: 'oz' },
  ounce: { canonical: 'oz', family: 'weight', toBase: 28.3495, label: 'oz' },
  ounces: { canonical: 'oz', family: 'weight', toBase: 28.3495, label: 'oz' },
  lb: { canonical: 'lb', family: 'weight', toBase: 453.592, label: 'lb' },
  lbs: { canonical: 'lb', family: 'weight', toBase: 453.592, label: 'lb' },
  pound: { canonical: 'lb', family: 'weight', toBase: 453.592, label: 'lb' },
  pounds: { canonical: 'lb', family: 'weight', toBase: 453.592, label: 'lb' },
  g: { canonical: 'g', family: 'weight', toBase: 1, label: 'g' },
  gram: { canonical: 'g', family: 'weight', toBase: 1, label: 'g' },
  grams: { canonical: 'g', family: 'weight', toBase: 1, label: 'g' },
  kg: { canonical: 'kg', family: 'weight', toBase: 1000, label: 'kg' },
  kilogram: { canonical: 'kg', family: 'weight', toBase: 1000, label: 'kg' },

  clove: { canonical: 'clove', family: 'count', toBase: 1, label: 'clove' },
  cloves: { canonical: 'clove', family: 'count', toBase: 1, label: 'clove' },
  slice: { canonical: 'slice', family: 'count', toBase: 1, label: 'slice' },
  slices: { canonical: 'slice', family: 'count', toBase: 1, label: 'slice' },
  sprig: { canonical: 'sprig', family: 'count', toBase: 1, label: 'sprig' },
  sprigs: { canonical: 'sprig', family: 'count', toBase: 1, label: 'sprig' },
  can: { canonical: 'can', family: 'count', toBase: 1, label: 'can' },
  cans: { canonical: 'can', family: 'count', toBase: 1, label: 'can' },
  whole: { canonical: 'whole', family: 'count', toBase: 1, label: '' },
  large: { canonical: 'large', family: 'count', toBase: 1, label: 'large' },
  medium: { canonical: 'medium', family: 'count', toBase: 1, label: 'medium' },
  small: { canonical: 'small', family: 'count', toBase: 1, label: 'small' },
  stalk: { canonical: 'stalk', family: 'count', toBase: 1, label: 'stalk' },
  stalks: { canonical: 'stalk', family: 'count', toBase: 1, label: 'stalk' },
};

export function normalizeUnit(raw: string): UnitDef | null {
  const cleaned = raw.trim().toLowerCase().replace(/\.$/, '');
  if (!cleaned) return null;
  return UNIT_MAP[cleaned] || null;
}

export function normalizeIngredientName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/,.*$/, '')
    .replace(/\s+/g, ' ');
}

export function formatQuantity(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '';
  const rounded = Math.round(value * 100) / 100;
  const whole = Math.floor(rounded);
  const frac = rounded - whole;
  const fracMap: [number, string][] = [
    [0.125, '1/8'],
    [0.25, '1/4'],
    [0.333, '1/3'],
    [0.5, '1/2'],
    [0.667, '2/3'],
    [0.75, '3/4'],
  ];
  for (const [num, str] of fracMap) {
    if (Math.abs(frac - num) < 0.04) {
      return whole > 0 ? `${whole} ${str}` : str;
    }
  }
  if (Math.abs(frac) < 0.02) return String(whole);
  return rounded.toFixed(rounded < 10 ? 2 : 1).replace(/\.?0+$/, '');
}

export function formatIngredientLine(ing: RecipeIngredient, scale = 1): string {
  if (ing.quantity !== null && ing.quantity !== undefined) {
    const qty = formatQuantity(ing.quantity * scale);
    const unit = ing.unit ? ` ${ing.unit}` : '';
    const notes = ing.notes ? `, ${ing.notes}` : '';
    return `${qty}${unit} ${ing.name}${notes}`.trim();
  }
  const raw = ing.rawQuantity ? `${ing.rawQuantity} ` : '';
  const notes = ing.notes ? `, ${ing.notes}` : '';
  return `${raw}${ing.name}${notes}`.trim();
}

export function parseFractionInput(raw: string): number | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;
  if (/^\d+\s+\d+\/\d+$/.test(cleaned)) {
    const [w, f] = cleaned.split(/\s+/);
    const [num, den] = f.split('/').map(Number);
    if (den === 0) return null;
    return Number(w) + num / den;
  }
  if (/^\d+\/\d+$/.test(cleaned)) {
    const [num, den] = cleaned.split('/').map(Number);
    if (den === 0) return null;
    return num / den;
  }
  const n = Number(cleaned);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export interface ReconciledIngredient {
  name: string;
  quantity: number | null;
  unit: string;
  rawQuantity: string;
  department: GroceryDepartment;
  sourceRecipeIds: string[];
  notes: string;
}

/**
 * Combines duplicate ingredients ONLY when:
 * 1. Normalized ingredient names match exactly.
 * 2. Both have numeric quantities.
 * 3. Units are identical OR belong to the exact same convertible family (volume or weight),
 *    preserving clear unit display. Count units only merge if canonical unit strings match.
 * Incompatible units (e.g., cups vs oz, cloves vs tsp, or non-numeric amounts) are NEVER silently merged.
 */
export function reconcileIngredients(
  inputs: Array<{ ingredient: RecipeIngredient; recipeId: string; scale?: number }>,
): ReconciledIngredient[] {
  const results: ReconciledIngredient[] = [];

  for (const { ingredient, recipeId, scale = 1 } of inputs) {
    const nameKey = normalizeIngredientName(ingredient.name);
    const scaledQty =
      ingredient.quantity !== null && ingredient.quantity !== undefined
        ? ingredient.quantity * scale
        : null;
    const unitDef = normalizeUnit(ingredient.unit || '');
    const rawUnit = (ingredient.unit || '').trim().toLowerCase();

    const matchIndex = results.findIndex((existing) => {
      if (normalizeIngredientName(existing.name) !== nameKey) return false;
      if (scaledQty === null || existing.quantity === null) return false;
      const existingUnitDef = normalizeUnit(existing.unit || '');
      const existingRawUnit = (existing.unit || '').trim().toLowerCase();

      // Exact unit string match (covers unitless counts like "onion" + "onion")
      if (rawUnit === existingRawUnit) return true;
      // Same unit family conversion for volume/weight only (never count unless exact)
      if (
        unitDef &&
        existingUnitDef &&
        (unitDef.family === 'volume' || unitDef.family === 'weight') &&
        unitDef.family === existingUnitDef.family
      ) {
        return true;
      }
      // Same canonical count unit (e.g. "clove" vs "cloves")
      if (
        unitDef &&
        existingUnitDef &&
        unitDef.family === 'count' &&
        unitDef.canonical === existingUnitDef.canonical
      ) {
        return true;
      }
      return false;
    });

    if (matchIndex === -1) {
      results.push({
        name: ingredient.name.trim(),
        quantity: scaledQty !== null ? Math.round(scaledQty * 1000) / 1000 : null,
        unit: (ingredient.unit || '').trim(),
        rawQuantity:
          scaledQty !== null
            ? `${formatQuantity(scaledQty)}${ingredient.unit ? ` ${ingredient.unit.trim()}` : ''}`
            : ingredient.rawQuantity || '',
        department: ingredient.department || 'Other',
        sourceRecipeIds: recipeId ? [recipeId] : [],
        notes: ingredient.notes || '',
      });
    } else {
      const target = results[matchIndex];
      const targetUnitDef = normalizeUnit(target.unit || '');

      if (targetUnitDef && unitDef && targetUnitDef.canonical !== unitDef.canonical) {
        // Convert incoming to target unit cleanly within same volume/weight family
        const converted = (scaledQty! * unitDef.toBase) / targetUnitDef.toBase;
        target.quantity = Math.round((target.quantity! + converted) * 1000) / 1000;
      } else {
        target.quantity = Math.round((target.quantity! + scaledQty!) * 1000) / 1000;
      }
      target.rawQuantity = `${formatQuantity(target.quantity)}${target.unit ? ` ${target.unit}` : ''}`;
      if (recipeId && !target.sourceRecipeIds.includes(recipeId)) {
        target.sourceRecipeIds.push(recipeId);
      }
    }
  }

  return results;
}

export function convertMeasurement(value: number, fromUnit: string, toUnit: string): number | null {
  const from = normalizeUnit(fromUnit);
  const to = normalizeUnit(toUnit);
  if (!from || !to) return null;
  if (from.family !== to.family) return null;
  if (from.family === 'count' || from.family === 'other') return null;
  return (value * from.toBase) / to.toBase;
}

export function fahrenheitToCelsius(f: number): number {
  return ((f - 32) * 5) / 9;
}

export function celsiusToFahrenheit(c: number): number {
  return (c * 9) / 5 + 32;
}

export function getGasMarkFromF(f: number): string {
  const marks: [number, string][] = [
    [225, '1/4'],
    [250, '1/2'],
    [275, '1'],
    [300, '2'],
    [325, '3'],
    [350, '4'],
    [375, '5'],
    [400, '6'],
    [425, '7'],
    [450, '8'],
    [475, '9'],
    [500, '10'],
  ];
  let best = marks[0];
  let minDiff = Math.abs(f - marks[0][0]);
  for (const m of marks) {
    const diff = Math.abs(f - m[0]);
    if (diff < minDiff) {
      best = m;
      minDiff = diff;
    }
  }
  return minDiff <= 20 ? best[1] : 'Outside standard range';
}

export function formatMinutes(total: number): string {
  if (!total || total <= 0) return '0 min';
  const h = Math.floor(total / 60);
  const m = Math.round(total % 60);
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}
