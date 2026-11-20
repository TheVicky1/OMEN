import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCcw, AlertTriangle } from 'lucide-react';

export interface StageErrorBoundaryProps {
  children: ReactNode;
  meetingId?: string;
  onResetStage?: () => void;
}

interface StageErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

/**
 * Scoped error boundary wrapping the stage area (VideoGrid and ScreenShareStage).
 * If a rendering error occurs in a video tile or WebGL canvas, this boundary catches it,
 * keeps the outer meeting controls and chat drawer active, and provides a "Reset Stage"
 * action that remounts the stage without disconnecting from LiveKit.
 */
export class StageErrorBoundary extends Component<
  StageErrorBoundaryProps,
  StageErrorBoundaryState
> {
  constructor(props: StageErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): StageErrorBoundaryState {
    const raw = error?.message || 'A stage rendering error occurred.';
    const sanitized = raw.replace(/access_token=[^&\s]+/gi, 'access_token=<redacted>');
    return { hasError: true, errorMessage: sanitized };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    const sanitized = (error?.message || 'Unknown error').replace(
      /access_token=[^&\s]+/gi,
      'access_token=<redacted>'
    );
    console.error('[OMEN:StageErrorBoundary] Stage rendering error:', sanitized, errorInfo);
  }

  handleReset = (): void => {
    if (this.props.onResetStage) {
      this.props.onResetStage();
    }
    this.setState({ hasError: false, errorMessage: null });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full min-h-[300px] flex items-center justify-center p-6 bg-zinc-950/80 backdrop-blur-sm">
          <div className="max-w-md w-full bg-zinc-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-white mb-1">
              Video Stage Encountered an Error
            </h2>
            <p className="text-xs text-zinc-400 mb-4">
              Your connection to meeting <span className="font-mono text-zinc-300">{this.props.meetingId || 'active'}</span> is still live. Chat and controls remain functional.
            </p>
            {this.state.errorMessage && (
              <p className="text-[11px] text-zinc-500 font-mono mb-5 bg-zinc-950/80 px-3 py-2 rounded-lg border border-zinc-800 w-full text-left break-words">
                {this.state.errorMessage}
              </p>
            )}
            <button
              type="button"
              onClick={this.handleReset}
              className="flex items-center gap-2 py-2 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-medium text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Stage</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
