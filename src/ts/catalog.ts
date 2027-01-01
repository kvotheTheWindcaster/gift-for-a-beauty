import {
  type CleanupFn,
  createCleanupRegistry,
  isHTMLButtonElement,
  isHTMLElement,
  queryAllElements,
  queryElement,
} from './dom.ts';

export type ServiceCategory =
  | 'all'
  | 'lips-brows'
  | 'skin-body'
  | 'laser-precision';

const VALID_CATEGORIES: ReadonlySet<string> = new Set<ServiceCategory>([
  'all',
  'lips-brows',
  'skin-body',
  'laser-precision',
]);

function isServiceCategory(value: string | undefined): value is ServiceCategory {
  return typeof value === 'string' && VALID_CATEGORIES.has(value);
}

export function initServiceCatalog(): CleanupFn {
  const cleanup = createCleanupRegistry();

  const tabList = queryElement('[data-catalog-tablist]', isHTMLElement);
  const tabPanel = queryElement('#catalog-panel', isHTMLElement);
  const tabs = queryAllElements('[data-catalog-tab]', isHTMLButtonElement);
  const cards = queryAllElements('[data-service-card]', isHTMLElement);
  const statusRegion = queryElement('[data-catalog-status]', isHTMLElement);

  const selectCategory = (category: ServiceCategory): void => {
    let visibleCount = 0;

    tabs.forEach((tab) => {
      const isSelected = tab.dataset['category'] === category;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      if (isSelected && tabPanel && tab.id) {
        tabPanel.setAttribute('aria-labelledby', tab.id);
      }
    });

    cards.forEach((card) => {
      const cardCategory = card.dataset['category'];
      const matches = category === 'all' || cardCategory === category;
      card.hidden = !matches;
      if (matches) {
        visibleCount += 1;
      }
    });

    if (statusRegion) {
      const activeTab = tabs.find(
        (tab) => tab.getAttribute('aria-selected') === 'true',
      );
      const label = activeTab?.textContent?.trim() ?? 'la categoría seleccionada';
      statusRegion.textContent = `Mostrando ${visibleCount} ${
        visibleCount === 1 ? 'tratamiento' : 'tratamientos'
      } en ${label}.`;
    }
  };

  if (tabList && tabs.length > 0) {
    tabs.forEach((tab, index) => {
      const onClick = (): void => {
        const category = tab.dataset['category'];
        if (isServiceCategory(category)) {
          selectCategory(category);
        }
      };

      const onKeydown = (event: KeyboardEvent): void => {
        let targetIndex: number | null = null;

        if (event.key === 'ArrowRight') {
          targetIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft') {
          targetIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
          targetIndex = 0;
        } else if (event.key === 'End') {
          targetIndex = tabs.length - 1;
        }

        if (targetIndex === null) {
          return;
        }

        event.preventDefault();
        const targetTab = tabs[targetIndex];
        if (targetTab) {
          targetTab.focus();
          const category = targetTab.dataset['category'];
          if (isServiceCategory(category)) {
            selectCategory(category);
          }
        }
      };

      tab.addEventListener('click', onClick);
      tab.addEventListener('keydown', onKeydown);
      cleanup.add(() => {
        tab.removeEventListener('click', onClick);
        tab.removeEventListener('keydown', onKeydown);
      });
    });

    selectCategory('all');
  }

  // Inline Quick Summary disclosures inside each treatment card
  const summaryButtons = queryAllElements(
    '[data-summary-trigger]',
    isHTMLButtonElement,
  );

  summaryButtons.forEach((button) => {
    const controlsId = button.getAttribute('aria-controls');
    if (!controlsId) {
      return;
    }
    const panel = document.getElementById(controlsId);
    if (!panel) {
      return;
    }

    const onToggle = (): void => {
      const currentlyExpanded = button.getAttribute('aria-expanded') === 'true';
      const nextExpanded = !currentlyExpanded;
      button.setAttribute('aria-expanded', String(nextExpanded));
      panel.classList.toggle('is-open', nextExpanded);
      panel.setAttribute('aria-hidden', String(!nextExpanded));
    };

    button.addEventListener('click', onToggle);
    cleanup.add(() => button.removeEventListener('click', onToggle));
  });

  return () => cleanup.destroy();
}
