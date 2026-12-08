import { useState } from 'react';
import { IPO_LISTINGS } from '../data/indianMarketData';
import { IpoApplicationRecord, IpoListing } from '../types/market';
import { formatINR } from '../lib/formatters';

interface IposViewProps {
  applications: IpoApplicationRecord[];
  onApplyIpo: (payload: {
    ipo: IpoListing;
    lots: number;
    bidPrice: number;
    upiId: string;
  }) => Promise<{ ok: boolean; message: string }>;
  onCancelIpo: (appId: string) => Promise<void>;
}

export function IposView({ applications, onApplyIpo, onCancelIpo }: IposViewProps) {
  const [selectedIpo, setSelectedIpo] = useState<IpoListing | null>(null);
  const [lots, setLots] = useState<number>(1);
  const [cutOff, setCutOff] = useState<boolean>(true);
  const [customPrice, setCustomPrice] = useState<string>('');
  const [upiId, setUpiId] = useState<string>('investor@okhdfcbank');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const openCount = IPO_LISTINGS.filter((i) => i.status === 'OPEN').length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIpo || submitting) return;
    const bidPrice = cutOff
      ? selectedIpo.maxPrice
      : Math.max(selectedIpo.minPrice, Math.min(selectedIpo.maxPrice, Number(customPrice) || selectedIpo.maxPrice));

    setSubmitting(true);
    setFeedback(null);
    const res = await onApplyIpo({
      ipo: selectedIpo,
      lots,
      bidPrice,
      upiId: upiId.trim(),
    });
    setFeedback(res);
    setSubmitting(false);
    if (res.ok) {
      setTimeout(() => {
        setSelectedIpo(null);
        setFeedback(null);
      }, 1100);
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1280px] mx-auto">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          IPO Hub · {openCount} Open Issues
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Apply for NSE/BSE Mainboard IPOs in seconds using UPI ASBA mandate
        </p>
      </div>

      {/* IPO Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {IPO_LISTINGS.map((ipo) => {
          const minInvest = ipo.maxPrice * ipo.lotSize;
          const alreadyApplied = applications.some(
            (a) => a.ipoId === ipo.id && a.status === 'SUBMITTED'
          );

          return (
            <div
              key={ipo.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {ipo.sector} · {ipo.openDate} – {ipo.closeDate}
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {ipo.companyName}
                  </h2>
                </div>
                <span
                  className={`text-xs font-semibold shrink-0 ${
                    ipo.status === 'OPEN'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {ipo.status}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-y border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block">Price Band</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5 block">
                    ₹{ipo.minPrice}–₹{ipo.maxPrice}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Lot Size</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5 block">
                    {ipo.lotSize} sh
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Min Investment</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5 block">
                    {formatINR(minInvest, 0)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Subscription</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5 block">
                    {ipo.subscriptionX > 0 ? `${ipo.subscriptionX.toFixed(2)}x` : 'Opening Soon'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  Issue ₹{ipo.issueSizeCr.toLocaleString('en-IN')} Cr · Est. GMP{' '}
                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    {ipo.gmpEstimate}
                  </span>
                </div>

                {ipo.status === 'OPEN' ? (
                  <button
                    type="button"
                    disabled={alreadyApplied}
                    onClick={() => {
                      setSelectedIpo(ipo);
                      setLots(1);
                      setCutOff(true);
                      setCustomPrice(String(ipo.maxPrice));
                      setFeedback(null);
                    }}
                    className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50 whitespace-nowrap"
                  >
                    {alreadyApplied ? 'Applied' : 'Apply IPO'}
                  </button>
                ) : (
                  <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                    Opens {ipo.openDate}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* My IPO Applications Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            My IPO Applications ({applications.length})
          </h2>
        </div>

        {applications.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No IPO applications submitted yet. Click &ldquo;Apply IPO&rdquo; on any open issue above.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-950/40">
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4 text-right">Lots</th>
                  <th className="py-3 px-4 text-right">Bid Price</th>
                  <th className="py-3 px-4 text-right">Blocked Amount</th>
                  <th className="py-3 px-4">UPI ID</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {applications.map((app) => (
                  <tr key={app.id}>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {app.companyName}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{app.lots}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {formatINR(app.bidPrice, 0)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {formatINR(app.totalAmount, 0)}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-400">
                      {app.upiId}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-medium ${
                          app.status === 'SUBMITTED'
                            ? 'text-indigo-600 dark:text-indigo-400'
                            : app.status === 'ALLOTTED'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {app.status === 'SUBMITTED' ? (
                        <button
                          type="button"
                          onClick={() => onCancelIpo(app.id)}
                          className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline"
                        >
                          Cancel Bid
                        </button>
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

      {/* IPO Apply Modal */}
      {selectedIpo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  IPO Application · Lot Size {selectedIpo.lotSize} shares
                </div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedIpo.companyName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIpo(null)}
                className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <label htmlFor="ipo-lots">Number of Lots (1–13)</label>
                  <span className="font-mono tabular-nums">{lots * selectedIpo.lotSize} shares</span>
                </div>
                <input
                  id="ipo-lots"
                  type="number"
                  min={1}
                  max={13}
                  value={lots}
                  onChange={(e) => setLots(Math.max(1, Math.min(13, Number(e.target.value) || 1)))}
                  className="w-full h-10 px-3 font-mono tabular-nums text-sm font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cutOff}
                    onChange={(e) => setCutOff(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-slate-700 dark:text-slate-300">
                    Bid at Cut-Off Price (₹{selectedIpo.maxPrice})
                  </span>
                </label>

                {!cutOff && (
                  <input
                    type="number"
                    min={selectedIpo.minPrice}
                    max={selectedIpo.maxPrice}
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    className="w-full h-10 px-3 font-mono tabular-nums text-sm font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                  />
                )}
              </div>

              <div className="space-y-1.5 text-xs">
                <label htmlFor="ipo-upi" className="text-slate-500 dark:text-slate-400 block">
                  UPI ID for ASBA Mandate
                </label>
                <input
                  id="ipo-upi"
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="username@upi"
                  className="w-full h-10 px-3 font-mono text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Total ASBA Amount</span>
                <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                  {formatINR(
                    lots *
                      selectedIpo.lotSize *
                      (cutOff
                        ? selectedIpo.maxPrice
                        : Number(customPrice) || selectedIpo.maxPrice),
                    0
                  )}
                </span>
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
                disabled={submitting}
                className="w-full h-10 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50"
              >
                {submitting ? 'Submitting Mandate...' : 'Submit IPO Application'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
