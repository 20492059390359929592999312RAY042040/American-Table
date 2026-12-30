import { Timestamp } from 'firebase/firestore';

export type MeasurementUnit = 'imperial' | 'metric';
export type Difficulty = 'Easy' | 'Moderate' | 'Challenging';
export type RecipeStatus = 'published' | 'pending' | 'flagged' | 'rejected';
export type RecipeSourceType = 'editorial' | 'community';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export const GROCERY_DEPARTMENTS = [
  'Produce',
  'Meat & Seafood',
  'Dairy & Eggs',
  'Bakery',
  'Pantry',
  'Spices & Herbs',
  'Frozen',
  'Beverages',
  'Other',
] as const;
export type GroceryDepartment = (typeof GROCERY_DEPARTMENTS)[number];

export const RECIPE_CATEGORIES = [
  'Breakfast & Brunch',
  'Soups & Stews',
  'Main Dishes',
  'BBQ & Smoked',
  'Breads & Biscuits',
  'Sides & Salads',
  'Seafood',
  'Desserts & Pies',
  'Drinks & Preserves',
] as const;

export const REPORT_REASONS = [
  'Spam',
  'Misleading Information',
  'Inappropriate Content',
  'Incorrect State Attribution',
  'Other',
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const CULINARY_REGIONS = [
  'New England',
  'Mid-Atlantic',
  'Southeast',
  'Gulf & Cajun',
  'Midwest',
  'Southwest & Texas',
  'Mountain West',
  'Pacific Coast',
  'Non-Contiguous',
] as const;
export type CulinaryRegion = (typeof CULINARY_REGIONS)[number];

export interface RecipeIngredient {
  name: string;
  quantity: number | null;
  unit: string;
  rawQuantity: string;
  notes?: string;
  department: GroceryDepartment;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  bio?: string;
  homeState?: string;
  measurementUnit: MeasurementUnit;
  dietaryPreferences?: string[];
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PublicProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  bio?: string;
  homeState?: string;
  updatedAt?: Timestamp | null;
}

export interface Recipe {
  id: string;
  title: string;
  slug: string;
  summary: string;
  story?: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  category: string;
  region: string;
  states: string[];
  imageUrl?: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: Difficulty;
  ingredients: RecipeIngredient[];
  instructions: string[];
  historicalBasis?: string;
  sourceType: RecipeSourceType;
  status: RecipeStatus;
  moderationNotes?: string;
  isFeatured: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface RecipePhoto {
  id: string;
  recipeId: string;
  uploaderId: string;
  uploaderName: string;
  imageUrl: string;
  caption?: string;
  kind: 'recipe' | 'review';
  createdAt?: Timestamp | null;
}

export interface RecipeReview {
  id: string; // matches userId to guarantee 1 review per user per recipe
  recipeId: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  rating: number;
  comment: string;
  photoUrl?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface SavedRecipe {
  recipeId: string;
  userId: string;
  recipeTitle: string;
  recipeCategory?: string;
  recipeImageUrl?: string;
  collectionIds: string[];
  personalNotes: string;
  savedAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CookbookCollection {
  id: string;
  userId: string;
  name: string;
  description?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface MealPlanEntry {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  mealType: MealType;
  recipeId?: string;
  title: string;
  servings: number;
  notes: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface GroceryList {
  id: string;
  userId: string;
  name: string;
  description?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface GroceryListItem {
  id: string;
  listId: string;
  userId: string;
  name: string;
  quantity: number | null;
  unit: string;
  rawQuantity: string;
  department: GroceryDepartment;
  purchased: boolean;
  sourceRecipeIds: string[];
  notes?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface RecipeReport {
  id: string;
  recipeId: string;
  recipeTitle: string;
  reporterId: string;
  reason: ReportReason;
  details: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt?: Timestamp | null;
}

export interface StateDefinition {
  name: string;
  slug: string;
  code: string;
  region: CulinaryRegion;
  tagline: string;
  traditions: { title: string; description: string }[];
  categories: string[];
  signatureIngredients: string[];
}
