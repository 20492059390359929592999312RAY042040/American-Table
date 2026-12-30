import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { STATE_BY_SLUG } from '../data/states';
import { getRecipesForState, mergeRecipesWithCatalog } from '../data/stateRecipes';
import { listPublishedRecipes } from '../services/firestoreService';
import { RecipeCard } from '../components/RecipeCard';
import type { Recipe } from '../types/models';

export function StateDetailPage() {
  const { stateSlug = '' } = useParams<{ stateSlug: string }>();
  const stateDef = STATE_BY_SLUG.get(stateSlug);
  const [communityRecipes, setCommunityRecipes] = useState<Recipe[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    setSelectedCategory('All');
    let active = true;
    listPublishedRecipes(150)
      .then((items) => {
        if (active) setCommunityRecipes(items);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [stateSlug]);

  const stateRecipes = useMemo(() => {
    if (!stateDef) return [];
    const base = getRecipesForState(stateDef.slug);
    const mergedAll = mergeRecipesWithCatalog(communityRecipes);
    const extraCommunity = mergedAll.filter(
      (r) => r.states.includes(stateDef.slug) && !base.some((b) => b.id === r.id),
    );
    const updatedBase = base.map((b) => mergedAll.find((m) => m.id === b.id) || b);
    return [...extraCommunity, ...updatedBase];
  }, [stateDef, communityRecipes]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const r of stateRecipes) set.add(r.category);
    return ['All', ...Array.from(set).sort()];
  }, [stateRecipes]);

  const displayedRecipes = useMemo(() => {
    if (selectedCategory === 'All') return stateRecipes;
    return stateRecipes.filter((r) => r.category === selectedCategory);
  }, [stateRecipes, selectedCategory]);

  if (!stateDef) {
    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#1E1B18] mb-3">State Not Found</h1>
        <p className="text-sm text-[#534D45] mb-6">
          We couldn’t locate a regional guide for that URL.
        </p>
        <Link to="/states" className="px-5 py-2.5 bg-[#0F4C54] text-white text-sm font-medium">
          Browse All 50 States
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 w-full">
      <Link
        to="/states"
        className="inline-flex items-center gap-1.5 text-sm text-[#534D45] hover:text-[#0F4C54] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        All 50 States
      </Link>

      {/* State Header */}
      <div className="pb-8 border-b border-[#DCD3C4] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
            {stateDef.code} · {stateDef.region} · {stateRecipes.length} recipes
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#1E1B18] mb-3">
            {stateDef.name}
          </h1>
          <p className="text-base sm:text-lg text-[#534D45] leading-relaxed">
            {stateDef.tagline}
          </p>
        </div>

        <Link
          to={`/recipes/new?state=${encodeURIComponent(stateDef.slug)}`}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0F4C54] text-white text-sm font-medium hover:bg-[#0A363C] transition-colors whitespace-nowrap self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Add a {stateDef.name} Recipe
        </Link>
      </div>

      {/* Culinary Traditions */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-8 py-10 border-b border-[#DCD3C4]">
        <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {stateDef.traditions.map((t) => (
            <div key={t.title} className="bg-white border border-[#DCD3C4] p-6">
              <h2 className="font-serif text-xl text-[#1E1B18] mb-2">{t.title}</h2>
              <p className="text-sm text-[#534D45] leading-relaxed">{t.description}</p>
            </div>
          ))}
        </div>
        <div className="md:col-span-4 bg-[#EFEAE0] border border-[#DCD3C4] p-6">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0F4C54] mb-3">
            Signature Pantry
          </h2>
          <ul className="space-y-2 text-sm text-[#1E1B18]">
            {stateDef.signatureIngredients.map((ing) => (
              <li key={ing} className="border-b border-[#DFD6C7] last:border-b-0 pb-1.5 last:pb-0">
                {ing}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Recipe Collection */}
      <section className="pt-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <h2 className="font-serif text-3xl text-[#1E1B18]">
            {stateDef.name} Recipes
          </h2>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`pb-1 border-b transition-colors ${
                  selectedCategory === cat
                    ? 'text-[#0F4C54] border-[#0F4C54]'
                    : 'text-[#716A61] border-transparent hover:text-[#1E1B18]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </section>
    </div>
  );
}
