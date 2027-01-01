import {
  type CleanupFn,
  createCleanupRegistry,
  isHTMLElement,
  queryElement,
} from './dom.ts';

export type BreakpointName = 'mobile' | 'tablet' | 'desktop' | 'wide';

export interface ViewportState {
  readonly width: number;
  readonly height: number;
  readonly breakpoint: BreakpointName;
}

export interface ViewportController {
  getState(): ViewportState;
  onChange(listener: (state: ViewportState) => void): CleanupFn;
  destroy(): void;
}

function resolveBreakpoint(width: number): BreakpointName {
  if (width >= 1280) {
    return 'wide';
  }
  if (width >= 1024) {
    return 'desktop';
  }
  if (width >= 768) {
    return 'tablet';
  }
  return 'mobile';
}

function readViewportState(): ViewportState {
  const width = window.innerWidth;
  const height = window.innerHeight;
  return {
    width,
    height,
    breakpoint: resolveBreakpoint(width),
  };
}

export function initViewportController(debounceMs = 120): ViewportController {
  const cleanup = createCleanupRegistry();
  const listeners = new Set<(state: ViewportState) => void>();
  const header = queryElement('[data-site-header]', isHTMLElement);

  let currentState = readViewportState();
  let resizeTimer: number | null = null;
  let scrollRafId: number | null = null;

  const applyBreakpointAttribute = (state: ViewportState): void => {
    document.documentElement.dataset['viewport'] = state.breakpoint;
  };

  const syncHeaderScrollState = (): void => {
    scrollRafId = null;
    if (!header) {
      return;
    }
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };

  const handleScroll = (): void => {
    if (scrollRafId !== null) {
      return;
    }
    scrollRafId = window.requestAnimationFrame(syncHeaderScrollState);
  };

  const handleResize = (): void => {
    if (resizeTimer !== null) {
      window.clearTimeout(resizeTimer);
    }
    resizeTimer = window.setTimeout(() => {
      resizeTimer = null;
      const nextState = readViewportState();
      const changed =
        nextState.width !== currentState.width ||
        nextState.height !== currentState.height ||
        nextState.breakpoint !== currentState.breakpoint;

      currentState = nextState;
      applyBreakpointAttribute(currentState);

      if (changed) {
        listeners.forEach((listener) => listener(currentState));
      }
    }, debounceMs);
  };

  applyBreakpointAttribute(currentState);
  syncHeaderScrollState();

  window.addEventListener('resize', handleResize, { passive: true });
  window.addEventListener('scroll', handleScroll, { passive: true });

  cleanup.add(() => {
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('scroll', handleScroll);
    if (resizeTimer !== null) {
      window.clearTimeout(resizeTimer);
      resizeTimer = null;
    }
    if (scrollRafId !== null) {
      window.cancelAnimationFrame(scrollRafId);
      scrollRafId = null;
    }
    listeners.clear();
  });

  return {
    getState(): ViewportState {
      return currentState;
    },
    onChange(listener: (state: ViewportState) => void): CleanupFn {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    destroy(): void {
      cleanup.destroy();
    },
  };
}
