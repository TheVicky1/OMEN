import { useState, useEffect, useCallback } from 'react';
import { isValidMeetingId } from '../utils/uuid.js';

export type RouterView = 'home' | 'room' | 'invalid';

export interface RouteParseResult {
  view: RouterView;
  meetingId: string | null;
  isValidId: boolean;
}

export interface RoomRouterState extends RouteParseResult {
  navigateToRoom: (meetingId: string) => void;
  navigateToHome: () => void;
}

/**
 * Pure route parser given a pathname string.
 */
export function parseRoute(pathname: string): RouteParseResult {
  if (!pathname) {
    return { view: 'home', meetingId: null, isValidId: true };
  }

  const segments = pathname.split('/').filter(Boolean);

  // Home route: "/"
  if (segments.length === 0) {
    return { view: 'home', meetingId: null, isValidId: true };
  }

  // Room route: "/room/:meetingId" or "/:meetingId"
  let candidateId: string | null = null;
  if (segments[0] === 'room' && segments.length >= 2) {
    candidateId = segments[1];
  } else if (segments.length === 1 && segments[0] !== 'room') {
    candidateId = segments[0];
  }

  if (candidateId) {
    if (isValidMeetingId(candidateId)) {
      return { view: 'room', meetingId: candidateId.toLowerCase(), isValidId: true };
    }
    return { view: 'invalid', meetingId: candidateId, isValidId: false };
  }

  return { view: 'invalid', meetingId: null, isValidId: false };
}

function getBasePrefix(): string {
  const base = import.meta.env.BASE_URL || '/';
  if (base === '/') return '';
  return base.endsWith('/') ? base.slice(0, -1) : base;
}

function stripBasePrefix(pathname: string): string {
  const prefix = getBasePrefix();
  if (!prefix) return pathname;
  if (pathname === prefix || pathname === `${prefix}/`) return '/';
  if (pathname.startsWith(`${prefix}/`)) {
    return pathname.slice(prefix.length);
  }
  return pathname;
}

function parseCurrentRoute(): RouteParseResult {
  if (typeof window === 'undefined') {
    return { view: 'home', meetingId: null, isValidId: true };
  }
  return parseRoute(stripBasePrefix(window.location.pathname));
}

export function useRoomRouter(): RoomRouterState {
  const [routeState, setRouteState] = useState<RouteParseResult>(parseCurrentRoute);

  useEffect(() => {
    const handlePopState = () => {
      setRouteState(parseCurrentRoute());
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigateToRoom = useCallback((meetingId: string) => {
    const cleanId = meetingId.trim().toLowerCase();
    const targetPath = `${getBasePrefix()}/room/${cleanId}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    setRouteState(parseCurrentRoute());
  }, []);

  const navigateToHome = useCallback(() => {
    const homePath = `${getBasePrefix()}/`;
    if (window.location.pathname !== homePath) {
      window.history.pushState(null, '', homePath);
    }
    setRouteState({ view: 'home', meetingId: null, isValidId: true });
  }, []);

  return {
    view: routeState.view,
    meetingId: routeState.meetingId,
    isValidId: routeState.isValidId,
    navigateToRoom,
    navigateToHome,
  };
}
