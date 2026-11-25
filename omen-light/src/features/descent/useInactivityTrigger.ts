// ─────────────────────────────────────────────────────────────
//  OMEN — The Descent Engine  |  Inactivity Trigger Hook
//  Monitors meaningful user interactions.
//  After idling, triggers subtle visual disturbance and
//  contributes an accelerating darkness boost.
//  Resets idle timer on any interaction.
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from 'react';
import { DESCENT_CONFIG } from './descent.config';

const { inactivity: I } = DESCENT_CONFIG;
const EVENTS = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'] as const;

export function useInactivityTrigger() {
  const [inactivityProgress, setInactivityProgress] = useState(0);
  const [isIdleDisturbed, setIsIdleDisturbed] = useState(false);
  const lastActive = useRef(Date.now());

  useEffect(() => {
    const resetActivity = () => {
      lastActive.current = Date.now();
      setIsIdleDisturbed(false);
      setInactivityProgress(0);
    };

    const interval = setInterval(() => {
      if (document.hidden) {
        lastActive.current = Date.now();
        setIsIdleDisturbed(false);
        setInactivityProgress(0);
        return;
      }

      const idle = Date.now() - lastActive.current;
      setIsIdleDisturbed(idle >= I.subtleAt);

      let contribution = 0;
      if (idle >= I.accelerateAt) {
        const span = Math.max(1, I.fullAt - I.accelerateAt);
        const extra = Math.min((idle - I.accelerateAt) / span, 1);
        contribution = 0.20 + extra * (I.maxContrib - 0.20);
      } else if (idle >= I.subtleAt) {
        const span = Math.max(1, I.accelerateAt - I.subtleAt);
        contribution = ((idle - I.subtleAt) / span) * 0.20;
      }

      setInactivityProgress(prev => (Math.abs(prev - contribution) >= 0.01 ? contribution : prev));
    }, 200);

    EVENTS.forEach(e => window.addEventListener(e, resetActivity, { passive: true }));
    document.addEventListener('scroll', resetActivity, { passive: true, capture: true });
    document.addEventListener('visibilitychange', resetActivity);

    return () => {
      clearInterval(interval);
      EVENTS.forEach(e => window.removeEventListener(e, resetActivity));
      document.removeEventListener('scroll', resetActivity, { capture: true });
      document.removeEventListener('visibilitychange', resetActivity);
    };
  }, []);

  return { inactivityProgress, isIdleDisturbed };
}
