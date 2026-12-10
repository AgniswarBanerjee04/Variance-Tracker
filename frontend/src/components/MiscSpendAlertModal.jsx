import React from 'react';
import { motion } from 'framer-motion';
import { AlertOctagon, X, ArrowRight } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg p-7 obsidian-card border-[#B84A52]/40 relative overflow-hidden"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>

        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-11 h-11 rounded-lg bg-[#B84A52]/10 border border-[#B84A52]/30 flex items-center justify-center text-[#B84A52] dark:text-[#D1666E] shrink-0">
            <AlertOctagon className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-editorial text-lg font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight">
                Spending Threshold Breach
              </h3>
              <span className="px-2 py-0.5 text-[9px] font-mono uppercase tracking-wider rounded-full bg-[#B84A52]/15 text-[#B84A52] dark:text-[#D1666E] border border-[#B84A52]/30">
                Action Required
              </span>
            </div>
            <p className="text-xs text-[#64676E] dark:text-[#8E929B] mt-0.5">
              Combined online &amp; cash miscellaneous expenditure has exceeded your guardrail.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-[#B84A52]/10 border border-[#B84A52]/25 mb-5">
          <p className="text-sm font-semibold text-[#B84A52] dark:text-[#D1666E] leading-snug">
            Alert: Your monthly limit for miscellaneous spending has been reached. Please stop spending more.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4 font-mono tabular-nums text-xs">
          <div className="p-3.5 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/[0.08]">
            <span className="block text-[10px] text-[#64676E] dark:text-[#8E929B] font-sans mb-1">
              Monthly Guardrail
            </span>
            <span className="text-base font-semibold text-[#16181D] dark:text-[#F4F3EF]">
              ₹{Number(limit || 0).toFixed(2)}
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-[#B84A52]/10 border border-[#B84A52]/25">
            <span className="block text-[10px] text-[#B84A52] dark:text-[#D1666E] font-sans mb-1">
              Combined Misc Spend
            </span>
            <span className="text-base font-semibold text-[#B84A52] dark:text-[#D1666E]">
              ₹{Number(totalSpend || 0).toFixed(2)}
            </span>
          </div>
        </div>

        {showBreakdown && (
          <div className="grid grid-cols-2 gap-3 mb-4 font-mono tabular-nums text-[11px]">
            <div className="px-3 py-2 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/[0.08] flex items-center justify-between">
              <span className="text-[#64676E] dark:text-[#8E929B] font-sans">CSV Online:</span>
              <span className="font-semibold text-[#16181D] dark:text-[#F4F3EF]">₹{Number(csvSpend).toFixed(2)}</span>
            </div>
            <div className="px-3 py-2 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/[0.08] flex items-center justify-between">
              <span className="text-[#64676E] dark:text-[#8E929B] font-sans">Cash Notepad:</span>
              <span className="font-semibold text-[#9E7B3B] dark:text-[#C9A86A]">₹{Number(cashSpend).toFixed(2)}</span>
            </div>
          </div>
        )}

        {excess > 0 && (
          <div className="mb-6 px-3.5 py-2 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#B84A52]/25 flex items-center justify-between text-xs">
            <span className="text-[#64676E] dark:text-[#8E929B] font-medium">Excess Over Limit:</span>
            <span className="font-mono tabular-nums font-semibold text-[#B84A52] dark:text-[#D1666E]">+₹{excess.toFixed(2)}</span>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 px-4 text-xs font-semibold rounded-lg text-white bg-[#B84A52] hover:bg-[#A33F46] transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Acknowledge &amp; Review</span>
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
      </motion.div>
    </div>
  );
}
