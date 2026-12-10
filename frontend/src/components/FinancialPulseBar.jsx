import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

/**
 * Consolidated Financial Pulse Summary Bar inside the Analytics Command Center.
 * Displays Monthly Limit Progress (CSV Misc + Cash), Cash Notepad Total, and Ingested Ledger Total.
 */
export default function FinancialPulseBar({
  metrics,
  cashSummary,
  combinedStatus,
  miscLimit,
}) {
  const totalLedgerSpend = Number(metrics?.total_expenditure || 0);
  const totalTxns = Number(metrics?.total_transactions || 0);
  const weeklyCashTotal = Number(cashSummary?.totalCashSpend || 0);
  const combinedMisc = Number(combinedStatus?.combinedMiscSpend || weeklyCashTotal);
  const effectiveLimit = Number(miscLimit || combinedStatus?.limit || 2000);
  const isExceeded = combinedMisc > effectiveLimit;
  const limitPct = effectiveLimit > 0 ? Math.min((combinedMisc / effectiveLimit) * 100, 100) : 0;

  return (
    <div className="wealth-card p-6 sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
        <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-sky-600 dark:text-sky-300 font-semibold">
          Financial Pulse &bull; Consolidated Telemetry
        </span>
        <div className="flex items-center gap-1.5 text-xs font-medium">
          {isExceeded ? (
            <span className="inline-flex items-center gap-1.5 text-[#B84A52] dark:text-[#D1666E]">
              <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Monthly Limit Exceeded</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[#2E8B67] dark:text-[#3FA77E]">
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Within Monthly Guardrail</span>
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x divide-[#16181D]/[0.08] dark:divide-white/[0.08]">
        {/* 1. Monthly Limit Progress */}
        <div className="md:pr-7 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B]">
              Monthly Limit Progress
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[#64676E] dark:text-[#8E929B]">
              {limitPct.toFixed(1)}%
            </span>
          </div>
          <div className="flex items-baseline gap-2 font-mono tabular-nums">
            <span
              className={`text-2xl font-semibold tracking-tight ${
                isExceeded
                  ? 'text-[#B84A52] dark:text-[#D1666E]'
                  : 'text-[#16181D] dark:text-[#F4F3EF]'
              }`}
            >
              ₹{combinedMisc.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-xs text-[#64676E] dark:text-[#8E929B]">
              / ₹{effectiveLimit.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#16181D]/[0.06] dark:bg-white/[0.06] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${limitPct}%` }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className={`h-full rounded-full ${
                isExceeded
                  ? 'bg-[#B84A52] dark:bg-[#D1666E]'
                  : limitPct >= 75
                  ? 'bg-sky-600 dark:bg-sky-300'
                  : 'bg-[#2E8B67] dark:bg-[#3FA77E]'
              }`}
            />
          </div>
        </div>

        {/* 2. Cash Notepad Total */}
        <div className="md:px-7 space-y-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] block">
            Cash Notepad Total
          </span>
          <div className="text-2xl font-semibold tracking-tight font-mono tabular-nums text-sky-600 dark:text-sky-300">
            ₹{weeklyCashTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-[#64676E] dark:text-[#8E929B]">
            {(cashSummary?.entries || []).length} weekly offline entries (Mon&ndash;Sun)
          </p>
        </div>

        {/* 3. Ingested Ledger Total */}
        <div className="md:pl-7 space-y-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] block">
            Ingested Ledger Total
          </span>
          <div className="text-2xl font-semibold tracking-tight font-mono tabular-nums text-[#16181D] dark:text-[#F4F3EF]">
            ₹{totalLedgerSpend.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-[#64676E] dark:text-[#8E929B]">
            {totalTxns} normalized 3NF bank &amp; UPI records
          </p>
        </div>
      </div>
    </div>
  );
}
