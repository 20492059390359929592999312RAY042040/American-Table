import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
} from 'firebase/storage';
import { db, storage, handleFirestoreError, OperationType, BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/firebase';
import { generateDocId, clampText, slugify } from '../lib/validation';
import { EDITORIAL_SEED_RECIPES } from '../data/seedRecipes';
import type {
  UserProfile,
  PublicProfile,
  Recipe,
  RecipePhoto,
  RecipeReview,
  SavedRecipe,
  CookbookCollection,
  MealPlanEntry,
  GroceryList,
  GroceryListItem,
  RecipeReport,
  GroceryDepartment,
  MealType,
  ReportReason,
  RecipeStatus,
} from '../types/models';

// ------------------------------------------------------------------
// User Profiles (PII Isolated under /users/{uid})
// ------------------------------------------------------------------
export async function ensureUserProfile(user: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}): Promise<UserProfile> {
  const userRef = doc(db, 'users', user.uid);
  const pubRef = doc(db, 'public_profiles', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const displayName = clampText(user.displayName || user.email?.split('@')[0] || 'Home Cook', 80);
    const email = (user.email || '').trim().slice(0, 200);
    const photoURL = user.photoURL && user.photoURL.startsWith('https://') ? user.photoURL.slice(0, 1000) : '';

    const newProfile = {
      uid: user.uid,
      email,
      displayName,
      photoURL,
      bio: '',
      homeState: '',
      measurementUnit: 'imperial' as const,
      dietaryPreferences: [] as string[],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(userRef, newProfile);
    await setDoc(pubRef, {
      uid: user.uid,
      displayName,
      photoURL,
      bio: '',
      homeState: '',
      updatedAt: serverTimestamp(),
    });
    const created = await getDoc(userRef);
    return created.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: {
    displayName: string;
    photoURL: string;
    bio: string;
    homeState: string;
    measurementUnit: 'imperial' | 'metric';
    dietaryPreferences: string[];
  },
): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const pubRef = doc(db, 'public_profiles', uid);
  try {
    const cleanName = clampText(updates.displayName, 80) || 'Home Cook';
    const cleanPhoto = updates.photoURL.trim().slice(0, 1000);
    const cleanBio = clampText(updates.bio, 400);
    const cleanState = clampText(updates.homeState, 60);
    const cleanPrefs = updates.dietaryPreferences.slice(0, 10).map((p) => p.trim()).filter(Boolean);

    await updateDoc(userRef, {
      displayName: cleanName,
      photoURL: cleanPhoto,
      bio: cleanBio,
      homeState: cleanState,
      measurementUnit: updates.measurementUnit,
      dietaryPreferences: cleanPrefs,
      updatedAt: serverTimestamp(),
    });

    await setDoc(
      pubRef,
      {
        uid,
        displayName: cleanName,
        photoURL: cleanPhoto,
        bio: cleanBio,
        homeState: cleanState,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function getPublicProfile(uid: string): Promise<PublicProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'public_profiles', uid));
    return snap.exists() ? (snap.data() as PublicProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `public_profiles/${uid}`);
  }
}

export function isUserAdminEmail(email?: string | null, emailVerified?: boolean): boolean {
  return Boolean(email && emailVerified && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase());
}

// ------------------------------------------------------------------
// Optional Firebase Storage upload (gracefully reports setup note if bucket disabled)
// ------------------------------------------------------------------
export async function uploadImageFile(file: File, folder: string): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be smaller than 5 MB.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
  const storageRef = ref(storage, `${folder}/${Date.now()}_${safeName}`);
  try {
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('storage/unauthorized') || message.includes('storage/unknown') || message.includes('bucket')) {
      throw new Error(
        'Cloud file uploads require Firebase Storage to be enabled in the Firebase Console. For now, please paste an HTTPS image URL or choose one of our kitchen photographs.',
      );
    }
    throw new Error(`Upload failed: ${message}`);
  }
}

// ------------------------------------------------------------------
// Recipes
// ------------------------------------------------------------------
export async function listPublishedRecipes(maxCount = 60): Promise<Recipe[]> {
  try {
    const q = query(
      collection(db, 'recipes'),
      where('status', '==', 'published'),
      limit(maxCount),
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Recipe);
    return items.sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      const tA = a.createdAt?.toMillis?.() ?? 0;
      const tB = b.createdAt?.toMillis?.() ?? 0;
      return tB - tA;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'recipes');
  }
}

export async function listRecipesByAuthor(authorId: string): Promise<Recipe[]> {
  try {
    const q = query(
      collection(db, 'recipes'),
      where('authorId', '==', authorId),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Recipe);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'recipes');
  }
}

export async function listAllRecipesForModeration(): Promise<Recipe[]> {
  try {
    const q = query(collection(db, 'recipes'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Recipe);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'recipes');
  }
}

export async function getRecipeById(recipeId: string): Promise<Recipe | null> {
  try {
    const snap = await getDoc(doc(db, 'recipes', recipeId));
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as Recipe) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `recipes/${recipeId}`);
  }
}

export async function createRecipe(
  author: { uid: string; displayName: string; photoURL?: string },
  input: Omit<Recipe, 'id' | 'slug' | 'authorId' | 'authorName' | 'authorPhoto' | 'sourceType' | 'isFeatured' | 'createdAt' | 'updatedAt' | 'moderationNotes'>,
  isAdmin = false,
): Promise<string> {
  const id = generateDocId('rcp');
  const slug = `${slugify(input.title) || 'recipe'}-${id.slice(-5).toLowerCase()}`;
  const path = `recipes/${id}`;
  try {
    await setDoc(doc(db, 'recipes', id), {
      title: clampText(input.title, 140),
      slug: slug.slice(0, 160),
      summary: clampText(input.summary, 400),
      story: clampText(input.story || '', 2500),
      authorId: author.uid,
      authorName: clampText(author.displayName || 'Home Cook', 80),
      authorPhoto: (author.photoURL || '').slice(0, 1000),
      category: clampText(input.category, 60),
      region: clampText(input.region, 60),
      states: input.states.slice(0, 5),
      imageUrl: (input.imageUrl || '').trim().slice(0, 1000),
      prepTimeMinutes: Math.max(0, Math.min(10080, Number(input.prepTimeMinutes) || 0)),
      cookTimeMinutes: Math.max(0, Math.min(10080, Number(input.cookTimeMinutes) || 0)),
      servings: Math.max(1, Math.min(100, Number(input.servings) || 4)),
      difficulty: input.difficulty,
      ingredients: input.ingredients.slice(0, 50),
      instructions: input.instructions.slice(0, 35).map((s) => s.trim()).filter(Boolean),
      historicalBasis: clampText(input.historicalBasis || '', 600),
      sourceType: isAdmin ? 'editorial' : 'community',
      status: input.status === 'pending' ? 'pending' : 'published',
      isFeatured: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateRecipe(
  recipeId: string,
  input: Partial<Omit<Recipe, 'id' | 'authorId' | 'createdAt' | 'updatedAt' | 'sourceType' | 'isFeatured'>>,
): Promise<void> {
  const path = `recipes/${recipeId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (input.title !== undefined) {
      payload.title = clampText(input.title, 140);
      payload.slug = `${slugify(input.title) || 'recipe'}-${recipeId.slice(-5).toLowerCase()}`.slice(0, 160);
    }
    if (input.summary !== undefined) payload.summary = clampText(input.summary, 400);
    if (input.story !== undefined) payload.story = clampText(input.story, 2500);
    if (input.category !== undefined) payload.category = clampText(input.category, 60);
    if (input.region !== undefined) payload.region = clampText(input.region, 60);
    if (input.states !== undefined) payload.states = input.states.slice(0, 5);
    if (input.imageUrl !== undefined) payload.imageUrl = input.imageUrl.trim().slice(0, 1000);
    if (input.prepTimeMinutes !== undefined) payload.prepTimeMinutes = Math.max(0, Math.min(10080, Number(input.prepTimeMinutes) || 0));
    if (input.cookTimeMinutes !== undefined) payload.cookTimeMinutes = Math.max(0, Math.min(10080, Number(input.cookTimeMinutes) || 0));
    if (input.servings !== undefined) payload.servings = Math.max(1, Math.min(100, Number(input.servings) || 4));
    if (input.difficulty !== undefined) payload.difficulty = input.difficulty;
    if (input.ingredients !== undefined) payload.ingredients = input.ingredients.slice(0, 50);
    if (input.instructions !== undefined) payload.instructions = input.instructions.slice(0, 35).map((s) => s.trim()).filter(Boolean);
    if (input.historicalBasis !== undefined) payload.historicalBasis = clampText(input.historicalBasis, 600);
    if (input.status !== undefined) payload.status = input.status;
    if (input.authorName !== undefined) payload.authorName = clampText(input.authorName, 80);
    if (input.authorPhoto !== undefined) payload.authorPhoto = input.authorPhoto.slice(0, 1000);

    await updateDoc(doc(db, 'recipes', recipeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function moderateRecipe(
  recipeId: string,
  status: RecipeStatus,
  moderationNotes: string,
  isFeatured?: boolean,
): Promise<void> {
  try {
    const payload: Record<string, unknown> = {
      status,
      moderationNotes: clampText(moderationNotes, 600),
      updatedAt: serverTimestamp(),
    };
    if (isFeatured !== undefined) payload.isFeatured = isFeatured;
    await updateDoc(doc(db, 'recipes', recipeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `recipes/${recipeId}`);
  }
}

export async function deleteRecipe(recipeId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'recipes', recipeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `recipes/${recipeId}`);
  }
}

export async function seedEditorialRecipes(adminUser: { uid: string; displayName: string; photoURL?: string }): Promise<number> {
  try {
    const batch = writeBatch(db);
    let count = 0;
    for (const item of EDITORIAL_SEED_RECIPES) {
      const id = `editorial_${item.slug.replace(/[^a-z0-9]/g, '_').slice(0, 48)}`;
      const refDoc = doc(db, 'recipes', id);
      const existing = await getDoc(refDoc);
      if (existing.exists()) continue;
      batch.set(refDoc, {
        ...item,
        authorId: adminUser.uid,
        authorName: item.authorName,
        authorPhoto: adminUser.photoURL || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      count++;
    }
    if (count > 0) {
      await batch.commit();
    }
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'recipes');
  }
}

// ------------------------------------------------------------------
// Recipe Photos & Reviews
// ------------------------------------------------------------------
export async function listRecipePhotos(recipeId: string): Promise<RecipePhoto[]> {
  try {
    const q = query(collection(db, 'recipes', recipeId, 'photos'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as RecipePhoto);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `recipes/${recipeId}/photos`);
  }
}

export async function addRecipePhoto(
  recipeId: string,
  user: { uid: string; displayName: string },
  imageUrl: string,
  caption: string,
  kind: 'recipe' | 'review' = 'recipe',
): Promise<string> {
  const id = generateDocId('pho');
  try {
    await setDoc(doc(db, 'recipes', recipeId, 'photos', id), {
      recipeId,
      uploaderId: user.uid,
      uploaderName: clampText(user.displayName || 'Home Cook', 80),
      imageUrl: imageUrl.trim().slice(0, 1000),
      caption: clampText(caption, 240),
      kind,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `recipes/${recipeId}/photos/${id}`);
  }
}

export async function deleteRecipePhoto(recipeId: string, photoId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'recipes', recipeId, 'photos', photoId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `recipes/${recipeId}/photos/${photoId}`);
  }
}

export async function listRecipeReviews(recipeId: string): Promise<RecipeReview[]> {
  try {
    const q = query(collection(db, 'recipes', recipeId, 'reviews'), orderBy('updatedAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as RecipeReview);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `recipes/${recipeId}/reviews`);
  }
}

export async function upsertRecipeReview(
  recipeId: string,
  user: { uid: string; displayName: string; photoURL?: string },
  rating: number,
  comment: string,
  photoUrl: string,
): Promise<void> {
  const reviewRef = doc(db, 'recipes', recipeId, 'reviews', user.uid);
  try {
    const existing = await getDoc(reviewRef);
    const cleanRating = Math.max(1, Math.min(5, Math.round(rating)));
    const cleanComment = clampText(comment, 1200);
    const cleanPhoto = photoUrl.trim().slice(0, 1000);
    const cleanName = clampText(user.displayName || 'Home Cook', 80);

    if (existing.exists()) {
      await updateDoc(reviewRef, {
        userName: cleanName,
        userPhoto: (user.photoURL || '').slice(0, 1000),
        rating: cleanRating,
        comment: cleanComment,
        photoUrl: cleanPhoto,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(reviewRef, {
        recipeId,
        userId: user.uid,
        userName: cleanName,
        userPhoto: (user.photoURL || '').slice(0, 1000),
        rating: cleanRating,
        comment: cleanComment,
        photoUrl: cleanPhoto,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `recipes/${recipeId}/reviews/${user.uid}`);
  }
}

export async function deleteRecipeReview(recipeId: string, reviewUserId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'recipes', recipeId, 'reviews', reviewUserId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `recipes/${recipeId}/reviews/${reviewUserId}`);
  }
}

// ------------------------------------------------------------------
// Personal Cookbook (Saved Recipes & Collections)
// ------------------------------------------------------------------
export async function listSavedRecipes(uid: string): Promise<SavedRecipe[]> {
  try {
    const q = query(collection(db, 'users', uid, 'saved_recipes'), orderBy('savedAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SavedRecipe);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/saved_recipes`);
  }
}

export async function getSavedRecipe(uid: string, recipeId: string): Promise<SavedRecipe | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'saved_recipes', recipeId));
    return snap.exists() ? (snap.data() as SavedRecipe) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}/saved_recipes/${recipeId}`);
  }
}

export async function saveRecipeToCookbook(
  uid: string,
  recipe: { id: string; title: string; category?: string; imageUrl?: string },
  collectionIds: string[] = [],
  personalNotes = '',
): Promise<void> {
  const refDoc = doc(db, 'users', uid, 'saved_recipes', recipe.id);
  try {
    const existing = await getDoc(refDoc);
    if (existing.exists()) {
      await updateDoc(refDoc, {
        recipeTitle: clampText(recipe.title, 140),
        recipeCategory: clampText(recipe.category || '', 60),
        recipeImageUrl: (recipe.imageUrl || '').slice(0, 1000),
        collectionIds: collectionIds.slice(0, 20),
        personalNotes: clampText(personalNotes, 1500),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(refDoc, {
        userId: uid,
        recipeId: recipe.id,
        recipeTitle: clampText(recipe.title, 140),
        recipeCategory: clampText(recipe.category || '', 60),
        recipeImageUrl: (recipe.imageUrl || '').slice(0, 1000),
        collectionIds: collectionIds.slice(0, 20),
        personalNotes: clampText(personalNotes, 1500),
        savedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/saved_recipes/${recipe.id}`);
  }
}

export async function removeSavedRecipe(uid: string, recipeId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', uid, 'saved_recipes', recipeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/saved_recipes/${recipeId}`);
  }
}

export async function listCollections(uid: string): Promise<CookbookCollection[]> {
  try {
    const q = query(collection(db, 'users', uid, 'collections'), orderBy('createdAt', 'asc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as CookbookCollection);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/collections`);
  }
}

export async function createCollection(uid: string, name: string, description = ''): Promise<string> {
  const id = generateDocId('col');
  try {
    await setDoc(doc(db, 'users', uid, 'collections', id), {
      userId: uid,
      name: clampText(name, 80),
      description: clampText(description, 240),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${uid}/collections/${id}`);
  }
}

export async function renameCollection(uid: string, collectionId: string, name: string, description = ''): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid, 'collections', collectionId), {
      name: clampText(name, 80),
      description: clampText(description, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/collections/${collectionId}`);
  }
}

export async function deleteCollection(uid: string, collectionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', uid, 'collections', collectionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/collections/${collectionId}`);
  }
}

// ------------------------------------------------------------------
// Meal Preparation Calendar
// ------------------------------------------------------------------
export async function listMealPlans(uid: string, startDate?: string, endDate?: string): Promise<MealPlanEntry[]> {
  try {
    const colRef = collection(db, 'users', uid, 'meal_plans');
    const q =
      startDate && endDate
        ? query(colRef, where('date', '>=', startDate), where('date', '<=', endDate), limit(200))
        : query(colRef, orderBy('date', 'asc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as MealPlanEntry);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/meal_plans`);
  }
}

export async function createMealPlanEntry(
  uid: string,
  entry: {
    date: string;
    mealType: MealType;
    recipeId?: string;
    title: string;
    servings: number;
    notes: string;
  },
): Promise<string> {
  const id = generateDocId('meal');
  try {
    await setDoc(doc(db, 'users', uid, 'meal_plans', id), {
      userId: uid,
      date: entry.date,
      mealType: entry.mealType,
      recipeId: entry.recipeId || '',
      title: clampText(entry.title, 140),
      servings: Math.max(1, Math.min(100, Number(entry.servings) || 4)),
      notes: clampText(entry.notes, 600),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${uid}/meal_plans/${id}`);
  }
}

export async function updateMealPlanEntry(
  uid: string,
  mealId: string,
  entry: Partial<{
    date: string;
    mealType: MealType;
    recipeId: string;
    title: string;
    servings: number;
    notes: string;
  }>,
): Promise<void> {
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (entry.date !== undefined) payload.date = entry.date;
    if (entry.mealType !== undefined) payload.mealType = entry.mealType;
    if (entry.recipeId !== undefined) payload.recipeId = entry.recipeId;
    if (entry.title !== undefined) payload.title = clampText(entry.title, 140);
    if (entry.servings !== undefined) payload.servings = Math.max(1, Math.min(100, Number(entry.servings) || 4));
    if (entry.notes !== undefined) payload.notes = clampText(entry.notes, 600);
    await updateDoc(doc(db, 'users', uid, 'meal_plans', mealId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/meal_plans/${mealId}`);
  }
}

export async function deleteMealPlanEntry(uid: string, mealId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', uid, 'meal_plans', mealId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/meal_plans/${mealId}`);
  }
}

// ------------------------------------------------------------------
// Grocery Lists & Items
// ------------------------------------------------------------------
export async function listGroceryLists(uid: string): Promise<GroceryList[]> {
  try {
    const q = query(collection(db, 'users', uid, 'grocery_lists'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as GroceryList);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/grocery_lists`);
  }
}

export async function createGroceryList(uid: string, name: string, description = ''): Promise<string> {
  const id = generateDocId('list');
  try {
    await setDoc(doc(db, 'users', uid, 'grocery_lists', id), {
      userId: uid,
      name: clampText(name, 100),
      description: clampText(description, 240),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${uid}/grocery_lists/${id}`);
  }
}

export async function renameGroceryList(uid: string, listId: string, name: string, description = ''): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid, 'grocery_lists', listId), {
      name: clampText(name, 100),
      description: clampText(description, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/grocery_lists/${listId}`);
  }
}

export async function deleteGroceryList(uid: string, listId: string): Promise<void> {
  try {
    const items = await listGroceryItems(uid, listId);
    const batch = writeBatch(db);
    for (const item of items) {
      batch.delete(doc(db, 'users', uid, 'grocery_lists', listId, 'items', item.id));
    }
    batch.delete(doc(db, 'users', uid, 'grocery_lists', listId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/grocery_lists/${listId}`);
  }
}

export async function listGroceryItems(uid: string, listId: string): Promise<GroceryListItem[]> {
  try {
    const q = query(collection(db, 'users', uid, 'grocery_lists', listId, 'items'), limit(300));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as GroceryListItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/grocery_lists/${listId}/items`);
  }
}

export async function addGroceryItem(
  uid: string,
  listId: string,
  item: {
    name: string;
    quantity: number | null;
    unit: string;
    rawQuantity: string;
    department: GroceryDepartment;
    sourceRecipeIds?: string[];
    notes?: string;
  },
): Promise<string> {
  const id = generateDocId('itm');
  try {
    await setDoc(doc(db, 'users', uid, 'grocery_lists', listId, 'items', id), {
      listId,
      userId: uid,
      name: clampText(item.name, 140),
      quantity: item.quantity,
      unit: clampText(item.unit, 40),
      rawQuantity: clampText(item.rawQuantity, 80),
      department: item.department,
      purchased: false,
      sourceRecipeIds: (item.sourceRecipeIds || []).slice(0, 20),
      notes: clampText(item.notes || '', 200),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${uid}/grocery_lists/${listId}/items/${id}`);
  }
}

export async function updateGroceryItem(
  uid: string,
  listId: string,
  itemId: string,
  updates: Partial<Pick<GroceryListItem, 'name' | 'quantity' | 'unit' | 'rawQuantity' | 'department' | 'purchased' | 'sourceRecipeIds' | 'notes'>>,
): Promise<void> {
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.name !== undefined) payload.name = clampText(updates.name, 140);
    if (updates.quantity !== undefined) payload.quantity = updates.quantity;
    if (updates.unit !== undefined) payload.unit = clampText(updates.unit, 40);
    if (updates.rawQuantity !== undefined) payload.rawQuantity = clampText(updates.rawQuantity, 80);
    if (updates.department !== undefined) payload.department = updates.department;
    if (updates.purchased !== undefined) payload.purchased = updates.purchased;
    if (updates.sourceRecipeIds !== undefined) payload.sourceRecipeIds = updates.sourceRecipeIds.slice(0, 20);
    if (updates.notes !== undefined) payload.notes = clampText(updates.notes, 200);
    await updateDoc(doc(db, 'users', uid, 'grocery_lists', listId, 'items', itemId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/grocery_lists/${listId}/items/${itemId}`);
  }
}

export async function deleteGroceryItem(uid: string, listId: string, itemId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', uid, 'grocery_lists', listId, 'items', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/grocery_lists/${listId}/items/${itemId}`);
  }
}

export async function batchAddGroceryItems(
  uid: string,
  listId: string,
  items: Array<{
    name: string;
    quantity: number | null;
    unit: string;
    rawQuantity: string;
    department: GroceryDepartment;
    sourceRecipeIds: string[];
    notes?: string;
  }>,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const item of items.slice(0, 100)) {
      const id = generateDocId('itm');
      batch.set(doc(db, 'users', uid, 'grocery_lists', listId, 'items', id), {
        listId,
        userId: uid,
        name: clampText(item.name, 140),
        quantity: item.quantity,
        unit: clampText(item.unit, 40),
        rawQuantity: clampText(item.rawQuantity, 80),
        department: item.department,
        purchased: false,
        sourceRecipeIds: item.sourceRecipeIds.slice(0, 20),
        notes: clampText(item.notes || '', 200),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/grocery_lists/${listId}/items`);
  }
}

// ------------------------------------------------------------------
// Moderation Reports
// ------------------------------------------------------------------
export async function submitRecipeReport(
  reporterId: string,
  recipeId: string,
  recipeTitle: string,
  reason: ReportReason,
  details: string,
): Promise<string> {
  const id = generateDocId('rpt');
  try {
    await setDoc(doc(db, 'recipe_reports', id), {
      recipeId,
      recipeTitle: clampText(recipeTitle, 140),
      reporterId,
      reason,
      details: clampText(details, 600),
      status: 'open',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `recipe_reports/${id}`);
  }
}

export async function listReportsForModeration(): Promise<RecipeReport[]> {
  try {
    const q = query(collection(db, 'recipe_reports'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as RecipeReport);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'recipe_reports');
  }
}

export async function updateReportStatus(reportId: string, status: 'open' | 'resolved' | 'dismissed'): Promise<void> {
  try {
    await updateDoc(doc(db, 'recipe_reports', reportId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `recipe_reports/${reportId}`);
  }
}
