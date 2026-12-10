import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { PieChart } from 'lucide-react';

const CustomBarTooltip = React.memo(function CustomBarTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const total = payload.find((p) => p.dataKey === 'total_spend')?.value || 0;
    const anomaly = payload.find((p) => p.dataKey === 'anomaly_spend')?.value || 0;
    const pct = total > 0 ? ((anomaly / total) * 100).toFixed(1) : 0;

    return (
      <div className="bg-white dark:bg-[#121418] border border-[#16181D]/[0.12] dark:border-white/[0.12] p-3.5 rounded-lg shadow-xl text-xs font-mono tabular-nums">
        <p className="text-[#16181D] dark:text-[#F4F3EF] font-semibold mb-2 text-[11px] uppercase tracking-wider">{label}</p>
        <div className="space-y-1.5">
          <div className="flex justify-between items-center gap-5 text-[#64676E] dark:text-[#8E929B]">
            <span className="font-sans">Category Total:</span>
            <span className="font-semibold text-[#16181D] dark:text-[#F4F3EF]">₹{total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center gap-5 text-[#B84A52] dark:text-[#D1666E]">
            <span className="font-sans text-[#64676E] dark:text-[#8E929B]">Anomaly Drain:</span>
            <span className="font-semibold">₹{anomaly.toFixed(2)}</span>
          </div>
          <div className="pt-2 border-t border-[#16181D]/[0.08] dark:border-white/[0.08] flex justify-between items-center gap-5 text-[#9E7B3B] dark:text-[#C9A86A] font-semibold">
            <span className="font-sans">Variance Ratio:</span>
            <span>{pct}%</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
});

const CategoricalBarChart = React.memo(function CategoricalBarChart({ items }) {
  if (!items || items.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-[#64676E] dark:text-[#8E929B] text-xs font-mono">
        No categorical records available yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%" debounce={50}>
      <BarChart data={items} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(142,146,155,0.14)" vertical={false} />
        <XAxis
          dataKey="category_name"
          stroke="#8E929B"
          tick={{ fontSize: 10, fill: '#8E929B', fontFamily: 'JetBrains Mono, monospace' }}
        />
        <YAxis
          stroke="#8E929B"
          tick={{ fontSize: 10, fill: '#8E929B', fontFamily: 'JetBrains Mono, monospace' }}
          tickFormatter={(val) => `₹${val}`}
        />
        <Tooltip content={<CustomBarTooltip />} />
        <Legend
          verticalAlign="top"
          align="right"
          height={32}
          iconType="circle"
          wrapperStyle={{ fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', paddingBottom: '8px' }}
        />
        <Bar dataKey="total_spend" name="Category Total" fill="#C9A86A" radius={[3, 3, 0, 0]} />
        <Bar dataKey="anomaly_spend" name="Anomaly Leak" fill="#B8545B" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
});

const HeatmapItem = React.memo(function HeatmapItem({ cat }) {
  const isHighRisk = cat.variance_percentage >= 50;
  const isModerateRisk = cat.variance_percentage > 0 && cat.variance_percentage < 50;

  return (
    <div
      className={`p-3.5 rounded-lg border transition-colors ${
        isHighRisk
          ? 'bg-[#B84A52]/5 border-[#B84A52]/25'
          : isModerateRisk
          ? 'bg-[#9E7B3B]/5 dark:bg-[#C9A86A]/5 border-[#9E7B3B]/25 dark:border-[#C9A86A]/25'
          : 'bg-[#F8F7F4] dark:bg-[#0A0B0D] border-[#16181D]/[0.08] dark:border-white/[0.08]'
      }`}
    >
      <div className="flex items-center justify-between text-xs mb-2">
        <span className="font-semibold text-[#16181D] dark:text-[#F4F3EF]">{cat.category_name}</span>
        <span
          className={`font-mono tabular-nums font-semibold px-2 py-0.5 rounded-full text-[10px] border ${
            isHighRisk
              ? 'bg-[#B84A52]/10 text-[#B84A52] dark:text-[#D1666E] border-[#B84A52]/25'
              : isModerateRisk
              ? 'bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/10 text-[#9E7B3B] dark:text-[#C9A86A] border-[#9E7B3B]/25 dark:border-[#C9A86A]/25'
              : 'bg-[#2E8B67]/10 text-[#2E8B67] dark:text-[#3FA77E] border-[#2E8B67]/25'
          }`}
        >
          {cat.variance_percentage}% LEAK
        </span>
      </div>

      <div className="w-full bg-[#16181D]/[0.08] dark:bg-white/[0.08] rounded-full h-1.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isHighRisk
              ? 'bg-[#B84A52] dark:bg-[#D1666E]'
              : isModerateRisk
              ? 'bg-[#9E7B3B] dark:bg-[#C9A86A]'
              : 'bg-[#2E8B67] dark:bg-[#3FA77E]'
          }`}
          style={{ width: `${Math.min(cat.variance_percentage, 100)}%` }}
        />
      </div>

      <div className="flex justify-between items-center text-[10px] text-[#64676E] dark:text-[#8E929B] mt-2 font-mono tabular-nums">
        <span>SPEND: ₹{(Number(cat?.total_spend) || 0).toFixed(0)}</span>
        <span className="text-[#B84A52] dark:text-[#D1666E] font-medium">
          DRAIN: ₹{(Number(cat?.anomaly_spend) || 0).toFixed(0)}
        </span>
      </div>
    </div>
  );
});

function CategoricalVariancePanelBase({ data }) {
  const items = useMemo(() => {
    return data?.items || [];
  }, [data]);

  const dominantCategory = data?.dominant_category;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.12 }}
      className="wealth-card p-6 sm:p-7 flex flex-col h-full"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <span className="text-[10px] font-mono font-medium tracking-[0.16em] text-[#9E7B3B] dark:text-[#C9A86A] uppercase block mb-1">
            CATEGORICAL RISK MATRIX
          </span>
          <h2 className="font-editorial text-lg font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight flex items-center gap-2">
            <PieChart className="w-4 h-4 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
            Categorical Variance &amp; Distribution
          </h2>
          <p className="text-xs text-[#64676E] dark:text-[#8E929B] mt-1">
            Normalized ledger allocation and non-essential anomaly leakage.
          </p>
        </div>

        {dominantCategory && (
          <div className="px-3 py-1.5 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/[0.08] text-right shrink-0">
            <span className="text-[9px] uppercase font-mono text-[#64676E] dark:text-[#8E929B] block tracking-wider">DOMINANT EXPENSE</span>
            <span className="text-xs font-semibold text-[#9E7B3B] dark:text-[#C9A86A] font-mono">
              {dominantCategory}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 items-stretch">
        <div className="w-full min-h-[220px] sm:min-h-[250px] flex flex-col">
          <CategoricalBarChart items={items} />
        </div>

        <div className="flex flex-col justify-between space-y-2.5 overflow-y-auto max-h-[300px] pr-1">
          {items.slice(0, 4).map((cat) => (
            <HeatmapItem key={cat.category_id} cat={cat} />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export const CategoricalVariancePanel = React.memo(CategoricalVariancePanelBase);
export default CategoricalVariancePanel;
