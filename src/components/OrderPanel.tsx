import { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Exchange, OrderSide, OrderType, ProductType, Stock } from '../types/market';
import { formatINR, formatNumberIN } from '../lib/formatters';

interface OrderPanelProps {
  stock: Stock;
  initialSide: OrderSide;
  availableFunds: number;
  ownedQtyForSymbol: number;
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
}

export function OrderPanel({
  stock,
  initialSide,
  availableFunds,
  ownedQtyForSymbol,
  onPlaceOrder,
  onOpenFunds,
}: OrderPanelProps) {
  const [side, setSide] = useState<OrderSide>(initialSide);
  const [exchange, setExchange] = useState<Exchange>(stock.exchange);
  const [product, setProduct] = useState<ProductType>('CNC');
  const [orderType, setOrderType] = useState<OrderType>('MARKET');
  const [quantity, setQuantity] = useState<number>(10);
  const [limitPrice, setLimitPrice] = useState<string>(stock.ltp.toFixed(2));
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    setSide(initialSide);
  }, [initialSide]);

  useEffect(() => {
    setExchange(stock.exchange);
    setLimitPrice(stock.ltp.toFixed(2));
    setFeedback(null);
  }, [stock.symbol]);

  useEffect(() => {
    if (orderType === 'MARKET') {
      setLimitPrice(stock.ltp.toFixed(2));
    }
  }, [stock.ltp, orderType]);

  const effectivePrice =
    orderType === 'MARKET' ? stock.ltp : Math.max(0.05, Number(limitPrice) || stock.ltp);

  // Intraday MIS offers 5x margin leverage, MTF offers 4x, CNC is 1x
  const marginMultiplier = product === 'MIS' ? 0.2 : product === 'MTF' ? 0.25 : 1;
  const orderValue = quantity * effectivePrice;
  const requiredMargin = orderValue * marginMultiplier;
  const brokerage = product === 'CNC' && side === 'BUY' ? 0 : 20;
  const estTaxes = Number((orderValue * 0.0011).toFixed(2));

  const insufficientFunds = side === 'BUY' && requiredMargin > availableFunds;
  const insufficientHoldings =
    side === 'SELL' && product === 'CNC' && quantity > ownedQtyForSymbol;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0 || submitting) return;
    setSubmitting(true);
    setFeedback(null);
    const result = await onPlaceOrder({
      symbol: stock.symbol,
      companyName: stock.name,
      exchange,
      side,
      orderType,
      product,
      quantity,
      price: Number(effectivePrice.toFixed(2)),
    });
    setFeedback(result);
    setSubmitting(false);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* BUY / SELL Tabs */}
      <div className="grid grid-cols-2 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            setSide('BUY');
            setFeedback(null);
          }}
          className={`py-3 text-sm font-semibold transition-colors ${
            side === 'BUY'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          BUY
        </button>
        <button
          type="button"
          onClick={() => {
            setSide('SELL');
            setFeedback(null);
          }}
          className={`py-3 text-sm font-semibold transition-colors ${
            side === 'SELL'
              ? 'bg-red-600 text-white'
              : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          SELL
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        {/* Stock & Exchange Header */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {stock.symbol}
            </div>
            <div className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              LTP {formatINR(stock.ltp)}
            </div>
          </div>

          <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(['NSE', 'BSE'] as Exchange[]).map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setExchange(ex)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  exchange === ex
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        {/* Product Type */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Product Type</span>
            <span className="font-mono">
              {product === 'MIS' ? '5x Intraday' : product === 'MTF' ? '4x Pay Later' : '₹0 Brokerage'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'CNC', label: 'Delivery' },
                { id: 'MIS', label: 'Intraday' },
                { id: 'MTF', label: 'Pay Later' },
              ] as { id: ProductType; label: string }[]
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setProduct(p.id)}
                className={`py-2 px-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  product === p.id
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-500'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quantity */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <label htmlFor="order-qty">Quantity</label>
            {side === 'SELL' && product === 'CNC' && (
              <span className="font-mono tabular-nums">Held: {ownedQtyForSymbol}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Minus className="w-4 h-4" />
            </button>
            <input
              id="order-qty"
              type="number"
              min={1}
              max={100000}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(100000, Number(e.target.value) || 1)))}
              className="flex-1 h-10 px-3 text-center font-mono tabular-nums text-sm font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(100000, q + 1))}
              aria-label="Increase quantity"
              className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1.5 pt-1">
            {[10, 25, 50, 100].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setQuantity(preset)}
                className="py-1 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"
              >
                +{preset}
              </button>
            ))}
          </div>
        </div>

        {/* Order Type & Price */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Order Type</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(['MARKET', 'LIMIT', 'SL'] as OrderType[]).map((ot) => (
              <button
                key={ot}
                type="button"
                onClick={() => setOrderType(ot)}
                className={`py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  orderType === ot
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-500'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {ot === 'MARKET' ? 'Market' : ot === 'LIMIT' ? 'Limit' : 'Stop Loss'}
              </button>
            ))}
          </div>

          <div>
            <label
              htmlFor="order-price"
              className="block text-xs text-slate-500 dark:text-slate-400 mb-1"
            >
              {orderType === 'MARKET' ? 'Market Execution Price' : 'Limit / Trigger Price (₹)'}
            </label>
            <input
              id="order-price"
              type="number"
              step="0.05"
              min="0.05"
              disabled={orderType === 'MARKET'}
              value={orderType === 'MARKET' ? stock.ltp.toFixed(2) : limitPrice}
              onChange={(e) => setLimitPrice(e.target.value)}
              className="w-full h-10 px-3 font-mono tabular-nums text-sm font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Margin & Brokerage Summary */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
            <span>Est. Margin Required</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {formatINR(requiredMargin)}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span>Brokerage · Est. Taxes</span>
            <span className="font-mono tabular-nums">
              {formatINR(brokerage, 0)} · {formatINR(estTaxes)}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
            <span>Available Funds</span>
            <button
              type="button"
              onClick={onOpenFunds}
              className="font-mono tabular-nums font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {formatNumberIN(availableFunds)} (+ Add)
            </button>
          </div>
        </div>

        {insufficientFunds && (
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between gap-2">
            <span>Insufficient Demat balance.</span>
            <button
              type="button"
              onClick={onOpenFunds}
              className="font-semibold underline shrink-0"
            >
              Add Funds
            </button>
          </div>
        )}

        {insufficientHoldings && (
          <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
            You hold {ownedQtyForSymbol} shares of {stock.symbol} in Delivery. Switch to Intraday (MIS) to short sell.
          </div>
        )}

        {feedback && (
          <div
            className={`p-2.5 rounded-lg border text-xs ${
              feedback.ok
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300'
                : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-700 dark:text-red-300'
            }`}
          >
            {feedback.message}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || insufficientFunds || insufficientHoldings}
          className={`w-full h-11 rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            side === 'BUY'
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'bg-red-600 hover:bg-red-700'
          }`}
        >
          {submitting
            ? 'Executing Order...'
            : `${side === 'BUY' ? 'Place Buy Order' : 'Place Sell Order'} · ${quantity} Qty`}
        </button>
      </form>
    </div>
  );
}
