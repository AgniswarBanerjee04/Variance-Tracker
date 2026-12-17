import React from 'react';
import { motion } from 'framer-motion';
import CountUp from './CountUp';
import { IndianRupee, Flame, AlertTriangle, Layers, TrendingDown } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

const MetricCardItem = React.memo(function MetricCardItem({
  title,
  icon: Icon,
  iconColorClass,
  iconBgClass,
  value,
  prefix = '₹',
  suffix = null,
  badge = null,
  subtitle,
  decimals = 2,
}) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -2, transition: { duration: 0.18 } }}
      className="wealth-card p-6 relative overflow-hidden"
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] font-mono font-medium tracking-[0.16em] text-[#64676E] dark:text-[#8E929B] uppercase">
          {title}
        </span>
        <div className={`p-2 rounded-lg ${iconBgClass} ${iconColorClass}`}>
          <Icon className="w-4 h-4" strokeWidth={1.5} />
        </div>
      </div>

      <div className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#16181D] dark:text-[#F4F3EF] flex items-baseline flex-wrap gap-1.5 font-mono tabular-nums">
        {prefix && <span className={`${iconColorClass} font-normal`}>{prefix}</span>}
        <CountUp
          start={0}
          end={value}
          duration={1.3}
          decimals={decimals}
          separator=","
          preserveValue
        />
        {suffix}
        {badge}
      </div>

      <div className="text-[11px] font-medium text-[#64676E] dark:text-[#8E929B] mt-3 flex items-center gap-1.5">
        {subtitle}
      </div>
    </motion.div>
  );
});

function MetricCardsBase({ metrics }) {
  const totalSpend = Number(metrics?.total_expenditure) || 0;
  const anomalyDrain = Number(metrics?.total_anomaly_drain) || 0;
  const anomaliesFlagged = Number(metrics?.total_anomalies_flagged) || 0;
  const totalTxns = Number(metrics?.total_transactions) || 0;
  const transfersCount = Number(metrics?.cash_transfers_count) || 0;
  const burnRate = Number(metrics?.average_burn_rate) || 0;
  const drainRatio = Number(metrics?.anomaly_drain_ratio) || 0;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 transform-gpu"
    >
      {/* 1. Digital / UPI Spend (excludes Cash Transfers) */}
      <MetricCardItem
        title="DIGITAL / UPI SPEND"
        icon={IndianRupee}
        iconColorClass="text-sky-600 dark:text-sky-300"
        iconBgClass="bg-sky-600/10 dark:bg-sky-400/10 border border-sky-600/20 dark:border-sky-400/20"
        value={totalSpend}
        subtitle={
          <>
            <span className="text-[#2E8B67] dark:text-[#3FA77E] font-mono font-medium">
              {transfersCount > 0 ? `${transfersCount} ATM EXCLUDED` : '100% INGESTED'}
            </span>
            <span>&bull; Normalized 3NF</span>
          </>
        }
      />

      {/* 2. Anomaly Capital Drain */}
      <MetricCardItem
        title="ANOMALY CAPITAL DRAIN"
        icon={AlertTriangle}
        iconColorClass="text-[#B84A52] dark:text-[#D1666E]"
        iconBgClass="bg-[#B84A52]/10 border border-[#B84A52]/20"
        value={anomalyDrain}
        badge={
          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#B84A52]/10 text-[#B84A52] dark:text-[#D1666E] border border-[#B84A52]/25 ml-1">
            <CountUp start={0} end={drainRatio} duration={1.1} decimals={1} />%
          </span>
        }
        subtitle={
          <span className="flex items-center gap-1 font-mono text-[11px]">
            <TrendingDown className="w-3.5 h-3.5 text-[#B84A52] dark:text-[#D1666E]" strokeWidth={1.5} />
            <span>Micro-spends &le; ₹500</span>
          </span>
        }
      />

      {/* 3. Daily Burn Rate */}
      <MetricCardItem
        title="DAILY CAPITAL BURN"
        icon={Flame}
        iconColorClass="text-sky-600 dark:text-sky-300"
        iconBgClass="bg-sky-600/10 dark:bg-sky-400/10 border border-sky-600/20 dark:border-sky-400/20"
        value={burnRate}
        suffix={<span className="text-xs text-[#64676E] dark:text-[#8E929B] font-mono ml-0.5">/ DAY</span>}
        subtitle="Mean daily expenditure velocity"
      />

      {/* 4. Flagged Transactions */}
      <MetricCardItem
        title="FLAGGED TRANSACTIONS"
        icon={Layers}
        iconColorClass="text-[#2E8B67] dark:text-[#3FA77E]"
        iconBgClass="bg-[#2E8B67]/10 border border-[#2E8B67]/20"
        value={anomaliesFlagged}
        decimals={0}
        prefix={null}
        suffix={
          <span className="text-xs font-mono text-[#64676E] dark:text-[#8E929B] ml-1">
            / <CountUp start={0} end={totalTxns} duration={1.3} /> TXNS
          </span>
        }
        subtitle="Isolated by NLP Heuristic Engine"
      />
    </motion.div>
  );
}

export const MetricCards = React.memo(MetricCardsBase);
export default MetricCards;
