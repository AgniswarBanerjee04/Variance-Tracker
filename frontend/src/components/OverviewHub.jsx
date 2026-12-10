import React from 'react';
import { motion } from 'framer-motion';
import {
  Landmark,
  NotebookPen,
  Shield,
  ArrowUpRight,
  Upload,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatLiveDate() {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Executive Overview Hub (Post-Login Landing Page).
 * Styled with Swiss Private Banking / Stripe / Linear aesthetic:
 * Playfair Display editorial greetings, tabular financial figures,
 * Champagne Gold (#C9A86A) accents, and 1px hairline borders.
 */
export default function OverviewHub({
  currentUser,
  metrics,
  cashSummary,
  combinedStatus,
  miscLimit,
  hasData,
  onNavigateTab,
  onOpenUpload,
  onOpenBudgetLimit,
}) {
  const username = currentUser?.email
    ? currentUser.email.split('@')[0]
    : (currentUser?.name || 'Client');

  const totalLedgerSpend = Number(metrics?.total_expenditure || 0);
  const totalTxns = Number(metrics?.total_transactions || 0);
  const weeklyCashTotal = Number(cashSummary?.totalCashSpend || 0);
  const combinedMisc = Number(combinedStatus?.combinedMiscSpend || weeklyCashTotal);
  const effectiveLimit = Number(miscLimit || combinedStatus?.limit || 2000);
  const isExceeded = combinedMisc > effectiveLimit;
  const limitPct = effectiveLimit > 0 ? Math.min((combinedMisc / effectiveLimit) * 100, 100) : 0;

  const greeting = getTimeGreeting();
  const liveDate = formatLiveDate();

  const actionCards = [
    {
      id: 'analytics',
      title: 'Bank & UPI Analytics',
      eyebrow: '01 · STATEMENT LEDGER',
      description: hasData
        ? `${totalTxns} normalized ledger entries analyzed with daily burn trajectories and anomaly isolation.`
        : 'Ingest CSV bank or UPI statements to normalize merchants and isolate micro-expenditure drains.',
      metricLabel: hasData ? 'INGESTED VOLUME' : 'STATUS',
      metricValue: hasData
        ? `₹${totalLedgerSpend.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : 'Awaiting CSV',
      cta: hasData ? 'Open Analytics Terminal' : 'Open & Upload Statement',
      icon: Landmark,
      onClick: () => onNavigateTab('analytics'),
    },
    {
      id: 'cash',
      title: 'Weekly Cash Notepad',
      eyebrow: '02 · OFFLINE TRACKER',
      description:
        'Record out-of-pocket daily cash expenditures Monday through Sunday, unified directly into your monthly threshold.',
      metricLabel: 'WEEKLY CASH LOGGED',
      metricValue: `₹${weeklyCashTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      cta: 'Open Cash Notepad',
      icon: NotebookPen,
      onClick: () => onNavigateTab('cash'),
    },
    {
      id: 'profile',
      title: 'Account & Guardrails',
      eyebrow: '03 · MEMBER & LIMITS',
      description:
        'Manage your registered account credentials, adjust monthly miscellaneous spending limits, and switch workspace appearance.',
      metricLabel: 'ACTIVE GUARDRAIL',
      metricValue: `₹${effectiveLimit.toLocaleString('en-IN')}`,
      cta: 'Configure Profile & Limits',
      icon: Shield,
      onClick: () => onNavigateTab('profile'),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-8"
    >
      {/* Editorial Welcome Header & Workspace Primary Action */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#16181D]/[0.08] dark:border-white/[0.08]">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#9E7B3B] dark:text-[#C9A86A] font-medium mb-2">
            {liveDate}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#16181D] dark:text-[#F4F3EF]">
            {greeting}, <span className="italic font-medium text-[#9E7B3B] dark:text-[#C9A86A]">{username}</span>
          </h1>
          <p className="text-sm text-[#64676E] dark:text-[#8E929B] mt-2 max-w-xl leading-relaxed">
            Your private expenditure command center. Review consolidated online ledger flows, offline cash notes, and monthly discretionary guardrails.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBudgetLimit}
            className="px-4 py-2.5 rounded-lg text-xs font-medium text-[#16181D] dark:text-[#F4F3EF] bg-white dark:bg-[#121418] border border-[#16181D]/[0.12] dark:border-white/[0.1] hover:border-[#9E7B3B] dark:hover:border-[#C9A86A]/60 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
            <span>Guardrail: ₹{effectiveLimit.toLocaleString('en-IN')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenUpload}
            className="px-5 py-2.5 rounded-lg text-xs font-semibold text-white dark:text-[#0A0B0D] bg-[#9E7B3B] hover:bg-[#8A6A30] dark:bg-[#C9A86A] dark:hover:bg-[#D6B87E] transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Ingest Statement CSV</span>
          </button>
        </div>
      </div>

      {/* Horizontal Financial Pulse Summary Bar */}
      <div className="wealth-card p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#64676E] dark:text-[#8E929B] font-semibold">
            Financial Pulse &bull; Consolidated Telemetry
          </span>
          <div className="flex items-center gap-1.5 text-xs font-medium">
            {isExceeded ? (
              <span className="inline-flex items-center gap-1.5 text-[#B84A52] dark:text-[#D1666E]">
                <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Monthly Threshold Exceeded</span>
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
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className={`h-full rounded-full ${
                  isExceeded
                    ? 'bg-[#B84A52] dark:bg-[#D1666E]'
                    : limitPct >= 75
                    ? 'bg-[#9E7B3B] dark:bg-[#C9A86A]'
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
            <div className="text-2xl font-semibold tracking-tight font-mono tabular-nums text-[#9E7B3B] dark:text-[#C9A86A]">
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

      {/* Three Symmetrical Executive Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {actionCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.id}
              type="button"
              onClick={card.onClick}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05 * idx, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
              className="wealth-card p-6 sm:p-7 text-left flex flex-col justify-between group cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#64676E] dark:text-[#8E929B]">
                    {card.eyebrow}
                  </span>
                  <div className="w-9 h-9 rounded-lg bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/10 border border-[#9E7B3B]/20 dark:border-[#C9A86A]/20 flex items-center justify-center text-[#9E7B3B] dark:text-[#C9A86A]">
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                </div>

                <h2 className="font-editorial text-xl font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight mb-2.5">
                  {card.title}
                </h2>
                <p className="text-xs text-[#64676E] dark:text-[#8E929B] leading-relaxed mb-6">
                  {card.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#16181D]/[0.08] dark:border-white/[0.08] flex items-end justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] block mb-0.5">
                    {card.metricLabel}
                  </span>
                  <span className="text-sm font-semibold font-mono tabular-nums text-[#16181D] dark:text-[#F4F3EF]">
                    {card.metricValue}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#9E7B3B] dark:text-[#C9A86A] group-hover:translate-x-0.5 transition-transform">
                  <span>{card.cta}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
