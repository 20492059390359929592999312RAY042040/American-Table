import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderPlus, Trash2, Pencil, Check, X, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { RecipeImage } from '../components/RecipeImage';
import { formatUserFacingError } from '../lib/firebase';
import {
  createCollection,
  deleteCollection,
  listCollections,
  listSavedRecipes,
  removeSavedRecipe,
  renameCollection,
  saveRecipeToCookbook,
} from '../services/firestoreService';
import type { CookbookCollection, SavedRecipe } from '../types/models';

export function CookbookPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([]);
  const [collections, setCollections] = useState<CookbookCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCollectionId, setActiveCollectionId] = useState<string>('all');

  const [newColName, setNewColName] = useState('');
  const [editingColId, setEditingColId] = useState<string | null>(null);
  const [editingColName, setEditingColName] = useState('');

  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const reload = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [saved, cols] = await Promise.all([
        listSavedRecipes(user.uid),
        listCollections(user.uid),
      ]);
      setSavedRecipes(saved);
      setCollections(cols);
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, [user]);

  const filteredSaved = useMemo(() => {
    if (activeCollectionId === 'all') return savedRecipes;
    return savedRecipes.filter((s) => s.collectionIds.includes(activeCollectionId));
  }, [savedRecipes, activeCollectionId]);

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newColName.trim()) return;
    try {
      const id = await createCollection(user.uid, newColName.trim(), '');
      setNewColName('');
      const fresh = await listCollections(user.uid);
      setCollections(fresh);
      setActiveCollectionId(id);
      showToast('Collection created.', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleRenameCollection = async (colId: string) => {
    if (!user || !editingColName.trim()) return;
    try {
      await renameCollection(user.uid, colId, editingColName.trim(), '');
      setCollections((prev) =>
        prev.map((c) => (c.id === colId ? { ...c, name: editingColName.trim() } : c)),
      );
      setEditingColId(null);
      showToast('Collection renamed.', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleDeleteCollection = async (colId: string) => {
    if (!user) return;
    try {
      await deleteCollection(user.uid, colId);
      setCollections((prev) => prev.filter((c) => c.id !== colId));
      if (activeCollectionId === colId) setActiveCollectionId('all');
      showToast('Collection removed.', 'info');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleToggleMembership = async (saved: SavedRecipe, colId: string) => {
    if (!user) return;
    const nextIds = saved.collectionIds.includes(colId)
      ? saved.collectionIds.filter((id) => id !== colId)
      : [...saved.collectionIds, colId];
    try {
      await saveRecipeToCookbook(
        user.uid,
        {
          id: saved.recipeId,
          title: saved.recipeTitle,
          category: saved.recipeCategory,
          imageUrl: saved.recipeImageUrl,
        },
        nextIds,
        saved.personalNotes,
      );
      setSavedRecipes((prev) =>
        prev.map((item) =>
          item.recipeId === saved.recipeId ? { ...item, collectionIds: nextIds } : item,
        ),
      );
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleSaveNote = async (saved: SavedRecipe) => {
    if (!user) return;
    try {
      await saveRecipeToCookbook(
        user.uid,
        {
          id: saved.recipeId,
          title: saved.recipeTitle,
          category: saved.recipeCategory,
          imageUrl: saved.recipeImageUrl,
        },
        saved.collectionIds,
        noteDraft,
      );
      setSavedRecipes((prev) =>
        prev.map((item) =>
          item.recipeId === saved.recipeId ? { ...item, personalNotes: noteDraft } : item,
        ),
      );
      setEditingNoteId(null);
      showToast('Private note saved.', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleRemove = async (recipeId: string) => {
    if (!user) return;
    try {
      await removeSavedRecipe(user.uid, recipeId);
      setSavedRecipes((prev) => prev.filter((r) => r.recipeId !== recipeId));
      showToast('Removed from your cookbook.', 'info');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 w-full">
      <div className="pb-8 border-b border-[#DCD3C4]">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
          Personal Binder
        </p>
        <h1 className="font-serif text-4xl text-[#1E1B18]">Personal Cookbook</h1>
        <p className="text-sm text-[#534D45] mt-2">
          Saved recipes, custom collections, and private notes synced to your account.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
        {/* Collections Sidebar */}
        <aside className="lg:col-span-3 space-y-5">
          <div className="bg-white border border-[#DCD3C4] p-4 space-y-1">
            <button
              type="button"
              onClick={() => setActiveCollectionId('all')}
              className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between ${
                activeCollectionId === 'all'
                  ? 'bg-[#E7F0F1] text-[#0F4C54] font-medium'
                  : 'text-[#534D45] hover:bg-[#FAF7F1]'
              }`}
            >
              <span>All Saved Recipes</span>
              <span className="font-mono text-xs tabular-nums">{savedRecipes.length}</span>
            </button>

            {collections.map((col) => {
              const count = savedRecipes.filter((s) => s.collectionIds.includes(col.id)).length;
              return (
                <div key={col.id} className="group flex items-center gap-1">
                  {editingColId === col.id ? (
                    <div className="flex items-center gap-1 w-full px-1 py-1">
                      <input
                        type="text"
                        value={editingColName}
                        onChange={(e) => setEditingColName(e.target.value)}
                        className="flex-1 min-w-0 px-2 py-1 border border-[#0F4C54] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleRenameCollection(col.id)}
                        aria-label="Save name"
                        className="p-1 text-[#1F5E43]"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingColId(null)}
                        aria-label="Cancel"
                        className="p-1 text-[#716A61]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setActiveCollectionId(col.id)}
                        className={`flex-1 min-w-0 text-left px-3 py-2 text-sm flex items-center justify-between gap-2 ${
                          activeCollectionId === col.id
                            ? 'bg-[#E7F0F1] text-[#0F4C54] font-medium'
                            : 'text-[#534D45] hover:bg-[#FAF7F1]'
                        }`}
                      >
                        <span className="truncate">{col.name}</span>
                        <span className="font-mono text-xs tabular-nums shrink-0">{count}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingColId(col.id);
                          setEditingColName(col.name);
                        }}
                        aria-label={`Rename ${col.name}`}
                        className="p-1.5 text-[#8E867B] hover:text-[#0F4C54]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCollection(col.id)}
                        aria-label={`Delete ${col.name}`}
                        className="p-1.5 text-[#8E867B] hover:text-[#9B2C2C]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <form onSubmit={handleCreateCollection} className="bg-white border border-[#DCD3C4] p-4 space-y-2.5">
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#0F4C54]">
              New Collection
            </label>
            <input
              type="text"
              value={newColName}
              onChange={(e) => setNewColName(e.target.value)}
              placeholder="e.g. Weeknight Suppers"
              className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#0F4C54] text-white text-xs font-medium hover:bg-[#0A363C]"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              Create Collection
            </button>
          </form>
        </aside>

        {/* Saved Recipes List */}
        <section className="lg:col-span-9">
          {loading ? (
            <div className="bg-white border border-[#DCD3C4] p-12 text-center text-sm text-[#716A61]">
              Loading your cookbook...
            </div>
          ) : filteredSaved.length === 0 ? (
            <div className="bg-white border border-[#DCD3C4] p-12 text-center space-y-3">
              <BookOpen className="w-7 h-7 text-[#0F4C54]/50 mx-auto" strokeWidth={1.5} />
              <h2 className="font-serif text-2xl text-[#1E1B18]">No saved recipes here yet.</h2>
              <p className="text-sm text-[#534D45]">
                Browse our 250 regional recipes across all 50 states and save your favorites.
              </p>
              <Link
                to="/recipes"
                className="inline-block px-5 py-2.5 bg-[#0F4C54] text-white text-sm font-medium mt-2"
              >
                Explore Recipes
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSaved.map((saved) => (
                <article
                  key={saved.recipeId}
                  className="bg-white border border-[#DCD3C4] p-4 grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-5"
                >
                  <Link
                    to={`/recipes/${saved.recipeId}`}
                    className="aspect-[4/3] w-full overflow-hidden bg-[#F2EDE4] block"
                  >
                    <RecipeImage
                      src={saved.recipeImageUrl}
                      alt={saved.recipeTitle}
                      title={saved.recipeTitle}
                      category={saved.recipeCategory}
                    />
                  </Link>
                  <div className="flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          {saved.recipeCategory && (
                            <p className="text-xs text-[#716A61] mb-1">{saved.recipeCategory}</p>
                          )}
                          <Link
                            to={`/recipes/${saved.recipeId}`}
                            className="font-serif text-2xl text-[#1E1B18] hover:text-[#0F4C54]"
                          >
                            {saved.recipeTitle}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemove(saved.recipeId)}
                          className="text-xs text-[#9B2C2C] hover:underline shrink-0"
                        >
                          Remove
                        </button>
                      </div>

                      {editingNoteId === saved.recipeId ? (
                        <div className="mt-3 space-y-2">
                          <textarea
                            rows={2}
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="Write private kitchen notes..."
                            className="w-full p-2 border border-[#DCD3C4] text-sm"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveNote(saved)}
                              className="px-3 py-1 bg-[#0F4C54] text-white text-xs font-medium"
                            >
                              Save Note
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="px-3 py-1 text-xs text-[#534D45]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-2">
                          {saved.personalNotes ? (
                            <p className="text-sm text-[#534D45] italic">“{saved.personalNotes}”</p>
                          ) : (
                            <p className="text-xs text-[#8E867B]">No private notes yet.</p>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId(saved.recipeId);
                              setNoteDraft(saved.personalNotes || '');
                            }}
                            className="text-xs text-[#0F4C54] hover:underline mt-1"
                          >
                            {saved.personalNotes ? 'Edit note' : '+ Add private note'}
                          </button>
                        </div>
                      )}
                    </div>

                    {collections.length > 0 && (
                      <div className="pt-3 border-t border-[#EFEAE0] flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                        {collections.map((col) => (
                          <label key={col.id} className="inline-flex items-center gap-1.5 cursor-pointer text-[#534D45]">
                            <input
                              type="checkbox"
                              checked={saved.collectionIds.includes(col.id)}
                              onChange={() => handleToggleMembership(saved, col.id)}
                              className="accent-[#0F4C54]"
                            />
                            <span>{col.name}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
