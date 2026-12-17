import React, { useState, useMemo, useEffect } from 'react';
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
  Wallet,
  Landmark,
  ArrowRightLeft,
  ChevronDown,
  ChevronUp,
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
  const jsDay = new Date().getDay();
  const mapIndex = jsDay === 0 ? 6 : jsDay - 1;
  return DAYS_OF_WEEK[mapIndex] || 'Monday';
}

/**
 * Weekly Cash Payment Notepad + Withdrawn Cash Pool & Reconciliation.
 * Styled with the soothing Ice Sky / Steel Blue banking aesthetic.
 */
export default function CashNotepad({
  cashSummary,
  withdrawalPool,
  combinedStatus,
  onAddEntry,
  onAddSplitEntry,
  onDeleteEntry,
  onAddManualWithdrawal,
  onDeleteWithdrawal,
}) {
  const [selectedDay, setSelectedDay] = useState(() => getTodayDayName());
  const [whereSpent, setWhereSpent] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState(null);

  // Pool metrics
  const totalWithdrawn = Number(withdrawalPool?.totalWithdrawn || 0);
  const allocatedSpent = Number(withdrawalPool?.allocatedSpent || 0);
  const remainingCashInHand = Number(withdrawalPool?.remainingCashInHand || 0);
  const withdrawalsList = withdrawalPool?.withdrawals || [];
  const poolUtilizationPct =
    totalWithdrawn > 0 ? Math.min((allocatedSpent / totalWithdrawn) * 100, 100) : 0;

  // Smart default funding source: 'withdrawn' whenever remainingCashInHand > 0
  const [fundingSource, setFundingSource] = useState(() =>
    remainingCashInHand > 0 ? 'withdrawn' : 'additional'
  );
  const [userOverrodeSource, setUserOverrodeSource] = useState(false);

  useEffect(() => {
    if (!userOverrodeSource) {
      setFundingSource(remainingCashInHand > 0 ? 'withdrawn' : 'additional');
    }
  }, [remainingCashInHand, userOverrodeSource]);

  // Manual bank withdrawal panel state
  const [isWithdrawalFormOpen, setIsWithdrawalFormOpen] = useState(false);
  const [isWithdrawalsListOpen, setIsWithdrawalsListOpen] = useState(false);
  const [wdlAmount, setWdlAmount] = useState('');
  const [wdlLabel, setWdlLabel] = useState('');
  const [wdlDate, setWdlDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [wdlError, setWdlError] = useState(null);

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

  // Live amount & overflow computation
  const parsedAmount = parseFloat(amount);
  const hasValidAmount = !isNaN(parsedAmount) && parsedAmount > 0;
  const isOverflowing =
    fundingSource === 'withdrawn' && hasValidAmount && parsedAmount > remainingCashInHand;
  const overflowExcess = isOverflowing
    ? Math.max(0, parsedAmount - remainingCashInHand)
    : 0;
  const projectedRemaining =
    fundingSource === 'withdrawn' && hasValidAmount && !isOverflowing
      ? Math.max(0, remainingCashInHand - parsedAmount)
      : remainingCashInHand;

  const resetExpenseForm = (nextRemainingAfterAdd) => {
    setWhereSpent('');
    setAmount('');
    setNote('');
    setFormError(null);
    setUserOverrodeSource(false);
    setFundingSource(nextRemainingAfterAdd > 0 ? 'withdrawn' : 'additional');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedWhere = whereSpent.trim();

    if (!trimmedWhere) {
      setFormError('Please specify where the cash was spent or select a preset.');
      return;
    }
    if (!hasValidAmount) {
      setFormError('Please enter a valid cash amount greater than ₹0.');
      return;
    }
    if (isOverflowing) {
      setFormError(
        remainingCashInHand > 0
          ? 'Amount exceeds remaining withdrawn balance. Choose split deduction or switch to Additional Cash below.'
          : 'Your Withdrawn Cash Pool has ₹0 remaining. Switch to Additional Cash or log a bank withdrawal.'
      );
      return;
    }

    onAddEntry({
      day: selectedDay,
      where: trimmedWhere,
      amount: parsedAmount,
      note: note.trim(),
      fundingSource,
    });

    const nextRem =
      fundingSource === 'withdrawn'
        ? Math.max(0, remainingCashInHand - parsedAmount)
        : remainingCashInHand;
    resetExpenseForm(nextRem);
  };

  const handleSplitSubmit = () => {
    const trimmedWhere = whereSpent.trim();
    if (!trimmedWhere || !hasValidAmount || !onAddSplitEntry) return;

    onAddSplitEntry({
      day: selectedDay,
      where: trimmedWhere,
      totalAmount: parsedAmount,
      poolPortion: remainingCashInHand,
      note: note.trim(),
    });
    resetExpenseForm(0);
  };

  const handleWithdrawalSubmit = (e) => {
    e.preventDefault();
    const amt = parseFloat(wdlAmount);
    if (isNaN(amt) || amt <= 0) {
      setWdlError('Enter a valid withdrawal amount greater than ₹0.');
      return;
    }
    setWdlError(null);
    onAddManualWithdrawal({
      amount: amt,
      label: wdlLabel.trim() || 'Bank / ATM Withdrawal',
      date: wdlDate,
    });
    setWdlAmount('');
    setWdlLabel('');
    setIsWithdrawalFormOpen(false);
    setUserOverrodeSource(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      {/* 1. Sleek Withdrawn Cash Pool (Wallet) Card */}
      <div className="wealth-card p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#16181D]/[0.08] dark:border-white/[0.08]">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-sky-600/10 dark:bg-sky-400/10 border border-sky-600/20 dark:border-sky-300/25 text-sky-600 dark:text-sky-300 shrink-0 mt-0.5">
              <Landmark className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-sky-600 dark:text-sky-300 font-semibold block mb-0.5">
                WITHDRAWN CASH POOL &bull; RECONCILIATION WALLET
              </span>
              <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight">
                Cash-in-Hand Balance
              </h2>
              <p className="text-xs text-[#64676E] dark:text-[#8E929B] mt-0.5">
                Bank/ATM withdrawals detected from CSV statements or logged manually credit this wallet so spending isn&apos;t double-counted.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {withdrawalsList.length > 0 && (
              <button
                type="button"
                onClick={() => setIsWithdrawalsListOpen((prev) => !prev)}
                className="px-3.5 py-2 rounded-lg text-xs font-medium text-[#16181D] dark:text-[#F4F3EF] bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-[#16181D]/[0.1] dark:border-white/10 hover:border-sky-600 dark:hover:border-sky-300 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Sources ({withdrawalsList.length})</span>
                {isWithdrawalsListOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.5} />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setIsWithdrawalFormOpen((prev) => !prev);
                setWdlError(null);
              }}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-white dark:text-[#0A0B0D] bg-sky-600 hover:bg-sky-700 dark:bg-sky-400 dark:hover:bg-sky-300 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>+ Log Bank Withdrawal</span>
            </button>
          </div>
        </div>

        {/* Three Crisp Tabular Figures */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x divide-[#16181D]/[0.08] dark:divide-white/[0.08] py-5">
          <div className="sm:pr-6">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] block mb-1">
              Total Withdrawn
            </span>
            <span className="text-2xl font-semibold font-mono tabular-nums text-[#16181D] dark:text-[#F4F3EF]">
              ₹{totalWithdrawn.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="block text-[11px] text-[#64676E] dark:text-[#8E929B] mt-1">
              CSV: ₹{Number(withdrawalPool?.csvWithdrawnTotal || 0).toFixed(0)} &bull; Manual: ₹{Number(withdrawalPool?.manualWithdrawnTotal || 0).toFixed(0)}
            </span>
          </div>

          <div className="sm:px-6">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] block mb-1">
              Allocated / Spent
            </span>
            <span className="text-2xl font-semibold font-mono tabular-nums text-[#B84A52] dark:text-[#D1666E]">
              ₹{allocatedSpent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="block text-[11px] text-[#64676E] dark:text-[#8E929B] mt-1">
              Deducted via &ldquo;From Withdrawn Cash&rdquo;
            </span>
          </div>

          <div className="sm:pl-6">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] block mb-1">
              Remaining Cash-in-Hand
            </span>
            <span className="text-2xl font-semibold font-mono tabular-nums text-sky-600 dark:text-sky-300">
              ₹{remainingCashInHand.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="block text-[11px] text-[#2E8B67] dark:text-[#3FA77E] mt-1">
              Unspent balance (not counted as spend)
            </span>
          </div>
        </div>

        {/* Light-Blue Pool Allocation Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#64676E] dark:text-[#8E929B]">
            <span>Pool Utilization</span>
            <span className="text-sky-600 dark:text-sky-300 font-medium">
              {poolUtilizationPct.toFixed(1)}% allocated
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#16181D]/[0.06] dark:bg-white/[0.06] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${poolUtilizationPct}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="h-full rounded-full bg-sky-600 dark:bg-sky-400"
            />
          </div>
        </div>

        {/* Collapsible "+ Log Bank Withdrawal" Form */}
        <AnimatePresence>
          {isWithdrawalFormOpen && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleWithdrawalSubmit}
              className="mt-5 pt-5 border-t border-[#16181D]/[0.08] dark:border-white/[0.08] overflow-hidden"
            >
              <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-sky-600/25 dark:border-sky-300/25 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#16181D] dark:text-[#F4F3EF]">
                    Record Bank / ATM Withdrawal
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsWithdrawalFormOpen(false)}
                    className="text-[11px] text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-1">
                      Amount (₹)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={wdlAmount}
                      onChange={(e) => {
                        setWdlAmount(e.target.value);
                        setWdlError(null);
                      }}
                      placeholder="1000"
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#121418] border border-[#16181D]/[0.12] dark:border-white/10 text-xs font-mono tabular-nums text-[#16181D] dark:text-[#F4F3EF] focus:outline-none focus:border-sky-600 dark:focus:border-sky-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-1">
                      Label
                    </label>
                    <input
                      type="text"
                      value={wdlLabel}
                      onChange={(e) => setWdlLabel(e.target.value)}
                      placeholder="e.g., HDFC ATM Sector 5"
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#121418] border border-[#16181D]/[0.12] dark:border-white/10 text-xs text-[#16181D] dark:text-[#F4F3EF] focus:outline-none focus:border-sky-600 dark:focus:border-sky-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={wdlDate}
                      onChange={(e) => setWdlDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#121418] border border-[#16181D]/[0.12] dark:border-white/10 text-xs font-mono text-[#16181D] dark:text-[#F4F3EF] focus:outline-none focus:border-sky-600 dark:focus:border-sky-300"
                    />
                  </div>
                </div>

                {wdlError && (
                  <p className="text-xs text-[#B84A52] dark:text-[#D1666E]">{wdlError}</p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg text-xs font-semibold text-white dark:text-[#0A0B0D] bg-sky-600 hover:bg-sky-700 dark:bg-sky-400 dark:hover:bg-sky-300 transition-colors cursor-pointer"
                  >
                    Credit Cash Pool
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Collapsible Withdrawal History Drawer */}
        <AnimatePresence>
          {isWithdrawalsListOpen && withdrawalsList.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-[#16181D]/[0.08] dark:border-white/[0.08] overflow-hidden"
            >
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {withdrawalsList.map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-[#16181D]/[0.06] dark:border-white/[0.08] text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-mono uppercase border shrink-0 ${
                          w.source === 'csv'
                            ? 'bg-sky-600/10 dark:bg-sky-400/10 text-sky-600 dark:text-sky-300 border-sky-600/25 dark:border-sky-300/25'
                            : 'bg-white dark:bg-[#121418] text-[#64676E] dark:text-[#8E929B] border-[#16181D]/[0.08] dark:border-white/10'
                        }`}
                      >
                        {w.source === 'csv' ? 'CSV Auto' : 'Manual'}
                      </span>
                      <span className="font-medium text-[#16181D] dark:text-[#F4F3EF] truncate">
                        {w.label}
                      </span>
                      <span className="text-[10px] font-mono text-[#64676E] dark:text-[#8E929B] shrink-0">
                        {w.date}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-mono tabular-nums font-semibold text-[#2E8B67] dark:text-[#3FA77E]">
                        +₹{Number(w.amount || 0).toFixed(2)}
                      </span>
                      {w.source !== 'csv' && (
                        <button
                          type="button"
                          onClick={() => onDeleteWithdrawal(w.id)}
                          className="p-1 rounded text-[#64676E] dark:text-[#8E929B] hover:text-[#B84A52] dark:hover:text-[#D1666E] cursor-pointer"
                          title="Remove manual withdrawal"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Weekly Cash Notepad Overview & Combined Monthly Guardrail Bar */}
      <div className="wealth-card p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <span className="text-[10px] font-mono font-medium uppercase tracking-[0.18em] text-sky-600 dark:text-sky-300 block mb-1">
              OFFLINE MISCELLANEOUS LEDGER
            </span>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight flex items-center gap-3">
              <NotebookPen className="w-5 h-5 text-sky-600 dark:text-sky-300" strokeWidth={1.5} />
              <span>Weekly Cash Payment Notepad</span>
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-4 shrink-0">
            <div className="px-4 py-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/10">
              <span className="text-[10px] uppercase font-mono tracking-wider text-[#64676E] dark:text-[#8E929B] block mb-0.5">
                Weekly Cash Spend
              </span>
              <span className="text-lg font-semibold font-mono tabular-nums text-sky-600 dark:text-sky-300">
                ₹{weeklyTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <div
              className={`px-4 py-2.5 rounded-lg border ${
                isExceeded
                  ? 'bg-[#B84A52]/10 border-[#B84A52]/30'
                  : 'bg-[#F8FAFC] dark:bg-[#0A0B0D] border-[#16181D]/[0.08] dark:border-white/10'
              }`}
            >
              <span className="text-[10px] uppercase font-mono tracking-wider text-[#64676E] dark:text-[#8E929B] block mb-0.5">
                Combined Misc
              </span>
              <span
                className={`text-lg font-semibold font-mono tabular-nums ${
                  isExceeded
                    ? 'text-[#B84A52] dark:text-[#D1666E]'
                    : 'text-[#16181D] dark:text-[#F4F3EF]'
                }`}
              >
                ₹{combinedMiscSpend.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#16181D]/[0.08] dark:border-white/[0.08]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums mb-2">
            <div className="flex flex-wrap items-center gap-2 text-[#64676E] dark:text-[#8E929B]">
              <span>
                Digital Misc/Anomalies: <strong className="text-[#16181D] dark:text-[#F4F3EF]">₹{csvMiscSpend.toFixed(2)}</strong>
              </span>
              <span>+</span>
              <span>
                Cash Spend: <strong className="text-sky-600 dark:text-sky-300">₹{weeklyTotal.toFixed(2)}</strong>
              </span>
            </div>

            {isExceeded ? (
              <span className="inline-flex items-center gap-1.5 text-[#B84A52] dark:text-[#D1666E] font-medium">
                <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
                Limit Exceeded (Ceiling: ₹{miscLimit.toLocaleString('en-IN')})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[#2E8B67] dark:text-[#3FA77E] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                {utilizationPct.toFixed(1)}% of ₹{miscLimit.toLocaleString('en-IN')} Monthly Limit
              </span>
            )}
          </div>

          <div className="w-full h-1.5 rounded-full bg-[#16181D]/[0.06] dark:bg-white/[0.06] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${utilizationPct}%` }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className={`h-full rounded-full ${
                isExceeded
                  ? 'bg-[#B84A52] dark:bg-[#D1666E]'
                  : utilizationPct >= 75
                  ? 'bg-sky-600 dark:bg-sky-300'
                  : 'bg-[#2E8B67] dark:bg-[#3FA77E]'
              }`}
            />
          </div>
        </div>
      </div>

      {/* 3. 7-Day Selector Bar */}
      <div className="wealth-card p-2 overflow-x-auto">
        <div className="grid grid-cols-7 min-w-[600px] divide-x divide-[#16181D]/[0.06] dark:divide-white/[0.06]">
          {DAYS_OF_WEEK.map((day) => {
            const isActive = selectedDay === day;
            const dayTotal = Number(dailyTotals[day] || 0);
            const dayCount = Number(dailyCounts[day] || 0);

            return (
              <div key={day} className="px-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDay(day);
                    setFormError(null);
                  }}
                  className={`w-full px-3 py-2.5 rounded-lg border text-left transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'border-sky-600 dark:border-sky-300 bg-sky-600/10 dark:bg-sky-400/10 text-sky-600 dark:text-sky-300'
                      : 'border-transparent text-[#64676E] dark:text-[#8E929B] hover:bg-[#F8FAFC] dark:hover:bg-white/[0.03] hover:text-[#16181D] dark:hover:text-[#F4F3EF]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold tracking-wide">{day.slice(0, 3)}</span>
                    {dayCount > 0 && (
                      <span
                        className={`text-[10px] font-mono tabular-nums px-1.5 rounded-full border ${
                          isActive
                            ? 'border-sky-600/40 dark:border-sky-300/40 bg-sky-600/10 dark:bg-sky-400/10 text-sky-600 dark:text-sky-300'
                            : 'border-[#16181D]/[0.08] dark:border-white/10 text-[#64676E] dark:text-[#8E929B]'
                        }`}
                      >
                        {dayCount}
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-xs font-mono tabular-nums font-medium mt-1 truncate ${
                      isActive
                        ? 'text-sky-600 dark:text-sky-300'
                        : dayTotal > 0
                        ? 'text-[#16181D] dark:text-[#F4F3EF]'
                        : 'text-[#64676E]/60 dark:text-[#8E929B]/60'
                    }`}
                  >
                    ₹{dayTotal.toFixed(0)}
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Quick-Entry Form with Funding Source Toggle */}
        <div className="lg:col-span-5 wealth-card p-6 sm:p-7">
          <div className="mb-5">
            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#64676E] dark:text-[#8E929B] block mb-1">
              NEW EXPENSE
            </span>
            <h2 className="font-editorial text-xl font-semibold text-[#16181D] dark:text-[#F4F3EF] flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-sky-600 dark:text-sky-300" strokeWidth={1.5} />
              <span>{selectedDay} Payment</span>
            </h2>
          </div>

          <div className="mb-5">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-2">
              Common Categories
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
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-sky-600 dark:border-sky-300 bg-sky-600/10 dark:bg-sky-400/10 text-sky-600 dark:text-sky-300'
                        : 'bg-[#F8FAFC] dark:bg-[#0A0B0D] text-[#64676E] dark:text-[#8E929B] border-[#16181D]/[0.08] dark:border-white/10 hover:border-sky-600/40 dark:hover:border-sky-400/40 hover:text-[#16181D] dark:hover:text-[#F4F3EF]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Funding Source Segmented Toggle */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B]">
                  Funding Source
                </label>
                <span className="text-[10px] font-mono tabular-nums text-sky-600 dark:text-sky-300">
                  Pool: ₹{remainingCashInHand.toFixed(0)}
                </span>
              </div>
              <div className="grid grid-cols-2 p-1 rounded-lg bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-[#16181D]/[0.1] dark:border-white/10 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setFundingSource('withdrawn');
                    setUserOverrodeSource(true);
                    setFormError(null);
                  }}
                  className={`py-2 px-2.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer text-center ${
                    fundingSource === 'withdrawn'
                      ? 'bg-white dark:bg-[#121418] text-sky-600 dark:text-sky-300 border border-sky-600/40 dark:border-sky-300/40 font-semibold shadow-sm'
                      : 'text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF]'
                  }`}
                >
                  From Withdrawn Cash
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFundingSource('additional');
                    setUserOverrodeSource(true);
                    setFormError(null);
                  }}
                  className={`py-2 px-2.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer text-center ${
                    fundingSource === 'additional'
                      ? 'bg-white dark:bg-[#121418] text-[#16181D] dark:text-[#F4F3EF] border border-[#16181D]/20 dark:border-white/20 font-semibold shadow-sm'
                      : 'text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF]'
                  }`}
                >
                  Additional / Other Cash
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-1.5">
                Where Spent
              </label>
              <div className="relative">
                <Tag className="w-3.5 h-3.5 text-[#64676E] dark:text-[#8E929B] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                <input
                  type="text"
                  value={whereSpent}
                  onChange={(e) => {
                    setWhereSpent(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="e.g., Street Food, Jacket, Auto Fare"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-[#16181D]/[0.12] dark:border-white/10 text-xs text-[#16181D] dark:text-[#F4F3EF] placeholder-[#64676E]/60 dark:placeholder-[#8E929B]/60 focus:outline-none focus:border-sky-600 dark:focus:border-sky-300 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-1.5">
                Cash Amount (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64676E] dark:text-[#8E929B] text-xs font-mono">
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
                  placeholder="500"
                  className="w-full pl-8 pr-3.5 py-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-[#16181D]/[0.12] dark:border-white/10 text-xs font-mono tabular-nums font-medium text-[#16181D] dark:text-[#F4F3EF] placeholder-[#64676E]/60 dark:placeholder-[#8E929B]/60 focus:outline-none focus:border-sky-600 dark:focus:border-sky-300 transition-colors"
                />
              </div>
            </div>

            {/* Live Pool Deduction Preview OR Overflow Resolution */}
            {fundingSource === 'withdrawn' && remainingCashInHand > 0 && !isOverflowing && (
              <div className="px-3 py-2 rounded-lg bg-sky-600/[0.08] dark:bg-sky-400/[0.08] border border-sky-600/20 dark:border-sky-300/20 text-[11px] font-mono tabular-nums text-sky-700 dark:text-sky-300 flex items-center gap-2">
                <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                <span>
                  {hasValidAmount
                    ? `Deducting ₹${parsedAmount.toFixed(0)} from ₹${remainingCashInHand.toFixed(0)} withdrawn pool → ₹${projectedRemaining.toFixed(0)} remaining`
                    : `Ready to deduct from ₹${remainingCashInHand.toFixed(0)} withdrawn cash-in-hand`}
                </span>
              </div>
            )}

            {isOverflowing && (
              <div className="p-3.5 rounded-lg bg-[#B84A52]/10 border border-[#B84A52]/25 space-y-2.5 text-xs">
                <div className="flex items-start gap-2 text-[#B84A52] dark:text-[#D1666E] font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                  <span>
                    {remainingCashInHand > 0
                      ? `₹${parsedAmount.toFixed(0)} exceeds your ₹${remainingCashInHand.toFixed(0)} remaining withdrawn balance by ₹${overflowExcess.toFixed(0)}.`
                      : 'Withdrawn cash pool has ₹0 remaining. Log a bank withdrawal or record this as Additional Cash.'}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  {remainingCashInHand > 0 && (
                    <button
                      type="button"
                      onClick={handleSplitSubmit}
                      className="w-full py-1.5 px-3 rounded-md text-[11px] font-semibold text-white dark:text-[#0A0B0D] bg-sky-600 hover:bg-sky-700 dark:bg-sky-400 dark:hover:bg-sky-300 transition-colors cursor-pointer text-center"
                    >
                      Deduct ₹{remainingCashInHand.toFixed(0)} from Pool + Log ₹{overflowExcess.toFixed(0)} as Additional Cash
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setFundingSource('additional');
                      setUserOverrodeSource(true);
                      setFormError(null);
                    }}
                    className="w-full py-1.5 px-3 rounded-md text-[11px] font-medium text-[#16181D] dark:text-[#F4F3EF] bg-white dark:bg-[#121418] border border-[#16181D]/[0.12] dark:border-white/10 hover:border-sky-600 dark:hover:border-sky-300 transition-colors cursor-pointer text-center"
                  >
                    Switch Entire Entry to Additional Cash
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-1.5">
                Memo <span className="normal-case opacity-70">(Optional)</span>
              </label>
              <div className="relative">
                <StickyNote className="w-3.5 h-3.5 text-[#64676E] dark:text-[#8E929B] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Short note"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-[#16181D]/[0.12] dark:border-white/10 text-xs text-[#16181D] dark:text-[#F4F3EF] placeholder-[#64676E]/60 dark:placeholder-[#8E929B]/60 focus:outline-none focus:border-sky-600 dark:focus:border-sky-300 transition-colors"
                />
              </div>
            </div>

            {formError && (
              <p className="text-xs text-[#B84A52] dark:text-[#D1666E] bg-[#B84A52]/10 border border-[#B84A52]/20 px-3 py-2 rounded-lg">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-white dark:text-[#0A0B0D] bg-sky-600 hover:bg-sky-700 dark:bg-sky-400 dark:hover:bg-sky-300 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Record {selectedDay} Entry</span>
            </button>
          </form>
        </div>

        {/* Right Column: Ledger Table for Selected Day with Funding Source Pills */}
        <div className="lg:col-span-7 wealth-card p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-[#16181D]/[0.08] dark:border-white/[0.08]">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#64676E] dark:text-[#8E929B] block mb-1">
                DAILY CASH LEDGER
              </span>
              <h2 className="font-editorial text-xl font-semibold text-[#16181D] dark:text-[#F4F3EF] flex items-center gap-2.5">
                <Banknote className="w-4 h-4 text-[#2E8B67] dark:text-[#3FA77E]" strokeWidth={1.5} />
                <span>{selectedDay} Statement</span>
                <span className="text-[11px] font-mono font-normal text-[#64676E] dark:text-[#8E929B]">
                  ({dayEntries.length})
                </span>
              </h2>
            </div>

            <div className="px-3.5 py-2 rounded-lg bg-sky-600/10 dark:bg-sky-400/10 border border-sky-600/25 dark:border-sky-400/25 text-right self-start sm:self-auto">
              <span className="text-[9px] uppercase font-mono tracking-wider text-sky-600 dark:text-sky-300 block">
                {selectedDay} Subtotal
              </span>
              <span className="text-sm font-semibold font-mono tabular-nums text-sky-600 dark:text-sky-300">
                ₹{selectedDayTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {dayEntries.length === 0 ? (
            <div className="py-14 px-4 rounded-lg border border-dashed border-[#16181D]/[0.1] dark:border-white/10 text-center flex flex-col items-center justify-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/10 flex items-center justify-center text-[#64676E] dark:text-[#8E929B]">
                <Wallet className="w-4 h-4" strokeWidth={1.5} />
              </div>
              <p className="text-xs font-medium text-[#16181D] dark:text-[#F4F3EF]">
                No cash entries logged for {selectedDay}
              </p>
              <p className="text-[11px] text-[#64676E] dark:text-[#8E929B] max-w-xs">
                Use the payment form to allocate expenses from your withdrawn pool or record additional cash.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#16181D]/[0.08] dark:border-white/[0.08] text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B]">
                    <th className="py-2.5 pr-3 font-medium">Particulars</th>
                    <th className="py-2.5 px-3 font-medium">Source</th>
                    <th className="py-2.5 px-3 text-right font-medium">Amount</th>
                    <th className="py-2.5 pl-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#16181D]/[0.06] dark:divide-white/[0.06]">
                  <AnimatePresence initial={false}>
                    {dayEntries.map((item) => {
                      const isFromWithdrawn = item.fundingSource === 'withdrawn';
                      const timeStr = item.createdAt
                        ? new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : '';

                      return (
                        <motion.tr
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.18 }}
                          className="hover:bg-[#F8FAFC]/70 dark:hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="py-3 pr-3">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-[#16181D] dark:text-[#F4F3EF]">
                                {item.where}
                              </span>
                              {timeStr && (
                                <span className="text-[10px] font-mono text-[#64676E] dark:text-[#8E929B]">
                                  {timeStr}
                                </span>
                              )}
                            </div>
                            {item.note && (
                              <span className="text-[11px] text-[#64676E] dark:text-[#8E929B] block mt-0.5">
                                {item.note}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                                isFromWithdrawn
                                  ? 'bg-sky-600/10 dark:bg-sky-400/10 text-sky-600 dark:text-sky-300 border-sky-600/25 dark:border-sky-300/25'
                                  : 'bg-slate-200/70 dark:bg-white/[0.05] text-[#64676E] dark:text-[#8E929B] border-[#16181D]/[0.08] dark:border-white/10'
                              }`}
                            >
                              {isFromWithdrawn ? 'From Withdrawn' : 'Additional Cash'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-[#B84A52] dark:text-[#D1666E] whitespace-nowrap">
                            -₹{Number(item.amount || 0).toFixed(2)}
                          </td>
                          <td className="py-3 pl-3 text-right">
                            <button
                              type="button"
                              onClick={() => onDeleteEntry(item.id)}
                              className="p-1.5 rounded-md text-[#64676E] dark:text-[#8E929B] hover:text-[#B84A52] dark:hover:text-[#D1666E] hover:bg-[#B84A52]/10 transition-colors cursor-pointer"
                              title="Delete entry"
                            >
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </button>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-[#16181D]/[0.08] dark:border-white/[0.08]">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-3">
              <span>Weekly Distribution</span>
              <span>Mon&ndash;Sun</span>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {DAYS_OF_WEEK.map((day) => {
                const amt = Number(dailyTotals[day] || 0);
                const barPct = weeklyTotal > 0 ? Math.max((amt / weeklyTotal) * 100, amt > 0 ? 10 : 0) : 0;
                const isSelected = day === selectedDay;

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`p-2 rounded-lg border text-center transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-sky-600 dark:border-sky-300 bg-sky-600/10 dark:bg-sky-400/10'
                        : 'border-[#16181D]/[0.06] dark:border-white/[0.08] bg-[#F8FAFC]/60 dark:bg-[#0A0B0D]/60 hover:border-sky-600/40 dark:hover:border-sky-400/40'
                    }`}
                  >
                    <span className="text-[9px] font-mono text-[#64676E] dark:text-[#8E929B] block">
                      {day.slice(0, 3)}
                    </span>
                    <div className="w-full h-1 bg-[#16181D]/[0.08] dark:bg-white/[0.08] rounded-full my-1.5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sky-600 dark:bg-sky-300"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono tabular-nums font-medium text-[#16181D] dark:text-[#F4F3EF]">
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
