import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { SlidersHorizontal, X, Check } from 'lucide-react';
import { api } from '../services/api';

export default function BudgetLimitModal({
  isOpen,
  onClose,
  currentLimit = 2000,
  onLimitSaved,
  currentUser,
}) {
  const [limitInput, setLimitInput] = useState(String(currentLimit));
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLimitInput(String(currentLimit));
    setSavedSuccess(false);
    setError(null);
  }, [currentLimit, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e?.preventDefault();
    const parsed = parseFloat(limitInput);
    if (isNaN(parsed) || parsed <= 0) {
      setError('Please enter a valid positive numerical limit in ₹.');
      return;
    }

    const savedVal = api.setMiscSpendLimit(parsed, currentUser);
    setSavedSuccess(true);
    setError(null);
    if (onLimitSaved) {
      onLimitSaved(savedVal);
    }
    setTimeout(() => {
      onClose();
    }, 350);
  };

  const PRESETS = [1000, 2000, 3000, 5000, 10000];

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md p-6 sm:p-7 obsidian-card relative overflow-hidden"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/10 border border-[#9E7B3B]/25 dark:border-[#C9A86A]/25 flex items-center justify-center text-[#9E7B3B] dark:text-[#C9A86A] shrink-0">
            <SlidersHorizontal className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="font-editorial text-lg font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight">
              Monthly Spending Guardrail
            </h3>
            <p className="text-xs text-[#64676E] dark:text-[#8E929B] mt-0.5">
              Sets the threshold across combined CSV anomalies &amp; cash entries.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-[10px] font-mono font-medium text-[#64676E] dark:text-[#8E929B] mb-1.5 uppercase tracking-wider">
              Maximum Monthly Limit (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64676E] dark:text-[#8E929B] text-sm font-mono">
                ₹
              </span>
              <input
                type="number"
                step="50"
                min="100"
                value={limitInput}
                onChange={(e) => {
                  setLimitInput(e.target.value);
                  setError(null);
                }}
                className="w-full pl-8 pr-4 py-2.5 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.12] dark:border-white/[0.1] text-[#16181D] dark:text-[#F4F3EF] font-mono tabular-nums text-sm focus:outline-none focus:border-[#9E7B3B] dark:focus:border-[#C9A86A] transition-colors"
                placeholder="2000"
                autoFocus
              />
            </div>
            {error && <p className="text-xs text-[#B84A52] dark:text-[#D1666E] mt-1">{error}</p>}
          </div>

          <div>
            <span className="block text-[11px] text-[#64676E] dark:text-[#8E929B] mb-1.5">
              Quick Presets:
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setLimitInput(String(p))}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono tabular-nums border transition-colors cursor-pointer ${
                    Number(limitInput) === p
                      ? 'border-[#9E7B3B] dark:border-[#C9A86A] bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/10 text-[#9E7B3B] dark:text-[#C9A86A] font-semibold'
                      : 'border-[#16181D]/[0.1] dark:border-white/[0.08] text-[#64676E] dark:text-[#8E929B] hover:border-[#16181D]/20 dark:hover:border-white/20'
                  }`}
                >
                  ₹{p.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold rounded-lg text-white dark:text-[#0A0B0D] bg-[#9E7B3B] hover:bg-[#8A6A30] dark:bg-[#C9A86A] dark:hover:bg-[#D6B87E] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Saved</span>
                </>
              ) : (
                <span>Save Guardrail</span>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
