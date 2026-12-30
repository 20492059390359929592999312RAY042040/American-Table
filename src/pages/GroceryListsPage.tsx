import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Check, ShoppingBasket, BookPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { mergeRecipesWithCatalog } from '../data/stateRecipes';
import { parseFractionInput, reconcileIngredients } from '../lib/units';
import { formatUserFacingError } from '../lib/firebase';
import {
  addGroceryItem,
  batchAddGroceryItems,
  createGroceryList,
  deleteGroceryItem,
  deleteGroceryList,
  listGroceryItems,
  listGroceryLists,
  listPublishedRecipes,
  renameGroceryList,
  updateGroceryItem,
} from '../services/firestoreService';
import {
  GROCERY_DEPARTMENTS,
  type GroceryDepartment,
  type GroceryList,
  type GroceryListItem,
  type Recipe,
} from '../types/models';

export function GroceryListsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [lists, setLists] = useState<GroceryList[]>([]);
  const [activeListId, setActiveListId] = useState('');
  const [items, setItems] = useState<GroceryListItem[]>([]);
  const [communityRecipes, setCommunityRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  const [newListName, setNewListName] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState('');

  const [manualName, setManualName] = useState('');
  const [manualQty, setManualQty] = useState('');
  const [manualUnit, setManualUnit] = useState('');
  const [manualDept, setManualDept] = useState<GroceryDepartment>('Produce');

  const [showImportModal, setShowImportModal] = useState(false);
  const [recipeFilter, setRecipeFilter] = useState('');
  const [selectedRecipeIds, setSelectedRecipeIds] = useState<string[]>([]);

  const allRecipes = useMemo(
    () => mergeRecipesWithCatalog(communityRecipes),
    [communityRecipes],
  );

  useEffect(() => {
    let active = true;
    listPublishedRecipes(150)
      .then((res) => {
        if (active) setCommunityRecipes(res);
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
    listGroceryLists(user.uid)
      .then((res) => {
        if (!active) return;
        setLists(res);
        setActiveListId((curr) => (curr && res.some((l) => l.id === curr) ? curr : res[0]?.id || ''));
      })
      .catch((err) => showToast(formatUserFacingError(err), 'error'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, showToast]);

  useEffect(() => {
    if (!user || !activeListId) {
      setItems([]);
      return;
    }
    let active = true;
    listGroceryItems(user.uid, activeListId)
      .then((res) => {
        if (active) setItems(res);
      })
      .catch((err) => showToast(formatUserFacingError(err), 'error'));
    return () => {
      active = false;
    };
  }, [user, activeListId, showToast]);

  const activeList = useMemo(
    () => lists.find((l) => l.id === activeListId) || null,
    [lists, activeListId],
  );

  const groupedItems = useMemo(() => {
    const map = new Map<GroceryDepartment, GroceryListItem[]>();
    for (const dept of GROCERY_DEPARTMENTS) map.set(dept, []);
    for (const it of items) {
      const bucket = map.get(it.department) || map.get('Other')!;
      bucket.push(it);
    }
    return Array.from(map.entries()).filter(([, list]) => list.length > 0);
  }, [items]);

  const filteredModalRecipes = useMemo(() => {
    const q = recipeFilter.trim().toLowerCase();
    return (q
      ? allRecipes.filter(
          (r) =>
            r.title.toLowerCase().includes(q) ||
            r.states.some((s) => s.replace(/-/g, ' ').includes(q)),
        )
      : allRecipes
    ).slice(0, 80);
  }, [allRecipes, recipeFilter]);

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newListName.trim()) return;
    try {
      const id = await createGroceryList(user.uid, newListName.trim(), '');
      const next = [{ id, userId: user.uid, name: newListName.trim(), description: '' }, ...lists];
      setLists(next);
      setActiveListId(id);
      setNewListName('');
      showToast('Grocery list created.', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleRenameList = async () => {
    if (!user || !activeList || !renameDraft.trim()) return;
    try {
      await renameGroceryList(user.uid, activeList.id, renameDraft.trim(), '');
      setLists((prev) =>
        prev.map((l) => (l.id === activeList.id ? { ...l, name: renameDraft.trim() } : l)),
      );
      setRenaming(false);
      showToast('List renamed.', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleDeleteList = async (id: string) => {
    if (!user) return;
    try {
      await deleteGroceryList(user.uid, id);
      const next = lists.filter((l) => l.id !== id);
      setLists(next);
      setActiveListId(next[0]?.id || '');
      showToast('Grocery list deleted.', 'info');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleAddManualItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeListId || !manualName.trim()) return;
    try {
      const quantity = parseFractionInput(manualQty);
      const rawQuantity = `${manualQty.trim()}${manualUnit.trim() ? ` ${manualUnit.trim()}` : ''}`.trim();
      const id = await addGroceryItem(user.uid, activeListId, {
        name: manualName.trim(),
        quantity,
        unit: manualUnit.trim(),
        rawQuantity,
        department: manualDept,
        sourceRecipeIds: [],
      });
      setItems((prev) => [
        ...prev,
        {
          id,
          listId: activeListId,
          userId: user.uid,
          name: manualName.trim(),
          quantity,
          unit: manualUnit.trim(),
          rawQuantity,
          department: manualDept,
          purchased: false,
          sourceRecipeIds: [],
        },
      ]);
      setManualName('');
      setManualQty('');
      setManualUnit('');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleTogglePurchased = async (item: GroceryListItem) => {
    if (!user) return;
    try {
      const next = !item.purchased;
      await updateGroceryItem(user.uid, activeListId, item.id, { purchased: next });
      setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, purchased: next } : it)));
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!user) return;
    try {
      await deleteGroceryItem(user.uid, activeListId, itemId);
      setItems((prev) => prev.filter((it) => it.id !== itemId));
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleImportRecipes = async () => {
    if (!user || !activeListId || selectedRecipeIds.length === 0) return;
    const inputs: Array<{ ingredient: Recipe['ingredients'][number]; recipeId: string; scale: number }> = [];
    for (const rid of selectedRecipeIds) {
      const recipe = allRecipes.find((r) => r.id === rid);
      if (!recipe) continue;
      for (const ing of recipe.ingredients) {
        inputs.push({ ingredient: ing, recipeId: rid, scale: 1 });
      }
    }
    try {
      const reconciled = reconcileIngredients(inputs);
      await batchAddGroceryItems(user.uid, activeListId, reconciled);
      const fresh = await listGroceryItems(user.uid, activeListId);
      setItems(fresh);
      setShowImportModal(false);
      setSelectedRecipeIds([]);
      showToast(
        `Added ${reconciled.length} reconciled ingredient${reconciled.length === 1 ? '' : 's'} from ${selectedRecipeIds.length} recipe${selectedRecipeIds.length === 1 ? '' : 's'}.`,
        'success',
      );
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 w-full">
      <div className="pb-8 border-b border-[#DCD3C4]">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
          Aisle by Aisle
        </p>
        <h1 className="font-serif text-4xl text-[#1E1B18]">Grocery Lists</h1>
        <p className="text-sm text-[#534D45] mt-2">
          Organize shopping trips by department and import ingredients directly from any recipe with
          unit-safe combination.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
        {/* Lists Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-white border border-[#DCD3C4] p-3 space-y-1">
            {lists.length === 0 && !loading && (
              <p className="text-xs text-[#716A61] p-2">Create your first list below.</p>
            )}
            {lists.map((list) => (
              <button
                key={list.id}
                type="button"
                onClick={() => {
                  setActiveListId(list.id);
                  setRenaming(false);
                }}
                className={`w-full text-left px-3 py-2 text-sm truncate ${
                  activeListId === list.id
                    ? 'bg-[#E7F0F1] text-[#0F4C54] font-medium'
                    : 'text-[#534D45] hover:bg-[#FAF7F1]'
                }`}
              >
                {list.name}
              </button>
            ))}
          </div>

          <form onSubmit={handleCreateList} className="bg-white border border-[#DCD3C4] p-4 space-y-2.5">
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#0F4C54]">
              New List
            </label>
            <input
              type="text"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="Sunday Market"
              className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#0F4C54] text-white text-xs font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              Create List
            </button>
          </form>
        </aside>

        {/* Active List Content */}
        <section className="lg:col-span-9">
          {!activeList ? (
            <div className="bg-white border border-[#DCD3C4] p-12 text-center space-y-2">
              <ShoppingBasket className="w-7 h-7 text-[#0F4C54]/50 mx-auto" strokeWidth={1.5} />
              <p className="font-serif text-2xl text-[#1E1B18]">No list selected.</p>
              <p className="text-sm text-[#534D45]">Create a grocery list to start adding ingredients.</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DCD3C4]">
                {renaming ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      className="px-3 py-1.5 border border-[#0F4C54] text-sm"
                    />
                    <button
                      type="button"
                      onClick={handleRenameList}
                      className="px-3 py-1.5 bg-[#0F4C54] text-white text-xs font-medium"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setRenaming(false)}
                      className="text-xs text-[#534D45]"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-3">
                    <h2 className="font-serif text-3xl text-[#1E1B18]">{activeList.name}</h2>
                    <button
                      type="button"
                      onClick={() => {
                        setRenaming(true);
                        setRenameDraft(activeList.name);
                      }}
                      className="text-xs text-[#0F4C54] hover:underline"
                    >
                      Rename
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowImportModal(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0F4C54] text-white text-xs font-medium hover:bg-[#0A363C]"
                  >
                    <BookPlus className="w-4 h-4" />
                    Add from Recipes
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteList(activeList.id)}
                    className="text-xs text-[#9B2C2C] hover:underline"
                  >
                    Delete list
                  </button>
                </div>
              </div>

              {/* Manual Add Row */}
              <form
                onSubmit={handleAddManualItem}
                className="bg-white border border-[#DCD3C4] p-4 grid grid-cols-12 gap-2 items-center"
              >
                <input
                  type="text"
                  value={manualQty}
                  onChange={(e) => setManualQty(e.target.value)}
                  placeholder="Qty"
                  className="col-span-2 px-2.5 py-2 border border-[#DCD3C4] text-sm"
                />
                <input
                  type="text"
                  value={manualUnit}
                  onChange={(e) => setManualUnit(e.target.value)}
                  placeholder="Unit"
                  className="col-span-2 px-2.5 py-2 border border-[#DCD3C4] text-sm"
                />
                <input
                  type="text"
                  required
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Add ingredient..."
                  className="col-span-4 px-2.5 py-2 border border-[#DCD3C4] text-sm"
                />
                <select
                  value={manualDept}
                  onChange={(e) => setManualDept(e.target.value as GroceryDepartment)}
                  className="col-span-3 px-2 py-2 border border-[#DCD3C4] text-xs"
                >
                  {GROCERY_DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  aria-label="Add item"
                  className="col-span-1 py-2 bg-[#0F4C54] text-white flex justify-center hover:bg-[#0A363C]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              {groupedItems.length === 0 ? (
                <div className="bg-white border border-[#DCD3C4] p-10 text-center text-sm text-[#716A61]">
                  This list is empty. Add items manually or import from our 250+ recipes.
                </div>
              ) : (
                <div className="space-y-6">
                  {groupedItems.map(([dept, deptItems]) => (
                    <div key={dept} className="bg-white border border-[#DCD3C4]">
                      <div className="px-4 py-2.5 bg-[#F4EFE6] border-b border-[#DCD3C4] flex items-center justify-between">
                        <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0F4C54]">
                          {dept}
                        </h3>
                        <span className="font-mono text-[11px] text-[#716A61] tabular-nums">
                          {deptItems.length}
                        </span>
                      </div>
                      <ul className="divide-y divide-[#EFEAE0]">
                        {deptItems.map((item) => (
                          <li key={item.id} className="px-4 py-3 flex items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => handleTogglePurchased(item)}
                              className="flex items-center gap-3 text-left flex-1 min-w-0"
                            >
                              <span
                                className={`w-4 h-4 border flex items-center justify-center shrink-0 ${
                                  item.purchased
                                    ? 'bg-[#1F5E43] border-[#1F5E43] text-white'
                                    : 'border-[#C8BFAF]'
                                }`}
                              >
                                {item.purchased && <Check className="w-3 h-3" />}
                              </span>
                              <span
                                className={`text-sm truncate ${
                                  item.purchased ? 'line-through text-[#8E867B]' : 'text-[#1E1B18]'
                                }`}
                              >
                                {item.rawQuantity && (
                                  <span className="font-medium mr-1.5 tabular-nums">
                                    {item.rawQuantity}
                                  </span>
                                )}
                                {item.name}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="text-[#8E867B] hover:text-[#9B2C2C] shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Add From Recipes Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DCD3C4] w-full max-w-xl p-6 space-y-4 max-h-[85vh] flex flex-col">
            <h3 className="font-serif text-2xl text-[#1E1B18]">Import from Recipes</h3>
            <input
              type="text"
              value={recipeFilter}
              onChange={(e) => setRecipeFilter(e.target.value)}
              placeholder="Search 250+ recipes by dish or state..."
              className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
            />
            <div className="flex-1 overflow-y-auto border border-[#EFEAE0] divide-y divide-[#EFEAE0]">
              {filteredModalRecipes.map((r) => (
                <label
                  key={r.id}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm cursor-pointer hover:bg-[#FAF7F1]"
                >
                  <input
                    type="checkbox"
                    checked={selectedRecipeIds.includes(r.id)}
                    onChange={() =>
                      setSelectedRecipeIds((prev) =>
                        prev.includes(r.id) ? prev.filter((id) => id !== r.id) : [...prev, r.id],
                      )
                    }
                    className="accent-[#0F4C54]"
                  />
                  <span className="flex-1 truncate">{r.title}</span>
                  <span className="text-xs text-[#8E867B] shrink-0">
                    {r.ingredients.length} items
                  </span>
                </label>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-[#534D45] tabular-nums">
                {selectedRecipeIds.length} selected
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 text-sm text-[#534D45]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportRecipes}
                  disabled={selectedRecipeIds.length === 0}
                  className="px-5 py-2 bg-[#0F4C54] text-white text-sm font-medium disabled:opacity-50"
                >
                  Import Ingredients
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
