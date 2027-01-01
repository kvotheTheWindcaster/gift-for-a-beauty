import {
  type CleanupFn,
  createCleanupRegistry,
  isHTMLElement,
  queryAllElements,
} from './dom.ts';

export function initScrollReveal(): CleanupFn {
  const cleanup = createCleanupRegistry();
  const targets = queryAllElements('[data-reveal]', isHTMLElement);

  if (targets.length === 0) {
    return () => cleanup.destroy();
  }

  const revealAll = (): void => {
    targets.forEach((el) => el.classList.add('is-visible'));
  };

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motionQuery.matches || !('IntersectionObserver' in window)) {
    revealAll();
    return () => cleanup.destroy();
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && isHTMLElement(entry.target)) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: '0px 0px -6% 0px',
      threshold: 0.08,
    },
  );

  targets.forEach((el) => observer.observe(el));

  const onMotionPreferenceChange = (event: MediaQueryListEvent): void => {
    if (event.matches) {
      revealAll();
      observer.disconnect();
    }
  };

  motionQuery.addEventListener('change', onMotionPreferenceChange);

  cleanup.add(() => {
    observer.disconnect();
    motionQuery.removeEventListener('change', onMotionPreferenceChange);
  });

  return () => cleanup.destroy();
}
