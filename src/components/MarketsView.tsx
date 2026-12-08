import { useMemo } from 'react';
import { Moon, Pause, Play, Sun } from 'lucide-react';
import {
  Exchange,
  MarketIndex,
  OrderSide,
  OrderType,
  ProductType,
  Stock,
} from '../types/market';
import { generateMarketDepth } from '../data/indianMarketData';
import { formatCr, formatINR, formatNumberIN, formatVolume } from '../lib/formatters';
import { StockChart } from './StockChart';
import { OrderPanel } from './OrderPanel';

interface MarketsViewProps {
  indices: MarketIndex[];
  stock: Stock;
  orderSide: OrderSide;
  availableFunds: number;
  ownedQtyForSymbol: number;
  liveFeedRunning: boolean;
  isDark: boolean;
  onToggleLiveFeed: () => void;
  onToggleTheme: () => void;
  onPlaceOrder: (payload: {
    symbol: string;
    companyName: string;
    exchange: Exchange;
    side: OrderSide;
    orderType: OrderType;
    product: ProductType;
    quantity: number;
    price: number;
  }) => Promise<{ ok: boolean; message: string }>;
  onOpenFunds: () => void;
  onOpenMobileOrderSheet?: (side: OrderSide) => void;
}

export function MarketsView({
  indices,
  stock,
  orderSide,
  availableFunds,
  ownedQtyForSymbol,
  liveFeedRunning,
  isDark,
  onToggleLiveFeed,
  onToggleTheme,
  onPlaceOrder,
  onOpenFunds,
  onOpenMobileOrderSheet,
}: MarketsViewProps) {
  const diff = stock.ltp - stock.prevClose;
  const pct = (diff / stock.prevClose) * 100;
  const isPositive = diff >= 0;

  const depth = useMemo(() => generateMarketDepth(stock.ltp), [stock.ltp]);
  const totalBidQty = depth.bids.reduce((acc, b) => acc + b.qty, 0);
  const totalAskQty = depth.asks.reduce((acc, a) => acc + a.qty, 0);
  const maxDepthQty = Math.max(
    ...depth.bids.map((b) => b.qty),
    ...depth.asks.map((a) => a.qty),
    1
  );

  const range52Pct = Math.min(
    100,
    Math.max(
      0,
      ((stock.ltp - stock.week52Low) / Math.max(1, stock.week52High - stock.week52Low)) * 100
    )
  );

  return (
    <div className="p-4 lg:p-6 pb-24 lg:pb-6 space-y-5 max-w-[1280px] mx-auto">
      {/* Workspace Toolbar: Indices Bar + Live Tick & Theme Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="hidden lg:grid grid-cols-4 gap-3 flex-1 min-w-[280px]">
          {indices.map((idx) => {
            const idxDiff = idx.value - idx.prevClose;
            const idxPct = (idxDiff / idx.prevClose) * 100;
            const up = idxDiff >= 0;
            return (
              <div
                key={idx.id}
                className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
              >
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {idx.name}
                </div>
                <div className="flex items-baseline justify-between gap-2 mt-0.5">
                  <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-white">
                    {formatNumberIN(idx.value)}
                  </span>
                  <span
                    className={`font-mono tabular-nums text-[11px] font-medium ${
                      up ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {up ? '+' : ''}
                    {idxPct.toFixed(2)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between w-full lg:w-auto gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLiveFeed}
            className="min-h-[44px] lg:min-h-[36px] px-3.5 flex items-center gap-1.5 text-xs font-medium rounded-xl lg:rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {liveFeedRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{liveFeedRunning ? 'Live Ticks On' : 'Feed Paused'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}
            className="min-w-[44px] min-h-[44px] lg:min-w-[36px] lg:min-h-[36px] flex items-center justify-center rounded-xl lg:rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main 2-Column Terminal Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Dominant Stock Header + Chart + Market Depth + Fundamentals */}
        <div className="xl:col-span-8 space-y-5">
          {/* Stock Summary Banner */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl lg:rounded-xl p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{stock.exchange}</span>
                  <span aria-hidden="true">·</span>
                  <span>{stock.sector}</span>
                  <span aria-hidden="true">·</span>
                  <span>F&amp;O Lot {stock.lotSize}</span>
                </div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {stock.name} ({stock.symbol})
                </h1>
              </div>

              <div className="text-left sm:text-right">
                <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {formatINR(stock.ltp)}
                </div>
                <div
                  className={`font-mono tabular-nums text-xs sm:text-sm font-medium mt-0.5 ${
                    isPositive
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {isPositive ? '▲ +' : '▼ '}
                  {diff.toFixed(2)} ({pct >= 0 ? '+' : ''}
                  {pct.toFixed(2)}%) Today
                </div>
              </div>
            </div>

            {/* Day OHLC & 52W Range */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Open</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5 block">
                  {formatINR(stock.open)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Prev Close</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5 block">
                  {formatINR(stock.prevClose)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Day High</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5 block">
                  {formatINR(stock.high)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Day Low</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5 block">
                  {formatINR(stock.low)}
                </span>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="text-slate-500 dark:text-slate-400 block">Volume</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5 block">
                  {formatVolume(stock.volume)}
                </span>
              </div>
            </div>

            {/* 52-Week Range Slider */}
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mb-1.5">
                <span>52W Low · {formatINR(stock.week52Low)}</span>
                <span>52W High · {formatINR(stock.week52High)}</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full relative">
                <div
                  className="h-1.5 bg-indigo-600 rounded-full"
                  style={{ width: `${range52Pct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Interactive SVG Chart */}
          <StockChart stock={stock} />

          {/* Market Depth & Fundamentals */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* 5-Level Market Depth */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl lg:rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Market Depth (Top 5)
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  Bid {formatVolume(totalBidQty)} / Ask {formatVolume(totalAskQty)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-sans text-slate-400 pb-1 border-b border-slate-100 dark:border-slate-800">
                    <span>Bid Price</span>
                    <span>Qty</span>
                  </div>
                  {depth.bids.map((b, i) => (
                    <div key={i} className="relative flex justify-between py-1 px-1.5 rounded overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-emerald-500/10"
                        style={{ width: `${(b.qty / maxDepthQty) * 100}%` }}
                      />
                      <span className="relative text-emerald-600 dark:text-emerald-400 font-medium">
                        {b.price.toFixed(2)}
                      </span>
                      <span className="relative text-slate-700 dark:text-slate-300">{b.qty}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-sans text-slate-400 pb-1 border-b border-slate-100 dark:border-slate-800">
                    <span>Ask Price</span>
                    <span>Qty</span>
                  </div>
                  {depth.asks.map((a, i) => (
                    <div key={i} className="relative flex justify-between py-1 px-1.5 rounded overflow-hidden">
                      <div
                        className="absolute inset-y-0 right-0 bg-red-500/10"
                        style={{ width: `${(a.qty / maxDepthQty) * 100}%` }}
                      />
                      <span className="relative text-red-600 dark:text-red-400 font-medium">
                        {a.price.toFixed(2)}
                      </span>
                      <span className="relative text-slate-700 dark:text-slate-300">{a.qty}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Key Fundamentals */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl lg:rounded-xl p-4 space-y-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Key Fundamentals
              </h2>
              <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs pt-1">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Market Cap</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5 block">
                    {formatCr(stock.marketCapCr)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">P/E Ratio</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5 block">
                    {stock.pe.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">P/B Ratio</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5 block">
                    {stock.pb.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">ROE</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5 block">
                    {stock.roe.toFixed(1)}%
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Dividend Yield</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5 block">
                    {stock.divYield.toFixed(2)}%
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Sector</span>
                  <span className="font-medium text-slate-900 dark:text-white mt-0.5 block truncate">
                    {stock.sector}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Docked Order Execution Desk (Desktop) */}
        <div className="hidden lg:block xl:col-span-4 xl:sticky xl:top-20">
          <OrderPanel
            stock={stock}
            initialSide={orderSide}
            availableFunds={availableFunds}
            ownedQtyForSymbol={ownedQtyForSymbol}
            onPlaceOrder={onPlaceOrder}
            onOpenFunds={onOpenFunds}
          />
        </div>
      </div>

      {/* Mobile Sticky Bottom BUY / SELL Action Bar */}
      {onOpenMobileOrderSheet && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-4 py-2.5 pb-safe bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onOpenMobileOrderSheet('BUY')}
              className="h-12 rounded-xl bg-emerald-600 active:scale-[0.98] text-white font-semibold text-sm transition-transform"
            >
              BUY · {stock.symbol}
            </button>
            <button
              type="button"
              onClick={() => onOpenMobileOrderSheet('SELL')}
              className="h-12 rounded-xl bg-red-600 active:scale-[0.98] text-white font-semibold text-sm transition-transform"
            >
              SELL · {stock.symbol}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
