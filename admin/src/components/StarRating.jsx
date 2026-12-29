import React, { useState } from 'react';
import { Star } from 'lucide-react';

export const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

export default function StarRating({ value = 0, onChange, readOnly = false, size = 'md' }) {
  const [hovered, setHovered] = useState(0);
  const displayValue = hovered || value;
  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-7 h-7' : 'w-6 h-6';

  const handleKeyDown = (e, star) => {
    if (readOnly || !onChange) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(Math.min(5, (value || 0) + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(Math.max(1, (value || 2) - 1));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onChange(star);
    }
  };

  if (readOnly) {
    return (
      <div className="inline-flex items-center gap-0.5" aria-label={`Rated ${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconSize} ${
              star <= value ? 'text-gold fill-gold' : 'text-wine/20'
            }`}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        role="radiogroup"
        aria-label="Star rating"
        className="inline-flex items-center gap-1.5"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= displayValue;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} star${star > 1 ? 's' : ''} — ${RATING_LABELS[star]}`}
              onClick={() => onChange?.(star)}
              onMouseEnter={() => setHovered(star)}
              onKeyDown={(e) => handleKeyDown(e, star)}
              className="p-1 rounded-full touch-manipulation transition-transform duration-150 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <Star
                className={`${iconSize} transition-colors ${
                  active ? 'text-gold fill-gold' : 'text-wine/25'
                }`}
              />
            </button>
          );
        })}
      </div>

      <span className="text-xs font-mono uppercase tracking-wider text-burgundy">
        {value > 0 ? `${value}/5 — ${RATING_LABELS[value]}` : 'Select a rating'}
      </span>
    </div>
  );
}
