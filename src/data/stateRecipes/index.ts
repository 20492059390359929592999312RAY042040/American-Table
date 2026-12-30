import { parseFractionInput } from '../../lib/units';
import { slugify } from '../../lib/validation';
import type { Recipe, RecipeIngredient } from '../../types/models';
import { GROUP_1_RECIPES } from './group1';
import { GROUP_2_RECIPES } from './group2';
import { GROUP_3_RECIPES } from './group3';
import { GROUP_4_RECIPES } from './group4';
import { GROUP_5_RECIPES } from './group5';
import type { RawStateRecipe } from './types';

const ALL_RAW_RECIPES: RawStateRecipe[] = [
  ...GROUP_1_RECIPES,
  ...GROUP_2_RECIPES,
  ...GROUP_3_RECIPES,
  ...GROUP_4_RECIPES,
  ...GROUP_5_RECIPES,
];

function buildCatalog(): Recipe[] {
  const countByState = new Map<string, number>();

  return ALL_RAW_RECIPES.map((raw) => {
    const nextIdx = (countByState.get(raw.state) ?? 0) + 1;
    countByState.set(raw.state, nextIdx);

    const safeState = raw.state.replace(/-/g, '_');
    const id = `st_${safeState}_${nextIdx}`;
    const ingredients: RecipeIngredient[] = raw.ingredients.map(([rawQty, unit, name, department]) => ({
      rawQuantity: rawQty,
      quantity: parseFractionInput(rawQty),
      unit,
      name,
      department,
    }));

    return {
      id,
      title: raw.title,
      slug: `${slugify(raw.title)}-${safeState}-${nextIdx}`.slice(0, 160),
      summary: raw.summary,
      story: raw.basis,
      authorId: 'american-table-editors',
      authorName: 'American Table Test Kitchen',
      category: raw.category,
      region: raw.region,
      states: [raw.state],
      imageUrl: raw.imageUrl,
      prepTimeMinutes: raw.prep,
      cookTimeMinutes: raw.cook,
      servings: raw.servings,
      difficulty: raw.difficulty,
      ingredients,
      instructions: raw.steps,
      historicalBasis: raw.basis,
      sourceType: 'editorial',
      status: 'published',
      isFeatured: Boolean(raw.featured),
    };
  });
}

export const ALL_STATE_RECIPES: Recipe[] = buildCatalog();

export const STATE_RECIPE_MAP: Map<string, Recipe> = new Map(
  ALL_STATE_RECIPES.map((recipe) => [recipe.id, recipe]),
);

const RECIPES_BY_STATE: Map<string, Recipe[]> = new Map();
for (const recipe of ALL_STATE_RECIPES) {
  for (const st of recipe.states) {
    const list = RECIPES_BY_STATE.get(st) ?? [];
    list.push(recipe);
    RECIPES_BY_STATE.set(st, list);
  }
}

export function getRecipesForState(stateSlug: string): Recipe[] {
  return RECIPES_BY_STATE.get(stateSlug) ?? [];
}

export function getFeaturedStateRecipes(): Recipe[] {
  return ALL_STATE_RECIPES.filter((r) => r.isFeatured && Boolean(r.imageUrl));
}

export function mergeRecipesWithCatalog(firestoreRecipes: Recipe[]): Recipe[] {
  const byId = new Map<string, Recipe>();
  for (const r of ALL_STATE_RECIPES) {
    byId.set(r.id, r);
  }
  // Firestore documents override catalog entries if same ID; community submissions appear first
  const community: Recipe[] = [];
  for (const r of firestoreRecipes) {
    if (byId.has(r.id)) {
      byId.set(r.id, r);
    } else {
      community.push(r);
    }
  }
  return [...community, ...Array.from(byId.values())];
}

export function getRecipeCountsByState(allRecipes: Recipe[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const recipe of allRecipes) {
    for (const st of recipe.states || []) {
      counts.set(st, (counts.get(st) ?? 0) + 1);
    }
  }
  return counts;
}
