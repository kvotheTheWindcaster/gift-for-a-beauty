import {
  type CleanupFn,
  createCleanupRegistry,
  getFocusableElements,
  isHTMLButtonElement,
  isHTMLElement,
  queryAllElements,
  queryElement,
  trapFocusKeydown,
} from './dom.ts';
import type { ViewportController } from './viewport.ts';

function isHTMLAnchorElement(node: Element): node is HTMLAnchorElement {
  return node instanceof HTMLAnchorElement;
}

export function initMobileNavigation(
  viewport: ViewportController,
): CleanupFn {
  const cleanup = createCleanupRegistry();

  const toggleBtn = queryElement('[data-menu-toggle]', isHTMLButtonElement);
  const closeBtn = queryElement('[data-drawer-close]', isHTMLButtonElement);
  const drawer = queryElement('[data-mobile-drawer]', isHTMLElement);
  const backdrop = queryElement('[data-drawer-backdrop]', isHTMLElement);

  let isOpen = false;
  let lastFocusedElement: HTMLElement | null = null;

  const setDrawerState = (open: boolean, restoreFocus = true): void => {
    if (!drawer || !backdrop || !toggleBtn || isOpen === open) {
      return;
    }

    isOpen = open;
    drawer.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    toggleBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('is-scroll-locked', open);

    if (open) {
      lastFocusedElement = isHTMLElement(document.activeElement)
        ? document.activeElement
        : toggleBtn;
      const focusables = getFocusableElements(drawer);
      const firstTarget = closeBtn ?? focusables[0];
      if (firstTarget) {
        window.requestAnimationFrame(() => firstTarget.focus());
      }
    } else if (restoreFocus && lastFocusedElement) {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  };

  if (toggleBtn && drawer && backdrop) {
    const handleToggleClick = (): void => {
      setDrawerState(!isOpen);
    };

    const handleCloseClick = (): void => {
      setDrawerState(false);
    };

    const handleKeydown = (event: KeyboardEvent): void => {
      if (!isOpen) {
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        setDrawerState(false);
        return;
      }
      trapFocusKeydown(event, drawer);
    };

    toggleBtn.addEventListener('click', handleToggleClick);
    backdrop.addEventListener('click', handleCloseClick);
    closeBtn?.addEventListener('click', handleCloseClick);
    document.addEventListener('keydown', handleKeydown);

    const drawerLinks = queryAllElements(
      '[data-drawer-link]',
      isHTMLAnchorElement,
      drawer,
    );
    drawerLinks.forEach((link) => {
      const onLinkClick = (): void => {
        setDrawerState(false, false);
      };
      link.addEventListener('click', onLinkClick);
      cleanup.add(() => link.removeEventListener('click', onLinkClick));
    });

    const unsubscribeViewport = viewport.onChange((state) => {
      if (
        isOpen &&
        (state.breakpoint === 'desktop' || state.breakpoint === 'wide')
      ) {
        setDrawerState(false, false);
      }
    });

    cleanup.add(() => {
      toggleBtn.removeEventListener('click', handleToggleClick);
      backdrop.removeEventListener('click', handleCloseClick);
      closeBtn?.removeEventListener('click', handleCloseClick);
      document.removeEventListener('keydown', handleKeydown);
      unsubscribeViewport();
      document.body.classList.remove('is-scroll-locked');
    });
  }

  // Highlight active section in desktop nav on scroll
  const navLinks = queryAllElements(
    '[data-nav-link]',
    isHTMLAnchorElement,
  );
  const sectionMap = new Map<HTMLElement, HTMLAnchorElement>();

  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (href && href.startsWith('#') && href.length > 1) {
      const target = document.getElementById(href.slice(1));
      if (target) {
        sectionMap.set(target, link);
      }
    }
  });

  if (sectionMap.size > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || !isHTMLElement(entry.target)) {
            return;
          }
          const activeLink = sectionMap.get(entry.target);
          if (!activeLink) {
            return;
          }
          navLinks.forEach((link) => {
            if (link === activeLink) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      {
        rootMargin: '-25% 0px -60% 0px',
        threshold: 0,
      },
    );

    sectionMap.forEach((_link, section) => observer.observe(section));
    cleanup.add(() => observer.disconnect());
  }

  return () => cleanup.destroy();
}
