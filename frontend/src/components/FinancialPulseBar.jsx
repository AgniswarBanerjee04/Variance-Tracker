import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Landmark } from 'lucide-react';

/**
 * Consolidated Financial Pulse Summary Bar inside the Analytics Command Center.
 * Clearly separates:
 *  1. Monthly Limit Progress (Digital Misc/Anomalies + Cash Spends, excluding ATM transfers)
 *  2. Digital / UPI Spends (excluding ATM withdrawals)
 *  3. Cash Spends (From Withdrawn Pool + Additional Cash)
 *  4. Unspent Cash-in-Hand (Informational balance, NOT counted as spent)
 */
export default function FinancialPulseBar({
  metrics,
  cashSummary,
  withdrawalPool,
  combinedStatus,
  miscLimit,
}) {
  const digitalSpend = Number(metrics?.total_expenditure || 0);
  const spendTxns = Number(metrics?.total_transactions || 0);
  const transferCount = Number(metrics?.cash_transfers_count || 0);

  const fromWithdrawnSpend = Number(cashSummary?.fromWithdrawnSpend || 0);
  const additionalCashSpend = Number(cashSummary?.additionalCashSpend || 0);
  const totalCashSpend = Number(cashSummary?.totalCashSpend || 0);

  const remainingCashInHand = Number(withdrawalPool?.remainingCashInHand || 0);
  const totalWithdrawn = Number(withdrawalPool?.totalWithdrawn || 0);

  const combinedMisc = Number(combinedStatus?.combinedMiscSpend || totalCashSpend);
  const effectiveLimit = Number(miscLimit || combinedStatus?.limit || 2000);
  const isExceeded = combinedMisc > effectiveLimit;
  const limitPct = effectiveLimit > 0 ? Math.min((combinedMisc / effectiveLimit) * 100, 100) : 0;

  return (
    <div className="wealth-card p-6 sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
        <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-sky-600 dark:text-sky-300 font-semibold">
          Financial Pulse &bull; Zero Double-Counted Telemetry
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x divide-[#16181D]/[0.08] dark:divide-white/[0.08]">
        {/* 1. Monthly Limit Progress */}
        <div className="lg:pr-6 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B]">
              Monthly Guardrail
            </span>
            <span className="text-[10px] font-mono tabular-nums text-[#64676E] dark:text-[#8E929B]">
              {limitPct.toFixed(1)}%
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
            <span
              className={`text-xl font-semibold tracking-tight ${
                isExceeded
                  ? 'text-[#B84A52] dark:text-[#D1666E]'
                  : 'text-[#16181D] dark:text-[#F4F3EF]'
              }`}
            >
              ₹{combinedMisc.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[11px] text-[#64676E] dark:text-[#8E929B]">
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

        {/* 2. Digital / UPI Spends (excluding ATM withdrawals) */}
        <div className="lg:px-6 space-y-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] block">
            Digital / UPI Spends
          </span>
          <div className="text-xl font-semibold tracking-tight font-mono tabular-nums text-[#16181D] dark:text-[#F4F3EF]">
            ₹{digitalSpend.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-[#64676E] dark:text-[#8E929B]">
            {spendTxns} direct spends{transferCount > 0 ? ` (${transferCount} ATM excluded)` : ''}
          </p>
        </div>

        {/* 3. Cash Spends (From Withdrawn Pool + Additional Cash) */}
        <div className="lg:px-6 space-y-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] block">
            Cash Spends
          </span>
          <div className="text-xl font-semibold tracking-tight font-mono tabular-nums text-sky-600 dark:text-sky-300">
            ₹{totalCashSpend.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] font-mono tabular-nums text-[#64676E] dark:text-[#8E929B]">
            Pool: ₹{fromWithdrawnSpend.toFixed(0)} + Add: ₹{additionalCashSpend.toFixed(0)}
          </p>
        </div>

        {/* 4. Unspent Cash-in-Hand (Informational Balance) */}
        <div className="lg:pl-6 space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B]">
              Unspent Cash-in-Hand
            </span>
            <Landmark className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" strokeWidth={1.5} />
          </div>
          <div className="text-xl font-semibold tracking-tight font-mono tabular-nums text-[#2E8B67] dark:text-[#3FA77E]">
            ₹{remainingCashInHand.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-[#64676E] dark:text-[#8E929B]">
            {totalWithdrawn > 0
              ? `Of ₹${totalWithdrawn.toFixed(0)} withdrawn · not counted as spent`
              : 'Informational pool balance'}
          </p>
        </div>
      </div>
    </div>
  );
}
