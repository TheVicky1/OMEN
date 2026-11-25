import React from 'react';
import { SOUND_CATEGORIES, type SoundCategoryId } from '../../services/horrorSoundManifest';

export type SoundCategoryFilter = 'all' | SoundCategoryId;

interface SoundCategoryTabsProps {
  selected: SoundCategoryFilter;
  onSelect: (category: SoundCategoryFilter) => void;
}

export const SoundCategoryTabs: React.FC<SoundCategoryTabsProps> = ({ selected, onSelect }) => {
  return (
    <div
      className="flex items-center gap-1.5 overflow-x-auto pb-1.5 no-scrollbar"
      role="tablist"
      aria-label="Sound categories"
    >
      <button
        type="button"
        role="tab"
        aria-selected={selected === 'all'}
        onClick={() => onSelect('all')}
        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono whitespace-nowrap transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
          selected === 'all'
            ? 'bg-rose-600 text-white'
            : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
        }`}
      >
        All
      </button>
      {SOUND_CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          type="button"
          role="tab"
          aria-selected={selected === cat.id}
          onClick={() => onSelect(cat.id)}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-mono whitespace-nowrap transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
            selected === cat.id
              ? 'bg-rose-600 text-white'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
          }`}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
};

