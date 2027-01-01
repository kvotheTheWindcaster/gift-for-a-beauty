import {
  type CleanupFn,
  createCleanupRegistry,
  isHTMLButtonElement,
  queryAllElements,
} from './dom.ts';

export function initFaqAccordions(): CleanupFn {
  const cleanup = createCleanupRegistry();
  const triggers = queryAllElements('[data-faq-trigger]', isHTMLButtonElement);

  triggers.forEach((trigger, index) => {
    const controlsId = trigger.getAttribute('aria-controls');
    if (!controlsId) {
      return;
    }
    const panel = document.getElementById(controlsId);
    if (!panel) {
      return;
    }

    const toggle = (): void => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const nextExpanded = !isExpanded;
      trigger.setAttribute('aria-expanded', String(nextExpanded));
      panel.classList.toggle('is-open', nextExpanded);
      panel.setAttribute('aria-hidden', String(!nextExpanded));
    };

    const onKeydown = (event: KeyboardEvent): void => {
      let nextIndex: number | null = null;
      if (event.key === 'ArrowDown') {
        nextIndex = (index + 1) % triggers.length;
      } else if (event.key === 'ArrowUp') {
        nextIndex = (index - 1 + triggers.length) % triggers.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = triggers.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        triggers[nextIndex]?.focus();
      }
    };

    trigger.addEventListener('click', toggle);
    trigger.addEventListener('keydown', onKeydown);
    cleanup.add(() => {
      trigger.removeEventListener('click', toggle);
      trigger.removeEventListener('keydown', onKeydown);
    });
  });

  return () => cleanup.destroy();
}
