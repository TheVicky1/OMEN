import { useEffect } from 'react';
import { useConnectionState } from '@livekit/components-react';
import { ConnectionState } from 'livekit-client';
import { WifiOff, RefreshCw } from 'lucide-react';
import { playUiSound } from '../../services/uiAudio.js';

interface RoomConnectionManagerProps {
  onRejoin: () => void;
  onExit: () => void;
  isInitialConnecting?: boolean;
}

export function RoomConnectionManager({
  onRejoin,
  onExit,
  isInitialConnecting = false,
}: RoomConnectionManagerProps) {
  const connectionState = useConnectionState();

  useEffect(() => {
    if (isInitialConnecting) return;
    if (connectionState === ConnectionState.Reconnecting) {
      playUiSound('reconnectingPing', 0.65, 2500);
    } else if (connectionState === ConnectionState.Disconnected) {
      playUiSound('disconnectedTone', 0.72, 2500);
    }
  }, [connectionState, isInitialConnecting]);

  if (isInitialConnecting) {
    return null;
  }

  if (connectionState === ConnectionState.Reconnecting) {
    return (
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center space-x-2 bg-amber-500/90 text-black font-medium text-xs px-4 py-2 rounded-full shadow-lg backdrop-blur-sm animate-pulse">
        <RefreshCw className="w-4 h-4 animate-spin" />
        <span>Connection interrupted. Reconnecting to LiveKit...</span>
      </div>
    );
  }

  if (connectionState === ConnectionState.Disconnected) {
    return (
      <div className="fixed inset-0 z-50 bg-[#050507]/95 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-950/40 border border-red-800/40 flex items-center justify-center text-red-400">
          <WifiOff className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white mb-1">Disconnected</h3>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            Your connection to the meeting was terminated or dropped.
          </p>
        </div>
        <div className="flex items-center space-x-3 pt-2">
          <button
            type="button"
            onClick={onRejoin}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-[#e50914] hover:bg-[#c80812] text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Rejoin Meeting</span>
          </button>
          <button
            type="button"
            onClick={onExit}
            className="px-5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-medium transition-colors cursor-pointer"
          >
            Exit to Home
          </button>
        </div>
      </div>
    );
  }

  return null;
}
