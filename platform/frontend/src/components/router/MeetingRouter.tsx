import { lazy, Suspense, useEffect } from 'react';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { useRoomRouter } from '../../hooks/useRoomRouter.js';
import { generateMeetingCode } from '../../utils/uuid.js';
import { HomeView } from '../home/HomeView.js';
import { playUiSound } from '../../services/uiAudio.js';

const MeetingRoute = lazy(() =>
  import('./MeetingRoute.js').then((m) => ({ default: m.MeetingRoute }))
);

export function MeetingRouter() {
  const { view, meetingId, navigateToRoom, navigateToHome } = useRoomRouter();

  useEffect(() => {
    if (view === 'invalid') {
      playUiSound('invalidStatic', 0.72);
    }
  }, [view]);

  const handleStartInstantMeeting = () => {
    const freshId = generateMeetingCode();
    navigateToRoom(freshId);
  };

  if (view === 'room' && meetingId) {
    return (
      <Suspense fallback={null}>
        <MeetingRoute meetingId={meetingId} onBackToHome={navigateToHome} />
      </Suspense>
    );
  }

  if (view === 'invalid') {
    return (
      <div className="min-h-screen bg-[#050507] text-[#f3f4f6] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-950/40 border border-red-800/40 flex items-center justify-center text-red-400">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white mb-1">Invalid Meeting Link</h2>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            The meeting code or URL format is invalid. Meeting IDs must be a valid UUID v4.
          </p>
        </div>
        <button
          type="button"
          onClick={navigateToHome}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-medium transition-colors cursor-pointer mt-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Home</span>
        </button>
      </div>
    );
  }

  return (
    <HomeView
      onStartInstantMeeting={handleStartInstantMeeting}
      onJoinMeeting={(id) => navigateToRoom(id)}
    />
  );
}
