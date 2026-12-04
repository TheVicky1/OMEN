import { useEffect } from 'react';
import { MeetingRouter } from './components/router/MeetingRouter.js';
import { ErrorBoundary } from './components/common/ErrorBoundary.js';
import { initPlatformUiAudio } from './services/uiAudio.js';

export function App() {
  useEffect(() => {
    return initPlatformUiAudio();
  }, []);

  return (
    <ErrorBoundary>
      <MeetingRouter />
    </ErrorBoundary>
  );
}

export default App;
