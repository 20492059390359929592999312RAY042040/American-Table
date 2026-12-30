import { Link } from 'react-router-dom';
import { RecipeImage } from './RecipeImage';
import { formatMinutes } from '../lib/units';
import { getStateName } from '../data/states';
import type { Recipe } from '../types/models';

interface RecipeCardProps {
  recipe: Recipe;
  ratingAvg?: number;
  ratingCount?: number;
}

export function RecipeCard({ recipe, ratingAvg, ratingCount }: RecipeCardProps) {
  const totalMinutes = (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0);
  const firstState = recipe.states?.[0] ? getStateName(recipe.states[0]) : recipe.region;

  return (
    <Link
      to={`/recipes/${recipe.id}`}
      className="group flex flex-col bg-white border border-[#DCD3C4] hover:border-[#0F4C54]/55 transition-colors overflow-hidden"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2EDE4]">
        <RecipeImage
          src={recipe.imageUrl}
          alt={recipe.title}
          title={recipe.title}
          category={recipe.category}
          stateLabel={firstState}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-2 text-xs text-[#716A61] mb-2 truncate">
          <span>{recipe.category}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{firstState}</span>
        </div>
        <h3 className="font-serif text-xl leading-snug text-[#1E1B18] group-hover:text-[#0F4C54] transition-colors mb-2 line-clamp-2">
          {recipe.title}
        </h3>
        <p className="text-sm text-[#534D45] leading-relaxed line-clamp-2 mb-4 flex-1">
          {recipe.summary}
        </p>
        <div className="pt-3 border-t border-[#EFEAE0] flex items-center justify-between gap-3 text-xs text-[#716A61] tabular-nums">
          <span>{formatMinutes(totalMinutes)}</span>
          <span className="flex items-center gap-2 shrink-0">
            {ratingCount && ratingCount > 0 ? (
              <span className="text-[#1E1B18] font-medium">
                {ratingAvg?.toFixed(1)} ({ratingCount})
              </span>
            ) : (
              <span>{recipe.difficulty}</span>
            )}
          </span>
        </div>
      </div>
    </Link>
  );
}
