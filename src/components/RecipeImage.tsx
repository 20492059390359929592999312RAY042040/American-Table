import { useState } from 'react';
import { Utensils } from 'lucide-react';

interface RecipeImageProps {
  src?: string;
  alt: string;
  title?: string;
  category?: string;
  stateLabel?: string;
  className?: string;
}

const PLATE_PALETTES = [
  { bg: 'bg-[#F3EEE4]', border: 'border-[#D5C9B6]', text: 'text-[#1E1B18]', accent: 'text-[#0F4C54]' },
  { bg: 'bg-[#EAF0EF]', border: 'border-[#C3D3D1]', text: 'text-[#153135]', accent: 'text-[#0F4C54]' },
  { bg: 'bg-[#F4EBE5]', border: 'border-[#DECAB9]', text: 'text-[#2D1F18]', accent: 'text-[#A94B1A]' },
  { bg: 'bg-[#ECEEE8]', border: 'border-[#CDD3C6]', text: 'text-[#222B1E]', accent: 'text-[#1F5E43]' },
];

function pickPalette(seed?: string) {
  if (!seed) return PLATE_PALETTES[0];
  let sum = 0;
  for (let i = 0; i < seed.length; i++) sum += seed.charCodeAt(i);
  return PLATE_PALETTES[sum % PLATE_PALETTES.length];
}

export function RecipeImage({
  src,
  alt,
  title,
  category,
  stateLabel,
  className = 'w-full h-full object-cover',
}: RecipeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const palette = pickPalette(`${stateLabel ?? ''}-${category ?? ''}-${title ?? alt}`);
    return (
      <div
        className={`w-full h-full p-3.5 ${palette.bg} flex items-stretch`}
        role="img"
        aria-label={alt}
      >
        <div
          className={`w-full h-full border ${palette.border} flex flex-col items-center justify-between px-4 py-4 text-center`}
        >
          <span
            className={`font-mono text-[10px] tracking-[0.14em] uppercase ${palette.accent} truncate max-w-full`}
          >
            {stateLabel || 'American Table'}
          </span>
          <div className="flex flex-col items-center gap-2 my-auto px-1">
            <Utensils className={`w-4 h-4 ${palette.accent} opacity-55`} strokeWidth={1.5} />
            {title && (
              <span
                className={`font-serif text-[17px] leading-snug ${palette.text} line-clamp-3 max-w-[16rem]`}
              >
                {title}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-[0.08em] uppercase text-[#716A61] truncate max-w-full">
            {category || 'Archival Recipe'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
