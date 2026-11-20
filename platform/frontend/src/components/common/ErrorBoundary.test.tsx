import { useState } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorBoundary } from './ErrorBoundary.js';
import { StageErrorBoundary } from './StageErrorBoundary.js';
import { mediaCleanupCoordinator } from '../../services/mediaCleanup.js';

// Component that throws error when throwError is true
function ProblemChild({ shouldThrow, message }: { shouldThrow: boolean; message?: string }) {
  if (shouldThrow) {
    throw new Error(message || 'Simulated rendering failure');
  }
  return <div data-testid="problem-child">Working Content</div>;
}

// Wrapper to test reset behavior
function StageTestWrapper() {
  const [shouldThrow, setShouldThrow] = useState(true);

  return (
    <StageErrorBoundary
      meetingId="test-room-uuid"
      onResetStage={() => setShouldThrow(false)}
    >
      <ProblemChild shouldThrow={shouldThrow} message="Canvas WebGL crashed" />
    </StageErrorBoundary>
  );
}

describe('ErrorBoundary & StageErrorBoundary', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('Application ErrorBoundary', () => {
    it('catches render error, displays recovery UI, and executes stopAllTracks', () => {
      const stopAllTracksSpy = vi.spyOn(mediaCleanupCoordinator, 'stopAllTracks');

      render(
        <ErrorBoundary>
          <ProblemChild shouldThrow={true} message="Fatal root failure" />
        </ErrorBoundary>
      );

      expect(screen.getByText('Something went wrong')).toBeDefined();
      expect(screen.getByText('Fatal root failure')).toBeDefined();
      expect(screen.getByText('Reload Room')).toBeDefined();
      expect(screen.getByText('Return Home')).toBeDefined();

      // Confirms hardware privacy release
      expect(stopAllTracksSpy).toHaveBeenCalled();
    });

    it('sanitizes sensitive tokens from error messages', () => {
      render(
        <ErrorBoundary>
          <ProblemChild
            shouldThrow={true}
            message="Connection failed with access_token=secret_jwt_token_12345"
          />
        </ErrorBoundary>
      );

      expect(screen.queryByText(/secret_jwt_token_12345/)).toBeNull();
      expect(screen.getByText(/access_token=<redacted>/)).toBeDefined();
    });
  });

  describe('Scoped StageErrorBoundary', () => {
    it('catches stage error and renders styled recovery card with meetingId', () => {
      render(
        <StageErrorBoundary meetingId="123e4567-e89b-12d3-a456-426614174000">
          <ProblemChild shouldThrow={true} message="Tile video pipeline error" />
        </StageErrorBoundary>
      );

      expect(screen.getByText('Video Stage Encountered an Error')).toBeDefined();
      expect(screen.getByText('123e4567-e89b-12d3-a456-426614174000')).toBeDefined();
      expect(screen.getByText('Tile video pipeline error')).toBeDefined();
      expect(screen.getByText('Reset Stage')).toBeDefined();
    });

    it('remounts stage cleanly when Reset Stage is clicked', () => {
      render(<StageTestWrapper />);

      expect(screen.getByText('Video Stage Encountered an Error')).toBeDefined();

      const resetButton = screen.getByText('Reset Stage');
      fireEvent.click(resetButton);

      // Successfully recovered and remounted content
      expect(screen.getByTestId('problem-child')).toBeDefined();
      expect(screen.getByText('Working Content')).toBeDefined();
    });
  });
});
