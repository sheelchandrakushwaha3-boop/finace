import { useMemo, useState } from 'react';
import { CandlePoint, Stock, Timeframe } from '../types/market';
import { generateCandleSeries } from '../data/indianMarketData';
import { formatNumberIN, formatVolume } from '../lib/formatters';

interface StockChartProps {
  stock: Stock;
}

const TIMEFRAMES: Timeframe[] = ['1D', '1W', '1M', '6M', '1Y', '5Y'];

export function StockChart({ stock }: StockChartProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('1D');
  const [chartType, setChartType] = useState<'area' | 'candles'>('area');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const series: CandlePoint[] = useMemo(
    () => generateCandleSeries(stock, timeframe),
    [stock, timeframe]
  );

  const width = 760;
  const height = 280;
  const padLeft = 12;
  const padRight = 64;
  const padTop = 16;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const { minPrice, maxPrice, maxVol } = useMemo(() => {
    let minP = Infinity;
    let maxP = -Infinity;
    let maxV = 1;
    for (const pt of series) {
      if (pt.low < minP) minP = pt.low;
      if (pt.high > maxP) maxP = pt.high;
      if (pt.volume > maxV) maxV = pt.volume;
    }
    const spread = Math.max(maxP - minP, stock.ltp * 0.005);
    return {
      minPrice: minP - spread * 0.1,
      maxPrice: maxP + spread * 0.1,
      maxVol: maxV,
    };
  }, [series, stock.ltp]);

  const toX = (idx: number) =>
    padLeft + (idx / Math.max(1, series.length - 1)) * plotW;

  const toY = (price: number) =>
    padTop + ((maxPrice - price) / Math.max(0.01, maxPrice - minPrice)) * plotH;

  const isPositive = stock.ltp >= stock.prevClose;
  const lineColor = isPositive ? '#16A34A' : '#DC2626';

  const linePath = useMemo(() => {
    return series
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(2)} ${toY(pt.close).toFixed(2)}`)
      .join(' ');
  }, [series, maxPrice, minPrice]);

  const areaPath = useMemo(() => {
    if (series.length === 0) return '';
    const bottomY = padTop + plotH;
    return `${linePath} L ${toX(series.length - 1).toFixed(2)} ${bottomY} L ${toX(0).toFixed(2)} ${bottomY} Z`;
  }, [linePath, series.length, plotH]);

  const yTicks = useMemo(() => {
    const ticks = [];
    for (let i = 0; i <= 4; i++) {
      const ratio = i / 4;
      const val = maxPrice - ratio * (maxPrice - minPrice);
      ticks.push({ y: padTop + ratio * plotH, val });
    }
    return ticks;
  }, [maxPrice, minPrice, plotH]);

  const activePoint = hoverIdx !== null ? series[hoverIdx] : series[series.length - 1];
  const prevCloseY = toY(stock.prevClose);
  const showPrevClose = prevCloseY >= padTop && prevCloseY <= padTop + plotH;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
      {/* Chart Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* OHLC Crosshair Readout */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
          <span className="font-sans font-medium text-slate-900 dark:text-slate-200">
            {activePoint?.timeLabel}
          </span>
          <span>O {formatNumberIN(activePoint?.open ?? stock.open)}</span>
          <span>H {formatNumberIN(activePoint?.high ?? stock.high)}</span>
          <span>L {formatNumberIN(activePoint?.low ?? stock.low)}</span>
          <span>C {formatNumberIN(activePoint?.close ?? stock.ltp)}</span>
          <span>Vol {formatVolume(activePoint?.volume ?? 0)}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Chart Type Toggle */}
          <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setChartType('area')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                chartType === 'area'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Area
            </button>
            <button
              type="button"
              onClick={() => setChartType('candles')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                chartType === 'candles'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Candles
            </button>
          </div>

          {/* Timeframe Selector */}
          <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  timeframe === tf
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Responsive SVG Chart */}
      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-[250px] sm:h-[290px] select-none overflow-visible"
          onMouseLeave={() => setHoverIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * width;
            const clamped = Math.max(padLeft, Math.min(padLeft + plotW, relX));
            const idx = Math.round(((clamped - padLeft) / plotW) * (series.length - 1));
            setHoverIdx(Math.max(0, Math.min(series.length - 1, idx)));
          }}
        >
          <defs>
            <linearGradient id={`grad-${stock.symbol}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines & Y-Axis Labels */}
          {yTicks.map((t, i) => (
            <g key={i}>
              <line
                x1={padLeft}
                y1={t.y}
                x2={padLeft + plotW}
                y2={t.y}
                stroke="currentColor"
                className="text-slate-100 dark:text-slate-800"
                strokeWidth="1"
              />
              <text
                x={padLeft + plotW + 8}
                y={t.y + 4}
                fontSize="10"
                className="fill-slate-400 dark:fill-slate-500 font-mono tabular-nums"
              >
                {t.val.toFixed(0)}
              </text>
            </g>
          ))}

          {/* Previous Close Reference Line */}
          {showPrevClose && timeframe === '1D' && (
            <line
              x1={padLeft}
              y1={prevCloseY}
              x2={padLeft + plotW}
              y2={prevCloseY}
              stroke="#94A3B8"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
          )}

          {/* Subtle Volume Histogram Bars */}
          {series.map((pt, i) => {
            const barH = (pt.volume / maxVol) * 32;
            const barW = Math.max(3, plotW / series.length - 3);
            const x = toX(i) - barW / 2;
            const y = padTop + plotH - barH;
            const up = pt.close >= pt.open;
            return (
              <rect
                key={`vol-${i}`}
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx="1"
                fill={up ? '#16A34A' : '#DC2626'}
                opacity="0.16"
              />
            );
          })}

          {/* Area or Candlestick Geometry */}
          {chartType === 'area' ? (
            <>
              <path d={areaPath} fill={`url(#grad-${stock.symbol})`} />
              <path
                d={linePath}
                fill="none"
                stroke={lineColor}
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </>
          ) : (
            series.map((pt, i) => {
              const cx = toX(i);
              const yOpen = toY(pt.open);
              const yClose = toY(pt.close);
              const yHigh = toY(pt.high);
              const yLow = toY(pt.low);
              const up = pt.close >= pt.open;
              const cColor = up ? '#16A34A' : '#DC2626';
              const bodyTop = Math.min(yOpen, yClose);
              const bodyH = Math.max(2, Math.abs(yClose - yOpen));
              const candleW = Math.max(4, Math.min(10, plotW / series.length - 4));
              return (
                <g key={`c-${i}`}>
                  <line x1={cx} y1={yHigh} x2={cx} y2={yLow} stroke={cColor} strokeWidth="1.2" />
                  <rect
                    x={cx - candleW / 2}
                    y={bodyTop}
                    width={candleW}
                    height={bodyH}
                    fill={cColor}
                    rx="1"
                  />
                </g>
              );
            })
          )}

          {/* X-Axis Timestamps */}
          {[0, Math.floor(series.length / 3), Math.floor((series.length * 2) / 3), series.length - 1].map(
            (idx) => {
              const pt = series[idx];
              if (!pt) return null;
              return (
                <text
                  key={`x-${idx}`}
                  x={toX(idx)}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="10"
                  className="fill-slate-400 dark:fill-slate-500 font-mono"
                >
                  {pt.timeLabel}
                </text>
              );
            }
          )}

          {/* Active Hover Crosshair */}
          {hoverIdx !== null && series[hoverIdx] && (
            <g>
              <line
                x1={toX(hoverIdx)}
                y1={padTop}
                x2={toX(hoverIdx)}
                y2={padTop + plotH}
                stroke="#6366F1"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <circle
                cx={toX(hoverIdx)}
                cy={toY(series[hoverIdx].close)}
                r="4.5"
                fill="#4F46E5"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
