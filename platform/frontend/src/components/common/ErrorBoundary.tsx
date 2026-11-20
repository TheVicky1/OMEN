import { Component, type ErrorInfo, type ReactNode } from 'react';
import { mediaCleanupCoordinator } from '../../services/mediaCleanup.js';

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

/**
 * Sanitizes error messages by stripping any accidental token or sensitive information.
 */
function sanitizeErrorMessage(rawMessage: string): string {
  return rawMessage
    .replace(/access_token=[^&\s]+/gi, 'access_token=<redacted>')
    .replace(/token=[^&\s]+/gi, 'token=<redacted>')
    .replace(/key=[^&\s]+/gi, 'key=<redacted>')
    .replace(/secret=[^&\s]+/gi, 'secret=<redacted>');
}

/**
 * Top-level application error boundary. Catches uncaught React render/lifecycle errors,
 * immediately stops all hardware media tracks to protect user privacy, and displays a
 * stylized recovery interface.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const sanitized = sanitizeErrorMessage(error?.message || 'An unexpected rendering error occurred.');
    return { hasError: true, errorMessage: sanitized };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Immediate hardware teardown on critical application failure
    try {
      mediaCleanupCoordinator.stopAllTracks();
    } catch (cleanupErr) {
      console.error('[OMEN:ErrorBoundary] Failed to stop tracks during fatal error:', cleanupErr);
    }

    const sanitized = sanitizeErrorMessage(error?.message || 'Unknown error');
    console.error('[OMEN:ErrorBoundary] Uncaught application error:', sanitized, errorInfo);
  }

  handleReload = (): void => {
    if (this.props.onReset) {
      this.props.onReset();
    }
    this.setState({ hasError: false, errorMessage: null });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  handleHome = (): void => {
    if (this.props.onReset) {
      this.props.onReset();
    }
    this.setState({ hasError: false, errorMessage: null });
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen w-full bg-zinc-950 text-white flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-zinc-900 border border-rose-500/30 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-4 font-bold text-xl">
              !
            </div>
            <h1 className="text-lg font-semibold tracking-tight text-white mb-2">
              Something went wrong
            </h1>
            <p className="text-xs text-zinc-400 font-mono mb-4 bg-zinc-950 p-3 rounded-lg border border-zinc-800 w-full break-words text-left">
              {this.state.errorMessage}
            </p>
            <p className="text-xs text-zinc-500 mb-6">
              Camera and microphone streams were safely terminated.
            </p>
            <div className="flex gap-3 w-full">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 py-2.5 px-4 rounded-xl bg-zinc-100 hover:bg-white text-zinc-900 font-medium text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                Reload Room
              </button>
              <button
                type="button"
                onClick={this.handleHome}
                className="flex-1 py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-xs transition-colors cursor-pointer border border-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
              >
                Return Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
