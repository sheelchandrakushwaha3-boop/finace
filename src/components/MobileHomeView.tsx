import { useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, ChevronRight, Layers, PieChart, Search, Wallet } from 'lucide-react';
import { HoldingRecord, MarketIndex, MobileTab, Stock } from '../types/market';
import { formatINR, formatNumberIN, formatSignedINR } from '../lib/formatters';
import { PWAInstallButton } from './PWAInstallButton';

interface MobileHomeViewProps {
  indices: MarketIndex[];
  stocks: Stock[];
  holdings: HoldingRecord[];
  availableFunds: number;
  onSelectStock: (symbol: string) => void;
  onNavigateMobile: (tab: MobileTab, investSubTab?: 'mf' | 'ipo') => void;
  onOpenFunds: () => void;
}

export function MobileHomeView({
  indices,
  stocks,
  holdings,
  availableFunds,
  onSelectStock,
  onNavigateMobile,
  onOpenFunds,
}: MobileHomeViewProps) {
  const [moversTab, setMoversTab] = useState<'gainers' | 'losers'>('gainers');
  const [searchText, setSearchText] = useState('');

  const portfolioSummary = useMemo(() => {
    const map = new Map(stocks.map((s) => [s.symbol, s]));
    let invested = 0;
    let current = 0;
    for (const h of holdings) {
      const ltp = map.get(h.symbol)?.ltp ?? h.avgPrice;
      invested += h.quantity * h.avgPrice;
      current += h.quantity * ltp;
    }
    const pnl = current - invested;
    const pct = invested > 0 ? (pnl / invested) * 100 : 0;
    return { invested, current, pnl, pct };
  }, [holdings, stocks]);

  const searchResults = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return [];
    return stocks
      .filter((s) => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q))
      .slice(0, 6);
  }, [stocks, searchText]);

  const movers = useMemo(() => {
    const sorted = [...stocks].sort((a, b) => {
      const pa = (a.ltp - a.prevClose) / a.prevClose;
      const pb = (b.ltp - b.prevClose) / b.prevClose;
      return moversTab === 'gainers' ? pb - pa : pa - pb;
    });
    return sorted.slice(0, 6);
  }, [stocks, moversTab]);

  return (
    <div className="p-4 space-y-5 pb-24">
      {/* Quick Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search NSE stocks, ETFs (e.g. RELIANCE, TCS)"
          aria-label="Search stocks"
          className="w-full h-11 pl-10 pr-4 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        {searchResults.length > 0 && (
          <div className="absolute left-0 right-0 top-12 z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-lg divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {searchResults.map((s) => (
              <button
                key={s.symbol}
                type="button"
                onClick={() => {
                  setSearchText('');
                  onSelectStock(s.symbol);
                }}
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 min-h-[52px]"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {s.symbol}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{s.name}</div>
                </div>
                <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-white">
                  {formatINR(s.ltp)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Benchmark Indices 2x2 Grid */}
      <div className="grid grid-cols-2 gap-3">
        {indices.map((idx) => {
          const diff = idx.value - idx.prevClose;
          const pct = (diff / idx.prevClose) * 100;
          const up = diff >= 0;
          return (
            <div
              key={idx.id}
              className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"
            >
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {idx.name}
              </div>
              <div className="font-mono tabular-nums text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {formatNumberIN(idx.value)}
              </div>
              <div
                className={`font-mono tabular-nums text-xs font-medium mt-0.5 ${
                  up ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                }`}
              >
                {up ? '▲ +' : '▼ '}
                {diff.toFixed(1)} ({pct >= 0 ? '+' : ''}
                {pct.toFixed(2)}%)
              </div>
            </div>
          );
        })}
      </div>

      {/* Portfolio & Funds Snapshot Card */}
      <button
        type="button"
        onClick={() => onNavigateMobile('portfolio')}
        className="w-full text-left p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Your Portfolio Value
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            View Holdings <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
            {formatINR(portfolioSummary.current)}
          </span>
          <span
            className={`font-mono tabular-nums text-xs font-semibold ${
              portfolioSummary.pnl >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatSignedINR(portfolioSummary.pnl)} ({portfolioSummary.pct >= 0 ? '+' : ''}
            {portfolioSummary.pct.toFixed(2)}%)
          </span>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Invested · {formatINR(portfolioSummary.invested, 0)}</span>
          <span className="font-mono tabular-nums">Cash · {formatINR(availableFunds, 0)}</span>
        </div>
      </button>

      {/* Quick Product Launchers (Angel One Home Grid) */}
      <div className="grid grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigateMobile('watchlist')}
          className="min-h-[68px] p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center gap-1.5"
        >
          <Bookmark className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <span className="text-[11px] font-medium text-slate-800 dark:text-slate-200">
            Stocks
          </span>
        </button>
        <button
          type="button"
          onClick={() => onNavigateMobile('invest', 'mf')}
          className="min-h-[68px] p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center gap-1.5"
        >
          <PieChart className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <span className="text-[11px] font-medium text-slate-800 dark:text-slate-200">
            SIPs
          </span>
        </button>
        <button
          type="button"
          onClick={() => onNavigateMobile('invest', 'ipo')}
          className="min-h-[68px] p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center gap-1.5"
        >
          <Layers className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <span className="text-[11px] font-medium text-slate-800 dark:text-slate-200">
            IPOs
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenFunds}
          className="min-h-[68px] p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center gap-1.5"
        >
          <Wallet className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <span className="text-[11px] font-medium text-slate-800 dark:text-slate-200">
            Add Funds
          </span>
        </button>
      </div>

      {/* PWA Install Prompt (auto-hides if already installed or non-installable desktop) */}
      <PWAInstallButton />

      {/* Top Movers (Gainers / Losers) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Market Movers
          </h2>
          <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setMoversTab('gainers')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                moversTab === 'gainers'
                  ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Gainers
            </button>
            <button
              type="button"
              onClick={() => setMoversTab('losers')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                moversTab === 'losers'
                  ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Losers
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {movers.map((s) => {
            const diff = s.ltp - s.prevClose;
            const pct = (diff / s.prevClose) * 100;
            const up = diff >= 0;
            return (
              <button
                key={s.symbol}
                type="button"
                onClick={() => onSelectStock(s.symbol)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left min-h-[60px] active:bg-slate-50 dark:active:bg-slate-800/50"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {s.symbol}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {s.name} · {s.sector}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-white">
                    {formatINR(s.ltp)}
                  </div>
                  <div
                    className={`font-mono tabular-nums text-xs font-medium ${
                      up
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {up ? '▲ +' : '▼ '}
                    {pct.toFixed(2)}%
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
