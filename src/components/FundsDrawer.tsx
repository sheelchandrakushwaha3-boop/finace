import { useState } from 'react';
import { User } from 'firebase/auth';
import { LogOut, Moon, Sun, X } from 'lucide-react';
import { FundTransactionRecord } from '../types/market';
import { formatDateShort, formatINR, formatTimeShort } from '../lib/formatters';
import { PWAInstallButton } from './PWAInstallButton';

interface FundsDrawerProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  availableFunds: number;
  usedMargin: number;
  transactions: FundTransactionRecord[];
  isDark: boolean;
  onToggleTheme: () => void;
  onAddFunds: (amount: number) => Promise<{ ok: boolean; message: string }>;
  onWithdrawFunds: (amount: number) => Promise<{ ok: boolean; message: string }>;
  onSignOut: () => Promise<void>;
}

export function FundsDrawer({
  open,
  onClose,
  user,
  availableFunds,
  usedMargin,
  transactions,
  isDark,
  onToggleTheme,
  onAddFunds,
  onWithdrawFunds,
  onSignOut,
}: FundsDrawerProps) {
  const [mode, setMode] = useState<'DEPOSIT' | 'WITHDRAW'>('DEPOSIT');
  const [amount, setAmount] = useState<string>('25000');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0 || busy) return;
    setBusy(true);
    setFeedback(null);
    const res = mode === 'DEPOSIT' ? await onAddFunds(num) : await onWithdrawFunds(num);
    setFeedback(res);
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Demat Funds &amp; Account
            </h2>
            {user && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[240px]">
                {user.displayName} · {user.email}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}
              className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close funds drawer"
              className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Install Mobile App Prompt (when installable or iOS) */}
          <PWAInstallButton />

          {/* Balance Summary */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                Available Balance
              </span>
              <span className="font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-white mt-0.5 block">
                {formatINR(availableFunds)}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                Used Margin
              </span>
              <span className="font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-white mt-0.5 block">
                {formatINR(usedMargin)}
              </span>
            </div>
          </div>

          {/* Add / Withdraw Form */}
          <form
            onSubmit={handleSubmit}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setMode('DEPOSIT');
                  setFeedback(null);
                }}
                className={`min-h-[38px] py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  mode === 'DEPOSIT'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Add Funds (UPI)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('WITHDRAW');
                  setFeedback(null);
                }}
                className={`min-h-[38px] py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  mode === 'WITHDRAW'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Withdraw
              </button>
            </div>

            <div>
              <label htmlFor="funds-amount" className="text-xs text-slate-500 dark:text-slate-400 block mb-1">
                Amount (₹)
              </label>
              <input
                id="funds-amount"
                type="number"
                min={100}
                max={10000000}
                step={500}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full h-11 px-3 font-mono tabular-nums text-sm font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[5000, 25000, 100000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(String(val))}
                  className="min-h-[40px] py-1.5 text-xs font-mono tabular-nums rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                >
                  +{formatINR(val, 0)}
                </button>
              ))}
            </div>

            {feedback && (
              <div
                className={`p-2.5 rounded-lg border text-xs ${
                  feedback.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300'
                    : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-700 dark:text-red-300'
                }`}
              >
                {feedback.message}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full h-11 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50"
            >
              {busy
                ? 'Processing...'
                : mode === 'DEPOSIT'
                ? 'Add Funds Instantly'
                : 'Request Withdrawal'}
            </button>
          </form>

          {/* Recent Ledger */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              Recent Ledger Entries
            </h3>
            {transactions.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No fund transactions recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                {transactions.slice(0, 12).map((tx) => {
                  const isCredit = tx.type === 'DEPOSIT' || tx.type === 'TRADE_CREDIT';
                  return (
                    <div key={tx.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-medium text-slate-800 dark:text-slate-200 truncate">
                          {tx.note}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {formatDateShort(tx.createdAtMs)} · {formatTimeShort(tx.createdAtMs)}
                        </div>
                      </div>
                      <span
                        className={`font-mono tabular-nums font-semibold shrink-0 ${
                          isCredit
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {isCredit ? '+' : '-'}
                        {formatINR(tx.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer Sign Out */}
        {user && (
          <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 pb-safe">
            <button
              type="button"
              onClick={onSignOut}
              className="w-full h-11 flex items-center justify-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
