import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Database,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Tag,
  Eye,
  EyeOff,
  ShieldCheck,
  Lock,
} from 'lucide-react';

const LedgerRow = React.memo(function LedgerRow({ item, globalPrivacy }) {
  const [isRevealed, setIsRevealed] = useState(false);

  const isVisible = globalPrivacy === false ? true : isRevealed;

  const dateStr = String(item?.date || item?.transaction_date || '').slice(0, 10) || 'N/A';
  const merchantStr = item?.clean_merchant || 'Merchant';
  const rawDesc = item?.raw_description || '';
  const catName = item?.category?.name || item?.category_name || 'General';
  const amountNum = Number(item?.amount || 0);
  const isFlagged = Boolean(item?.variance_flag);
  const isTransfer = Boolean(
    item?.is_cash_transfer || item?.category_id === 7 || catName === 'Cash Transfer'
  );

  return (
    <>
      <tr
        className={`hover:bg-[#F8FAFC]/80 dark:hover:bg-white/[0.02] transition-colors font-sans ${
          isFlagged ? 'bg-[#B84A52]/[0.03]' : ''
        }`}
      >
        <td className="py-3.5 px-4 text-[#64676E] dark:text-[#8E929B] font-medium whitespace-nowrap font-mono tabular-nums text-[11px]">
          {dateStr}
        </td>

        <td className="py-3.5 px-4">
          {isVisible ? (
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#16181D] dark:text-[#F4F3EF] text-xs">{merchantStr}</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded border border-sky-600/35 dark:border-sky-300/35 bg-sky-600/10 dark:bg-sky-400/10 text-sky-600 dark:text-sky-300 font-mono uppercase">
                  Revealed
                </span>
              </div>
              <div className="text-[11px] text-[#64676E] dark:text-[#8E929B] font-mono truncate max-w-xs mt-0.5" title={rawDesc}>
                {rawDesc}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/10 text-[#64676E] dark:text-[#8E929B] font-mono text-[11px] select-none">
                <Lock className="w-3 h-3 shrink-0" strokeWidth={1.5} />
                <span className="tracking-widest">••••••••••••••••</span>
              </div>
              <span className="text-[10px] text-[#64676E] dark:text-[#8E929B] italic hidden sm:inline">
                (Masked for privacy)
              </span>
            </div>
          )}
        </td>

        <td className="py-3.5 px-4 whitespace-nowrap">
          {isVisible ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/10 text-[#16181D] dark:text-[#F4F3EF] flex items-center gap-1 w-fit">
              <Tag className="w-2.5 h-2.5 text-sky-600 dark:text-sky-300" strokeWidth={1.5} />
              {catName}
            </span>
          ) : (
            <span className="text-[#64676E]/50 dark:text-[#8E929B]/50 font-mono text-[10px] select-none">••••••</span>
          )}
        </td>

        <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
          <div className="inline-flex items-center justify-end gap-2.5">
            <span
              className={
                isTransfer
                  ? 'text-sky-600 dark:text-sky-300 font-medium'
                  : isFlagged
                  ? 'text-[#B84A52] dark:text-[#D1666E] font-semibold'
                  : 'text-[#2E8B67] dark:text-[#3FA77E] font-medium'
              }
            >
              ₹{amountNum.toFixed(2)}
            </span>
            <button
              type="button"
              onClick={() => setIsRevealed((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-sans font-semibold transition-colors cursor-pointer border ${
                isVisible
                  ? 'border-sky-600 dark:border-sky-300 bg-sky-600/10 dark:bg-sky-400/10 text-sky-600 dark:text-sky-300'
                  : 'border-[#16181D]/[0.1] dark:border-white/10 bg-[#F8FAFC] dark:bg-[#0A0B0D] text-[#16181D] dark:text-[#F4F3EF] hover:border-sky-600 dark:hover:border-sky-300'
              }`}
              title={isVisible ? 'Hide Narration & Vendor' : 'View Narration & Vendor'}
            >
              {isVisible ? (
                <>
                  <EyeOff className="w-3 h-3" strokeWidth={1.5} />
                  <span>Hide</span>
                </>
              ) : (
                <>
                  <Eye className="w-3 h-3" strokeWidth={1.5} />
                  <span>View</span>
                </>
              )}
            </button>
          </div>
        </td>

        <td className="py-3.5 px-4 text-center whitespace-nowrap font-sans">
          {isTransfer ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-sky-600/10 dark:bg-sky-400/10 text-sky-600 dark:text-sky-300 border border-sky-600/25 dark:border-sky-300/25">
              <span>Cash Transfer</span>
            </span>
          ) : isFlagged ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#B84A52]/10 text-[#B84A52] dark:text-[#D1666E] border border-[#B84A52]/25">
              <AlertTriangle className="w-3 h-3" strokeWidth={1.5} />
              Micro-Drain
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#2E8B67]/10 text-[#2E8B67] dark:text-[#3FA77E] border border-[#2E8B67]/25">
              <CheckCircle2 className="w-3 h-3" strokeWidth={1.5} />
              Standard
            </span>
          )}
        </td>
      </tr>

      <AnimatePresence>
        {isVisible && (
          <tr className="bg-sky-600/[0.03] dark:bg-sky-400/[0.03] border-b border-[#16181D]/[0.06] dark:border-white/[0.06]">
            <td colSpan={5} className="py-3 px-4">
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18 }}
                className="p-3.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-sky-600/25 dark:border-sky-300/25 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] uppercase font-mono text-sky-600 dark:text-sky-300 tracking-wider">
                      Merchant:
                    </span>
                    <span className="text-[#16181D] dark:text-[#F4F3EF] font-semibold">{merchantStr}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white dark:bg-[#121418] text-[#64676E] dark:text-[#8E929B] border border-[#16181D]/[0.08] dark:border-white/10">
                      {catName}
                    </span>
                    {item?.reference_no && (
                      <span className="text-[10px] text-[#64676E] dark:text-[#8E929B] font-mono">
                        Ref: {item.reference_no}
                      </span>
                    )}
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-[10px] uppercase font-mono text-[#64676E] dark:text-[#8E929B] tracking-wider shrink-0 mt-0.5">
                      Narration:
                    </span>
                    <p className="text-[#16181D] dark:text-[#F4F3EF] font-mono text-[11px] bg-white dark:bg-[#121418] px-2.5 py-1 rounded border border-[#16181D]/[0.08] dark:border-white/10 break-all">
                      {rawDesc || 'N/A'}
                    </p>
                  </div>
                </div>
                {isFlagged && item?.anomaly_reason && (
                  <div className="text-[11px] text-[#B84A52] dark:text-[#D1666E] bg-[#B84A52]/10 border border-[#B84A52]/20 px-3 py-2 rounded-lg max-w-sm shrink-0">
                    <span className="font-semibold block text-[10px] uppercase tracking-wide mb-0.5">
                      Micro-Spend Anomaly
                    </span>
                    <span>{item.anomaly_reason}</span>
                  </div>
                )}
              </motion.div>
            </td>
          </tr>
        )}
      </AnimatePresence>
    </>
  );
});

function TransactionLedgerTableBase({
  transactions = [],
  total = 0,
  page = 1,
  limit = 20,
  onPageChange,
  varianceOnly = false,
  onToggleVariance,
  categories = [],
  selectedCategory = null,
  onSelectCategory,
}) {
  const [globalPrivacy, setGlobalPrivacy] = useState(true);

  const items = useMemo(() => {
    return Array.isArray(transactions) ? transactions : [];
  }, [transactions]);

  const totalCount = Number(total) || 0;
  const pageLimit = Number(limit) || 20;
  const totalPages = Math.ceil(totalCount / pageLimit) || 1;
  const categoryList = Array.isArray(categories) ? categories : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="wealth-card p-6 sm:p-7"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-[10px] font-mono font-medium tracking-[0.16em] text-sky-600 dark:text-sky-300 uppercase block mb-1">
            LEDGER ENTITY MATRIX
          </span>
          <h2 className="font-editorial text-lg font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight flex items-center gap-2">
            <Database className="w-4 h-4 text-sky-600 dark:text-sky-300" strokeWidth={1.5} />
            3NF Normalized Transaction Ledger
          </h2>
          <p className="text-xs text-[#64676E] dark:text-[#8E929B] mt-1">
            Click &ldquo;View&rdquo; on any ledger line to reveal masked merchant details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setGlobalPrivacy((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 border cursor-pointer ${
              globalPrivacy
                ? 'bg-[#2E8B67]/10 text-[#2E8B67] dark:text-[#3FA77E] border-[#2E8B67]/30'
                : 'bg-[#F8FAFC] dark:bg-[#0A0B0D] text-[#64676E] dark:text-[#8E929B] border-[#16181D]/[0.1] dark:border-white/10'
            }`}
            title="Toggle privacy masking across all ledger rows"
          >
            <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Privacy Shield: {globalPrivacy ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleVariance(!varianceOnly)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 border cursor-pointer ${
              varianceOnly
                ? 'bg-[#B84A52]/10 text-[#B84A52] dark:text-[#D1666E] border-[#B84A52]/30'
                : 'bg-[#F8FAFC] dark:bg-[#0A0B0D] text-[#64676E] dark:text-[#8E929B] border-[#16181D]/[0.1] dark:border-white/10'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Anomalies Only</span>
          </button>

          <select
            value={selectedCategory || ''}
            onChange={(e) => onSelectCategory(e.target.value ? Number(e.target.value) : null)}
            className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0A0B0D] border border-[#16181D]/[0.1] dark:border-white/10 text-xs text-[#16181D] dark:text-[#F4F3EF] focus:outline-none focus:border-sky-600 dark:focus:border-sky-300 transition-colors cursor-pointer"
          >
            <option value="" className="bg-white dark:bg-[#121418]">All 3NF Categories</option>
            {categoryList.map((c) => (
              <option key={c?.id} value={c?.id} className="bg-white dark:bg-[#121418]">
                {c?.name || 'Category'}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#16181D]/[0.08] dark:border-white/10">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8FAFC] dark:bg-[#0A0B0D] text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] border-b border-[#16181D]/[0.08] dark:border-white/10">
            <tr>
              <th className="py-3 px-4 font-medium">Date</th>
              <th className="py-3 px-4 font-medium">Merchant / Narration</th>
              <th className="py-3 px-4 font-medium">Category</th>
              <th className="py-3 px-4 text-right font-medium">Amount &amp; Privacy</th>
              <th className="py-3 px-4 text-center font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#16181D]/[0.06] dark:divide-white/[0.06]">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-[#64676E] dark:text-[#8E929B] font-medium">
                  No records match the current filter.
                </td>
              </tr>
            ) : (
              items.map((t, idx) => (
                <LedgerRow key={t?.id || idx} item={t} globalPrivacy={globalPrivacy} />
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-4 text-xs text-[#64676E] dark:text-[#8E929B] font-mono tabular-nums">
        <div>
          Page <span className="text-[#16181D] dark:text-[#F4F3EF] font-semibold">{page}</span> of{' '}
          <span className="text-[#16181D] dark:text-[#F4F3EF] font-semibold">{totalPages}</span> ({totalCount} entries)
        </div>
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="p-1.5 rounded-lg border border-[#16181D]/[0.1] dark:border-white/10 bg-[#F8FAFC] dark:bg-[#0A0B0D] hover:border-sky-600 dark:hover:border-sky-300 text-[#16181D] dark:text-[#F4F3EF] disabled:opacity-30 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="p-1.5 rounded-lg border border-[#16181D]/[0.1] dark:border-white/10 bg-[#F8FAFC] dark:bg-[#0A0B0D] hover:border-sky-600 dark:hover:border-sky-300 text-[#16181D] dark:text-[#F4F3EF] disabled:opacity-30 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export const TransactionLedgerTable = React.memo(TransactionLedgerTableBase);
export default TransactionLedgerTable;
