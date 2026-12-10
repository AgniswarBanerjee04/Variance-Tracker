import React from 'react';
import { motion } from 'framer-motion';
import { AlertOctagon, X, ArrowRight } from 'lucide-react';

/**
 * Prominent alert modal popup triggered when combined miscellaneous / micro-anomaly
 * spending (Online CSV + Offline Cash Notepad) exceeds the user's configured monthly limit.
 */
export default function MiscSpendAlertModal({
  isOpen,
  onClose,
  limit = 2000,
  totalSpend = 0,
  csvSpend = null,
  cashSpend = null,
}) {
  if (!isOpen) return null;

  const excess = Math.max(0, totalSpend - limit);
  const showBreakdown = csvSpend !== null && cashSpend !== null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-[#07090E]/85 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ duration: 0.25, ease: [0.25, 1, 0.5, 1] }}
        className="w-full max-w-lg rounded-2xl sm:rounded-3xl p-7 obsidian-card border border-rose-500/40 shadow-[0_0_40px_-5px_rgba(244,63,94,0.35)] relative overflow-hidden"
      >
        {/* Subtle warning glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors duration-200 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Icon & Title */}
        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-[0_0_20px_-3px_rgba(244,63,94,0.3)] shrink-0">
            <AlertOctagon className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                Spending Threshold Breach
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-rose-500/15 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                Action Required
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-0.5">
              Combined online &amp; cash miscellaneous expenditure has exceeded your limit.
            </p>
          </div>
        </div>

        {/* Prominent Required Alert Message */}
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 mb-6">
          <p className="text-sm sm:text-base font-bold text-rose-700 dark:text-rose-300 tracking-tight leading-snug">
            Alert: Your monthly limit for miscellaneous spending has been reached. Please stop spending more.
          </p>
        </div>

        {/* Budget vs Calculated Spend Telemetry */}
        <div className="grid grid-cols-2 gap-3 mb-4 font-mono text-xs">
          <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06]">
            <span className="block text-[11px] text-slate-500 dark:text-slate-400 font-sans font-medium mb-1">
              Your Monthly Limit
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              ₹{Number(limit || 0).toFixed(2)}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
            <span className="block text-[11px] text-rose-700 dark:text-rose-300 font-sans font-medium mb-1">
              Combined Misc Spend
            </span>
            <span className="text-sm sm:text-base font-bold text-rose-600 dark:text-rose-400">
              ₹{Number(totalSpend || 0).toFixed(2)}
            </span>
          </div>
        </div>

        {showBreakdown && (
          <div className="grid grid-cols-2 gap-3 mb-4 font-mono text-[11px]">
            <div className="px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 font-sans">CSV Online:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">₹{Number(csvSpend).toFixed(2)}</span>
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 font-sans">Cash Notepad:</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400">₹{Number(cashSpend).toFixed(2)}</span>
            </div>
          </div>
        )}

        {excess > 0 && (
          <div className="mb-6 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-black/40 border border-rose-500/20 flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-400 font-medium">Excess Drainage Over Limit:</span>
            <span className="font-mono font-bold text-rose-600 dark:text-rose-400">+₹{excess.toFixed(2)}</span>
          </div>
        )}

        {/* Action Button */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 text-xs font-bold rounded-xl text-white bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 border border-rose-400/30 shadow-lg shadow-rose-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer transform-gpu active:scale-95"
          >
            <span>Acknowledge &amp; Review Transactions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
