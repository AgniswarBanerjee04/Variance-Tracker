import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from './CountUp';
import { AlertTriangle, Search, Filter, Calendar, Tag, Info, Eye, EyeOff, Lock } from 'lucide-react';

const AnomalyRow = React.memo(function AnomalyRow({ item, index }) {
  const [isRevealed, setIsRevealed] = useState(false);
  const amountNum = Number(item?.amount || 0);
  const dateStr = item?.date ? String(item.date).slice(0, 10) : 'N/A';
  const merchantStr = item?.clean_merchant || 'Micro-Transaction';
  const catStr = item?.category || 'Discretionary';
  const reasonStr = item?.reason || item?.anomaly_reason || 'Recurring micro-spend leak under ₹500';

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.2) }}
      className="p-4 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] hover:bg-[#F2EFE9] dark:hover:bg-white/[0.03] transition-colors border border-[#16181D]/[0.08] dark:border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div className="p-2 rounded-lg bg-[#B84A52]/10 text-[#B84A52] dark:text-[#D1666E] border border-[#B84A52]/20 shrink-0 mt-0.5 sm:mt-0">
          <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            {isRevealed ? (
              <span className="font-semibold text-[#16181D] dark:text-[#F4F3EF] text-xs truncate">
                {merchantStr}
              </span>
            ) : (
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-white dark:bg-[#121418] border border-[#16181D]/[0.08] dark:border-white/[0.08] text-[#64676E] dark:text-[#8E929B] font-mono text-[11px] select-none">
                <Lock className="w-2.5 h-2.5" strokeWidth={1.5} />
                <span>••••••••••</span>
              </div>
            )}
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white dark:bg-[#121418] text-[#64676E] dark:text-[#8E929B] border border-[#16181D]/[0.08] dark:border-white/[0.08] flex items-center gap-1">
              <Tag className="w-2.5 h-2.5 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
              {catStr}
            </span>
            <span className="text-[10px] text-[#64676E] dark:text-[#8E929B] flex items-center gap-1 font-mono tabular-nums">
              <Calendar className="w-2.5 h-2.5" strokeWidth={1.5} />
              {dateStr}
            </span>
          </div>
          {isRevealed ? (
            <p className="text-[11px] text-[#64676E] dark:text-[#8E929B] font-mono truncate mt-1">
              {item?.raw_description || ''}
            </p>
          ) : (
            <p className="text-[10px] text-[#64676E] dark:text-[#8E929B] italic mt-1">
              Vendor and narration masked by privacy shield
            </p>
          )}
          <p className="text-[11px] text-[#B84A52] dark:text-[#D1666E] font-medium mt-1 flex items-center gap-1">
            <Info className="w-3 h-3 shrink-0" strokeWidth={1.5} />
            <span>{reasonStr}</span>
          </p>
        </div>
      </div>

      <div className="text-right shrink-0 self-end sm:self-auto font-mono tabular-nums flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold text-[#B84A52] dark:text-[#D1666E]">
            -₹{amountNum.toFixed(2)}
          </span>
          <button
            type="button"
            onClick={() => setIsRevealed((prev) => !prev)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-sans font-semibold border transition-colors cursor-pointer ${
              isRevealed
                ? 'border-[#9E7B3B] dark:border-[#C9A86A] bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/10 text-[#9E7B3B] dark:text-[#C9A86A]'
                : 'border-[#16181D]/[0.1] dark:border-white/[0.1] bg-white dark:bg-[#121418] text-[#16181D] dark:text-[#F4F3EF] hover:border-[#9E7B3B] dark:hover:border-[#C9A86A]'
            }`}
            title={isRevealed ? 'Hide vendor' : 'View vendor'}
          >
            {isRevealed ? <EyeOff className="w-3 h-3" strokeWidth={1.5} /> : <Eye className="w-3 h-3" strokeWidth={1.5} />}
            <span>{isRevealed ? 'Hide' : 'View'}</span>
          </button>
        </div>
        <span className="text-[10px] text-[#64676E] dark:text-[#8E929B] font-sans">
          Micro-Spend Drain
        </span>
      </div>
    </motion.div>
  );
});

function AnomalyListPanelBase({ anomaliesData }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const items = anomaliesData?.items || [];
  const totalAnomalies = Number(anomaliesData?.total_anomalies) || 0;
  const totalDrain = Number(anomaliesData?.total_anomaly_drain) || 0;

  const filteredItems = useMemo(() => {
    const lowerSearch = searchTerm.toLowerCase();
    return items.filter((item) => {
      const matchesSearch =
        (item?.clean_merchant || '').toLowerCase().includes(lowerSearch) ||
        (item?.raw_description || '').toLowerCase().includes(lowerSearch) ||
        (item?.reason || item?.anomaly_reason || '').toLowerCase().includes(lowerSearch);
      const matchesCategory =
        selectedCategory === 'ALL' || item?.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [items, searchTerm, selectedCategory]);

  const categories = useMemo(() => {
    return [
      'ALL',
      ...Array.from(new Set(items.map((i) => i?.category).filter(Boolean))),
    ];
  }, [items]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.16 }}
      className="wealth-card p-6 sm:p-7 flex flex-col h-full"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <span className="text-[10px] font-mono font-medium tracking-[0.16em] text-[#9E7B3B] dark:text-[#C9A86A] uppercase block mb-1">
            ANOMALY DETECTION FEED
          </span>
          <div className="flex items-center space-x-2.5 flex-wrap">
            <h2 className="font-editorial text-lg font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#B84A52] dark:text-[#D1666E]" strokeWidth={1.5} />
              Identified Micro-Expenditure Anomalies
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#B84A52]/10 text-[#B84A52] dark:text-[#D1666E] border border-[#B84A52]/25">
              <CountUp end={totalAnomalies} duration={1.1} preserveValue /> FLAGGED
            </span>
          </div>
          <p className="text-xs text-[#64676E] dark:text-[#8E929B] mt-1">
            Micro-spends (&le; ₹500) isolated as recurring discretionary cash drains.
          </p>
        </div>

        <div className="px-3.5 py-2 rounded-lg bg-[#B84A52]/10 border border-[#B84A52]/25 text-right self-start sm:self-auto shrink-0">
          <span className="text-[9px] uppercase font-mono text-[#B84A52] dark:text-[#D1666E] block tracking-wider">TOTAL LEAKAGE</span>
          <span className="text-sm font-semibold text-[#B84A52] dark:text-[#D1666E] font-mono tabular-nums flex items-baseline justify-end">
            <span>₹</span>
            <CountUp end={totalDrain} decimals={2} duration={1.3} separator="," preserveValue />
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[#64676E] dark:text-[#8E929B] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Search merchant, raw description, or reason..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.1] dark:border-white/[0.08] text-xs text-[#16181D] dark:text-[#F4F3EF] placeholder-[#64676E]/70 dark:placeholder-[#8E929B]/70 focus:outline-none focus:border-[#9E7B3B] dark:focus:border-[#C9A86A] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-[#64676E] dark:text-[#8E929B]" strokeWidth={1.5} />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="py-2 px-3 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.1] dark:border-white/[0.08] text-xs text-[#16181D] dark:text-[#F4F3EF] focus:outline-none focus:border-[#9E7B3B] dark:focus:border-[#C9A86A] transition-colors cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat} className="bg-white dark:bg-[#121418]">
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2.5 overflow-y-auto max-h-[380px] pr-1">
        {filteredItems.length === 0 ? (
          <div className="py-12 text-center text-[#64676E] dark:text-[#8E929B] text-xs">
            No micro-spend anomalies detected matching criteria.
          </div>
        ) : (
          <AnimatePresence>
            {filteredItems.map((item, idx) => (
              <AnomalyRow key={item?.id || idx} item={item} index={idx} />
            ))}
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
}

export const AnomalyListPanel = React.memo(AnomalyListPanelBase);
export default AnomalyListPanel;
