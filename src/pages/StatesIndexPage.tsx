import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { US_STATES } from '../data/states';
import { CULINARY_REGIONS, type Recipe } from '../types/models';
import { getRecipeCountsByState, mergeRecipesWithCatalog } from '../data/stateRecipes';
import { listPublishedRecipes } from '../services/firestoreService';

export function StatesIndexPage() {
  const [communityRecipes, setCommunityRecipes] = useState<Recipe[]>([]);
  const [queryText, setQueryText] = useState('');
  const [activeRegion, setActiveRegion] = useState<string>('All');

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

  const allRecipes = useMemo(() => mergeRecipesWithCatalog(communityRecipes), [communityRecipes]);
  const countsByState = useMemo(() => getRecipeCountsByState(allRecipes), [allRecipes]);

  const filteredStates = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return US_STATES.filter((st) => {
      if (activeRegion !== 'All' && st.region !== activeRegion) return false;
      if (!q) return true;
      return (
        st.name.toLowerCase().includes(q) ||
        st.code.toLowerCase().includes(q) ||
        st.tagline.toLowerCase().includes(q) ||
        st.signatureIngredients.some((ing) => ing.toLowerCase().includes(q))
      );
    });
  }, [activeRegion, queryText]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 w-full">
      <div className="pb-8 border-b border-[#DCD3C4]">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
          Regional Almanac
        </p>
        <h1 className="font-serif text-4xl text-[#1E1B18]">All 50 States</h1>
        <p className="text-sm sm:text-base text-[#534D45] mt-2 max-w-2xl">
          Every state features five researched regional recipes documenting local ingredients,
          historic foodways, and everyday home cooking—plus community submissions from readers.
        </p>
      </div>

      <div className="py-6 border-b border-[#DCD3C4] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-[#716A61] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Find a state or ingredient..."
            aria-label="Filter states"
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#DCD3C4] focus:border-[#0F4C54] focus:outline-none text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium">
          {['All', ...CULINARY_REGIONS].map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setActiveRegion(region)}
              className={`pb-1 border-b transition-colors whitespace-nowrap ${
                activeRegion === region
                  ? 'text-[#0F4C54] border-[#0F4C54]'
                  : 'text-[#716A61] border-transparent hover:text-[#1E1B18]'
              }`}
            >
              {region}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
        {filteredStates.map((st) => {
          const count = countsByState.get(st.slug) ?? 0;
          return (
            <Link
              key={st.slug}
              to={`/states/${st.slug}`}
              className="group bg-white border border-[#DCD3C4] hover:border-[#0F4C54] p-6 transition-colors flex flex-col"
            >
              <div className="flex items-baseline justify-between gap-3 mb-2">
                <span className="font-mono text-xs text-[#0F4C54] tracking-[0.08em]">
                  {st.code} · {st.region}
                </span>
                <span className="font-mono text-xs text-[#716A61] tabular-nums shrink-0">
                  {count} recipes
                </span>
              </div>
              <h2 className="font-serif text-2xl text-[#1E1B18] group-hover:text-[#0F4C54] mb-2">
                {st.name}
              </h2>
              <p className="text-sm text-[#534D45] leading-relaxed mb-4 flex-1">
                {st.tagline}
              </p>
              <div className="pt-3 border-t border-[#EFEAE0] text-xs text-[#716A61] truncate">
                {st.signatureIngredients.slice(0, 4).join(' · ')}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
