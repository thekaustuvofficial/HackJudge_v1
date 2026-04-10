import React from 'react';

export function TactileScorer({ value, min = 1, max = 10, onChange, disabled }) {
  const range = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  return (
    <div className="flex flex-wrap gap-2 md:gap-3">
      {range.map((num) => {
        const isActive = value === num;
        return (
          <button
            key={num}
            disabled={disabled}
            onClick={() => onChange(num)}
            className={`
              flex-1 min-w-[44px] h-[54px] rounded-xl font-bold transition-all duration-200
              flex items-center justify-center text-lg tap-highlight-none
              ${isActive 
                ? 'bg-[var(--accent)] text-[#1a1410] shadow-[0_4px_16px_rgba(212,168,67,0.35)] scale-110 border-2 border-[var(--accent)]' 
                : 'bg-[var(--surface2)] text-[var(--text2)] border-2 border-[var(--border)] hover:border-[var(--accent-dim)]'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed grayscale' : 'cursor-pointer'}
            `}
          >
            {num}
          </button>
        );
      })}
    </div>
  );
}
