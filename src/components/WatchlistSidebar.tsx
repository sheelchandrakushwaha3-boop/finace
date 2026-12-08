import { useMemo, useState } from 'react';
import { Plus, Check, Search, X } from 'lucide-react';
import { Stock, OrderSide } from '../types/market';
import { formatNumberIN } from '../lib/formatters';

interface WatchlistSidebarProps {
  stocks: Stock[];
  selectedSymbol: string;
  watchlist1: string[];
  watchlist2: string[];
  onSelectStock: (symbol: string) => void;
  onQuickTrade: (symbol: string, side: OrderSide) => void;
  onToggleWatchlist: (listKey: 'watchlist1' | 'watchlist2', symbol: string) => void;
  mobileFullScreen?: boolean;
}

export function WatchlistSidebar({
  stocks,
  selectedSymbol,
  watchlist1,
  watchlist2,
  onSelectStock,
  onQuickTrade,
  onToggleWatchlist,
  mobileFullScreen = false,
}: WatchlistSidebarProps) {
  const [activeList, setActiveList] = useState<'watchlist1' | 'watchlist2' | 'all'>('watchlist1');
  const [searchQuery, setSearchQuery] = useState('');

  const activeSymbols = useMemo(() => {
    if (activeList === 'watchlist1') return new Set(watchlist1);
    if (activeList === 'watchlist2') return new Set(watchlist2);
    return new Set(stocks.map((s) => s.symbol));
  }, [activeList, watchlist1, watchlist2, stocks]);

  const displayedStocks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return stocks.filter(
        (s) =>
          s.symbol.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.sector.toLowerCase().includes(q)
      );
    }
    return stocks.filter((s) => activeSymbols.has(s.symbol));
  }, [stocks, searchQuery, activeSymbols]);

  const targetListKey: 'watchlist1' | 'watchlist2' =
    activeList === 'watchlist2' ? 'watchlist2' : 'watchlist1';
  const targetListSet = activeList === 'watchlist2' ? new Set(watchlist2) : new Set(watchlist1);

  return (
    <aside
      className={
        mobileFullScreen
          ? 'w-full flex flex-col pb-24 bg-white dark:bg-slate-900 min-h-[calc(100vh-3rem)]'
          : 'w-full lg:w-[320px] shrink-0 bg-white dark:bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14'
      }
    >
      {/* Watchlist Tabs */}
      <div className="px-3.5 pt-3 pb-2.5 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveList('watchlist1')}
            className={`flex-1 min-h-[40px] lg:min-h-[32px] py-1.5 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeList === 'watchlist1'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            WL 1 ({watchlist1.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveList('watchlist2')}
            className={`flex-1 min-h-[40px] lg:min-h-[32px] py-1.5 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeList === 'watchlist2'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            WL 2 ({watchlist2.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveList('all')}
            className={`flex-1 min-h-[40px] lg:min-h-[32px] py-1.5 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeList === 'all'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            All ({stocks.length})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search RELIANCE, TCS, HDFC..."
            aria-label="Search NSE stocks"
            className="w-full h-11 lg:h-9 pl-9 pr-9 text-sm lg:text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Stock List */}
      <div
        className={`flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70 ${
          mobileFullScreen ? '' : 'max-h-[280px] lg:max-h-none'
        }`}
      >
        {displayedStocks.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No stocks match &ldquo;{searchQuery}&rdquo;.
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Reset search
              </button>
            )}
          </div>
        ) : (
          displayedStocks.map((stock) => {
            const diff = stock.ltp - stock.prevClose;
            const pct = (diff / stock.prevClose) * 100;
            const isPositive = diff >= 0;
            const isSelected = stock.symbol === selectedSymbol;
            const inTargetList = targetListSet.has(stock.symbol);

            return (
              <div
                key={stock.symbol}
                onClick={() => onSelectStock(stock.symbol)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectStock(stock.symbol);
                  }
                }}
                className={`group relative px-4 py-3 min-h-[60px] lg:min-h-[52px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  isSelected && !mobileFullScreen
                    ? 'bg-indigo-50/70 dark:bg-indigo-950/30'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 active:bg-slate-100 dark:active:bg-slate-800/60'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm lg:text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {stock.symbol}
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">
                      {stock.exchange}
                    </span>
                  </div>
                  <p className="text-xs lg:text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {stock.name}
                  </p>
                </div>

                {/* Price & Change */}
                <div className={`text-right shrink-0 ${mobileFullScreen ? '' : 'group-hover:hidden'}`}>
                  <div
                    className={`font-mono tabular-nums text-sm lg:text-xs font-semibold ${
                      isPositive
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {formatNumberIN(stock.ltp)}
                  </div>
                  <div
                    className={`font-mono tabular-nums text-xs lg:text-[11px] mt-0.5 ${
                      isPositive
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {isPositive ? '▲ +' : '▼ '}
                    {diff.toFixed(2)} ({pct >= 0 ? '+' : ''}
                    {pct.toFixed(2)}%)
                  </div>
                </div>

                {/* Quick Actions (Desktop hover OR mobile watchlist bookmark toggle) */}
                {mobileFullScreen ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWatchlist(targetListKey, stock.symbol);
                    }}
                    aria-label={inTargetList ? 'Remove from watchlist' : 'Add to watchlist'}
                    className="w-11 h-11 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 shrink-0"
                  >
                    {inTargetList ? <Check className="w-4 h-4 text-indigo-600" /> : <Plus className="w-4 h-4" />}
                  </button>
                ) : (
                  <div className="hidden group-hover:flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickTrade(stock.symbol, 'BUY');
                      }}
                      title={`Buy ${stock.symbol}`}
                      className="w-7 h-7 text-[11px] font-semibold rounded bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickTrade(stock.symbol, 'SELL');
                      }}
                      title={`Sell ${stock.symbol}`}
                      className="w-7 h-7 text-[11px] font-semibold rounded bg-red-600 hover:bg-red-700 text-white transition-colors"
                    >
                      S
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWatchlist(targetListKey, stock.symbol);
                      }}
                      title={
                        inTargetList
                          ? `Remove from ${targetListKey === 'watchlist1' ? 'WL 1' : 'WL 2'}`
                          : `Add to ${targetListKey === 'watchlist1' ? 'WL 1' : 'WL 2'}`
                      }
                      className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400"
                    >
                      {inTargetList ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
