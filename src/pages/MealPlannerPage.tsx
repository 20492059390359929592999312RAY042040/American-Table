import React, { useEffect, useMemo, useState } from 'react';
import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, ShoppingBasket, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { mergeRecipesWithCatalog } from '../data/stateRecipes';
import { reconcileIngredients } from '../lib/units';
import { formatUserFacingError } from '../lib/firebase';
import {
  batchAddGroceryItems,
  createGroceryList,
  createMealPlanEntry,
  deleteMealPlanEntry,
  listMealPlans,
  listPublishedRecipes,
  updateMealPlanEntry,
} from '../services/firestoreService';
import type { MealPlanEntry, MealType, Recipe } from '../types/models';

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export function MealPlannerPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [entries, setEntries] = useState<MealPlanEntry[]>([]);
  const [communityRecipes, setCommunityRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MealPlanEntry | null>(null);
  const [draftDate, setDraftDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));
  const [draftType, setDraftType] = useState<MealType>('dinner');
  const [draftRecipeId, setDraftRecipeId] = useState('');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftServings, setDraftServings] = useState(4);
  const [draftNotes, setDraftNotes] = useState('');
  const [recipeSearch, setRecipeSearch] = useState('');

  const allRecipes = useMemo(
    () => mergeRecipesWithCatalog(communityRecipes),
    [communityRecipes],
  );

  const rangeDays = useMemo(() => {
    if (viewMode === 'week') {
      const start = startOfWeek(cursorDate, { weekStartsOn: 0 });
      return Array.from({ length: 7 }, (_, i) => addDays(start, i));
    }
    const mStart = startOfWeek(startOfMonth(cursorDate), { weekStartsOn: 0 });
    const mEnd = endOfWeek(endOfMonth(cursorDate), { weekStartsOn: 0 });
    const days: Date[] = [];
    let d = mStart;
    while (d <= mEnd) {
      days.push(d);
      d = addDays(d, 1);
    }
    return days;
  }, [viewMode, cursorDate]);

  useEffect(() => {
    let active = true;
    listPublishedRecipes(150)
      .then((items) => {
        if (active) setCommunityRecipes(items);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    const startStr = format(rangeDays[0], 'yyyy-MM-dd');
    const endStr = format(rangeDays[rangeDays.length - 1], 'yyyy-MM-dd');
    listMealPlans(user.uid, startStr, endStr)
      .then((items) => {
        if (active) setEntries(items);
      })
      .catch((err) => showToast(formatUserFacingError(err), 'error'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, rangeDays, showToast]);

  const filteredRecipeChoices = useMemo(() => {
    const q = recipeSearch.trim().toLowerCase();
    const list = q
      ? allRecipes.filter(
          (r) =>
            r.title.toLowerCase().includes(q) ||
            r.states.some((s) => s.replace(/-/g, ' ').includes(q)),
        )
      : allRecipes;
    return list.slice(0, 60);
  }, [allRecipes, recipeSearch]);

  const openNewModal = (dateStr: string, type: MealType = 'dinner') => {
    setEditingEntry(null);
    setDraftDate(dateStr);
    setDraftType(type);
    setDraftRecipeId('');
    setDraftTitle('');
    setDraftServings(4);
    setDraftNotes('');
    setRecipeSearch('');
    setModalOpen(true);
  };

  const openEditModal = (entry: MealPlanEntry) => {
    setEditingEntry(entry);
    setDraftDate(entry.date);
    setDraftType(entry.mealType);
    setDraftRecipeId(entry.recipeId || '');
    setDraftTitle(entry.title);
    setDraftServings(entry.servings);
    setDraftNotes(entry.notes);
    setRecipeSearch('');
    setModalOpen(true);
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !draftTitle.trim()) return;
    try {
      if (editingEntry) {
        await updateMealPlanEntry(user.uid, editingEntry.id, {
          date: draftDate,
          mealType: draftType,
          recipeId: draftRecipeId,
          title: draftTitle.trim(),
          servings: draftServings,
          notes: draftNotes.trim(),
        });
        setEntries((prev) =>
          prev.map((m) =>
            m.id === editingEntry.id
              ? {
                  ...m,
                  date: draftDate,
                  mealType: draftType,
                  recipeId: draftRecipeId,
                  title: draftTitle.trim(),
                  servings: draftServings,
                  notes: draftNotes.trim(),
                }
              : m,
          ),
        );
        showToast('Meal updated.', 'success');
      } else {
        const id = await createMealPlanEntry(user.uid, {
          date: draftDate,
          mealType: draftType,
          recipeId: draftRecipeId,
          title: draftTitle.trim(),
          servings: draftServings,
          notes: draftNotes.trim(),
        });
        setEntries((prev) => [
          ...prev,
          {
            id,
            userId: user.uid,
            date: draftDate,
            mealType: draftType,
            recipeId: draftRecipeId,
            title: draftTitle.trim(),
            servings: draftServings,
            notes: draftNotes.trim(),
          },
        ]);
        showToast('Meal added to calendar.', 'success');
      }
      setModalOpen(false);
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleDeleteEntry = async (id: string) => {
    if (!user) return;
    try {
      await deleteMealPlanEntry(user.uid, id);
      setEntries((prev) => prev.filter((m) => m.id !== id));
      setModalOpen(false);
      showToast('Meal removed.', 'info');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleGenerateGroceryList = async () => {
    if (!user) return;
    const inputs: Array<{ ingredient: Recipe['ingredients'][number]; recipeId: string; scale: number }> = [];
    for (const entry of entries) {
      if (!entry.recipeId) continue;
      const found = allRecipes.find((r) => r.id === entry.recipeId);
      if (!found) continue;
      const scale = found.servings > 0 ? entry.servings / found.servings : 1;
      for (const ing of found.ingredients) {
        inputs.push({ ingredient: ing, recipeId: found.id, scale });
      }
    }
    if (inputs.length === 0) {
      showToast('Link at least one recipe to a planned meal to generate a grocery list.', 'info');
      return;
    }
    try {
      const reconciled = reconcileIngredients(inputs);
      const label =
        viewMode === 'week'
          ? `Week of ${format(rangeDays[0], 'MMM d')}`
          : `${format(cursorDate, 'MMMM yyyy')} Meals`;
      const listId = await createGroceryList(user.uid, label, 'Generated from meal calendar');
      await batchAddGroceryItems(user.uid, listId, reconciled);
      showToast(`Created "${label}" with ${reconciled.length} reconciled ingredients.`, 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 w-full">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-[#DCD3C4]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
            Weekly & Monthly Planning
          </p>
          <h1 className="font-serif text-4xl text-[#1E1B18]">Meal Calendar</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex border border-[#DCD3C4] bg-white">
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`px-3.5 py-2 text-xs font-medium ${
                viewMode === 'week' ? 'bg-[#0F4C54] text-white' : 'text-[#534D45]'
              }`}
            >
              Week
            </button>
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`px-3.5 py-2 text-xs font-medium ${
                viewMode === 'month' ? 'bg-[#0F4C54] text-white' : 'text-[#534D45]'
              }`}
            >
              Month
            </button>
          </div>
          <button
            type="button"
            onClick={handleGenerateGroceryList}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#0F4C54] text-[#0F4C54] text-xs font-medium hover:bg-[#E7F0F1]"
          >
            <ShoppingBasket className="w-4 h-4" />
            Generate Grocery List
          </button>
          <button
            type="button"
            onClick={() => openNewModal(format(new Date(), 'yyyy-MM-dd'))}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F4C54] text-white text-xs font-medium hover:bg-[#0A363C]"
          >
            <Plus className="w-4 h-4" />
            Add Meal
          </button>
        </div>
      </div>

      {/* Period Navigation */}
      <div className="flex items-center justify-between py-5">
        <button
          type="button"
          onClick={() =>
            setCursorDate((d) => (viewMode === 'week' ? addDays(d, -7) : subMonths(d, 1)))
          }
          className="inline-flex items-center gap-1 text-sm text-[#534D45] hover:text-[#0F4C54]"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>
        <h2 className="font-serif text-2xl text-[#1E1B18]">
          {viewMode === 'week'
            ? `${format(rangeDays[0], 'MMM d')} – ${format(rangeDays[6], 'MMM d, yyyy')}`
            : format(cursorDate, 'MMMM yyyy')}
        </h2>
        <button
          type="button"
          onClick={() =>
            setCursorDate((d) => (viewMode === 'week' ? addDays(d, 7) : addMonths(d, 1)))
          }
          className="inline-flex items-center gap-1 text-sm text-[#534D45] hover:text-[#0F4C54]"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-[#DCD3C4] p-12 text-center text-sm text-[#716A61]">
          Loading your meal plan...
        </div>
      ) : (
        <div
          className={`grid gap-px bg-[#DCD3C4] border border-[#DCD3C4] ${
            viewMode === 'week' ? 'grid-cols-1 md:grid-cols-7' : 'grid-cols-2 sm:grid-cols-7'
          }`}
        >
          {rangeDays.map((day) => {
            const key = format(day, 'yyyy-MM-dd');
            const dayMeals = entries.filter((e) => e.date === key);
            const muted = viewMode === 'month' && !isSameMonth(day, cursorDate);
            return (
              <div
                key={key}
                className={`min-h-[140px] p-3 flex flex-col justify-between ${
                  muted ? 'bg-[#F4EFE6]' : 'bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#EFEAE0]">
                    <span className="font-mono text-xs text-[#1E1B18] tabular-nums">
                      {viewMode === 'week' ? format(day, 'EEE d') : format(day, 'd')}
                    </span>
                    <button
                      type="button"
                      onClick={() => openNewModal(key)}
                      aria-label={`Add meal for ${key}`}
                      className="text-[#0F4C54] hover:opacity-70"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {dayMeals.map((meal) => (
                      <button
                        key={meal.id}
                        type="button"
                        onClick={() => openEditModal(meal)}
                        className="w-full text-left p-2 bg-[#FAF7F1] border border-[#DCD3C4] hover:border-[#0F4C54] transition-colors"
                      >
                        <span className="block font-mono text-[10px] uppercase text-[#0F4C54]">
                          {meal.mealType}
                        </span>
                        <span className="block text-xs font-medium text-[#1E1B18] line-clamp-2">
                          {meal.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Meal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEntry}
            className="bg-white border border-[#DCD3C4] w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-serif text-2xl text-[#1E1B18]">
              {editingEntry ? 'Edit Meal' : 'Add Planned Meal'}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#534D45] mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={draftDate}
                  onChange={(e) => setDraftDate(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#534D45] mb-1">Slot</label>
                <select
                  value={draftType}
                  onChange={(e) => setDraftType(e.target.value as MealType)}
                  className="w-full px-3 py-2 border border-[#DCD3C4] text-sm capitalize"
                >
                  {MEAL_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">
                Link a Recipe (search all 250+ dishes)
              </label>
              <input
                type="text"
                value={recipeSearch}
                onChange={(e) => setRecipeSearch(e.target.value)}
                placeholder="Type dish or state name..."
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm mb-2"
              />
              <select
                value={draftRecipeId}
                onChange={(e) => {
                  const id = e.target.value;
                  setDraftRecipeId(id);
                  const found = allRecipes.find((r) => r.id === id);
                  if (found) {
                    setDraftTitle(found.title);
                    setDraftServings(found.servings);
                  }
                }}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
              >
                <option value="">Custom meal (no linked recipe)</option>
                {filteredRecipeChoices.map((r) => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-medium text-[#534D45] mb-1">Meal Title</label>
                <input
                  type="text"
                  required
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Sunday Pot Roast"
                  className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#534D45] mb-1">Servings</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={draftServings}
                  onChange={(e) => setDraftServings(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-[#DCD3C4] text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Notes</label>
              <textarea
                rows={2}
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                placeholder="Side dishes or prep reminders..."
                className="w-full p-2.5 border border-[#DCD3C4] text-sm"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              {editingEntry ? (
                <button
                  type="button"
                  onClick={() => handleDeleteEntry(editingEntry.id)}
                  className="inline-flex items-center gap-1 text-xs text-[#9B2C2C] hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-[#534D45]">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-[#0F4C54] text-white text-sm font-medium">
                  Save Meal
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
