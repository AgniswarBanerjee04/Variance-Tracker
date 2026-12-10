import React from 'react';
import { motion } from 'framer-motion';
import {
  FileSpreadsheet,
  NotebookPen,
  ShieldAlert,
  Lock,
  ArrowRight,
  Compass,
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

const CAPABILITY_CARDS = [
  {
    step: '01',
    title: 'Smart CSV & Multi-File Merging',
    description:
      'Upload multiple bank or UPI statements concurrently in one batch. Duplicate entries across overlapping statements are detected and skipped automatically while common vendors consolidate.',
    icon: FileSpreadsheet,
  },
  {
    step: '02',
    title: 'Offline Cash Notepad',
    description:
      'Track daily petty cash payments from Monday through Sunday—street food, auto fares, and local stalls that digital banking statements miss—with quick category presets.',
    icon: NotebookPen,
  },
  {
    step: '03',
    title: 'Monthly Spend Guardrails',
    description:
      'Define a monthly ceiling for discretionary and miscellaneous spending. The engine combines online CSV micro-anomalies with offline cash entries and alerts you the moment you cross your threshold.',
    icon: ShieldAlert,
  },
  {
    step: '04',
    title: '100% Client-Side Privacy',
    description:
      'All CSV parsing, NLP merchant normalization, password hashing, and ledger storage run locally inside your browser. Your financial statements never leave your device.',
    icon: Lock,
  },
];

/**
 * Clean Welcome & Platform Overview Hub.
 * Introduces Variance Tracker, explains key capabilities, and guides users straight
 * into the Analytics command center or Weekly Cash Notepad.
 */
export default function OverviewHub({ currentUser, onNavigateTab }) {
  const username = currentUser?.email
    ? currentUser.email.split('@')[0]
    : (currentUser?.name || 'Client');

  const greeting = getTimeGreeting();
  const liveDate = formatLiveDate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-10"
    >
      {/* Hero Greeting & Platform Introduction */}
      <section className="wealth-card p-8 sm:p-10 lg:p-12 relative overflow-hidden">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-sky-600 dark:text-sky-300 font-medium">
            <Compass className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{liveDate}</span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#16181D] dark:text-[#F4F3EF] leading-[1.15]">
            {greeting},{' '}
            <span className="italic font-medium text-sky-600 dark:text-sky-300">
              {username}
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#64676E] dark:text-[#8E929B] leading-relaxed max-w-2xl">
            <strong className="font-semibold text-[#16181D] dark:text-[#F4F3EF]">
              Variance Tracker
            </strong>{' '}
            is your private micro-expenditure &amp; anomaly intelligence workspace. It isolates hidden recurring micro-spends, normalizes messy UPI and bank statements into structured analytics, and unifies offline cash notes under a single monthly guardrail.
          </p>

          {/* Quick Start CTAs */}
          <div className="pt-2 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigateTab('analytics')}
              className="px-6 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-white dark:text-[#0A0B0D] bg-sky-600 hover:bg-sky-700 dark:bg-sky-400 dark:hover:bg-sky-300 transition-colors inline-flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <span>Go to Analytics</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('cash')}
              className="px-5 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-[#16181D] dark:text-[#F4F3EF] bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-[#16181D]/[0.12] dark:border-white/[0.1] hover:border-sky-600 dark:hover:border-sky-300/60 transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <NotebookPen className="w-4 h-4 text-sky-600 dark:text-sky-300" strokeWidth={1.5} />
              <span>Open Cash Notepad</span>
            </button>
          </div>
        </div>
      </section>

      {/* How It Works / Key Features Section */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#16181D]/[0.08] dark:border-white/[0.08]">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-sky-600 dark:text-sky-300 block mb-1">
              PLATFORM ARCHITECTURE
            </span>
            <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[#16181D] dark:text-[#F4F3EF]">
              How Variance Tracker Works
            </h2>
          </div>
          <p className="text-xs text-[#64676E] dark:text-[#8E929B]">
            Four integrated modules engineered for complete expenditure clarity
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CAPABILITY_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.step}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.05 * idx, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -3 }}
                className="wealth-card p-6 sm:p-7 flex flex-col justify-between space-y-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="w-10 h-10 rounded-lg bg-sky-600/10 dark:bg-sky-400/10 border border-sky-600/20 dark:border-sky-400/20 flex items-center justify-center text-sky-600 dark:text-sky-300 shrink-0">
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <span className="text-[11px] font-mono tracking-[0.16em] text-[#64676E] dark:text-[#8E929B]">
                    {card.step}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="font-editorial text-xl font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#64676E] dark:text-[#8E929B] leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </motion.div>
  );
}
