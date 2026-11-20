import { MeetingRouter } from './components/router/MeetingRouter.js';
import { ErrorBoundary } from './components/common/ErrorBoundary.js';

export function App() {
  return (
    <ErrorBoundary>
      <MeetingRouter />
    </ErrorBoundary>
  );
}

export default App;
