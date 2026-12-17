import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import OverviewHub from './components/OverviewHub';
import FinancialPulseBar from './components/FinancialPulseBar';
import ProfileView from './components/ProfileView';
import MetricCards from './components/MetricCards';
import DailyBurnRatePanel from './components/DailyBurnRatePanel';
import CategoricalVariancePanel from './components/CategoricalVariancePanel';
import AnomalyListPanel from './components/AnomalyListPanel';
import TransactionLedgerTable from './components/TransactionLedgerTable';
import DropZone from './components/DropZone';
import NLPSandboxModal from './components/NLPSandboxModal';
import AuthPage from './components/AuthPage';
import OnboardingLimitModal from './components/OnboardingLimitModal';
import MiscSpendAlertModal from './components/MiscSpendAlertModal';
import BudgetLimitModal from './components/BudgetLimitModal';
import EmptyStateDropZone from './components/EmptyStateDropZone';
import CashNotepad from './components/CashNotepad';
import ErrorBoundary from './components/ErrorBoundary';
import { api, authStorage } from './services/api';
import {
  CheckCircle2,
  X,
  Upload,
  SlidersHorizontal,
  Cpu,
  RefreshCw,
} from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => authStorage.getUser());

  // Theme state: Persisted in localStorage and synchronizes with <html> class
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'light' || saved === 'dark') return saved;
      return typeof window !== 'undefined' && document.documentElement.classList.contains('dark')
        ? 'dark'
        : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    try {
      localStorage.setItem('theme', theme);
    } catch (e) {
      console.warn('Failed to save theme in localStorage', e);
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Mandatory Onboarding Guard
  const [viewMode, setViewMode] = useState(() => {
    const token = authStorage.getToken();
    const user = authStorage.getUser();
    if (!token || !user) return 'auth';
    if (!api.hasSavedMiscSpendLimit(user)) return 'onboarding';
    return 'dashboard';
  });

  const [loading, setLoading] = useState(false);
  // Post-login landing tab defaults to 'overview' (OverviewHub)
  const [activeDashboardTab, setActiveDashboardTab] = useState('overview');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isSandboxOpen, setIsSandboxOpen] = useState(false);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const [miscLimit, setMiscLimit] = useState(() => api.getMiscSpendLimit(currentUser));
  const [miscAlertData, setMiscAlertData] = useState({
    isOpen: false,
    limit: 2000,
    totalSpend: 0,
    csvSpend: null,
    cashSpend: null,
  });

  const [cashSummary, setCashSummary] = useState(() => ({
    entries: [],
    totalCashSpend: 0,
    fromWithdrawnSpend: 0,
    additionalCashSpend: 0,
    dailyTotals: {},
    dailyCounts: {},
  }));
  const [withdrawalPool, setWithdrawalPool] = useState(() => ({
    withdrawals: [],
    totalWithdrawn: 0,
    csvWithdrawnTotal: 0,
    manualWithdrawnTotal: 0,
    allocatedSpent: 0,
    remainingCashInHand: 0,
    additionalCashSpent: 0,
    totalCashSpend: 0,
  }));
  const [combinedMiscStatus, setCombinedMiscStatus] = useState(() => ({
    csvMiscSpend: 0,
    cashSpend: 0,
    fromWithdrawnSpend: 0,
    additionalCashSpend: 0,
    combinedMiscSpend: 0,
    limit: 2000,
    isExceeded: false,
  }));

  // Analytics states (strictly 0 and [] initially)
  const [metrics, setMetrics] = useState({
    total_transactions: 0,
    total_expenditure: 0,
    total_anomalies_flagged: 0,
    total_anomaly_drain: 0,
    average_burn_rate: 0,
    anomaly_drain_ratio: 0,
  });
  const [burnRateData, setBurnRateData] = useState({
    items: [],
    average_daily_burn: 0,
    highest_spend_date: null,
  });
  const [categoricalData, setCategoricalData] = useState({
    items: [],
    dominant_category: null,
  });
  const [anomaliesData, setAnomaliesData] = useState({
    items: [],
    total_anomalies: 0,
    total_anomaly_drain: 0,
  });

  const [transactions, setTransactions] = useState([]);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [page, setPage] = useState(1);
  const [varianceOnly, setVarianceOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categories, setCategories] = useState([]);

  const resetDashboardState = useCallback(() => {
    setMetrics({
      total_transactions: 0,
      total_expenditure: 0,
      total_anomalies_flagged: 0,
      total_anomaly_drain: 0,
      average_burn_rate: 0,
      anomaly_drain_ratio: 0,
    });
    setBurnRateData({
      items: [],
      average_daily_burn: 0,
      highest_spend_date: null,
    });
    setCategoricalData({
      items: [],
      dominant_category: null,
    });
    setAnomaliesData({
      items: [],
      total_anomalies: 0,
      total_anomaly_drain: 0,
    });
    setTransactions([]);
    setTotalTransactions(0);
    setCategories([]);
    setPage(1);
    setVarianceOnly(false);
    setSelectedCategory(null);
    setCashSummary({
      entries: [],
      totalCashSpend: 0,
      fromWithdrawnSpend: 0,
      additionalCashSpend: 0,
      dailyTotals: {},
      dailyCounts: {},
    });
    setWithdrawalPool({
      withdrawals: [],
      totalWithdrawn: 0,
      csvWithdrawnTotal: 0,
      manualWithdrawnTotal: 0,
      allocatedSpent: 0,
      remainingCashInHand: 0,
      additionalCashSpent: 0,
      totalCashSpend: 0,
    });
    setCombinedMiscStatus({
      csvMiscSpend: 0,
      cashSpend: 0,
      fromWithdrawnSpend: 0,
      additionalCashSpend: 0,
      combinedMiscSpend: 0,
      limit: 2000,
      isExceeded: false,
    });
  }, []);

  const syncCashAndLimitState = useCallback(
    (targetUser = currentUser) => {
      if (!targetUser?.id && !targetUser?.email) return;
      const summary = api.getCashSummary(targetUser);
      const pool = api.getWithdrawalPoolSummary(targetUser);
      const status = api.getCombinedMiscStatus(targetUser);
      setCashSummary(summary);
      setWithdrawalPool(pool);
      setCombinedMiscStatus(status);
    },
    [currentUser]
  );

  const loadDashboardData = useCallback(
    async (forcedPage, forcedVariance, forcedCat) => {
      setLoading(true);
      try {
        const targetPage = forcedPage !== undefined ? forcedPage : page;
        const targetVariance = forcedVariance !== undefined ? forcedVariance : varianceOnly;
        const targetCat = forcedCat !== undefined ? forcedCat : selectedCategory;

        const [summaryRes, burnRes, catRes, anomRes, txsRes, catsRes] = await Promise.all([
          api.getSummary(currentUser).catch(() => null),
          api.getDailyBurnRate(30, currentUser).catch(() => null),
          api.getCategoricalVariance(currentUser).catch(() => null),
          api.getAnomalies(50, currentUser).catch(() => null),
          api.getTransactions(targetPage, 20, targetVariance, targetCat, currentUser).catch(() => ({
            items: [],
            total: 0,
          })),
          api.getCategories().catch(() => []),
        ]);

        if (summaryRes) setMetrics({ ...summaryRes });
        if (burnRes) setBurnRateData({ ...burnRes });
        if (catRes) setCategoricalData({ ...catRes });
        if (anomRes) setAnomaliesData({ ...anomRes });
        if (txsRes) {
          setTransactions([...(txsRes.items || [])]);
          setTotalTransactions(txsRes.total || 0);
        }
        if (catsRes) setCategories([...catsRes]);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    },
    [page, varianceOnly, selectedCategory, currentUser]
  );

  // Hydrate scoped user data cleanly when user or viewMode changes
  useEffect(() => {
    resetDashboardState();
    if (currentUser?.id || currentUser?.email) {
      setMiscLimit(api.getMiscSpendLimit(currentUser));
      syncCashAndLimitState(currentUser);
      if (viewMode === 'dashboard') {
        loadDashboardData(1, false, null);
      }
    }
  }, [currentUser?.id, currentUser?.email, viewMode, resetDashboardState, syncCashAndLimitState]);

  // Verify auth session on mount
  useEffect(() => {
    const token = authStorage.getToken();
    if (token) {
      api
        .getMe()
        .then((user) => {
          if (user) {
            setCurrentUser(user);
            authStorage.setUser(user);
            if (!api.hasSavedMiscSpendLimit(user)) {
              setViewMode('onboarding');
            }
          } else {
            handleLogout();
          }
        })
        .catch(() => {
          handleLogout();
        });
    } else {
      setCurrentUser(null);
      setViewMode('auth');
    }
  }, []);

  // Re-fetch ledger when pagination or filters change
  useEffect(() => {
    if (totalTransactions > 0) {
      loadDashboardData();
    }
  }, [page, varianceOnly, selectedCategory, totalTransactions, loadDashboardData]);

  // Upload success: update ledger, switch to analytics view if needed, check combined limit
  const handleUploadSuccess = useCallback(
    async (summary) => {
      setPage(1);
      setVarianceOnly(false);
      setSelectedCategory(null);
      setActiveDashboardTab('analytics');

      await loadDashboardData(1, false, null);
      syncCashAndLimitState(currentUser);

      if (summary?.misc_limit_exceeded) {
        setMiscAlertData({
          isOpen: true,
          limit: summary.misc_spend_limit || miscLimit,
          totalSpend: summary.misc_spend_total || 0,
          csvSpend: summary.csv_misc_spend_total ?? null,
          cashSpend: summary.cash_spend_total ?? null,
        });
      }

      const inserted = summary?.inserted_count ?? summary?.total_processed ?? 0;
      const anomalies = summary?.anomalies_flagged_count ?? summary?.anomalies_detected ?? 0;
      const credited = summary?.cash_transfers_credited_count ?? 0;
      const creditedAmt = summary?.cash_transfers_credited_amount ?? 0;
      const transferNote =
        credited > 0
          ? ` ${credited} Cash Transfer(s) (₹${Number(creditedAmt).toFixed(0)}) credited to Cash Pool.`
          : '';
      setToastMessage({
        title: 'Statement Ledger Synchronized',
        description: `${inserted} entries normalized (${anomalies} micro-drain anomalies flagged).${transferNote}`,
      });
      setTimeout(() => setToastMessage(null), 5500);
    },
    [loadDashboardData, miscLimit, currentUser, syncCashAndLimitState]
  );

  const handleCloseUploadModal = useCallback(() => {
    setIsUploadOpen(false);
  }, []);

  const handleAddCashEntry = useCallback(
    (entryPayload) => {
      try {
        const { summary, poolSummary, limitStatus } = api.addCashEntry(entryPayload, currentUser);
        setCashSummary(summary);
        setWithdrawalPool(poolSummary);
        setCombinedMiscStatus(limitStatus);

        if (limitStatus?.isExceeded) {
          setMiscAlertData({
            isOpen: true,
            limit: limitStatus.limit,
            totalSpend: limitStatus.combinedMiscSpend,
            csvSpend: limitStatus.csvMiscSpend,
            cashSpend: limitStatus.cashSpend,
          });
        }
      } catch (err) {
        console.error('Failed to add cash entry:', err);
      }
    },
    [currentUser]
  );

  const handleAddSplitCashEntry = useCallback(
    (splitPayload) => {
      try {
        const { summary, poolSummary, limitStatus } = api.addSplitCashEntry(
          splitPayload,
          currentUser
        );
        setCashSummary(summary);
        setWithdrawalPool(poolSummary);
        setCombinedMiscStatus(limitStatus);

        if (limitStatus?.isExceeded) {
          setMiscAlertData({
            isOpen: true,
            limit: limitStatus.limit,
            totalSpend: limitStatus.combinedMiscSpend,
            csvSpend: limitStatus.csvMiscSpend,
            cashSpend: limitStatus.cashSpend,
          });
        }
      } catch (err) {
        console.error('Failed to split cash entry:', err);
      }
    },
    [currentUser]
  );

  const handleDeleteCashEntry = useCallback(
    (entryId) => {
      try {
        const { summary, poolSummary, limitStatus } = api.deleteCashEntry(entryId, currentUser);
        setCashSummary(summary);
        setWithdrawalPool(poolSummary);
        setCombinedMiscStatus(limitStatus);
      } catch (err) {
        console.error('Failed to delete cash entry:', err);
      }
    },
    [currentUser]
  );

  const handleAddManualWithdrawal = useCallback(
    (wdlPayload) => {
      try {
        const { poolSummary } = api.addManualWithdrawal(wdlPayload, currentUser);
        setWithdrawalPool(poolSummary);
      } catch (err) {
        console.error('Failed to add manual withdrawal:', err);
      }
    },
    [currentUser]
  );

  const handleDeleteWithdrawal = useCallback(
    (withdrawalId) => {
      try {
        const { poolSummary } = api.deleteWithdrawalEntry(withdrawalId, currentUser);
        setWithdrawalPool(poolSummary);
      } catch (err) {
        console.error('Failed to delete withdrawal:', err);
      }
    },
    [currentUser]
  );

  const handleLimitUpdated = useCallback(
    (newLimit) => {
      setMiscLimit(newLimit);
      loadDashboardData();
      syncCashAndLimitState(currentUser);
      const status = api.getCombinedMiscStatus(currentUser);
      if (status?.isExceeded) {
        setMiscAlertData({
          isOpen: true,
          limit: status.limit,
          totalSpend: status.combinedMiscSpend,
          csvSpend: status.csvMiscSpend,
          cashSpend: status.cashSpend,
        });
      }
    },
    [currentUser, loadDashboardData, syncCashAndLimitState]
  );

  const handleAuthSuccess = (user) => {
    const verifiedUser = user || authStorage.getUser() || { name: 'User' };
    setCurrentUser(verifiedUser);
    setActiveDashboardTab('overview');
    resetDashboardState();
    if (!api.hasSavedMiscSpendLimit(verifiedUser)) {
      setViewMode('onboarding');
    } else {
      setViewMode('dashboard');
    }
  };

  const handleOnboardingComplete = (savedLimit) => {
    setMiscLimit(savedLimit);
    setActiveDashboardTab('overview');
    setViewMode('dashboard');
  };

  // Preserve registered users, limits, CSV ledgers, and cash notes on logout
  const handleLogout = () => {
    resetDashboardState();
    setCurrentUser(null);
    setActiveDashboardTab('overview');
    setToastMessage(null);
    setIsUploadOpen(false);
    setIsSandboxOpen(false);
    setIsBudgetModalOpen(false);
    setMiscAlertData({
      isOpen: false,
      limit: 2000,
      totalSpend: 0,
      csvSpend: null,
      cashSpend: null,
    });
    setMiscLimit(2000);

    api.logout();
    setViewMode('auth');
  };

  if (viewMode === 'auth') {
    return (
      <ErrorBoundary>
        <AuthPage
          onAuthSuccess={handleAuthSuccess}
          onBypass={() => {
            const demoUser = {
              id: 'usr_demo_guest',
              email: 'guest@example.com',
              displayName: 'Guest User',
              name: 'Guest User',
              full_name: 'Guest User',
              created_at: new Date().toISOString(),
            };
            authStorage.setUser(demoUser);
            authStorage.setToken('vt-guest-jwt-' + Date.now());
            handleAuthSuccess(demoUser);
          }}
        />
      </ErrorBoundary>
    );
  }

  if (viewMode === 'onboarding') {
    return (
      <ErrorBoundary>
        <OnboardingLimitModal onComplete={handleOnboardingComplete} initialUser={currentUser} />
      </ErrorBoundary>
    );
  }

  const hasData = Array.isArray(transactions) && transactions.length > 0;

  return (
    <ErrorBoundary>
      <div className="relative min-h-screen bg-[#F8FAFC] dark:bg-[#0A0B0D] text-[#16181D] dark:text-[#F4F3EF] flex flex-col font-sans transition-colors duration-200">
        <div className="wealth-ambient-vignette" />

        {/* Status Toast */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.22 }}
              className="fixed top-20 right-6 z-50 max-w-md bg-white dark:bg-[#121418] border border-[#2E8B67]/40 p-4 rounded-xl shadow-xl flex items-start gap-3"
            >
              <CheckCircle2 className="w-4 h-4 text-[#2E8B67] dark:text-[#3FA77E] mt-0.5 shrink-0" strokeWidth={1.5} />
              <div className="flex-1 text-xs">
                <span className="font-semibold text-[#16181D] dark:text-[#F4F3EF] block mb-0.5">
                  {toastMessage.title}
                </span>
                <span className="text-[#64676E] dark:text-[#8E929B]">{toastMessage.description}</span>
              </div>
              <button
                onClick={() => setToastMessage(null)}
                className="text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] p-1 cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Minimalist Top Navbar */}
        <Navbar
          currentUser={currentUser}
          activeTab={activeDashboardTab}
          onChangeTab={setActiveDashboardTab}
          onOpenAuth={() => setViewMode('auth')}
          onLogout={handleLogout}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        {/* Main Workspace */}
        <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
          {activeDashboardTab === 'overview' && (
            <OverviewHub
              currentUser={currentUser}
              onNavigateTab={setActiveDashboardTab}
            />
          )}

          {activeDashboardTab === 'analytics' && (
            <div className="space-y-8">
              {/* Analytics Command Center Header & Action Controls */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#16181D]/[0.08] dark:border-white/10">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-sky-600 dark:text-sky-300 block mb-1.5">
                    3NF STATEMENT COMMAND CENTER
                  </span>
                  <h1 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#16181D] dark:text-[#F4F3EF]">
                    Bank &amp; UPI Analytics
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsBudgetModalOpen(true)}
                    className="px-3.5 py-2 rounded-lg text-xs font-mono tabular-nums text-[#16181D] dark:text-[#F4F3EF] bg-white dark:bg-[#121418] border border-[#16181D]/[0.1] dark:border-white/10 hover:border-sky-600 dark:hover:border-sky-300 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" strokeWidth={1.5} />
                    <span>Guardrail: ₹{Number(miscLimit || 2000).toLocaleString('en-IN')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsSandboxOpen(true)}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium text-[#16181D] dark:text-[#F4F3EF] bg-white dark:bg-[#121418] border border-[#16181D]/[0.1] dark:border-white/10 hover:border-sky-600 dark:hover:border-sky-300 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Cpu className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" strokeWidth={1.5} />
                    <span>NLP Sandbox</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => loadDashboardData()}
                    disabled={loading}
                    className="p-2 rounded-lg text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] bg-white dark:bg-[#121418] border border-[#16181D]/[0.1] dark:border-white/10 transition-colors cursor-pointer"
                    title="Refresh Ledger"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.5} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsUploadOpen(true)}
                    className="px-4 py-2 rounded-lg text-xs font-semibold text-white dark:text-[#0A0B0D] bg-sky-600 hover:bg-sky-700 dark:bg-sky-400 dark:hover:bg-sky-300 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Ingest Statement CSV</span>
                  </button>
                </div>
              </div>

              {/* Consolidated Financial Pulse Telemetry Bar (Monthly Limit, Digital Spends, Cash Spends, Cash-in-Hand) */}
              <FinancialPulseBar
                metrics={metrics}
                cashSummary={cashSummary}
                withdrawalPool={withdrawalPool}
                combinedStatus={combinedMiscStatus}
                miscLimit={miscLimit}
              />

              {!hasData ? (
                <EmptyStateDropZone
                  onOpenUpload={() => setIsUploadOpen(true)}
                  onUploadSuccess={handleUploadSuccess}
                  currentUser={currentUser}
                />
              ) : (
                <div className="space-y-8">
                  <MetricCards metrics={metrics} />

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <DailyBurnRatePanel
                      data={burnRateData}
                      averageBurn={burnRateData?.average_daily_burn}
                      highestSpendDay={burnRateData?.highest_spend_date}
                    />
                    <CategoricalVariancePanel data={categoricalData} />
                  </div>

                  <AnomalyListPanel anomaliesData={anomaliesData} />

                  <TransactionLedgerTable
                    transactions={transactions}
                    total={totalTransactions}
                    page={page}
                    limit={20}
                    onPageChange={setPage}
                    varianceOnly={varianceOnly}
                    onToggleVariance={(val) => {
                      setVarianceOnly(val);
                      setPage(1);
                    }}
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onSelectCategory={(val) => {
                      setSelectedCategory(val);
                      setPage(1);
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {activeDashboardTab === 'cash' && (
            <CashNotepad
              cashSummary={cashSummary}
              withdrawalPool={withdrawalPool}
              combinedStatus={combinedMiscStatus}
              onAddEntry={handleAddCashEntry}
              onAddSplitEntry={handleAddSplitCashEntry}
              onDeleteEntry={handleDeleteCashEntry}
              onAddManualWithdrawal={handleAddManualWithdrawal}
              onDeleteWithdrawal={handleDeleteWithdrawal}
            />
          )}

          {activeDashboardTab === 'profile' && (
            <ProfileView
              currentUser={currentUser}
              miscLimit={miscLimit}
              onLimitSaved={handleLimitUpdated}
              theme={theme}
              onSetTheme={setTheme}
              onOpenSandbox={() => setIsSandboxOpen(true)}
              onLogout={handleLogout}
            />
          )}
        </main>

        {/* Minimalist Institutional Footer */}
        <footer className="relative z-10 border-t border-[#16181D]/[0.08] dark:border-white/[0.08] py-5 text-center text-[11px] text-[#64676E] dark:text-[#8E929B] font-mono">
          <p>
            Variance Tracker &bull; Micro-Expenditure &amp; Anomaly Detection System &bull; MCA Minor Project
          </p>
        </footer>

        {/* Modals */}
        <DropZone
          isOpen={isUploadOpen}
          onClose={handleCloseUploadModal}
          onUploadSuccess={handleUploadSuccess}
          currentUser={currentUser}
        />

        <NLPSandboxModal isOpen={isSandboxOpen} onClose={() => setIsSandboxOpen(false)} />

        <MiscSpendAlertModal
          isOpen={miscAlertData.isOpen}
          onClose={() => setMiscAlertData((prev) => ({ ...prev, isOpen: false }))}
          limit={miscAlertData.limit}
          totalSpend={miscAlertData.totalSpend}
          csvSpend={miscAlertData.csvSpend}
          cashSpend={miscAlertData.cashSpend}
        />

        <BudgetLimitModal
          isOpen={isBudgetModalOpen}
          onClose={() => setIsBudgetModalOpen(false)}
          currentLimit={miscLimit}
          currentUser={currentUser}
          onLimitSaved={handleLimitUpdated}
        />
      </div>
    </ErrorBoundary>
  );
}
