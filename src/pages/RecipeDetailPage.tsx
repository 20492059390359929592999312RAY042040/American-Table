import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CalendarPlus,
  ShoppingBasket,
  Printer,
  Star,
  Flag,
  Trash2,
  Pencil,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { RecipeImage } from '../components/RecipeImage';
import { getStateName } from '../data/states';
import { STATE_RECIPE_MAP } from '../data/stateRecipes';
import {
  formatIngredientLine,
  formatMinutes,
  reconcileIngredients,
} from '../lib/units';
import { formatUserFacingError } from '../lib/firebase';
import { isValidSafeUrl } from '../lib/validation';
import {
  addRecipePhoto,
  batchAddGroceryItems,
  createGroceryList,
  createMealPlanEntry,
  deleteRecipe,
  deleteRecipePhoto,
  deleteRecipeReview,
  getRecipeById,
  getSavedRecipe,
  listCollections,
  listGroceryItems,
  listGroceryLists,
  listRecipePhotos,
  listRecipeReviews,
  removeSavedRecipe,
  saveRecipeToCookbook,
  submitRecipeReport,
  updateGroceryItem,
  uploadImageFile,
  upsertRecipeReview,
} from '../services/firestoreService';
import {
  REPORT_REASONS,
  type CookbookCollection,
  type GroceryList,
  type MealType,
  type Recipe,
  type RecipePhoto,
  type RecipeReview,
  type ReportReason,
  type SavedRecipe,
} from '../types/models';

export function RecipeDetailPage() {
  const { recipeId = '' } = useParams<{ recipeId: string }>();
  const navigate = useNavigate();
  const { user, profile, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [servings, setServings] = useState(4);
  const [savedRecord, setSavedRecord] = useState<SavedRecipe | null>(null);
  const [collections, setCollections] = useState<CookbookCollection[]>([]);
  const [notesDraft, setNotesDraft] = useState('');
  const [showSavePanel, setShowSavePanel] = useState(false);

  const [reviews, setReviews] = useState<RecipeReview[]>([]);
  const [photos, setPhotos] = useState<RecipePhoto[]>([]);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewPhotoUrl, setReviewPhotoUrl] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [showMealModal, setShowMealModal] = useState(false);
  const [mealDate, setMealDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [mealType, setMealType] = useState<MealType>('dinner');
  const [mealNotes, setMealNotes] = useState('');

  const [showGroceryModal, setShowGroceryModal] = useState(false);
  const [groceryLists, setGroceryLists] = useState<GroceryList[]>([]);
  const [targetListId, setTargetListId] = useState('');
  const [newListName, setNewListName] = useState('');

  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('Misleading Information');
  const [reportDetails, setReportDetails] = useState('');

  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);

    async function load() {
      const catalogMatch = STATE_RECIPE_MAP.get(recipeId) || null;
      let loaded: Recipe | null = catalogMatch;
      try {
        const fsDoc = await getRecipeById(recipeId);
        if (fsDoc) loaded = fsDoc;
      } catch {
        // Catalog recipe remains viewable even if Firestore fetch is restricted/offline
      }

      if (!active) return;
      if (!loaded) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setRecipe(loaded);
      setServings(loaded.servings || 4);
      setLoading(false);

      // Load reviews & community photos
      listRecipeReviews(recipeId)
        .then((revs) => {
          if (!active) return;
          setReviews(revs);
          if (user) {
            const mine = revs.find((r) => r.userId === user.uid);
            if (mine) {
              setReviewRating(mine.rating);
              setReviewComment(mine.comment);
              setReviewPhotoUrl(mine.photoUrl || '');
            }
          }
        })
        .catch(() => {});

      listRecipePhotos(recipeId)
        .then((p) => {
          if (active) setPhotos(p);
        })
        .catch(() => {});
    }

    load();
    return () => {
      active = false;
    };
  }, [recipeId, user]);

  useEffect(() => {
    if (!user || !recipeId) {
      setSavedRecord(null);
      setCollections([]);
      return;
    }
    let active = true;
    Promise.all([getSavedRecipe(user.uid, recipeId), listCollections(user.uid)])
      .then(([saved, cols]) => {
        if (!active) return;
        setSavedRecord(saved);
        setNotesDraft(saved?.personalNotes || '');
        setCollections(cols);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, recipeId]);

  const scale = useMemo(() => {
    if (!recipe?.servings || recipe.servings <= 0) return 1;
    return servings / recipe.servings;
  }, [recipe, servings]);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return null;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  const myReview = useMemo(
    () => (user ? reviews.find((r) => r.userId === user.uid) || null : null),
    [reviews, user],
  );

  const canManageRecipe = Boolean(
    recipe && !recipe.id.startsWith('st_') && user && (recipe.authorId === user.uid || isAdmin),
  );

  const requireLogin = () => {
    showToast('Please sign in to save changes to your account.', 'info');
    navigate('/auth');
  };

  const handleToggleSave = async () => {
    if (!user) return requireLogin();
    if (!recipe) return;
    try {
      if (savedRecord) {
        await removeSavedRecipe(user.uid, recipe.id);
        setSavedRecord(null);
        setNotesDraft('');
        setShowSavePanel(false);
        showToast('Removed from your cookbook.', 'info');
      } else {
        await saveRecipeToCookbook(user.uid, recipe, [], '');
        const fresh = await getSavedRecipe(user.uid, recipe.id);
        setSavedRecord(fresh);
        setShowSavePanel(true);
        showToast('Saved to your personal cookbook.', 'success');
      }
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleToggleCollection = async (colId: string) => {
    if (!user || !recipe) return;
    const current = savedRecord?.collectionIds || [];
    const next = current.includes(colId)
      ? current.filter((id) => id !== colId)
      : [...current, colId];
    try {
      await saveRecipeToCookbook(user.uid, recipe, next, notesDraft);
      const fresh = await getSavedRecipe(user.uid, recipe.id);
      setSavedRecord(fresh);
      showToast('Updated cookbook collections.', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleSaveNotes = async () => {
    if (!user || !recipe) return;
    try {
      await saveRecipeToCookbook(user.uid, recipe, savedRecord?.collectionIds || [], notesDraft);
      const fresh = await getSavedRecipe(user.uid, recipe.id);
      setSavedRecord(fresh);
      showToast('Personal notes saved.', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleOpenGroceryModal = async () => {
    if (!user) return requireLogin();
    try {
      const lists = await listGroceryLists(user.uid);
      setGroceryLists(lists);
      setTargetListId(lists[0]?.id || '__new__');
      setShowGroceryModal(true);
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleAddToGrocery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !recipe) return;
    try {
      let listId = targetListId;
      if (!listId || listId === '__new__') {
        const cleanName = newListName.trim() || `${recipe.title} Groceries`;
        listId = await createGroceryList(user.uid, cleanName, '');
      }
      const existingItems = await listGroceryItems(user.uid, listId);
      const combinedInputs = [
        ...existingItems.map((it) => ({
          ingredient: {
            name: it.name,
            quantity: it.quantity,
            unit: it.unit,
            rawQuantity: it.rawQuantity,
            department: it.department,
            notes: it.notes,
          },
          recipeId: it.sourceRecipeIds[0] || '',
          scale: 1,
        })),
        ...recipe.ingredients.map((ing) => ({
          ingredient: ing,
          recipeId: recipe.id,
          scale,
        })),
      ];
      const reconciled = reconcileIngredients(combinedInputs);
      const existingMap = new Map(existingItems.map((it) => [`${it.name.toLowerCase()}|${it.unit.toLowerCase()}`, it]));

      const toAdd = [];
      let mergedCount = 0;
      for (const item of reconciled) {
        const key = `${item.name.toLowerCase()}|${item.unit.toLowerCase()}`;
        const existingMatch = existingMap.get(key);
        if (existingMatch && item.sourceRecipeIds.includes(recipe.id)) {
          if (existingMatch.quantity !== item.quantity || existingMatch.rawQuantity !== item.rawQuantity) {
            await updateGroceryItem(user.uid, listId, existingMatch.id, {
              quantity: item.quantity,
              rawQuantity: item.rawQuantity,
              sourceRecipeIds: Array.from(new Set([...existingMatch.sourceRecipeIds, recipe.id])).slice(0, 20),
            });
            mergedCount++;
          }
        } else if (!existingMatch) {
          toAdd.push(item);
        }
      }
      if (toAdd.length > 0) {
        await batchAddGroceryItems(user.uid, listId, toAdd);
      }
      setShowGroceryModal(false);
      setNewListName('');
      showToast(
        `Added ${toAdd.length} new ingredient${toAdd.length === 1 ? '' : 's'}${mergedCount ? ` and combined ${mergedCount} matching` : ''}.`,
        'success',
      );
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleScheduleMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !recipe) return;
    try {
      await createMealPlanEntry(user.uid, {
        date: mealDate,
        mealType,
        recipeId: recipe.id,
        title: recipe.title,
        servings,
        notes: mealNotes,
      });
      setShowMealModal(false);
      setMealNotes('');
      showToast(`Scheduled for ${mealDate} (${mealType}).`, 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return requireLogin();
    if (!recipe) return;
    if (reviewPhotoUrl && !isValidSafeUrl(reviewPhotoUrl)) {
      showToast('Please enter a valid HTTPS photo URL.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      await upsertRecipeReview(
        recipe.id,
        {
          uid: user.uid,
          displayName: profile?.displayName || user.displayName || 'Home Cook',
          photoURL: profile?.photoURL || user.photoURL || '',
        },
        reviewRating,
        reviewComment,
        reviewPhotoUrl,
      );
      const fresh = await listRecipeReviews(recipe.id);
      setReviews(fresh);
      showToast(myReview ? 'Your review was updated.' : 'Review published. Thank you!', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!user || !recipe) return;
    try {
      await deleteRecipeReview(recipe.id, user.uid);
      setReviews((prev) => prev.filter((r) => r.userId !== user.uid));
      setReviewComment('');
      setReviewPhotoUrl('');
      setReviewRating(5);
      showToast('Review deleted.', 'info');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleFileUpload = async (file: File) => {
    setUploadingPhoto(true);
    try {
      const url = await uploadImageFile(file, `recipe_photos/${recipeId}`);
      setPhotoUrlInput(url);
      showToast('Photo uploaded cleanly.', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !recipe) return;
    if (!photoUrlInput.trim() || !isValidSafeUrl(photoUrlInput)) {
      showToast('Please provide a valid HTTPS image URL.', 'error');
      return;
    }
    try {
      await addRecipePhoto(
        recipe.id,
        { uid: user.uid, displayName: profile?.displayName || user.displayName || 'Home Cook' },
        photoUrlInput.trim(),
        photoCaption.trim(),
        'recipe',
      );
      const fresh = await listRecipePhotos(recipe.id);
      setPhotos(fresh);
      setPhotoUrlInput('');
      setPhotoCaption('');
      setShowPhotoModal(false);
      showToast('Kitchen photo added.', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !recipe) return requireLogin();
    try {
      await submitRecipeReport(user.uid, recipe.id, recipe.title, reportReason, reportDetails);
      setShowReportModal(false);
      setReportDetails('');
      showToast('Report submitted for moderation review.', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleDeleteRecipe = async () => {
    if (!recipe || !canManageRecipe) return;
    setDeleting(true);
    try {
      await deleteRecipe(recipe.id);
      showToast('Recipe deleted.', 'info');
      navigate('/recipes');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-20 text-center text-sm text-[#716A61]">
        Opening recipe plate...
      </div>
    );
  }

  if (notFound || !recipe) {
    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#1E1B18] mb-3">Recipe Not Found</h1>
        <p className="text-sm text-[#534D45] mb-6">
          This recipe may have been removed or the URL is incorrect.
        </p>
        <Link to="/recipes" className="px-5 py-2.5 bg-[#0F4C54] text-white text-sm font-medium">
          Browse All Recipes
        </Link>
      </div>
    );
  }

  const totalMinutes = (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0);
  const firstStateSlug = recipe.states?.[0];
  const firstStateName = firstStateSlug ? getStateName(firstStateSlug) : recipe.region;

  return (
    <article className="max-w-[1100px] mx-auto px-4 sm:px-6 py-8 w-full">
      <div className="flex items-center justify-between gap-4 mb-6 no-print">
        <Link
          to={firstStateSlug ? `/states/${firstStateSlug}` : '/recipes'}
          className="inline-flex items-center gap-1.5 text-sm text-[#534D45] hover:text-[#0F4C54]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {firstStateName}
        </Link>
        {canManageRecipe && (
          <div className="flex items-center gap-3 text-sm">
            <Link
              to={`/recipes/${recipe.id}/edit`}
              className="inline-flex items-center gap-1 text-[#0F4C54] hover:underline"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit
            </Link>
            <button
              type="button"
              onClick={handleDeleteRecipe}
              disabled={deleting}
              className="inline-flex items-center gap-1 text-[#9B2C2C] hover:underline disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Title & Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-[#DCD3C4]">
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[#0F4C54] mb-3">
              <span>{recipe.category}</span>
              <span aria-hidden="true">·</span>
              {firstStateSlug ? (
                <Link to={`/states/${firstStateSlug}`} className="hover:underline">
                  {firstStateName}
                </Link>
              ) : (
                <span>{recipe.region}</span>
              )}
              <span aria-hidden="true">·</span>
              <span>{recipe.sourceType === 'editorial' ? 'Test Kitchen' : 'Community'}</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl leading-[1.1] text-[#1E1B18] mb-4">
              {recipe.title}
            </h1>
            <p className="text-base sm:text-lg text-[#534D45] leading-relaxed mb-6">
              {recipe.summary}
            </p>

            {/* Unboxed Metadata Bar */}
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[#DCD3C4] text-sm mb-6 tabular-nums">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.08em] text-[#716A61]">Prep</dt>
                <dd className="font-medium text-[#1E1B18] mt-0.5">{formatMinutes(recipe.prepTimeMinutes)}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.08em] text-[#716A61]">Cook</dt>
                <dd className="font-medium text-[#1E1B18] mt-0.5">{formatMinutes(recipe.cookTimeMinutes)}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.08em] text-[#716A61]">Total</dt>
                <dd className="font-medium text-[#1E1B18] mt-0.5">{formatMinutes(totalMinutes)}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.08em] text-[#716A61]">Rating</dt>
                <dd className="font-medium text-[#1E1B18] mt-0.5">
                  {avgRating !== null ? `${avgRating.toFixed(1)} (${reviews.length})` : recipe.difficulty}
                </dd>
              </div>
            </dl>

            <p className="text-xs text-[#716A61] mb-6">
              By <span className="text-[#1E1B18] font-medium">{recipe.authorName}</span>
            </p>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap gap-2.5 no-print">
            <button
              type="button"
              onClick={handleToggleSave}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                savedRecord
                  ? 'bg-[#1F5E43] text-white hover:bg-[#174833]'
                  : 'bg-[#0F4C54] text-white hover:bg-[#0A363C]'
              }`}
            >
              {savedRecord ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              {savedRecord ? 'Saved' : 'Save Recipe'}
            </button>
            <button
              type="button"
              onClick={() => (user ? setShowMealModal(true) : requireLogin())}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-white border border-[#DCD3C4] hover:border-[#0F4C54] text-[#1E1B18]"
            >
              <CalendarPlus className="w-4 h-4 text-[#0F4C54]" />
              Plan Meal
            </button>
            <button
              type="button"
              onClick={handleOpenGroceryModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-white border border-[#DCD3C4] hover:border-[#0F4C54] text-[#1E1B18]"
            >
              <ShoppingBasket className="w-4 h-4 text-[#0F4C54]" />
              Groceries
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium bg-white border border-[#DCD3C4] hover:border-[#0F4C54] text-[#534D45]"
              title="Print recipe"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[4/3] w-full bg-white border border-[#DCD3C4] p-2">
            <RecipeImage
              src={recipe.imageUrl}
              alt={recipe.title}
              title={recipe.title}
              category={recipe.category}
              stateLabel={firstStateName}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Cookbook Collection & Private Notes Drawer */}
      {savedRecord && (
        <section className="my-6 bg-[#EFEAE0] border border-[#DCD3C4] p-5 no-print">
          <div className="flex items-center justify-between gap-4 mb-3">
            <h2 className="font-serif text-lg text-[#1E1B18]">In Your Personal Cookbook</h2>
            <button
              type="button"
              onClick={() => setShowSavePanel((v) => !v)}
              className="text-xs font-medium text-[#0F4C54] hover:underline"
            >
              {showSavePanel ? 'Hide notes & folders' : 'Edit notes & folders'}
            </button>
          </div>
          {showSavePanel && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-[#DCD3C4]">
              <div>
                <p className="text-xs font-medium text-[#534D45] mb-2">Organize in collections</p>
                {collections.length === 0 ? (
                  <p className="text-xs text-[#716A61]">
                    No collections yet. Create custom folders in your{' '}
                    <Link to="/cookbook" className="text-[#0F4C54] underline">Personal Cookbook</Link>.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {collections.map((col) => (
                      <label key={col.id} className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={savedRecord.collectionIds.includes(col.id)}
                          onChange={() => handleToggleCollection(col.id)}
                          className="accent-[#0F4C54]"
                        />
                        <span>{col.name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-[#534D45] mb-2">Private kitchen notes</p>
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Tweaks, oven adjustments, or serving ideas..."
                  className="w-full p-2.5 bg-white border border-[#DCD3C4] focus:border-[#0F4C54] focus:outline-none text-sm mb-2"
                />
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  className="px-4 py-1.5 bg-[#0F4C54] text-white text-xs font-medium hover:bg-[#0A363C]"
                >
                  Save Notes
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Main Content Columns: Ingredients + Instructions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-10 border-b border-[#DCD3C4]">
        <section className="lg:col-span-5">
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#1E1B18] mb-5">
            <h2 className="font-serif text-2xl text-[#1E1B18]">Ingredients</h2>
            <div className="flex items-center gap-2 text-sm tabular-nums no-print">
              <button
                type="button"
                onClick={() => setServings((s) => Math.max(1, s - 1))}
                aria-label="Decrease servings"
                className="w-7 h-7 border border-[#DCD3C4] bg-white hover:border-[#0F4C54]"
              >
                -
              </button>
              <span className="min-w-[5.25rem] text-center text-xs font-medium text-[#534D45]">
                {servings} serving{servings === 1 ? '' : 's'}
              </span>
              <button
                type="button"
                onClick={() => setServings((s) => Math.min(100, s + 1))}
                aria-label="Increase servings"
                className="w-7 h-7 border border-[#DCD3C4] bg-white hover:border-[#0F4C54]"
              >
                +
              </button>
            </div>
          </div>

          <ul className="space-y-3 text-sm text-[#1E1B18]">
            {recipe.ingredients.map((ing, idx) => (
              <li
                key={`${ing.name}-${idx}`}
                className="pb-2.5 border-b border-[#EFEAE0] flex items-baseline justify-between gap-3"
              >
                <span className="leading-snug">{formatIngredientLine(ing, scale)}</span>
                <span className="text-[11px] text-[#8E867B] shrink-0">{ing.department}</span>
              </li>
            ))}
          </ul>

          {recipe.historicalBasis && (
            <div className="mt-8 bg-[#F4EFE6] border border-[#DCD3C4] p-5">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0F4C54] mb-2">
                Regional Note
              </h3>
              <p className="text-sm text-[#534D45] leading-relaxed">{recipe.historicalBasis}</p>
            </div>
          )}
        </section>

        <section className="lg:col-span-7">
          <div className="pb-3 border-b border-[#1E1B18] mb-5">
            <h2 className="font-serif text-2xl text-[#1E1B18]">Preparation</h2>
          </div>

          <ol className="space-y-6">
            {recipe.instructions.map((step, idx) => (
              <li key={idx} className="grid grid-cols-[2.25rem_1fr] gap-3">
                <span className="font-mono text-sm font-medium text-[#0F4C54] pt-0.5 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <p className="text-[15px] text-[#1E1B18] leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>

          <div className="mt-8 pt-6 border-t border-[#EFEAE0] flex items-center justify-between gap-4 no-print">
            <button
              type="button"
              onClick={() => (user ? setShowPhotoModal(true) : requireLogin())}
              className="text-xs font-medium text-[#0F4C54] hover:underline"
            >
              + Add a cooking photo
            </button>
            <button
              type="button"
              onClick={() => (user ? setShowReportModal(true) : requireLogin())}
              className="inline-flex items-center gap-1.5 text-xs text-[#716A61] hover:text-[#9B2C2C]"
            >
              <Flag className="w-3.5 h-3.5" />
              Report an error
            </button>
          </div>
        </section>
      </div>

      {/* Community Photos */}
      {photos.length > 0 && (
        <section className="py-10 border-b border-[#DCD3C4] no-print">
          <h2 className="font-serif text-2xl text-[#1E1B18] mb-5">Reader Kitchen Photos</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {photos.map((photo) => (
              <figure key={photo.id} className="bg-white border border-[#DCD3C4] p-2">
                <div className="aspect-square overflow-hidden bg-[#F2EDE4]">
                  <img
                    src={photo.imageUrl}
                    alt={photo.caption || `Cooked by ${photo.uploaderName}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="pt-2 text-xs text-[#534D45] flex items-center justify-between gap-2">
                  <span className="truncate">{photo.caption || photo.uploaderName}</span>
                  {user && (user.uid === photo.uploaderId || isAdmin) && (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await deleteRecipePhoto(recipe.id, photo.id);
                          setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
                          showToast('Photo removed.', 'info');
                        } catch (err) {
                          showToast(formatUserFacingError(err), 'error');
                        }
                      }}
                      className="text-[#9B2C2C] hover:underline shrink-0"
                    >
                      Remove
                    </button>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Reviews & Ratings */}
      <section className="py-10 no-print">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-serif text-3xl text-[#1E1B18]">Reviews & Ratings</h2>
            <p className="text-sm text-[#534D45] mt-1 tabular-nums">
              {reviews.length === 0
                ? 'Be the first cook to rate this dish.'
                : `${avgRating?.toFixed(1)} average from ${reviews.length} review${reviews.length === 1 ? '' : 's'}`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <form onSubmit={handleSubmitReview} className="bg-white border border-[#DCD3C4] p-6 space-y-4">
              <h3 className="font-serif text-xl text-[#1E1B18]">
                {myReview ? 'Update Your Review' : 'Leave a Review'}
              </h3>

              <div>
                <span className="block text-xs font-medium text-[#534D45] mb-1.5">Your Rating</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setReviewRating(n)}
                      aria-label={`Rate ${n} stars`}
                      className="p-1"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          n <= reviewRating ? 'fill-[#A94B1A] text-[#A94B1A]' : 'text-[#DCD3C4]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#534D45] mb-1">
                  Kitchen Notes & Review
                </label>
                <textarea
                  rows={4}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="How did it turn out? Any helpful notes for fellow cooks?"
                  className="w-full p-3 bg-[#FAF7F1] border border-[#DCD3C4] focus:border-[#0F4C54] focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#534D45] mb-1">
                  Photo URL (optional)
                </label>
                <input
                  type="url"
                  value={reviewPhotoUrl}
                  onChange={(e) => setReviewPhotoUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-[#FAF7F1] border border-[#DCD3C4] focus:border-[#0F4C54] focus:outline-none text-sm"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2.5 bg-[#0F4C54] text-white text-sm font-medium hover:bg-[#0A363C] disabled:opacity-50"
                >
                  {user ? (myReview ? 'Update Review' : 'Post Review') : 'Sign In to Review'}
                </button>
                {myReview && (
                  <button
                    type="button"
                    onClick={handleDeleteReview}
                    className="text-xs text-[#9B2C2C] hover:underline"
                  >
                    Delete
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="bg-white border border-[#DCD3C4] p-8 text-center text-sm text-[#716A61]">
                No reviews published yet. Cook this recipe and share how it turned out.
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="bg-white border border-[#DCD3C4] p-5 space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-medium text-sm text-[#1E1B18]">{rev.userName}</span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= rev.rating ? 'fill-[#A94B1A] text-[#A94B1A]' : 'text-[#DCD3C4]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#534D45] leading-relaxed">{rev.comment}</p>
                  {rev.photoUrl && (
                    <img
                      src={rev.photoUrl}
                      alt={`Made by ${rev.userName}`}
                      referrerPolicy="no-referrer"
                      className="w-40 h-28 object-cover border border-[#DCD3C4] mt-2"
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Meal Planner Modal */}
      {showMealModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleScheduleMeal} className="bg-white border border-[#DCD3C4] w-full max-w-md p-6 space-y-4">
            <h3 className="font-serif text-2xl text-[#1E1B18]">Schedule Meal</h3>
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Date</label>
              <input
                type="date"
                required
                value={mealDate}
                onChange={(e) => setMealDate(e.target.value)}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Meal Slot</label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value as MealType)}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Notes</label>
              <input
                type="text"
                value={mealNotes}
                onChange={(e) => setMealNotes(e.target.value)}
                placeholder="Serve with green salad..."
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowMealModal(false)} className="px-4 py-2 text-sm text-[#534D45]">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 bg-[#0F4C54] text-white text-sm font-medium">
                Save to Calendar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grocery Import Modal */}
      {showGroceryModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleAddToGrocery} className="bg-white border border-[#DCD3C4] w-full max-w-md p-6 space-y-4">
            <h3 className="font-serif text-2xl text-[#1E1B18]">Add to Grocery List</h3>
            <p className="text-xs text-[#534D45]">
              Imports {recipe.ingredients.length} ingredients scaled for {servings} servings. Matching
              compatible units combine automatically.
            </p>
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Destination List</label>
              <select
                value={targetListId}
                onChange={(e) => setTargetListId(e.target.value)}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
              >
                {groceryLists.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
                <option value="__new__">+ Create a new grocery list</option>
              </select>
            </div>
            {targetListId === '__new__' && (
              <div>
                <label className="block text-xs font-medium text-[#534D45] mb-1">New List Name</label>
                <input
                  type="text"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="Weekend Market Run"
                  className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
                />
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowGroceryModal(false)} className="px-4 py-2 text-sm text-[#534D45]">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 bg-[#0F4C54] text-white text-sm font-medium">
                Add Ingredients
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Photo Modal */}
      {showPhotoModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleAddPhoto} className="bg-white border border-[#DCD3C4] w-full max-w-md p-6 space-y-4">
            <h3 className="font-serif text-2xl text-[#1E1B18]">Add a Cooking Photo</h3>
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">HTTPS Image URL</label>
              <input
                type="url"
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[#0F4C54] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploadingPhoto ? 'Uploading...' : 'Or upload an image file (requires Storage enabled)'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploadingPhoto}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
              />
            </label>
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Caption (optional)</label>
              <input
                type="text"
                value={photoCaption}
                onChange={(e) => setPhotoCaption(e.target.value)}
                placeholder="Baked in my 10-inch skillet"
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowPhotoModal(false)} className="px-4 py-2 text-sm text-[#534D45]">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 bg-[#0F4C54] text-white text-sm font-medium">
                Save Photo
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleReport} className="bg-white border border-[#DCD3C4] w-full max-w-md p-6 space-y-4">
            <h3 className="font-serif text-2xl text-[#1E1B18]">Report Recipe Issue</h3>
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Reason</label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value as ReportReason)}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Details</label>
              <textarea
                rows={3}
                required
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Describe what needs review or correction..."
                className="w-full p-2.5 border border-[#DCD3C4] text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowReportModal(false)} className="px-4 py-2 text-sm text-[#534D45]">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 bg-[#9B2C2C] text-white text-sm font-medium">
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </article>
  );
}
