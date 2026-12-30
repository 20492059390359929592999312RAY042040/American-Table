import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatUserFacingError } from '../lib/firebase';
import {
  listAllRecipesForModeration,
  listReportsForModeration,
  moderateRecipe,
  seedEditorialRecipes,
  updateReportStatus,
} from '../services/firestoreService';
import type { Recipe, RecipeReport, RecipeStatus } from '../types/models';

export function ModerationPage() {
  const { user, profile, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [reports, setReports] = useState<RecipeReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [rec, rep] = await Promise.all([
        listAllRecipesForModeration(),
        listReportsForModeration(),
      ]);
      setRecipes(rec);
      setReports(rep);
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) loadAll();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="max-w-[700px] mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#1E1B18] mb-2">Access Restricted</h1>
        <p className="text-sm text-[#534D45]">Moderation tools are available to administrators only.</p>
      </div>
    );
  }

  const handleModerate = async (recipeId: string, status: RecipeStatus) => {
    try {
      await moderateRecipe(recipeId, status, `Updated by admin to ${status}`);
      setRecipes((prev) => prev.map((r) => (r.id === recipeId ? { ...r, status } : r)));
      showToast(`Recipe marked ${status}.`, 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleReportStatus = async (reportId: string, status: 'open' | 'resolved' | 'dismissed') => {
    try {
      await updateReportStatus(reportId, status);
      setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
      showToast(`Report marked ${status}.`, 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    }
  };

  const handleSeed = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      const added = await seedEditorialRecipes({
        uid: user.uid,
        displayName: profile?.displayName || user.displayName || 'American Table Editors',
        photoURL: profile?.photoURL || user.photoURL || '',
      });
      showToast(`Added ${added} starter editorial recipe${added === 1 ? '' : 's'} to Firestore.`, 'success');
      await loadAll();
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10 w-full space-y-10">
      <div className="pb-6 border-b border-[#DCD3C4] flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
            Editorial Desk
          </p>
          <h1 className="font-serif text-4xl text-[#1E1B18]">Moderation Queue</h1>
        </div>
        <button
          type="button"
          onClick={handleSeed}
          disabled={seeding}
          className="px-4 py-2 bg-[#0F4C54] text-white text-xs font-medium hover:bg-[#0A363C] disabled:opacity-50"
        >
          {seeding ? 'Syncing...' : 'Seed Starter Recipes'}
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-[#716A61]">Loading moderation records...</p>
      ) : (
        <>
          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-[#1E1B18]">
              Open & Recent Reports ({reports.length})
            </h2>
            {reports.length === 0 ? (
              <p className="text-sm text-[#716A61] bg-white border border-[#DCD3C4] p-6">
                No reports submitted.
              </p>
            ) : (
              <div className="bg-white border border-[#DCD3C4] divide-y divide-[#EFEAE0]">
                {reports.map((rep) => (
                  <div key={rep.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <Link to={`/recipes/${rep.recipeId}`} className="font-medium text-sm text-[#1E1B18] hover:text-[#0F4C54]">
                        {rep.recipeTitle}
                      </Link>
                      <p className="text-xs text-[#716A61] mt-0.5">
                        {rep.reason} · Status: {rep.status}
                      </p>
                      <p className="text-sm text-[#534D45] mt-1">{rep.details}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleReportStatus(rep.id, 'resolved')}
                        className="px-3 py-1.5 bg-[#1F5E43] text-white text-xs"
                      >
                        Resolve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReportStatus(rep.id, 'dismissed')}
                        className="px-3 py-1.5 border border-[#DCD3C4] text-xs text-[#534D45]"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-[#1E1B18]">
              Firestore Recipes ({recipes.length})
            </h2>
            {recipes.length === 0 ? (
              <p className="text-sm text-[#716A61] bg-white border border-[#DCD3C4] p-6">
                No community or Firestore-stored recipes yet.
              </p>
            ) : (
              <div className="bg-white border border-[#DCD3C4] divide-y divide-[#EFEAE0]">
                {recipes.map((r) => (
                  <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <Link to={`/recipes/${r.id}`} className="font-serif text-lg text-[#1E1B18] hover:text-[#0F4C54]">
                        {r.title}
                      </Link>
                      <p className="text-xs text-[#716A61]">
                        By {r.authorName} · {r.sourceType} · {r.status}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => handleModerate(r.id, 'published')}
                        className="px-3 py-1 border border-[#1F5E43] text-[#1F5E43]"
                      >
                        Publish
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerate(r.id, 'flagged')}
                        className="px-3 py-1 border border-[#A94B1A] text-[#A94B1A]"
                      >
                        Flag
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerate(r.id, 'rejected')}
                        className="px-3 py-1 border border-[#9B2C2C] text-[#9B2C2C]"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
