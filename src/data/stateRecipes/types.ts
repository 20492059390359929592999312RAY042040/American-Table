import type { CulinaryRegion, Difficulty, GroceryDepartment } from '../../types/models';

export type IngredientTuple = [rawQty: string, unit: string, name: string, dept: GroceryDepartment];

export interface RawStateRecipe {
  state: string; // state slug e.g. 'alabama'
  region: CulinaryRegion;
  title: string;
  category: string;
  summary: string;
  prep: number;
  cook: number;
  servings: number;
  difficulty: Difficulty;
  basis: string;
  imageUrl?: string;
  featured?: boolean;
  ingredients: IngredientTuple[];
  steps: string[];
}

export const PHOTOS = {
  hero: '/src/assets/images/hero_american_table_1798668152948.jpg',
  cornbread: '/src/assets/images/recipe_cornbread_1798668152313.jpg',
  chowder: '/src/assets/images/recipe_clam_chowder_1798668153359.jpg',
  gumbo: '/src/assets/images/recipe_gumbo_1798668153155.jpg',
  applePie: '/src/assets/images/recipe_apple_pie_1798668153286.jpg',
  brisket: '/src/assets/images/recipe_smoked_brisket_1798668153602.jpg',
  crabCakes: '/src/assets/images/recipe_crab_cakes_1798668778021.jpg',
  keyLime: '/src/assets/images/recipe_key_lime_pie_1798668779575.jpg',
  shrimpGrits: '/src/assets/images/recipe_shrimp_grits_1798668780096.jpg',
  salmon: '/src/assets/images/recipe_salmon_cedar_1798668778683.jpg',
  greenChile: '/src/assets/images/recipe_green_chile_stew_1798668780878.jpg',
  pancakes: '/src/assets/images/recipe_blueberry_pancakes_1798668778803.jpg',
} as const;
