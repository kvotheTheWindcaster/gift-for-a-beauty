import {
  type CleanupFn,
  createCleanupRegistry,
  isHTMLButtonElement,
  isHTMLElement,
  queryAllElements,
  queryElement,
  trapFocusKeydown,
} from './dom.ts';

type GuideId = 'oily-skin' | 'hollywood-peel' | 'lip-blushing';

interface LearningGuide {
  readonly eyebrow: string;
  readonly title: string;
  readonly intro: string;
  readonly bullets: readonly string[];
  readonly note: string;
  readonly waHref: string;
}

const GUIDES: Readonly<Record<GuideId, LearningGuide>> = {
  'oily-skin': {
    eyebrow: 'Micro-Aprendizaje · Cejas y Biología de la Piel',
    title: 'Retención de Pigmento en Piel Grasa',
    intro:
      'El exceso de sebo acelera la renovación epidérmica y suaviza los trazos finos más rápido que en una piel seca o normal. Evaluar la oleosidad durante la valoración evita que los trazos se difuminen antes de tiempo.',
    bullets: [
      'La piel mixta o con zona T grasa retiene notablemente mejor técnicas híbridas de sombreado suave o efecto polvo que el microblading aislado.',
      'Evitar bálsamos oclusivos pesados durante los días 2 a 7 permite que el poro respire y reduce la migración del pigmento.',
      'Es normal programar un retoque de color cada 12 a 18 meses, frente a los 24 meses habituales en pieles más secas.',
    ],
    note: 'Evaluamos la densidad del poro bajo luz natural de estudio antes de preparar tu tono: nunca aplicamos una técnica única para todas.',
    waHref:
      'https://wa.me/525500000000?text=Hola%20Salud%20y%20Arte%20by%20Guadalupe%20Resendez%2C%20tengo%20piel%20grasa%20o%20mixta%20y%20me%20gustar%C3%ADa%20orientaci%C3%B3n%20honesta%20sobre%20retenci%C3%B3n%20en%20cejas.',
  },
  'hollywood-peel': {
    eyebrow: 'Micro-Aprendizaje · Rejuvenecimiento con Láser de Carbón',
    title: 'Sensación del Hollywood Peel (Parte 1/2)',
    intro:
      'Una capa fina de loción de carbón activado de grado profesional se adhiere a la grasa superficial y células muertas antes de que los pulsos suaves de láser Q-switched la vaporicen, afinando poros sin descamación.',
    bullets: [
      'Se siente como un cosquilleo tibio rápido acompañado de pequeños chasquidos suaves: molestia de 2/10 sin necesidad de anestesia tópica.',
      'Un ligero rubor rosado suele ceder en 30 a 60 minutos, permitiéndote volver al trabajo o a una cena el mismo día.',
      'Aplicar protector solar FPS 50 a diario durante los siguientes 7 días prolonga la luminosidad y protege la piel.',
    ],
    note: 'Ideal de 2 a 5 días antes de un evento especial para lograr una piel luminosa sin reposo ni descamación.',
    waHref:
      'https://wa.me/525500000000?text=Hola%20Salud%20y%20Arte%20by%20Guadalupe%20Resendez%2C%20tengo%20una%20duda%20sobre%20el%20Hollywood%20Peel%20L%C3%A1ser.',
  },
  'lip-blushing': {
    eyebrow: 'Micro-Aprendizaje · Evolución del Color Sanado',
    title: 'Lip Blushing Recién Hecho vs. Sanado',
    intro:
      'Inmediatamente después del lip blushing o la neutralización de subtono, el pigmento permanece en la capa más superficial y luce entre un 40% y 50% más intenso que el resultado sanado final.',
    bullets: [
      'Días 1–2: Tono cálido similar a un labial definido con ligera inflamación que desciende en las primeras 24 horas.',
      'Días 3–5: Ligera descamación translúcida que da paso a una fase temporal muy tenue mientras la piel se regenera.',
      'Semanas 4–6: El tono rosa suave o nude cálido vuelve a aflorar de manera uniforme con un acabado natural de labio sano.',
    ],
    note: 'Todas las fotografías de nuestra galería se toman entre las 6 y 8 semanas posteriores bajo luz natural sin filtros.',
    waHref:
      'https://wa.me/525500000000?text=Hola%20Salud%20y%20Arte%20by%20Guadalupe%20Resendez%2C%20quisiera%20preguntar%20sobre%20Lip%20Blushing%20y%20neutralizaci%C3%B3n%20de%20labios.',
  },
};

function isGuideId(value: string | undefined): value is GuideId {
  return (
    value === 'oily-skin' ||
    value === 'hollywood-peel' ||
    value === 'lip-blushing'
  );
}

export function initLearningModal(): CleanupFn {
  const cleanup = createCleanupRegistry();

  const backdrop = queryElement('[data-guide-backdrop]', isHTMLElement);
  const modal = queryElement('[data-guide-modal]', isHTMLElement);
  const closeBtn = queryElement('[data-guide-close]', isHTMLButtonElement);
  const eyebrowEl = queryElement('[data-guide-eyebrow]', isHTMLElement);
  const titleEl = queryElement('[data-guide-title]', isHTMLElement);
  const introEl = queryElement('[data-guide-intro]', isHTMLElement);
  const pointsEl = queryElement('[data-guide-points]', isHTMLElement);
  const noteEl = queryElement('[data-guide-note]', isHTMLElement);
  const waLink = queryElement(
    '[data-guide-wa]',
    (node): node is HTMLAnchorElement => node instanceof HTMLAnchorElement,
  );
  const triggers = queryAllElements('[data-guide-trigger]', isHTMLButtonElement);

  if (
    !backdrop ||
    !modal ||
    !closeBtn ||
    !eyebrowEl ||
    !titleEl ||
    !introEl ||
    !pointsEl ||
    !noteEl ||
    !waLink
  ) {
    return () => cleanup.destroy();
  }

  let isOpen = false;
  let lastTrigger: HTMLElement | null = null;

  const closeModal = (): void => {
    if (!isOpen) {
      return;
    }
    isOpen = false;
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-scroll-locked');

    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  const openModal = (id: GuideId, trigger: HTMLElement): void => {
    const guide = GUIDES[id];
    lastTrigger = trigger;

    eyebrowEl.textContent = guide.eyebrow;
    titleEl.textContent = guide.title;
    introEl.textContent = guide.intro;
    noteEl.textContent = guide.note;
    waLink.href = guide.waHref;

    pointsEl.replaceChildren();
    guide.bullets.forEach((bullet) => {
      const li = document.createElement('li');
      li.textContent = bullet;
      pointsEl.appendChild(li);
    });

    isOpen = true;
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-scroll-locked');

    window.requestAnimationFrame(() => closeBtn.focus());
  };

  triggers.forEach((trigger) => {
    const onClick = (): void => {
      const id = trigger.dataset['guideId'];
      if (isGuideId(id)) {
        openModal(id, trigger);
      }
    };
    trigger.addEventListener('click', onClick);
    cleanup.add(() => trigger.removeEventListener('click', onClick));
  });

  const onBackdropClick = (event: MouseEvent): void => {
    if (event.target === backdrop) {
      closeModal();
    }
  };

  const onKeydown = (event: KeyboardEvent): void => {
    if (!isOpen) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
      return;
    }
    trapFocusKeydown(event, modal);
  };

  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', onBackdropClick);
  document.addEventListener('keydown', onKeydown);

  cleanup.add(() => {
    closeBtn.removeEventListener('click', closeModal);
    backdrop.removeEventListener('click', onBackdropClick);
    document.removeEventListener('keydown', onKeydown);
    document.body.classList.remove('is-scroll-locked');
  });

  return () => cleanup.destroy();
}
