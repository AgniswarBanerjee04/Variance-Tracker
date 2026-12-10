import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Calendar,
  SlidersHorizontal,
  Sun,
  Moon,
  Check,
  LogOut,
  Cpu,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../services/api';

/**
 * Dedicated Profile & Guardrail Settings Page.
 * Displays member identity monogram, full credentials, registration date,
 * and distraction-free controls for Monthly Miscellaneous Limit & Theme Appearance.
 */
export default function ProfileView({
  currentUser,
  miscLimit,
  onLimitSaved,
  theme,
  onSetTheme,
  onOpenSandbox,
  onLogout,
}) {
  const [limitInput, setLimitInput] = useState(String(miscLimit || 2000));
  const [error, setError] = useState(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setLimitInput(String(miscLimit || 2000));
  }, [miscLimit]);

  const username = currentUser?.email
    ? currentUser.email.split('@')[0]
    : (currentUser?.name || 'Guest User');

  const fullName = currentUser?.name || currentUser?.full_name || username;
  const email = currentUser?.email || 'guest@example.com';
  const createdRaw = currentUser?.createdAt || currentUser?.created_at;
  const memberSince = createdRaw
    ? new Date(createdRaw).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Active Session';

  const PRESETS = [1000, 2000, 3000, 5000, 10000];

  const handleSaveLimit = (e) => {
    e.preventDefault();
    const parsed = parseFloat(limitInput);
    if (isNaN(parsed) || parsed <= 0) {
      setError('Please enter a valid positive numerical limit in ₹.');
      return;
    }

    setError(null);
    const savedVal = api.setMiscSpendLimit(parsed, currentUser);
    if (onLimitSaved) {
      onLimitSaved(savedVal);
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-4xl mx-auto space-y-8"
    >
      {/* Page Title */}
      <div className="pb-5 border-b border-[#16181D]/[0.08] dark:border-white/[0.08]">
        <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#9E7B3B] dark:text-[#C9A86A] font-medium mb-1.5">
          MEMBER ACCOUNT &amp; GUARDRAILS
        </p>
        <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#16181D] dark:text-[#F4F3EF]">
          Profile &amp; Preferences
        </h1>
        <p className="text-xs sm:text-sm text-[#64676E] dark:text-[#8E929B] mt-1.5">
          Manage your account credentials, monthly discretionary spending ceiling, and terminal appearance.
        </p>
      </div>

      {/* Member Identity Card */}
      <div className="wealth-card p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {/* Avatar Monogram */}
            <div className="w-16 h-16 rounded-full bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/10 border border-[#9E7B3B]/40 dark:border-[#C9A86A]/40 flex items-center justify-center font-editorial text-2xl font-semibold text-[#9E7B3B] dark:text-[#C9A86A] shrink-0">
              {username.charAt(0).toUpperCase()}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="font-editorial text-xl font-semibold text-[#16181D] dark:text-[#F4F3EF]">
                  {fullName}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-[#2E8B67]/10 text-[#2E8B67] dark:text-[#3FA77E] border border-[#2E8B67]/25 inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" strokeWidth={1.5} />
                  Verified Member
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#64676E] dark:text-[#8E929B] pt-1">
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <User className="w-3.5 h-3.5 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
                  @{username}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
                  {email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
                  Joined {memberSince}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2 rounded-lg text-xs font-medium text-[#B84A52] dark:text-[#D1666E] border border-[#B84A52]/25 dark:border-[#D1666E]/25 hover:bg-[#B84A52]/10 transition-colors inline-flex items-center gap-2 self-start sm:self-center cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Settings Grid: Limit Configuration + Appearance */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Monthly Miscellaneous Limit Card */}
        <form onSubmit={handleSaveLimit} className="md:col-span-7 wealth-card p-6 sm:p-7 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#64676E] dark:text-[#8E929B] block mb-1">
                SPENDING GUARDRAIL
              </span>
              <h3 className="font-editorial text-lg font-semibold text-[#16181D] dark:text-[#F4F3EF] flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
                Monthly Miscellaneous Limit
              </h3>
            </div>
            <span className="text-xs font-mono tabular-nums font-semibold text-[#9E7B3B] dark:text-[#C9A86A]">
              ₹{Number(miscLimit || 2000).toLocaleString('en-IN')}
            </span>
          </div>

          <p className="text-xs text-[#64676E] dark:text-[#8E929B] leading-relaxed">
            Applies across combined online CSV micro-anomalies and Weekly Cash Notepad entries. Breach alerts trigger immediately when exceeded.
          </p>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-1.5">
              Threshold Amount (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64676E] dark:text-[#8E929B] text-sm font-mono">
                ₹
              </span>
              <input
                type="number"
                min="100"
                step="50"
                value={limitInput}
                onChange={(e) => {
                  setLimitInput(e.target.value);
                  setError(null);
                }}
                className="w-full pl-8 pr-4 py-2.5 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.12] dark:border-white/[0.1] text-[#16181D] dark:text-[#F4F3EF] font-mono tabular-nums text-sm focus:outline-none focus:border-[#9E7B3B] dark:focus:border-[#C9A86A] transition-colors"
              />
            </div>
            {error && <p className="text-xs text-[#B84A52] dark:text-[#D1666E] mt-1.5">{error}</p>}
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setLimitInput(String(preset));
                  setError(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums border transition-colors cursor-pointer ${
                  Number(limitInput) === preset
                    ? 'border-[#9E7B3B] dark:border-[#C9A86A] bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/10 text-[#9E7B3B] dark:text-[#C9A86A] font-semibold'
                    : 'border-[#16181D]/[0.08] dark:border-white/[0.08] text-[#64676E] dark:text-[#8E929B] hover:border-[#16181D]/20 dark:hover:border-white/20'
                }`}
              >
                ₹{preset.toLocaleString('en-IN')}
              </button>
            ))}
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg text-xs font-semibold text-white dark:text-[#0A0B0D] bg-[#9E7B3B] hover:bg-[#8A6A30] dark:bg-[#C9A86A] dark:hover:bg-[#D6B87E] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              {savedNotice ? (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Limit Updated</span>
                </>
              ) : (
                <span>Update Guardrail</span>
              )}
            </button>

            {savedNotice && (
              <span className="text-xs text-[#2E8B67] dark:text-[#3FA77E] font-medium">
                Saved to user profile
              </span>
            )}
          </div>
        </form>

        {/* Appearance & Diagnostics Card */}
        <div className="md:col-span-5 space-y-6">
          <div className="wealth-card p-6 sm:p-7 space-y-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#64676E] dark:text-[#8E929B] block mb-1">
                INTERFACE THEME
              </span>
              <h3 className="font-editorial text-lg font-semibold text-[#16181D] dark:text-[#F4F3EF]">
                Appearance
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onSetTheme('dark')}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                  theme === 'dark'
                    ? 'border-[#9E7B3B] dark:border-[#C9A86A] bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/10 text-[#16181D] dark:text-[#F4F3EF]'
                    : 'border-[#16181D]/[0.08] dark:border-white/[0.08] text-[#64676E] dark:text-[#8E929B] hover:border-[#16181D]/20 dark:hover:border-white/20'
                }`}
              >
                <Moon className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.5} />
                <div>
                  <span className="text-xs font-semibold block">Obsidian</span>
                  <span className="text-[10px] text-[#64676E] dark:text-[#8E929B]">Dark mode</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSetTheme('light')}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                  theme === 'light'
                    ? 'border-[#9E7B3B] dark:border-[#C9A86A] bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/10 text-[#16181D] dark:text-[#F4F3EF]'
                    : 'border-[#16181D]/[0.08] dark:border-white/[0.08] text-[#64676E] dark:text-[#8E929B] hover:border-[#16181D]/20 dark:hover:border-white/20'
                }`}
              >
                <Sun className="w-4 h-4 text-[#9E7B3B]" strokeWidth={1.5} />
                <div>
                  <span className="text-xs font-semibold block">Alabaster</span>
                  <span className="text-[10px] text-[#64676E] dark:text-[#8E929B]">Light mode</span>
                </div>
              </button>
            </div>
          </div>

          {/* NLP Engine Sandbox Access */}
          <div className="wealth-card p-6 space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#64676E] dark:text-[#8E929B] block">
              MODEL DIAGNOSTICS
            </span>
            <p className="text-xs text-[#64676E] dark:text-[#8E929B] leading-relaxed">
              Test how raw UPI transaction descriptors are normalized and flagged by the heuristic engine.
            </p>
            <button
              type="button"
              onClick={onOpenSandbox}
              className="w-full py-2.5 px-4 rounded-lg text-xs font-medium text-[#16181D] dark:text-[#F4F3EF] bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.1] dark:border-white/[0.1] hover:border-[#9E7B3B] dark:hover:border-[#C9A86A]/60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Cpu className="w-3.5 h-3.5 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
              <span>Launch UPI NLP Sandbox</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
