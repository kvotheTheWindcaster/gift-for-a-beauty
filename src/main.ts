import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/desktop.css';
import './styles/mobile.css';

import { initFaqAccordions } from './ts/accordions.ts';
import { initServiceCatalog } from './ts/catalog.ts';
import { createCleanupRegistry } from './ts/dom.ts';
import { initLearningModal } from './ts/learningModal.ts';
import { initMobileNavigation } from './ts/navigation.ts';
import { initScrollReveal } from './ts/reveal.ts';
import { initViewportController } from './ts/viewport.ts';

function bootstrap(): () => void {
  document.documentElement.classList.add('js-ready');

  const cleanup = createCleanupRegistry();
  const viewport = initViewportController();

  cleanup.add(() => viewport.destroy());
  cleanup.add(initMobileNavigation(viewport));
  cleanup.add(initServiceCatalog());
  cleanup.add(initFaqAccordions());
  cleanup.add(initLearningModal());
  cleanup.add(initScrollReveal());

  return () => cleanup.destroy();
}

const teardown = bootstrap();

window.addEventListener('pagehide', teardown, { once: true });
