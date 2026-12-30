import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, PlusCircle, RotateCcw } from 'lucide-react';
import { RecipeCard } from '../components/RecipeCard';
import { US_STATES } from '../data/states';
import {
  CULINARY_REGIONS,
  RECIPE_CATEGORIES,
  type Difficulty,
  type Recipe,
} from '../types/models';
import { mergeRecipesWithCatalog } from '../data/stateRecipes';
import { listPublishedRecipes } from '../services/firestoreService';

const PAGE_SIZE = 24;
const DIFFICULTIES: Difficulty[] = ['Easy', 'Moderate', 'Challenging'];

export function RecipesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [communityRecipes, setCommunityRecipes] = useState<Recipe[]>([]);
  const [loadingCommunity, setLoadingCommunity] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const queryText = searchParams.get('q') || '';
  const selectedCategory = searchParams.get('category') || '';
  const selectedRegion = searchParams.get('region') || '';
  const selectedState = searchParams.get('state') || '';
  const selectedDifficulty = searchParams.get('difficulty') || '';
  const onlyWithPhotos = searchParams.get('photos') === '1';

  useEffect(() => {
    let active = true;
    listPublishedRecipes(150)
      .then((items) => {
        if (active) setCommunityRecipes(items);
      })
      .catch(() => {
        // Static catalog remains browsable
      })
      .finally(() => {
        if (active) setLoadingCommunity(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const allRecipes = useMemo(
    () => mergeRecipesWithCatalog(communityRecipes),
    [communityRecipes],
  );

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return allRecipes.filter((recipe) => {
      if (selectedCategory && recipe.category !== selectedCategory) return false;
      if (selectedRegion && recipe.region !== selectedRegion) return false;
      if (selectedState && !recipe.states.includes(selectedState)) return false;
      if (selectedDifficulty && recipe.difficulty !== selectedDifficulty) return false;
      if (onlyWithPhotos && !recipe.imageUrl) return false;
      if (!q) return true;
      const inTitle = recipe.title.toLowerCase().includes(q);
      const inSummary = recipe.summary.toLowerCase().includes(q);
      const inState = recipe.states.some((s) => s.replace(/-/g, ' ').includes(q));
      const inIngredients = recipe.ingredients.some((i) => i.name.toLowerCase().includes(q));
      return inTitle || inSummary || inState || inIngredients;
    });
  }, [allRecipes, queryText, selectedCategory, selectedRegion, selectedState, selectedDifficulty, onlyWithPhotos]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [queryText, selectedCategory, selectedRegion, selectedState, selectedDifficulty, onlyWithPhotos]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const hasFilters = Boolean(
    queryText || selectedCategory || selectedRegion || selectedState || selectedDifficulty || onlyWithPhotos,
  );

  const pageSlice = filtered.slice(0, visibleCount);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 w-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#DCD3C4]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
            The Complete Index
          </p>
          <h1 className="font-serif text-4xl text-[#1E1B18]">Recipes</h1>
          <p className="text-sm text-[#534D45] mt-2 tabular-nums">
            Showing {filtered.length} of {allRecipes.length} regional & community recipes
            {loadingCommunity ? ' · checking reader submissions...' : ''}
          </p>
        </div>
        <Link
          to="/recipes/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0F4C54] text-white text-sm font-medium hover:bg-[#0A363C] transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Submit a Recipe
        </Link>
      </div>

      {/* Filters */}
      <div className="py-6 border-b border-[#DCD3C4] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-[#716A61] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => updateParam('q', e.target.value)}
              placeholder="Search title, ingredient, or state..."
              aria-label="Search recipes"
              className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#DCD3C4] focus:border-[#0F4C54] focus:outline-none text-sm"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => updateParam('category', e.target.value)}
            aria-label="Filter by category"
            className="md:col-span-2 px-3 py-2.5 bg-white border border-[#DCD3C4] focus:border-[#0F4C54] focus:outline-none text-sm"
          >
            <option value="">All chapters</option>
            {RECIPE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={selectedRegion}
            onChange={(e) => updateParam('region', e.target.value)}
            aria-label="Filter by region"
            className="md:col-span-2 px-3 py-2.5 bg-white border border-[#DCD3C4] focus:border-[#0F4C54] focus:outline-none text-sm"
          >
            <option value="">All regions</option>
            {CULINARY_REGIONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          <select
            value={selectedState}
            onChange={(e) => updateParam('state', e.target.value)}
            aria-label="Filter by state"
            className="md:col-span-2 px-3 py-2.5 bg-white border border-[#DCD3C4] focus:border-[#0F4C54] focus:outline-none text-sm"
          >
            <option value="">All 50 states</option>
            {US_STATES.map((st) => (
              <option key={st.slug} value={st.slug}>{st.name}</option>
            ))}
          </select>

          <select
            value={selectedDifficulty}
            onChange={(e) => updateParam('difficulty', e.target.value)}
            aria-label="Filter by difficulty"
            className="md:col-span-2 px-3 py-2.5 bg-white border border-[#DCD3C4] focus:border-[#0F4C54] focus:outline-none text-sm"
          >
            <option value="">Any difficulty</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <label className="inline-flex items-center gap-2 text-[#534D45] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyWithPhotos}
              onChange={(e) => updateParam('photos', e.target.checked ? '1' : '')}
              className="accent-[#0F4C54]"
            />
            <span>Show photographed plates only</span>
          </label>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F4C54] hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center border border-[#DCD3C4] bg-white mt-8 px-4">
          <p className="font-serif text-2xl text-[#1E1B18] mb-2">No matching recipes found.</p>
          <p className="text-sm text-[#534D45] mb-5">
            Try loosening your search terms or clearing a filter to browse all {allRecipes.length} dishes.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 bg-[#0F4C54] text-white text-sm font-medium hover:bg-[#0A363C]"
          >
            Show All Recipes
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {pageSlice.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="px-7 py-3 bg-white border border-[#0F4C54] text-[#0F4C54] text-sm font-medium hover:bg-[#0F4C54] hover:text-white transition-colors"
              >
                Load more recipes ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
