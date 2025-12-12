'use client';

import React from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { useFontSizeContext } from '@/context/FontSizeContext';

interface FontSizeControlProps {
  showLabel?: boolean;
  layout?: 'horizontal' | 'vertical';
}

export const FontSizeControl: React.FC<FontSizeControlProps> = ({
  showLabel = true,
  layout = 'horizontal',
}) => {
  const { scale, increaseFontSize, decreaseFontSize, resetFontSize } = useFontSizeContext();

  const containerClass = layout === 'horizontal' ? 'flex gap-2' : 'flex flex-col gap-2';
  const percentage = Math.round(scale * 100);

  return (
    <div className={`flex items-center ${layout === 'vertical' ? 'flex-col' : 'flex-row'} gap-3`}>
      {showLabel && <span className="text-sm font-medium text-foreground">Text Size:</span>}

      <div className={containerClass}>
        <button
          onClick={decreaseFontSize}
          disabled={scale <= 0.8}
          aria-label="Decrease font size"
          className="rounded-lg border border-border bg-background p-2 text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ZoomOut size={18} />
        </button>

        <div className="flex min-w-20 items-center justify-center rounded-lg border border-border bg-background px-3 py-2">
          <span className="text-sm font-semibold text-foreground">{percentage}%</span>
        </div>

        <button
          onClick={increaseFontSize}
          disabled={scale >= 1.5}
          aria-label="Increase font size"
          className="rounded-lg border border-border bg-background p-2 text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ZoomIn size={18} />
        </button>

        <button
          onClick={resetFontSize}
          aria-label="Reset font size to default"
          className="rounded-lg border border-border bg-background p-2 text-foreground transition-colors hover:bg-secondary"
        >
          <RotateCcw size={18} />
        </button>
      </div>
    </div>
  );
};

export default FontSizeControl;
