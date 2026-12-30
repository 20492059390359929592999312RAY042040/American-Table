import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, BookOpen, Calendar, ShoppingBasket, Wrench } from 'lucide-react';
import { RecipeCard } from '../components/RecipeCard';
import { US_STATES } from '../data/states';
import { CULINARY_REGIONS, RECIPE_CATEGORIES, type Recipe } from '../types/models';
import {
  ALL_STATE_RECIPES,
  getRecipeCountsByState,
  mergeRecipesWithCatalog,
} from '../data/stateRecipes';
import { PHOTOS } from '../data/stateRecipes/types';
import { listPublishedRecipes } from '../services/firestoreService';

const REGION_SPOTLIGHT = [
  { region: 'New England', note: 'Chowders, flint corn, maple & harbor shellfish' },
  { region: 'Southeast', note: 'Lowcountry rice, barbecue pits & cast-iron baking' },
  { region: 'Gulf & Cajun', note: 'Dark-roux gumbo, crawfish & bayou suppers' },
  { region: 'Midwest', note: 'Supper clubs, hearth loaves & orchard pies' },
  { region: 'Southwest & Texas', note: 'Post-oak brisket, Hatch chiles & masa traditions' },
  { region: 'Pacific Coast', note: 'Wild salmon, sourdough, berries & orchard fruit' },
];

export function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [communityRecipes, setCommunityRecipes] = useState<Recipe[]>([]);
  const [activeRegion, setActiveRegion] = useState<string>('All');

  useEffect(() => {
    let active = true;
    listPublishedRecipes(120)
      .then((items) => {
        if (active) setCommunityRecipes(items);
      })
      .catch(() => {
        // Catalog stays immediately browsable even if Firestore is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const allRecipes = useMemo(
    () => mergeRecipesWithCatalog(communityRecipes),
    [communityRecipes],
  );

  const countsByState = useMemo(() => getRecipeCountsByState(allRecipes), [allRecipes]);

  // Showcase our flagship dishes that have dedicated matching Leica editorial photography
  const featuredPhotographed = useMemo(() => {
    const seen = new Set<string>();
    const picks: Recipe[] = [];
    for (const r of allRecipes) {
      if (!r.imageUrl || seen.has(r.imageUrl)) continue;
      if (r.imageUrl === PHOTOS.hero) continue;
      seen.add(r.imageUrl);
      picks.push(r);
      if (picks.length === 9) break;
    }
    return picks;
  }, [allRecipes]);

  const newestCommunity = useMemo(
    () => allRecipes.filter((r) => !r.id.startsWith('st_')).slice(0, 3),
    [allRecipes],
  );

  const visibleStates = useMemo(() => {
    if (activeRegion === 'All') return US_STATES;
    return US_STATES.filter((s) => s.region === activeRegion);
  }, [activeRegion]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/recipes?q=${encodeURIComponent(q)}` : '/recipes');
  };

  return (
    <div className="bg-[#FAF7F1] text-[#1E1B18]">
      {/* Hero Editorial Split */}
      <section className="border-b border-[#DCD3C4] bg-[#FAF7F1]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#0F4C54]">
              Volume I · 50 States · {allRecipes.length} Recipes
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.35rem] leading-[1.08] tracking-tight text-[#1E1B18]">
              An heirloom cookbook of every American kitchen.
            </h1>
            <p className="text-base sm:text-lg text-[#534D45] leading-relaxed max-w-xl">
              Explore five researched regional recipes from every state in the union, save family
              favorites to your personal cookbook, plan weekly meals, and build unit-safe grocery
              lists.
            </p>

            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#716A61] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dishes, ingredients, or states..."
                  aria-label="Search recipes"
                  className="w-full pl-10 pr-4 py-3 bg-white border border-[#DCD3C4] focus:border-[#0F4C54] focus:outline-none text-sm text-[#1E1B18] placeholder:text-[#8E867B]"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-[#0F4C54] text-white text-sm font-medium hover:bg-[#0A363C] transition-colors whitespace-nowrap"
              >
                Browse Index
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#534D45] pt-1">
              <Link to="/states" className="underline underline-offset-4 decoration-[#DCD3C4] hover:decoration-[#0F4C54] hover:text-[#0F4C54]">
                Explore All 50 States
              </Link>
              <span aria-hidden="true" className="text-[#C8BFAF]">·</span>
              <Link to="/recipes/new" className="underline underline-offset-4 decoration-[#DCD3C4] hover:decoration-[#0F4C54] hover:text-[#0F4C54]">
                Submit a Family Recipe
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="bg-white border border-[#DCD3C4] p-2.5 sm:p-3">
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFEAE0]">
                <img
                  src={PHOTOS.hero}
                  alt="Slow-braised Sunday pot roast surrounded by roasted vegetables on a warm American dining table"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="pt-3 pb-1 px-1 flex items-center justify-between gap-4 text-xs text-[#716A61]">
                <span className="font-serif italic text-sm text-[#1E1B18]">
                  Sunday Pot Roast · Ohio Table
                </span>
                <Link
                  to="/recipes/st_ohio_1"
                  className="text-[#0F4C54] hover:underline whitespace-nowrap shrink-0"
                >
                  Read recipe →
                </Link>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Featured Photographed Classics */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 border-b border-[#DCD3C4]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
              Test Kitchen Plates
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1E1B18]">
              Featured Regional Classics
            </h2>
          </div>
          <Link
            to="/recipes"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F4C54] hover:underline whitespace-nowrap"
          >
            View all {allRecipes.length} recipes
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredPhotographed.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </section>

      {/* Browse by Chapter / Category */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 border-b border-[#DCD3C4]">
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
            Table of Contents
          </p>
          <h2 className="font-serif text-3xl text-[#1E1B18]">Browse by Chapter</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#DCD3C4]">
          {RECIPE_CATEGORIES.map((category, idx) => {
            const count = allRecipes.filter((r) => r.category === category).length;
            return (
              <Link
                key={category}
                to={`/recipes?category=${encodeURIComponent(category)}`}
                className="group bg-white border-r border-b border-[#DCD3C4] p-6 hover:bg-[#F4EFE6] transition-colors flex items-baseline justify-between gap-4"
              >
                <div>
                  <span className="font-mono text-[11px] text-[#8E867B] tabular-nums block mb-1">
                    Ch. {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-serif text-xl text-[#1E1B18] group-hover:text-[#0F4C54] transition-colors">
                    {category}
                  </h3>
                </div>
                <span className="font-mono text-xs text-[#716A61] tabular-nums shrink-0">
                  {count} dishes
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Kitchen Workspace Strip */}
      <section className="bg-[#EFEAE0] border-b border-[#DCD3C4]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14">
          <div className="max-w-2xl mb-8">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
              In Your Kitchen
            </p>
            <h2 className="font-serif text-3xl text-[#1E1B18]">
              Built for everyday cooking, not just reading.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Link
              to="/cookbook"
              className="bg-white border border-[#DCD3C4] p-6 hover:border-[#0F4C54] transition-colors flex flex-col gap-3"
            >
              <BookOpen className="w-5 h-5 text-[#0F4C54]" strokeWidth={1.6} />
              <h3 className="font-serif text-lg text-[#1E1B18]">Personal Cookbook</h3>
              <p className="text-sm text-[#534D45] leading-relaxed">
                Save recipes, organize custom collections, and keep private kitchen notes.
              </p>
            </Link>
            <Link
              to="/meal-planner"
              className="bg-white border border-[#DCD3C4] p-6 hover:border-[#0F4C54] transition-colors flex flex-col gap-3"
            >
              <Calendar className="w-5 h-5 text-[#0F4C54]" strokeWidth={1.6} />
              <h3 className="font-serif text-lg text-[#1E1B18]">Meal Calendar</h3>
              <p className="text-sm text-[#534D45] leading-relaxed">
                Plan breakfasts, lunches, dinners, and snacks across weekly or monthly views.
              </p>
            </Link>
            <Link
              to="/grocery-lists"
              className="bg-white border border-[#DCD3C4] p-6 hover:border-[#0F4C54] transition-colors flex flex-col gap-3"
            >
              <ShoppingBasket className="w-5 h-5 text-[#0F4C54]" strokeWidth={1.6} />
              <h3 className="font-serif text-lg text-[#1E1B18]">Grocery Lists</h3>
              <p className="text-sm text-[#534D45] leading-relaxed">
                Import ingredients from recipes and safely reconcile matching units by aisle.
              </p>
            </Link>
            <Link
              to="/tools"
              className="bg-white border border-[#DCD3C4] p-6 hover:border-[#0F4C54] transition-colors flex flex-col gap-3"
            >
              <Wrench className="w-5 h-5 text-[#0F4C54]" strokeWidth={1.6} />
              <h3 className="font-serif text-lg text-[#1E1B18]">Kitchen Tools</h3>
              <p className="text-sm text-[#534D45] leading-relaxed">
                Convert weights, oven temps, recipe yields, cooking times, and substitutions.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Regional Highlights */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 border-b border-[#DCD3C4]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
              Regional Pantry
            </p>
            <h2 className="font-serif text-3xl text-[#1E1B18]">Culinary Regions</h2>
          </div>
          <Link to="/states" className="text-sm font-medium text-[#0F4C54] hover:underline">
            Full 50-state directory →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {REGION_SPOTLIGHT.map((item) => {
            const count = allRecipes.filter((r) => r.region === item.region).length;
            return (
              <Link
                key={item.region}
                to={`/recipes?region=${encodeURIComponent(item.region)}`}
                className="group bg-white border border-[#DCD3C4] p-6 hover:border-[#0F4C54] transition-colors"
              >
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <h3 className="font-serif text-xl text-[#1E1B18] group-hover:text-[#0F4C54]">
                    {item.region}
                  </h3>
                  <span className="font-mono text-xs text-[#716A61] tabular-nums">{count}</span>
                </div>
                <p className="text-sm text-[#534D45] leading-relaxed">{item.note}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Community Contributions if any exist */}
      {newestCommunity.length > 0 && (
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 border-b border-[#DCD3C4]">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
                Reader Submissions
              </p>
              <h2 className="font-serif text-3xl text-[#1E1B18]">From Our Community</h2>
            </div>
            <Link to="/recipes/new" className="text-sm font-medium text-[#0F4C54] hover:underline">
              Share yours →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {newestCommunity.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        </section>
      )}

      {/* 50-State Almanac Index */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
              50-State Almanac
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1E1B18]">
              Five dishes for every state.
            </h2>
            <p className="text-sm text-[#534D45] mt-2">
              {ALL_STATE_RECIPES.length} archival recipes across 50 states, expandable with
              community submissions.
            </p>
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

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 border-t border-l border-[#DCD3C4]">
          {visibleStates.map((st) => {
            const count = countsByState.get(st.slug) ?? 0;
            return (
              <Link
                key={st.slug}
                to={`/states/${st.slug}`}
                className="group bg-white border-r border-b border-[#DCD3C4] px-4 py-3.5 hover:bg-[#F4EFE6] transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="font-mono text-[10px] text-[#8E867B] mr-1.5">{st.code}</span>
                  <span className="text-sm font-medium text-[#1E1B18] group-hover:text-[#0F4C54] truncate">
                    {st.name}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[#716A61] tabular-nums shrink-0">
                  {count}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
