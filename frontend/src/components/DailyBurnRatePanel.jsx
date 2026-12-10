import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import CountUp from './CountUp';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { TrendingUp, AlertCircle, Calendar } from 'lucide-react';

const CustomTooltip = React.memo(function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const normal = payload[0]?.value || 0;
    const anomaly = payload[1]?.value || 0;
    const total = normal + anomaly;
    return (
      <div className="bg-white dark:bg-[#121418] border border-[#16181D]/[0.12] dark:border-white/[0.12] p-3.5 rounded-lg shadow-xl text-xs font-mono tabular-nums">
        <p className="text-[#64676E] dark:text-[#8E929B] font-medium mb-2.5 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
          <Calendar className="w-3.5 h-3.5 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
          <span>{label}</span>
        </p>
        <div className="space-y-1.5">
          <div className="flex justify-between items-center gap-6 text-[#64676E] dark:text-[#8E929B]">
            <span className="font-sans">Standard Spend:</span>
            <span className="font-semibold text-[#16181D] dark:text-[#F4F3EF]">₹{normal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center gap-6 text-[#B84A52] dark:text-[#D1666E]">
            <span className="font-sans text-[#64676E] dark:text-[#8E929B]">Anomaly Drain:</span>
            <span className="font-semibold">₹{anomaly.toFixed(2)}</span>
          </div>
          <div className="pt-2 border-t border-[#16181D]/[0.08] dark:border-white/[0.08] flex justify-between items-center gap-6 font-semibold">
            <span className="font-sans text-[#16181D] dark:text-[#F4F3EF]">Daily Total:</span>
            <span className="text-[#9E7B3B] dark:text-[#C9A86A]">₹{total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
});

const DailyBurnChart = React.memo(function DailyBurnChart({ chartData }) {
  if (!chartData || chartData.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-[#64676E] dark:text-[#8E929B] py-12">
        <AlertCircle className="w-7 h-7 mb-2 opacity-40" strokeWidth={1.5} />
        <p className="text-xs uppercase font-mono tracking-wider font-medium">No Statement Transactions Loaded</p>
        <p className="text-xs opacity-75 mt-1">Upload a CSV statement to render burn rate analytics.</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%" debounce={50}>
      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
        <defs>
          {/* Champagne Gold Gradient for Standard Spend */}
          <linearGradient id="wealthGoldGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#C9A86A" stopOpacity={0.28} />
            <stop offset="95%" stopColor="#C9A86A" stopOpacity={0.0} />
          </linearGradient>
          {/* Muted Bordeaux Crimson Gradient for Anomaly Drain */}
          <linearGradient id="wealthCrimsonGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#B8545B" stopOpacity={0.28} />
            <stop offset="95%" stopColor="#B8545B" stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(142,146,155,0.14)" vertical={false} />
        <XAxis
          dataKey="date"
          stroke="#8E929B"
          tick={{ fontSize: 10, fill: '#8E929B', fontFamily: 'JetBrains Mono, monospace' }}
          tickFormatter={(val) => val.slice(5)}
        />
        <YAxis
          stroke="#8E929B"
          tick={{ fontSize: 10, fill: '#8E929B', fontFamily: 'JetBrains Mono, monospace' }}
          tickFormatter={(val) => `₹${val}`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          verticalAlign="top"
          align="right"
          height={32}
          iconType="circle"
          wrapperStyle={{ fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', paddingBottom: '8px' }}
        />
        <Area
          type="monotone"
          dataKey="normal_spend"
          name="Standard Capital"
          stroke="#C9A86A"
          strokeWidth={1.75}
          fillOpacity={1}
          fill="url(#wealthGoldGrad)"
          stackId="1"
        />
        <Area
          type="monotone"
          dataKey="anomaly_spend"
          name="Anomaly Drain"
          stroke="#B8545B"
          strokeWidth={1.75}
          fillOpacity={1}
          fill="url(#wealthCrimsonGrad)"
          stackId="1"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
});

function DailyBurnRatePanelBase({ data, averageBurn, highestSpendDay }) {
  const chartData = useMemo(() => {
    return data?.items || [];
  }, [data]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.08 }}
      className="wealth-card p-6 sm:p-7 flex flex-col h-full"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <span className="text-[10px] font-mono font-medium tracking-[0.16em] text-[#9E7B3B] dark:text-[#C9A86A] uppercase block mb-1">
            CAPITAL BURN DYNAMICS
          </span>
          <h2 className="font-editorial text-lg font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
            Daily Burn Rate Trajectory
          </h2>
          <p className="text-xs text-[#64676E] dark:text-[#8E929B] mt-1">
            Time-series distribution comparing standard expenditure against micro-spend anomalies.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="px-3 py-1.5 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/[0.08] text-right">
            <span className="text-[9px] uppercase font-mono text-[#64676E] dark:text-[#8E929B] block tracking-wider">MEAN VELOCITY</span>
            <span className="text-xs font-semibold text-[#9E7B3B] dark:text-[#C9A86A] font-mono tabular-nums">
              ₹<CountUp end={Number(averageBurn) || 0} decimals={2} duration={1.3} preserveValue />/DAY
            </span>
          </div>
          {highestSpendDay && (
            <div className="px-3 py-1.5 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/[0.08] text-right hidden md:block">
              <span className="text-[9px] uppercase font-mono text-[#64676E] dark:text-[#8E929B] block tracking-wider">PEAK SPIKE</span>
              <span className="text-xs font-semibold text-[#16181D] dark:text-[#F4F3EF] font-mono tabular-nums">
                {highestSpendDay}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 w-full min-h-[260px] sm:min-h-[300px]">
        <DailyBurnChart chartData={chartData} />
      </div>
    </motion.div>
  );
}

export const DailyBurnRatePanel = React.memo(DailyBurnRatePanelBase);
export default DailyBurnRatePanel;
