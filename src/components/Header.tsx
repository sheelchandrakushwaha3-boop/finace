import { User } from 'firebase/auth';
import { ChevronLeft } from 'lucide-react';
import { AppTab } from '../types/market';
import { formatINR } from '../lib/formatters';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  user: User | null;
  authLoading: boolean;
  availableFunds: number;
  onSignIn: () => void;
  onOpenFunds: () => void;
  mobileTitle?: string;
  showMobileBack?: boolean;
  onMobileBack?: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'markets', label: 'Markets' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'orders', label: 'Orders' },
  { id: 'mutual-funds', label: 'Mutual Funds' },
  { id: 'ipos', label: 'IPOs' },
];

export function Header({
  activeTab,
  onSelectTab,
  user,
  authLoading,
  availableFunds,
  onSignIn,
  onOpenFunds,
  mobileTitle,
  showMobileBack = false,
  onMobileBack,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-[1600px] mx-auto px-3 lg:px-6 h-12 lg:h-14 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Mobile Back/Title or Desktop Brand Wordmark */}
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          {showMobileBack && onMobileBack ? (
            <button
              type="button"
              onClick={onMobileBack}
              aria-label="Back"
              className="lg:hidden -ml-1.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => onSelectTab('markets')}
            className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md"
          >
            {(!showMobileBack || !mobileTitle) && (
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <path
                  d="M12 2.5L21 19.5H15.6L12 12.4L8.4 19.5H3L12 2.5Z"
                  fill="#4F46E5"
                />
                <path
                  d="M12 12.4L15.6 19.5H12L10.2 15.9L12 12.4Z"
                  fill="#F97316"
                />
              </svg>
            )}
            <span className="lg:hidden font-display text-base font-bold tracking-tight text-slate-900 dark:text-white truncate max-w-[180px]">
              {mobileTitle || 'AngelEdge'}
            </span>
            <span className="hidden lg:inline font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
              AngelEdge
            </span>
          </button>
        </div>

        {/* Zone 2: Desktop 5 concise single-line text links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 h-full"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative h-full flex items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  active
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-t" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          {authLoading ? (
            <div className="h-9 w-24 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ) : user ? (
            <button
              type="button"
              onClick={onOpenFunds}
              className="px-3.5 py-2 min-h-[38px] lg:min-h-[36px] text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Funds · {formatINR(availableFunds, 0)}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-3.5 py-2 min-h-[38px] lg:min-h-[36px] text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Sign in
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
