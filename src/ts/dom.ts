export type CleanupFn = () => void;

export interface CleanupRegistry {
  add(fn: CleanupFn): void;
  destroy(): void;
}

export function createCleanupRegistry(): CleanupRegistry {
  const callbacks: CleanupFn[] = [];
  let destroyed = false;

  return {
    add(fn: CleanupFn): void {
      if (destroyed) {
        fn();
        return;
      }
      callbacks.push(fn);
    },
    destroy(): void {
      if (destroyed) {
        return;
      }
      destroyed = true;
      for (let i = callbacks.length - 1; i >= 0; i -= 1) {
        const cb = callbacks[i];
        if (cb) {
          cb();
        }
      }
      callbacks.length = 0;
    },
  };
}

export function isHTMLElement(value: unknown): value is HTMLElement {
  return value instanceof HTMLElement;
}

export function isHTMLButtonElement(value: unknown): value is HTMLButtonElement {
  return value instanceof HTMLButtonElement;
}

export function queryElement<T extends Element>(
  selector: string,
  guard: (node: Element) => node is T,
  root: ParentNode = document,
): T | null {
  const found = root.querySelector(selector);
  if (!found || !guard(found)) {
    return null;
  }
  return found;
}

export function queryAllElements<T extends Element>(
  selector: string,
  guard: (node: Element) => node is T,
  root: ParentNode = document,
): T[] {
  const nodes = root.querySelectorAll(selector);
  const result: T[] = [];
  nodes.forEach((node) => {
    if (guard(node)) {
      result.push(node);
    }
  });
  return result;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return queryAllElements(FOCUSABLE_SELECTOR, isHTMLElement, container).filter(
    (el) => !el.hasAttribute('hidden') && el.offsetParent !== null,
  );
}

export function trapFocusKeydown(
  event: KeyboardEvent,
  container: HTMLElement,
): void {
  if (event.key !== 'Tab') {
    return;
  }
  const focusables = getFocusableElements(container);
  if (focusables.length === 0) {
    event.preventDefault();
    return;
  }

  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (!first || !last) {
    return;
  }

  if (event.shiftKey) {
    if (
      document.activeElement === first ||
      !container.contains(document.activeElement)
    ) {
      event.preventDefault();
      last.focus();
    }
  } else if (
    document.activeElement === last ||
    !container.contains(document.activeElement)
  ) {
    event.preventDefault();
    first.focus();
  }
}
