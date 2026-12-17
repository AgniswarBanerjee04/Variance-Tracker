/**
 * Variance Tracker — 100% Client-Side API & Data Service.
 *
 * Micro-Expenditure & Anomaly Detection System (MCA Minor Project)
 *
 * All external HTTP/Fetch/Axios calls to FastAPI backend have been completely removed.
 * Ingestion, string normalization, micro-spend anomaly detection, weekly cash tracking,
 * and persistent user authentication execute entirely in the browser.
 */

import {
  parseStatementCSV,
  analyzeTransaction,
  getSummaryMetrics,
  getDailyBurnRate as computeDailyBurnRate,
  getCategoricalVariance as computeCategoricalVariance,
  getAnomaliesList as computeAnomaliesList,
  listTransactions as computeListTransactions,
  getMiscSpendLimit,
  setMiscSpendLimit,
  hasSavedMiscSpendLimit,
  getCashSummary,
  addCashEntry,
  addSplitCashEntry,
  deleteCashEntry,
  getWithdrawalPoolSummary,
  addManualWithdrawal,
  deleteWithdrawalEntry,
  getCombinedMiscStatus,
  DEFAULT_CATEGORIES,
} from './varianceEngine';

import {
  registerUser,
  authenticateUser,
  sessionStore,
  ensureDemoAccountExists,
} from './authStore';

export const authStorage = {
  getToken: () => sessionStore.getSession()?.token || null,
  setToken: (token) => {
    const existing = sessionStore.getSession();
    sessionStore.setSession(existing?.user || null, token);
  },
  removeToken: () => {
    sessionStore.clearSession();
  },
  getUser: () => sessionStore.getSession()?.user || null,
  setUser: (user) => {
    const existing = sessionStore.getSession();
    sessionStore.setSession(user, existing?.token);
  },
};

/**
 * 100% Client-Side API Service Interface.
 * All methods return Promises matching the original async API contracts.
 * Fully supports user-scoped persistence and persistent SHA-256 auth accounts.
 */
export const api = {
  // Authentication backed by persistent in-browser database (`variance_users_db`)
  async login(email, password) {
    return await authenticateUser({ email, password });
  },

  async signup(email, password, fullName) {
    const res = await registerUser({
      name: fullName,
      email,
      password,
    });
    return res.user;
  },

  async seedDemoAccount(email, password, name) {
    return await ensureDemoAccountExists(email, password, name);
  },

  async getMe() {
    const session = sessionStore.getSession();
    return session?.user || null;
  },

  /**
   * Logout ONLY clears the active session (`current_session`).
   * Preserves registered users (`variance_users_db`), limits (`variance_limit_*`),
   * CSV ledgers (`variance_data_*`), and cash notes (`variance_cash_*`) for future logins.
   */
  logout() {
    sessionStore.clearSession();
  },

  // Miscellaneous Spend Limit (Scoped per user ID in localStorage)
  hasSavedMiscSpendLimit(user = null) {
    return hasSavedMiscSpendLimit(user);
  },

  getMiscSpendLimit(user = null) {
    return getMiscSpendLimit(user);
  },

  setMiscSpendLimit(limit, user = null) {
    return setMiscSpendLimit(limit, user);
  },

  // Weekly Cash Notepad & Withdrawn Cash Pool (Scoped to user ID)
  getCashSummary(user = null) {
    return getCashSummary(user);
  },

  addCashEntry(payload, user = null) {
    return addCashEntry(payload, user);
  },

  addSplitCashEntry(payload, user = null) {
    return addSplitCashEntry(payload, user);
  },

  deleteCashEntry(entryId, user = null) {
    return deleteCashEntry(entryId, user);
  },

  getWithdrawalPoolSummary(user = null) {
    return getWithdrawalPoolSummary(user);
  },

  addManualWithdrawal(payload, user = null) {
    return addManualWithdrawal(payload, user);
  },

  deleteWithdrawalEntry(withdrawalId, user = null) {
    return deleteWithdrawalEntry(withdrawalId, user);
  },

  getCombinedMiscStatus(user = null) {
    return getCombinedMiscStatus(user);
  },

  // Top-Level KPI Summary (Scoped to user)
  async getSummary(user = null) {
    return getSummaryMetrics(user);
  },

  // Daily Burn Rate Time-Series (Scoped to user)
  async getDailyBurnRate(days = 30, user = null) {
    return computeDailyBurnRate(days, user);
  },

  // Categorical Variance Distribution (Scoped to user)
  async getCategoricalVariance(user = null) {
    return computeCategoricalVariance(user);
  },

  // Identified Anomalies List (Scoped to user)
  async getAnomalies(limit = 100, user = null) {
    return computeAnomaliesList(limit, user);
  },

  // Paginated Transactions Ledger (Scoped to user)
  async getTransactions(page = 1, limit = 50, varianceOnly = false, categoryId = null, user = null) {
    return computeListTransactions(page, limit, varianceOnly, categoryId, user);
  },

  // 3NF Categories Listing
  async getCategories() {
    return DEFAULT_CATEGORIES;
  },

  // In-Browser CSV Ingestion via PapaParse (Scoped to user)
  async uploadCSV(file, user = null) {
    return await parseStatementCSV(file, user);
  },

  // Direct UPI NLP Sandbox Tester
  async parseRawUPI(rawUPIString, amount = 100.0) {
    const parsedAmount = typeof amount === 'number' ? amount : parseFloat(amount) || 100.0;
    return analyzeTransaction(rawUPIString, parsedAmount);
  },
};
