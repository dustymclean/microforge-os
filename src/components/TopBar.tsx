import React from 'react';

interface TopBarProps {
  currentView: 'viewport' | 'quoter' | 'production' | 'catalog' | 'economics';
  onSelectView: (view: 'viewport' | 'quoter' | 'production' | 'catalog' | 'economics') => void;
  onNewPartQuote: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  onSelectView,
  onNewPartQuote,
}) => {
  return (
    <header className="flex items-center justify-between gap-8 px-6 py-3.5 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md sticky top-0 z-40">
      {/* Zone 1: Single text element wordmark */}
      <a
        href="#viewport"
        onClick={(e) => {
          e.preventDefault();
          onSelectView('viewport');
        }}
        className="text-lg font-bold tracking-tight text-white font-display whitespace-nowrap shrink-0 hover:text-amber-400 transition-colors"
      >
        MicroForge OS
      </a>

      {/* Zone 2: 4-5 concise single-line text navigation links */}
      <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-400">
        <button
          onClick={() => onSelectView('viewport')}
          className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            currentView === 'viewport' ? 'text-white font-semibold' : ''
          }`}
        >
          3D Slicer
        </button>
        <button
          onClick={() => onSelectView('quoter')}
          className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            currentView === 'quoter' ? 'text-white font-semibold' : ''
          }`}
        >
          AI Quoting
        </button>
        <button
          onClick={() => onSelectView('production')}
          className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            currentView === 'production' ? 'text-white font-semibold' : ''
          }`}
        >
          Print Queue
        </button>
        <button
          onClick={() => onSelectView('catalog')}
          className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            currentView === 'catalog' ? 'text-white font-semibold' : ''
          }`}
        >
          Catalog
        </button>
        <button
          onClick={() => onSelectView('economics')}
          className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            currentView === 'economics' ? 'text-white font-semibold' : ''
          }`}
        >
          Passive Cashflow
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onNewPartQuote}
          className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
        >
          Quote Replacement
        </button>
      </div>
    </header>
  );
};
