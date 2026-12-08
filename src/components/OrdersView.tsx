import { useMemo, useState } from 'react';
import { OrderRecord, OrderStatus } from '../types/market';
import { formatDateShort, formatINR, formatTimeShort } from '../lib/formatters';

interface OrdersViewProps {
  orders: OrderRecord[];
  onExecuteOpenOrder: (orderId: string) => Promise<void>;
  onCancelOpenOrder: (orderId: string) => Promise<void>;
  onBrowseMarkets: () => void;
}

export function OrdersView({
  orders,
  onExecuteOpenOrder,
  onCancelOpenOrder,
  onBrowseMarkets,
}: OrdersViewProps) {
  const [filterStatus, setFilterStatus] = useState<'ALL' | OrderStatus>('ALL');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders
      .filter((o) => (filterStatus === 'ALL' ? true : o.status === filterStatus))
      .filter(
        (o) =>
          !q ||
          o.symbol.toLowerCase().includes(q) ||
          o.companyName.toLowerCase().includes(q)
      )
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [orders, filterStatus, search]);

  const counts = useMemo(
    () => ({
      ALL: orders.length,
      OPEN: orders.filter((o) => o.status === 'OPEN').length,
      EXECUTED: orders.filter((o) => o.status === 'EXECUTED').length,
      CANCELLED: orders.filter((o) => o.status === 'CANCELLED').length,
    }),
    [orders]
  );

  return (
    <div className="p-4 lg:p-6 space-y-5 max-w-[1280px] mx-auto">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Order Book
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Track open limit orders, executed trades, and cancelled instructions
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {(['ALL', 'OPEN', 'EXECUTED', 'CANCELLED'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterStatus === st
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {st === 'ALL'
                ? `All (${counts.ALL})`
                : st === 'OPEN'
                ? `Open (${counts.OPEN})`
                : st === 'EXECUTED'
                ? `Executed (${counts.EXECUTED})`
                : `Cancelled (${counts.CANCELLED})`}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order symbol..."
          aria-label="Filter orders"
          className="h-9 px-3 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full sm:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            No orders in this view
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Place a Market or Limit order from the Markets terminal to view real-time order execution and status history.
          </p>
          <button
            type="button"
            onClick={onBrowseMarkets}
            className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
          >
            Open Markets Terminal
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-950/40">
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">Instrument</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-right">Qty</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {filtered.map((order) => (
                  <tr
                    key={order.orderId}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      <div>{formatTimeShort(order.createdAtMs)}</div>
                      <div className="text-[11px]">{formatDateShort(order.createdAtMs)}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {order.symbol}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {order.exchange} · {order.product}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-semibold ${
                          order.side === 'BUY'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {order.side}
                      </span>
                      <span className="text-slate-400 mx-1">·</span>
                      <span className="text-slate-600 dark:text-slate-400">{order.orderType}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                      {order.quantity}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {formatINR(order.price)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-medium ${
                          order.status === 'EXECUTED'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : order.status === 'OPEN'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {order.status === 'OPEN' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === order.orderId}
                            onClick={async () => {
                              setBusyId(order.orderId);
                              await onExecuteOpenOrder(order.orderId);
                              setBusyId(null);
                            }}
                            className="px-2.5 py-1 text-[11px] font-medium rounded bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50"
                          >
                            Execute
                          </button>
                          <button
                            type="button"
                            disabled={busyId === order.orderId}
                            onClick={async () => {
                              setBusyId(order.orderId);
                              await onCancelOpenOrder(order.orderId);
                              setBusyId(null);
                            }}
                            className="px-2.5 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
