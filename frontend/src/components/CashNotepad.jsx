import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  NotebookPen,
  Plus,
  Trash2,
  Banknote,
  CalendarDays,
  Tag,
  StickyNote,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { DAYS_OF_WEEK } from '../services/varianceEngine';

const QUICK_CASH_PRESETS = [
  'Street Food',
  'Auto Fare',
  'Tea Stall',
  'Local Snacks',
  'Groceries',
  'Rickshaw',
  'Pharmacy',
  'Parking',
];

function getTodayDayName() {
  const jsDay = new Date().getDay(); // 0=Sunday, 1=Monday...
  const mapIndex = jsDay === 0 ? 6 : jsDay - 1;
  return DAYS_OF_WEEK[mapIndex] || 'Monday';
}

/**
 * Weekly Cash Payment Notepad (Offline Miscellaneous Tracker).
 *
 * Organized Monday through Sunday with user-scoped persistence (`variance_cash_${user.id}`)
 * and live combined budget limit monitoring (Online CSV Misc + Offline Cash).
 */
export default function CashNotepad({
  cashSummary,
  combinedStatus,
  onAddEntry,
  onDeleteEntry,
}) {
  const [selectedDay, setSelectedDay] = useState(() => getTodayDayName());
  const [whereSpent, setWhereSpent] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState(null);

  const entries = cashSummary?.entries || [];
  const dailyTotals = cashSummary?.dailyTotals || {};
  const dailyCounts = cashSummary?.dailyCounts || {};
  const weeklyTotal = Number(cashSummary?.totalCashSpend || 0);

  const csvMiscSpend = Number(combinedStatus?.csvMiscSpend || 0);
  const combinedMiscSpend = Number(combinedStatus?.combinedMiscSpend || weeklyTotal);
  const miscLimit = Number(combinedStatus?.limit || 2000);
  const isExceeded = combinedMiscSpend > miscLimit;
  const utilizationPct = miscLimit > 0 ? Math.min((combinedMiscSpend / miscLimit) * 100, 100) : 0;

  const dayEntries = useMemo(() => {
    return entries.filter((item) => item.day === selectedDay);
  }, [entries, selectedDay]);

  const selectedDayTotal = Number(dailyTotals[selectedDay] || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedWhere = whereSpent.trim();
    const parsedAmt = parseFloat(amount);

    if (!trimmedWhere) {
      setFormError('Please enter where you spent the cash or pick a quick preset.');
      return;
    }
    if (isNaN(parsedAmt) || parsedAmt <= 0) {
      setFormError('Please enter a valid cash amount greater than ₹0.');
      return;
    }

    setFormError(null);
    onAddEntry({
      day: selectedDay,
      where: trimmedWhere,
      amount: parsedAmt,
      note: note.trim(),
    });

    setWhereSpent('');
    setAmount('');
    setNote('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
      className="space-y-6"
    >
      {/* Top Banner Card: Header + Weekly Total + Combined Limit Bar */}
      <div className="p-6 rounded-2xl bg-gradient-to-b from-white via-slate-50/80 to-white dark:from-white/[0.05] dark:via-[#0D121D]/85 dark:to-[#07090E]/95 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6),inset_0_1px_0_0_rgba(255,255,255,0.1)] relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-slate-200 dark:via-white/20 to-transparent" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-widest text-slate-500 dark:text-slate-400 uppercase block mb-1">
              OFFLINE MISCELLANEOUS TRACKER
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-600 dark:text-amber-400">
                <NotebookPen className="w-4 h-4" />
              </div>
              Weekly Cash Payment Notepad
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-1">
              Log daily out-of-pocket cash expenses (Monday&ndash;Sunday). Automatically combines with CSV micro-anomalies for monthly limit alerts.
            </p>
          </div>

          {/* Weekly & Combined KPI Pills */}
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-3">
            <div className="px-4 py-2.5 rounded-xl bg-slate-100/90 dark:bg-[#07090E]/80 border border-slate-200 dark:border-white/10 backdrop-blur-md">
              <span className="text-[9px] uppercase font-mono font-semibold text-slate-500 dark:text-slate-400 block tracking-wider">
                WEEKLY CASH SPEND
              </span>
              <span className="text-base sm:text-lg font-extrabold text-amber-600 dark:text-amber-400 font-mono">
                ₹{weeklyTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <div
              className={`px-4 py-2.5 rounded-xl border backdrop-blur-md ${
                isExceeded
                  ? 'bg-rose-500/10 border-rose-500/30'
                  : 'bg-slate-100/90 dark:bg-[#07090E]/80 border-slate-200 dark:border-white/10'
              }`}
            >
              <span className="text-[9px] uppercase font-mono font-semibold text-slate-500 dark:text-slate-400 block tracking-wider">
                COMBINED (CSV + CASH)
              </span>
              <span
                className={`text-base sm:text-lg font-extrabold font-mono ${
                  isExceeded ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
                }`}
              >
                ₹{combinedMiscSpend.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Combined Limit Utilization Progress Strip */}
        <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-white/[0.07]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono mb-2">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span>
                Online CSV Misc/Anomalies:{' '}
                <strong className="text-slate-900 dark:text-white">₹{csvMiscSpend.toFixed(2)}</strong>
              </span>
              <span className="text-slate-400">+</span>
              <span>
                Cash Notepad:{' '}
                <strong className="text-amber-600 dark:text-amber-400">₹{weeklyTotal.toFixed(2)}</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {isExceeded ? (
                <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-bold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Limit Exceeded (Limit: ₹{miscLimit.toLocaleString('en-IN')})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {utilizationPct.toFixed(1)}% of ₹{miscLimit.toLocaleString('en-IN')} Monthly Limit
                </span>
              )}
            </div>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-black/50 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${utilizationPct}%` }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className={`h-full rounded-full ${
                isExceeded
                  ? 'bg-gradient-to-r from-rose-500 to-rose-600'
                  : utilizationPct >= 75
                  ? 'bg-gradient-to-r from-amber-400 to-amber-500'
                  : 'bg-gradient-to-r from-sky-400 via-indigo-500 to-emerald-400'
              }`}
            />
          </div>
        </div>
      </div>

      {/* 7-Day Selector Pills (Monday - Sunday) */}
      <div className="p-2 rounded-2xl bg-white/80 dark:bg-[#0D121D]/80 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-sm overflow-x-auto">
        <div className="grid grid-cols-7 min-w-[600px] gap-1.5">
          {DAYS_OF_WEEK.map((day) => {
            const isActive = selectedDay === day;
            const dayTotal = Number(dailyTotals[day] || 0);
            const dayCount = Number(dailyCounts[day] || 0);

            return (
              <button
                key={day}
                type="button"
                onClick={() => {
                  setSelectedDay(day);
                  setFormError(null);
                }}
                className={`relative px-2.5 py-2.5 rounded-xl text-left transition-colors duration-200 cursor-pointer ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-cash-day"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500 via-sky-500 to-violet-600 shadow-[0_0_18px_-2px_rgba(99,102,241,0.45)] border border-white/20"
                  />
                )}
                <div className="relative z-10 flex flex-col">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold tracking-tight">{day.slice(0, 3)}</span>
                    {dayCount > 0 && (
                      <span
                        className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-200 dark:bg-white/[0.08] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {dayCount}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[11px] font-mono font-semibold mt-1 truncate ${
                      isActive
                        ? 'text-sky-100'
                        : dayTotal > 0
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    ₹{dayTotal.toFixed(0)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Cash Entry Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Quick-Entry Form (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-gradient-to-b from-white via-slate-50/80 to-white dark:from-white/[0.05] dark:via-[#0D121D]/85 dark:to-[#07090E]/95 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6),inset_0_1px_0_0_rgba(255,255,255,0.1)] relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-slate-200 dark:via-white/15 to-transparent" />

          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-[10px] font-mono font-bold tracking-widest text-slate-500 dark:text-slate-400 uppercase block">
                NEW CASH ENTRY
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
                <CalendarDays className="w-4 h-4 text-sky-500 dark:text-sky-400" />
                <span>Log Expense for {selectedDay}</span>
              </h3>
            </div>
          </div>

          {/* Quick Preset Chips */}
          <div className="mb-4">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold mb-2">
              Quick Presets
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_CASH_PRESETS.map((preset) => {
                const isSelected = whereSpent.toLowerCase() === preset.toLowerCase();
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setWhereSpent(preset);
                      setFormError(null);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40 shadow-sm'
                        : 'bg-slate-100/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-sky-400/40 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Where Spent */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Where Spent
              </label>
              <div className="relative">
                <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={whereSpent}
                  onChange={(e) => {
                    setWhereSpent(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="e.g., Street Food, Auto Fare, Tea Stall"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-100/90 dark:bg-[#07090E]/90 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/35 focus:border-indigo-400/60 transition"
                />
              </div>
            </div>

            {/* Cash Amount */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Amount Paid in Cash (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-mono font-bold">
                  ₹
                </span>
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="e.g., 50"
                  className="w-full pl-8 pr-3.5 py-2.5 rounded-xl bg-slate-100/90 dark:bg-[#07090E]/90 border border-slate-200 dark:border-white/10 text-xs font-mono font-semibold text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/35 focus:border-indigo-400/60 transition"
                />
              </div>
            </div>

            {/* Optional Note */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Short Note <span className="text-slate-400 font-normal normal-case">(Optional)</span>
              </label>
              <div className="relative">
                <StickyNote className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g., Evening snacks near college gate"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-100/90 dark:bg-[#07090E]/90 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/35 focus:border-indigo-400/60 transition"
                />
              </div>
            </div>

            {formError && (
              <p className="text-xs text-rose-600 dark:text-rose-400 font-medium bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-xl">
                {formError}
              </p>
            )}

            <motion.button
              type="submit"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-500 via-sky-500 to-violet-600 hover:from-indigo-400 hover:via-sky-400 hover:to-violet-500 border border-indigo-400/30 shadow-[0_0_20px_-3px_rgba(99,102,241,0.45)] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Cash Entry to {selectedDay}</span>
            </motion.button>
          </form>
        </div>

        {/* Right Column: Selected Day Entries List & Daily Subtotal (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-gradient-to-b from-white via-slate-50/80 to-white dark:from-white/[0.05] dark:via-[#0D121D]/85 dark:to-[#07090E]/95 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6),inset_0_1px_0_0_rgba(255,255,255,0.1)] relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-slate-200 dark:via-white/15 to-transparent" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <span className="text-[10px] font-mono font-bold tracking-widest text-slate-500 dark:text-slate-400 uppercase block">
                DAILY CASH LEDGER
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
                <Banknote className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                <span>{selectedDay} Entries</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10">
                  {dayEntries.length} {dayEntries.length === 1 ? 'item' : 'items'}
                </span>
              </h3>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-right self-start sm:self-auto">
              <span className="text-[9px] uppercase font-mono font-semibold text-amber-700 dark:text-amber-300 block tracking-wider">
                {selectedDay.toUpperCase()} SUBTOTAL
              </span>
              <span className="text-sm font-extrabold text-amber-700 dark:text-amber-300 font-mono">
                ₹{selectedDayTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Entries List */}
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {dayEntries.length === 0 ? (
              <div className="py-12 px-4 rounded-2xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/[0.015] text-center flex flex-col items-center justify-center space-y-2">
                <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-400">
                  <Wallet className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  No cash spends logged for {selectedDay} yet
                </p>
                <p className="text-[11px] text-slate-500 max-w-xs">
                  Use the quick-entry form on the left to jot down street food, transit fares, or petty cash payments.
                </p>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {dayEntries.map((item) => {
                  const timeStr = item.createdAt
                    ? new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : '';

                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -16, scale: 0.96 }}
                      transition={{ duration: 0.2 }}
                      className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-[#07090E]/70 hover:bg-slate-200/70 dark:hover:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0">
                          <Banknote className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                              {item.where}
                            </span>
                            <span className="text-[9px] font-mono px-2 py-0.2 rounded-full bg-slate-200/70 dark:bg-white/[0.05] text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-white/[0.08]">
                              CASH
                            </span>
                            {timeStr && (
                              <span className="text-[10px] font-mono text-slate-400">
                                {timeStr}
                              </span>
                            )}
                          </div>
                          {item.note && (
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 break-words">
                              {item.note}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-sm font-bold font-mono text-rose-600 dark:text-rose-400">
                          -₹{Number(item.amount || 0).toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(item.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-colors cursor-pointer"
                          title="Delete cash entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>

          {/* 7-Day Mini Summary Strip */}
          <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-white/[0.07]">
            <div className="flex items-center justify-between text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
              <span>Weekly Distribution (Mon&ndash;Sun)</span>
              <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-3 h-3" />
                User-Scoped Storage
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {DAYS_OF_WEEK.map((day) => {
                const amt = Number(dailyTotals[day] || 0);
                const barPct = weeklyTotal > 0 ? Math.max((amt / weeklyTotal) * 100, amt > 0 ? 12 : 0) : 0;
                const isSelected = day === selectedDay;

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-500/10 border-indigo-500/40'
                        : 'bg-slate-100/70 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.06] hover:border-slate-300 dark:hover:border-white/15'
                    }`}
                  >
                    <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400 block">
                      {day.slice(0, 3)}
                    </span>
                    <div className="w-full h-1 bg-slate-200 dark:bg-black/40 rounded-full my-1.5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-500 dark:bg-amber-400"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-800 dark:text-slate-200">
                      ₹{amt.toFixed(0)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
