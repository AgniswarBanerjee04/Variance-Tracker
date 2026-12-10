import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Play, AlertTriangle, X, Loader2, Tag } from 'lucide-react';
import { api } from '../services/api';

const PRESET_UPI_STRINGS = [
  { str: 'UPI/PAYTM*QR_CHAI_TAPRI/SBI', amt: 40.0, label: 'Chai Tapri (₹40)' },
  { str: 'UPI/PAYTM*QR_CIGARETTE_SHOP/HDFC', amt: 90.0, label: 'Kiosk Spend (₹90)' },
  { str: 'UPI/SWIGGY_INSTAMART/ICICI', amt: 145.0, label: 'Swiggy Instamart (₹145)' },
  { str: 'UPI/NETFLIX_SUBSCRIPTION/AXIS', amt: 199.0, label: 'Netflix (₹199)' },
  { str: 'UPI/RENT_PAYMENT_OCT/HDFC_BANK', amt: 12000.0, label: 'Rent Payment (₹12,000)' },
  { str: 'NEFT/ELECTRICITY_BILL_WBSEDCL/SBI', amt: 1450.0, label: 'Electricity Utility (₹1,450)' },
];

function NLPSandboxModalBase({ isOpen, onClose }) {
  const [rawString, setRawString] = useState('UPI/PAYTM*QR_CHAI_TAPRI/SBI');
  const [amount, setAmount] = useState('40.0');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleRunAnalysis = async () => {
    if (!rawString.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.parseRawUPI(rawString, amount);
      setResult(res);
    } catch (err) {
      setError(err.message || 'Error executing NLP parser.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPreset = (preset) => {
    setRawString(preset.str);
    setAmount(preset.amt.toString());
    setResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 10 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-2xl p-7 obsidian-card relative overflow-hidden"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>

        <div className="mb-5 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/10 border border-[#9E7B3B]/25 dark:border-[#C9A86A]/25 text-[#9E7B3B] dark:text-[#C9A86A]">
            <Cpu className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="font-editorial text-lg font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight">
              UPI Merchant NLP &amp; Anomaly Sandbox
            </h3>
            <p className="text-xs text-[#64676E] dark:text-[#8E929B] mt-0.5">
              Simulate raw Indian UPI descriptors through deterministic token normalization &amp; anomaly heuristics.
            </p>
          </div>
        </div>

        <div className="mb-4">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] block mb-2">
            Test Presets
          </span>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_UPI_STRINGS.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSelectPreset(p)}
                className="px-2.5 py-1 text-[11px] font-medium rounded-md bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.1] dark:border-white/[0.1] hover:border-[#9E7B3B] dark:hover:border-[#C9A86A] text-[#16181D] dark:text-[#F4F3EF] transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3.5 mb-5">
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-1">
              Raw Descriptor String
            </label>
            <input
              type="text"
              value={rawString}
              onChange={(e) => setRawString(e.target.value)}
              placeholder="e.g. UPI/40123/PAYTM*QR_Chai/SBI"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.12] dark:border-white/[0.1] text-[#16181D] dark:text-[#F4F3EF] font-mono text-xs focus:outline-none focus:border-[#9E7B3B] dark:focus:border-[#C9A86A] transition-colors"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-1">
              Transaction Amount (₹)
            </label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="40.0"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.12] dark:border-white/[0.1] text-[#16181D] dark:text-[#F4F3EF] font-mono tabular-nums text-xs focus:outline-none focus:border-[#9E7B3B] dark:focus:border-[#C9A86A] transition-colors"
            />
          </div>
        </div>

        <div className="flex justify-end mb-5">
          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold rounded-lg text-white dark:text-[#0A0B0D] bg-[#9E7B3B] hover:bg-[#8A6A30] dark:bg-[#C9A86A] dark:hover:bg-[#D6B87E] transition-colors flex items-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                <span>Evaluating...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Evaluate Heuristic Model</span>
              </>
            )}
          </button>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`p-4 rounded-lg border ${
                result.variance_flag
                  ? 'bg-[#B84A52]/10 border-[#B84A52]/25'
                  : 'bg-[#2E8B67]/10 border-[#2E8B67]/25'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#16181D] dark:text-[#F4F3EF] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
                  Classification Output
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
                    result.variance_flag
                      ? 'bg-[#B84A52]/15 text-[#B84A52] dark:text-[#D1666E] border-[#B84A52]/25'
                      : 'bg-[#2E8B67]/15 text-[#2E8B67] dark:text-[#3FA77E] border-[#2E8B67]/25'
                  }`}
                >
                  {result.variance_flag ? 'Micro-Anomaly Drain' : 'Standard Spend'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div>
                  <span className="text-[#64676E] dark:text-[#8E929B] block text-[10px] uppercase font-sans">Clean Merchant:</span>
                  <span className="text-[#16181D] dark:text-[#F4F3EF] font-semibold">{result.clean_merchant}</span>
                </div>
                <div>
                  <span className="text-[#64676E] dark:text-[#8E929B] block text-[10px] uppercase font-sans">Category:</span>
                  <span className="text-[#16181D] dark:text-[#F4F3EF] font-semibold">{result.category || result.category_name}</span>
                </div>
              </div>

              {(result.reason || result.anomaly_reason) && (
                <div className="mt-3 pt-2.5 border-t border-[#16181D]/[0.08] dark:border-white/[0.08] text-xs text-[#64676E] dark:text-[#8E929B] font-sans">
                  <strong className="text-[#16181D] dark:text-[#F4F3EF]">Rationale:</strong> {result.reason || result.anomaly_reason}
                </div>
              )}
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3 rounded-lg bg-[#B84A52]/10 border border-[#B84A52]/25 text-[#B84A52] dark:text-[#D1666E] text-xs flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export const NLPSandboxModal = React.memo(NLPSandboxModalBase);
export default NLPSandboxModal;
