import React from 'react';
import type { AppView } from '../types';

interface AppHeaderProps {
  currentView: AppView;
  activeCreatorHandle: string;
  onNavigate: (view: AppView, handle?: string) => void;
  onOpenSendModal: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  currentView,
  activeCreatorHandle,
  onNavigate,
  onOpenSendModal,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-surface/80 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-6xl mx-auto px-5 lg:px-10 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-editorial text-[23px] leading-none text-on-surface tracking-tight whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85 transition-opacity"
          dir="ltr"
        >
          SongDrop®
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="التنقل الرئيسي" className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b ${
              currentView === 'home'
                ? 'text-on-surface border-on-surface'
                : 'text-on-surface-variant border-transparent hover:text-on-surface'
            }`}
          >
            الرئيسية
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profile', activeCreatorHandle)}
            className={`font-editorial text-sm sm:text-[15px] whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b ${
              currentView === 'profile'
                ? 'text-on-surface border-on-surface'
                : 'text-on-surface-variant border-transparent hover:text-on-surface'
            }`}
            dir="ltr"
          >
            @{activeCreatorHandle}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b ${
              currentView === 'dashboard'
                ? 'text-on-surface border-on-surface'
                : 'text-on-surface-variant border-transparent hover:text-on-surface'
            }`}
          >
            لوحتي
          </button>
          <button
            type="button"
            onClick={() => onNavigate('export')}
            className={`hidden sm:inline-block text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b ${
              currentView === 'export'
                ? 'text-on-surface border-on-surface'
                : 'text-on-surface-variant border-transparent hover:text-on-surface'
            }`}
          >
            تصدير
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <button
          type="button"
          onClick={onOpenSendModal}
          className="px-4 py-2 rounded-full bg-primary text-on-primary text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
        >
          أهدِ أغنية
        </button>
      </div>
    </header>
  );
};
