import React from 'react';
import { SOUND_CATEGORIES, type SoundCategoryId } from '../../services/horrorSoundManifest';

export type SoundCategoryFilter = 'all' | SoundCategoryId;

interface SoundCategoryTabsProps {
  selected: SoundCategoryFilter;
  onSelect: (category: SoundCategoryFilter) => void;
}

const CATEGORY_EMOJIS: Record<SoundCategoryFilter, string> = {
  all: '⚡',
  ghost: '👻',
  creatures: '🧟',
  jumpscares: '😱',
  'haunted-house': '🚪',
  atmosphere: '⛈️',
  suspense: '💓',
};

export const SoundCategoryTabs: React.FC<SoundCategoryTabsProps> = ({ selected, onSelect }) => {
  return (
    <div
      className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar select-none"
      role="tablist"
      aria-label="Sound categories"
    >
      <button
        type="button"
        role="tab"
        aria-selected={selected === 'all'}
        aria-label="All"
        onClick={() => onSelect('all')}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
          selected === 'all'
            ? 'bg-rose-600 text-white shadow-sm shadow-rose-900/40'
            : 'bg-[#2b2d31]/80 text-zinc-300 hover:text-white hover:bg-[#35373c]'
        }`}
      >
        <span aria-hidden="true">{CATEGORY_EMOJIS.all}</span>
        <span>All</span>
      </button>

      {SOUND_CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          type="button"
          role="tab"
          aria-selected={selected === cat.id}
          aria-label={cat.label}
          onClick={() => onSelect(cat.id)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
            selected === cat.id
              ? 'bg-rose-600 text-white shadow-sm shadow-rose-900/40'
              : 'bg-[#2b2d31]/80 text-zinc-300 hover:text-white hover:bg-[#35373c]'
          }`}
        >
          <span aria-hidden="true">{CATEGORY_EMOJIS[cat.id]}</span>
          <span>{cat.label}</span>
        </button>
      ))}
    </div>
  );
};
