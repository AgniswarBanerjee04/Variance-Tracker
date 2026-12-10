import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, ArrowRight, Check } from 'lucide-react';
import { api } from '../services/api';

/**
 * Mandatory Onboarding Limit Setter Component (Private Wealth Aesthetic).
 */
export default function OnboardingLimitModal({ onComplete, initialUser }) {
  const [limitInput, setLimitInput] = useState('2000');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const PRESETS = [1000, 2000, 3000, 5000, 10000];

  const handleSubmit = (e) => {
    e?.preventDefault();
    const parsed = parseFloat(limitInput);
    if (isNaN(parsed) || parsed <= 0) {
      setError('Please enter a valid positive numerical limit in ₹.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const savedVal = api.setMiscSpendLimit(parsed, initialUser);
      setTimeout(() => {
        if (onComplete) {
          onComplete(savedVal);
        }
      }, 250);
    } catch {
      setError('Failed to persist limit. Please try again.');
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F8F7F4] dark:bg-[#0A0B0D] flex items-center justify-center p-4 transition-colors">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg p-8 sm:p-10 obsidian-card relative overflow-hidden"
      >
        <div className="mb-6">
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-[0.16em] bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/10 text-[#9E7B3B] dark:text-[#C9A86A] border border-[#9E7B3B]/30 dark:border-[#C9A86A]/30 mb-3">
            Mandatory Setup &bull; Guardrail Calibration
          </span>

          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight">
            Welcome to Variance Tracker
          </h2>
          <p className="text-xs sm:text-sm text-[#64676E] dark:text-[#8E929B] mt-2 leading-relaxed">
            Before entering your workspace, establish your monthly ceiling for miscellaneous and discretionary expenditures.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/[0.08] mb-6 space-y-1.5 text-xs">
          <div className="flex items-center gap-2 text-[#9E7B3B] dark:text-[#C9A86A] font-medium">
            <ShieldAlert className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span>Why this guardrail matters</span>
          </div>
          <p className="text-[#64676E] dark:text-[#8E929B] leading-relaxed">
            Both bank CSV micro-anomalies and Weekly Cash Notepad entries are evaluated against this benchmark. Automated breach alerts trigger when exceeded.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[10px] font-mono font-medium text-[#64676E] dark:text-[#8E929B] mb-1.5 uppercase tracking-wider">
              Monthly Miscellaneous Spend Limit (₹)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#64676E] dark:text-[#8E929B] text-base font-mono">
                ₹
              </span>
              <input
                type="number"
                step="50"
                min="100"
                required
                value={limitInput}
                onChange={(e) => {
                  setLimitInput(e.target.value);
                  setError(null);
                }}
                className="w-full pl-9 pr-4 py-3 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.12] dark:border-white/[0.1] text-[#16181D] dark:text-[#F4F3EF] font-mono tabular-nums text-base font-semibold focus:outline-none focus:border-[#9E7B3B] dark:focus:border-[#C9A86A] transition-colors"
                placeholder="2000"
                autoFocus
              />
            </div>
            {error && <p className="text-xs text-[#B84A52] dark:text-[#D1666E] mt-1.5">{error}</p>}
          </div>

          <div>
            <span className="block text-[11px] text-[#64676E] dark:text-[#8E929B] mb-2">
              Recommended Benchmarks:
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setLimitInput(String(p));
                    setError(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums border transition-colors cursor-pointer ${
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

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 px-5 text-xs font-semibold rounded-lg text-white dark:text-[#0A0B0D] bg-[#9E7B3B] hover:bg-[#8A6A30] dark:bg-[#C9A86A] dark:hover:bg-[#D6B87E] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={1.5} />
                  <span>Initializing Workspace...</span>
                </>
              ) : (
                <>
                  <span>Save Guardrail &amp; Continue</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
