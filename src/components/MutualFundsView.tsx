import { useMemo, useState } from 'react';
import { MUTUAL_FUNDS } from '../data/indianMarketData';
import { MutualFund, SipRecord } from '../types/market';
import { formatINR } from '../lib/formatters';

interface MutualFundsViewProps {
  sips: SipRecord[];
  availableFunds: number;
  onCreateSip: (payload: {
    fund: MutualFund;
    mode: 'SIP' | 'LUMPSUM';
    amount: number;
    sipDay: number;
  }) => Promise<{ ok: boolean; message: string }>;
  onUpdateSipStatus: (sipId: string, status: 'ACTIVE' | 'PAUSED' | 'CANCELLED') => Promise<void>;
}

const CATEGORIES = ['All', 'Flexi Cap', 'Small Cap', 'Mid Cap', 'Index', 'ELSS Tax Saver', 'Large Cap'] as const;

export function MutualFundsView({
  sips,
  availableFunds,
  onCreateSip,
  onUpdateSipStatus,
}: MutualFundsViewProps) {
  const [category, setCategory] = useState<string>('All');
  const [monthlySipCalc, setMonthlySipCalc] = useState<number>(10000);
  const [yearsCalc, setYearsCalc] = useState<number>(10);
  const [expectedRateCalc, setExpectedRateCalc] = useState<number>(15);

  const [selectedFund, setSelectedFund] = useState<MutualFund | null>(null);
  const [investMode, setInvestMode] = useState<'SIP' | 'LUMPSUM'>('SIP');
  const [investAmount, setInvestAmount] = useState<number>(5000);
  const [sipDay, setSipDay] = useState<number>(5);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const filteredFunds = useMemo(() => {
    if (category === 'All') return MUTUAL_FUNDS;
    return MUTUAL_FUNDS.filter((f) => f.category === category);
  }, [category]);

  const calcResult = useMemo(() => {
    const months = yearsCalc * 12;
    const monthlyRate = expectedRateCalc / 12 / 100;
    const invested = monthlySipCalc * months;
    const futureVal =
      monthlyRate > 0
        ? monthlySipCalc *
          ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) *
          (1 + monthlyRate)
        : invested;
    return {
      invested,
      futureVal: Math.round(futureVal),
      wealthGained: Math.round(futureVal - invested),
    };
  }, [monthlySipCalc, yearsCalc, expectedRateCalc]);

  const handleInvestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFund || submitting) return;
    setSubmitting(true);
    setFeedback(null);
    const res = await onCreateSip({
      fund: selectedFund,
      mode: investMode,
      amount: investAmount,
      sipDay,
    });
    setFeedback(res);
    setSubmitting(false);
    if (res.ok) {
      setTimeout(() => {
        setSelectedFund(null);
        setFeedback(null);
      }, 1100);
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1280px] mx-auto">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Mutual Funds &amp; Direct SIPs
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Zero-commission Direct Mutual Funds with instant SIP scheduling and compounding planner
        </p>
      </div>

      {/* SIP Wealth Calculator Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="space-y-1.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400 block">Monthly SIP (₹)</span>
            <input
              type="number"
              min={500}
              max={500000}
              step={500}
              value={monthlySipCalc}
              onChange={(e) => setMonthlySipCalc(Math.max(500, Number(e.target.value) || 500))}
              className="w-full h-10 px-3 font-mono tabular-nums font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
            />
          </label>
          <label className="space-y-1.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400 block">Expected CAGR (%)</span>
            <input
              type="number"
              min={5}
              max={35}
              step={0.5}
              value={expectedRateCalc}
              onChange={(e) => setExpectedRateCalc(Math.max(1, Math.min(40, Number(e.target.value) || 12)))}
              className="w-full h-10 px-3 font-mono tabular-nums font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
            />
          </label>
          <label className="space-y-1.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400 block">Tenure (Years)</span>
            <input
              type="number"
              min={1}
              max={40}
              value={yearsCalc}
              onChange={(e) => setYearsCalc(Math.max(1, Math.min(40, Number(e.target.value) || 1)))}
              className="w-full h-10 px-3 font-mono tabular-nums font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
            />
          </label>
        </div>

        <div className="lg:col-span-5 grid grid-cols-3 gap-3 pt-4 lg:pt-0 lg:pl-6 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800">
          <div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Invested</span>
            <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-white mt-0.5 block">
              {formatINR(calcResult.invested, 0)}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Est. Gains</span>
            <span className="font-mono tabular-nums text-sm font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
              +{formatINR(calcResult.wealthGained, 0)}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Total Value</span>
            <span className="font-mono tabular-nums text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-0.5 block">
              {formatINR(calcResult.futureVal, 0)}
            </span>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              category === cat
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Fund Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFunds.map((fund) => (
          <div
            key={fund.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {fund.category} · {fund.risk} Risk · Exp {fund.expenseRatio}%
              </div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white leading-snug">
                {fund.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                NAV ₹{fund.nav.toFixed(2)} · AUM ₹{fund.aumCr.toLocaleString('en-IN')} Cr
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 block">1Y CAGR</span>
                <span className="font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                  +{fund.cagr1Y}%
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">3Y CAGR</span>
                <span className="font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                  +{fund.cagr3Y}%
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">5Y CAGR</span>
                <span className="font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                  +{fund.cagr5Y}%
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Min SIP {formatINR(fund.minSip, 0)}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedFund(fund);
                  setInvestAmount(Math.max(fund.minSip, 5000));
                  setInvestMode('SIP');
                  setFeedback(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
              >
                Invest Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Active SIPs / Investments Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            My SIPs &amp; Mutual Fund Investments ({sips.length})
          </h2>
        </div>

        {sips.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No active SIPs yet. Choose any fund above and click &ldquo;Invest Now&rdquo; to start a monthly SIP or lumpsum order.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-950/40">
                  <th className="py-3 px-4">Fund Name</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">SIP Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {sips.map((sip) => (
                  <tr key={sip.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {sip.fundName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {sip.category}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{sip.mode}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {formatINR(sip.amount, 0)}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {sip.mode === 'SIP' ? `${sip.sipDay}th / mo` : 'One-time'}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-medium ${
                          sip.status === 'ACTIVE'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : sip.status === 'PAUSED'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {sip.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {sip.status !== 'CANCELLED' ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSipStatus(
                                sip.id,
                                sip.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE'
                              )
                            }
                            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            {sip.status === 'ACTIVE' ? 'Pause' : 'Resume'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateSipStatus(sip.id, 'CANCELLED')}
                            className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline"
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
        )}
      </div>

      {/* Invest Modal */}
      {selectedFund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {selectedFund.amc} · {selectedFund.category}
                </div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedFund.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFund(null)}
                className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleInvestSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setInvestMode('SIP')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                    investMode === 'SIP'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Monthly SIP
                </button>
                <button
                  type="button"
                  onClick={() => setInvestMode('LUMPSUM')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                    investMode === 'LUMPSUM'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  One-Time Lumpsum
                </button>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <label htmlFor="mf-amount">Amount (₹)</label>
                  <span className="font-mono tabular-nums">
                    Balance: {formatINR(availableFunds, 0)}
                  </span>
                </div>
                <input
                  id="mf-amount"
                  type="number"
                  min={selectedFund.minSip}
                  max={10000000}
                  step={100}
                  value={investAmount}
                  onChange={(e) => setInvestAmount(Math.max(selectedFund.minSip, Number(e.target.value) || selectedFund.minSip))}
                  className="w-full h-10 px-3 font-mono tabular-nums text-sm font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              {investMode === 'SIP' && (
                <div className="space-y-1.5 text-xs">
                  <label htmlFor="mf-sip-day" className="text-slate-500 dark:text-slate-400 block">
                    Monthly Debit Date (1–28)
                  </label>
                  <input
                    id="mf-sip-day"
                    type="number"
                    min={1}
                    max={28}
                    value={sipDay}
                    onChange={(e) => setSipDay(Math.max(1, Math.min(28, Number(e.target.value) || 5)))}
                    className="w-full h-10 px-3 font-mono tabular-nums text-sm font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              )}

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
                disabled={submitting || investAmount > availableFunds}
                className="w-full h-10 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50"
              >
                {submitting
                  ? 'Confirming...'
                  : investAmount > availableFunds
                  ? 'Insufficient Demat Balance'
                  : `Confirm ${investMode} · ${formatINR(investAmount, 0)}`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
