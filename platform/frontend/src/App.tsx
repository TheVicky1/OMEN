import { useState, useEffect } from 'react';
import { checkHealth } from './services/api.js';
import type { HealthResponse } from './types/api.js';

export function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadHealth() {
      try {
        setLoading(true);
        const data = await checkHealth(controller.signal);
        setHealth(data);
        setError(null);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to connect to backend');
      } finally {
        setLoading(false);
      }
    }

    loadHealth();

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#050507] text-[#f3f4f6] flex flex-col items-center justify-center p-6 selection:bg-[#e50914] selection:text-white">
      <div className="w-full max-w-md bg-[#0d0d12] border border-[#1f1f2e] rounded-xl p-8 shadow-2xl backdrop-blur-sm">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-3 h-3 rounded-full bg-[#e50914] animate-pulse" />
          <h1 className="text-xl font-bold tracking-wider uppercase text-white font-mono">
            OMEN Platform Foundation
          </h1>
        </div>

        <p className="text-sm text-neutral-400 mb-6 leading-relaxed">
          Layer 1 Core Video Conferencing Engine. Decoupled React 19 frontend and Node Express LiveKit token service initialized.
        </p>

        <div className="space-y-4 pt-4 border-t border-[#1f1f2e]">
          <div className="flex justify-between items-center text-sm">
            <span className="text-neutral-500">Backend Status:</span>
            {loading && <span className="text-amber-400 animate-pulse font-mono">Connecting...</span>}
            {error && <span className="text-red-400 font-mono">Offline ({error})</span>}
            {health && (
              <span className="inline-flex items-center text-emerald-400 font-mono text-xs bg-emerald-950/40 border border-emerald-800/50 px-2 py-0.5 rounded">
                Operational ({health.status})
              </span>
            )}
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-neutral-500">Service Version:</span>
            <span className="font-mono text-neutral-300 text-xs">{health?.version || '0.1.0'}</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-neutral-500">Token Engine:</span>
            <span className="font-mono text-neutral-300 text-xs">LiveKit Cloud (JWT)</span>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-neutral-600 font-mono">
          Milestone 1 — Platform Foundation & Secure Token Service
        </div>
      </div>
    </div>
  );
}

export default App;
