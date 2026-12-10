import React from 'react';
import { AlertOctagon, RefreshCw, LogOut, ShieldAlert } from 'lucide-react';
import { authStorage } from '../services/api';

/**
 * Production-Grade React Error Boundary
 * Catches rendering exceptions and displays a sleek glassmorphic fallback UI
 * instead of letting the app unmount to a blank screen.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Unhandled React Render Crash Caught by ErrorBoundary:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleHardReset = () => {
    authStorage.removeToken();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const errorMessage = this.state.error?.message || 'An unexpected rendering error occurred.';
      const componentStack = this.state.errorInfo?.componentStack || '';

      return (
        <div className="min-h-screen bg-[#F8F7F4] dark:bg-[#0A0B0D] text-[#16181D] dark:text-[#F4F3EF] flex items-center justify-center p-6 relative overflow-hidden font-sans">
          <div className="wealth-ambient-vignette" />

          <div className="w-full max-w-xl wealth-card border-[#B84A52]/30 p-8 relative z-10">
            
            <div className="flex items-center gap-3.5 mb-5">
              <div className="p-3 rounded-lg bg-[#B84A52]/10 border border-[#B84A52]/25 text-[#B84A52] dark:text-[#D1666E]">
                <AlertOctagon className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <div>
                <h2 className="font-editorial text-lg font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight flex items-center gap-2">
                  Application Render Boundary
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#B84A52]/15 text-[#B84A52] dark:text-[#D1666E] border border-[#B84A52]/25">
                    Caught
                  </span>
                </h2>
                <p className="text-xs text-[#64676E] dark:text-[#8E929B] mt-0.5">
                  The workspace caught a render exception and prevented an ungraceful crash.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#B84A52]/25 font-mono text-xs text-[#B84A52] dark:text-[#D1666E] mb-6 break-words">
              <p className="font-semibold mb-1 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.5} />
                Error:
              </p>
              <span>{errorMessage}</span>
            </div>

            {componentStack && (
              <details className="mb-6 group">
                <summary className="text-[11px] text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] cursor-pointer select-none">
                  View Component Stack Details
                </summary>
                <pre className="mt-2 p-3 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/[0.08] text-[10px] text-[#64676E] dark:text-[#8E929B] font-mono overflow-x-auto max-h-40">
                  {componentStack}
                </pre>
              </details>
            )}

            <div className="flex flex-col sm:flex-row items-center gap-3 justify-end pt-3 border-t border-[#16181D]/[0.08] dark:border-white/[0.08]">
              <button
                type="button"
                onClick={this.handleHardReset}
                className="w-full sm:w-auto px-4 py-2 rounded-lg text-xs font-medium text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.1] dark:border-white/[0.1] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Reset Session &amp; Sign Out</span>
              </button>

              <button
                type="button"
                onClick={this.handleReset}
                className="w-full sm:w-auto px-5 py-2 rounded-lg text-xs font-semibold text-white dark:text-[#0A0B0D] bg-[#9E7B3B] hover:bg-[#8A6A30] dark:bg-[#C9A86A] dark:hover:bg-[#D6B87E] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Retry Workspace</span>
              </button>
            </div>

            <div className="mt-4 text-center text-[10px] text-[#64676E] dark:text-[#8E929B] font-mono">
              Variance Tracker &bull; Error Boundary Protected &bull; MCA Minor Project
            </div>

          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
