import { useMemo, useState } from 'react';
import { HoldingRecord, OrderSide, Stock } from '../types/market';
import { formatINR, formatSignedINR } from '../lib/formatters';

interface PortfolioViewProps {
  holdings: HoldingRecord[];
  stocksMap: Map<string, Stock>;
  onTradeStock: (symbol: string, side: OrderSide) => void;
  onBrowseMarkets: () => void;
  onLoadStarterPortfolio: () => Promise<void>;
  hasLoadedStarter: boolean;
}

export function PortfolioView({
  holdings,
  stocksMap,
  onTradeStock,
  onBrowseMarkets,
  onLoadStarterPortfolio,
  hasLoadedStarter,
}: PortfolioViewProps) {
  const [subTab, setSubTab] = useState<'CNC' | 'MIS' | 'SECTORS'>('CNC');
  const [search, setSearch] = useState('');
  const [seeding, setSeeding] = useState(false);

  const enriched = useMemo(() => {
    return holdings.map((h) => {
      const liveStock = stocksMap.get(h.symbol);
      const ltp = liveStock?.ltp ?? h.avgPrice;
      const prevClose = liveStock?.prevClose ?? h.avgPrice;
      const invested = h.quantity * h.avgPrice;
      const current = h.quantity * ltp;
      const totalPnl = current - invested;
      const totalPnlPct = invested > 0 ? (totalPnl / invested) * 100 : 0;
      const dayPnl = h.quantity * (ltp - prevClose);
      return {
        ...h,
        ltp,
        sector: liveStock?.sector ?? 'Equity',
        invested,
        current,
        totalPnl,
        totalPnlPct,
        dayPnl,
      };
    });
  }, [holdings, stocksMap]);

  const totals = useMemo(() => {
    return enriched.reduce(
      (acc, row) => ({
        invested: acc.invested + row.invested,
        current: acc.current + row.current,
        totalPnl: acc.totalPnl + row.totalPnl,
        dayPnl: acc.dayPnl + row.dayPnl,
      }),
      { invested: 0, current: 0, totalPnl: 0, dayPnl: 0 }
    );
  }, [enriched]);

  const totalReturnPct = totals.invested > 0 ? (totals.totalPnl / totals.invested) * 100 : 0;

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enriched.filter((row) => {
      const matchesTab = subTab === 'MIS' ? row.product === 'MIS' : row.product !== 'MIS';
      const matchesQuery =
        !q ||
        row.symbol.toLowerCase().includes(q) ||
        row.companyName.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [enriched, subTab, search]);

  const sectorBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of enriched) {
      map.set(row.sector, (map.get(row.sector) ?? 0) + row.current);
    }
    const total = Math.max(1, totals.current);
    return Array.from(map.entries())
      .map(([sector, value]) => ({
        sector,
        value,
        pct: (value / total) * 100,
      }))
      .sort((a, b) => b.value - a.value);
  }, [enriched, totals.current]);

  return (
    <div className="p-4 lg:p-6 space-y-5 max-w-[1280px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Portfolio &amp; Holdings
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Demat equity holdings, intraday positions, and sector exposure
          </p>
        </div>
        {holdings.length === 0 && !hasLoadedStarter && (
          <button
            type="button"
            disabled={seeding}
            onClick={async () => {
              setSeeding(true);
              await onLoadStarterPortfolio();
              setSeeding(false);
            }}
            className="px-4 py-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors"
          >
            {seeding ? 'Loading Sample Holdings...' : 'Load Sample Holdings'}
          </button>
        )}
      </div>

      {/* 4-Column Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Invested Value</span>
          <span className="font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-white mt-1 block">
            {formatINR(totals.invested)}
          </span>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Current Value</span>
          <span className="font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-white mt-1 block">
            {formatINR(totals.current)}
          </span>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Overall P&amp;L</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span
              className={`font-mono tabular-nums text-xl font-bold ${
                totals.totalPnl >= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {formatSignedINR(totals.totalPnl)}
            </span>
            <span
              className={`font-mono tabular-nums text-xs font-medium ${
                totals.totalPnl >= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              ({totalReturnPct >= 0 ? '+' : ''}
              {totalReturnPct.toFixed(2)}%)
            </span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Day&apos;s P&amp;L</span>
          <span
            className={`font-mono tabular-nums text-xl font-bold mt-1 block ${
              totals.dayPnl >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatSignedINR(totals.dayPnl)}
          </span>
        </div>
      </div>

      {/* Sub-Tabs & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab('CNC')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'CNC'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Holdings ({enriched.filter((r) => r.product !== 'MIS').length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('MIS')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'MIS'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Intraday Positions ({enriched.filter((r) => r.product === 'MIS').length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('SECTORS')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'SECTORS'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sector Allocation
          </button>
        </div>

        {subTab !== 'SECTORS' && (
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by symbol or company..."
            aria-label="Filter portfolio"
            className="h-9 px-3 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full sm:w-64"
          />
        )}
      </div>

      {/* Content Area */}
      {subTab === 'SECTORS' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Portfolio Allocation by Sector
          </h2>
          {sectorBreakdown.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No active holdings to calculate sector allocation.
            </p>
          ) : (
            <div className="space-y-3">
              {sectorBreakdown.map((sec) => (
                <div key={sec.sector} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {sec.sector}
                    </span>
                    <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {formatINR(sec.value)} · {sec.pct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{ width: `${sec.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : filteredRows.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {subTab === 'MIS' ? 'No intraday positions open' : 'No holdings found'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {subTab === 'MIS'
              ? 'Place an Intraday (MIS) order from the Markets terminal to view active positions here.'
              : 'Buy equities from the Markets workspace or load starter holdings to track live returns.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onBrowseMarkets}
              className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
            >
              Browse Markets
            </button>
            {holdings.length === 0 && !hasLoadedStarter && (
              <button
                type="button"
                disabled={seeding}
                onClick={async () => {
                  setSeeding(true);
                  await onLoadStarterPortfolio();
                  setSeeding(false);
                }}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Load Sample Holdings
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-950/40">
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4 text-right">Qty</th>
                  <th className="py-3 px-4 text-right">Avg Price</th>
                  <th className="py-3 px-4 text-right">LTP</th>
                  <th className="py-3 px-4 text-right">Current Value</th>
                  <th className="py-3 px-4 text-right">P&amp;L</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {filteredRows.map((row) => {
                  const up = row.totalPnl >= 0;
                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {row.symbol}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {row.exchange} · {row.product}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                        {row.quantity}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {formatINR(row.avgPrice)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                        {formatINR(row.ltp)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {formatINR(row.current)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        <div
                          className={`font-semibold ${
                            up
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {formatSignedINR(row.totalPnl)}
                        </div>
                        <div
                          className={`text-[11px] ${
                            up
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {up ? '+' : ''}
                          {row.totalPnlPct.toFixed(2)}%
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onTradeStock(row.symbol, 'BUY')}
                            className="px-2.5 py-1 text-[11px] font-medium rounded bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            Buy
                          </button>
                          <button
                            type="button"
                            onClick={() => onTradeStock(row.symbol, 'SELL')}
                            className="px-2.5 py-1 text-[11px] font-medium rounded bg-red-600 hover:bg-red-700 text-white"
                          >
                            Exit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
