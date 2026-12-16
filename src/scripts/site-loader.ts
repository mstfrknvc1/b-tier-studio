const overlay = document.querySelector<HTMLElement>('[data-site-loader]');

if (overlay && document.documentElement.hasAttribute('data-site-loading')) {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const started = Number(root.dataset.siteLoading) || performance.now();
  // Keep background controls out of keyboard navigation while the overlay is visible.
  const content = [...document.body.children].filter((element): element is HTMLElement =>
    element instanceof HTMLElement && element !== overlay &&
    !['SCRIPT', 'STYLE'].includes(element.tagName) && !element.inert);
  content.forEach(element => { element.inert = true; element.dataset.loaderInert = ''; });

  let closing = false;
  let released = false;
  let observer: MutationObserver | undefined;
  let safetyTimer: number;
  let releaseTimer: number | undefined;
  const release = () => {
    if (released) return;
    released = true;
    window.clearTimeout(releaseTimer);
    root.removeAttribute('data-site-loading');
    content.forEach(element => { element.inert = false; delete element.dataset.loaderInert; });
    overlay.remove();
  };
  const dismiss = (immediate = false) => {
    if (closing) return;
    closing = true;
    observer?.disconnect();
    window.clearTimeout(safetyTimer);
    if (immediate || reducedMotion) { release(); return; }
    overlay.addEventListener('transitionend', event => {
      if (event.target === overlay && event.propertyName === 'opacity') release();
    }, { once: true });
    overlay.dataset.leaving = '';
    releaseTimer = window.setTimeout(release, 450);
  };
  const wait = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));
  const hero = document.querySelector<HTMLElement>('[data-world-scene][data-scene="hero"]');
  const heroRect = hero?.getBoundingClientRect();
  const heroInView = Boolean(heroRect && heroRect.bottom > -100 && heroRect.top < window.innerHeight + 100);
  const sceneReady = new Promise<void>(resolve => {
    if (!hero || !heroInView || hero.dataset.ready || hero.dataset.failed) { resolve(); return; }
    observer = new MutationObserver(() => {
      if (!hero.dataset.ready && !hero.dataset.failed) return;
      observer?.disconnect();
      resolve();
    });
    observer.observe(hero, { attributes: true, attributeFilter: ['data-ready', 'data-failed'] });
  });
  // Wait only for the initial view; lower-page media keeps loading independently.
  const fontsReady = document.fonts?.ready ?? Promise.resolve();
  safetyTimer = window.setTimeout(() => dismiss(), 6000);
  Promise.all([sceneReady, fontsReady]).then(async () => {
    const minDuration = reducedMotion ? 0 : (hero && heroInView ? 2350 : 600);
    await wait(Math.max(0, minDuration - (performance.now() - started)));
    requestAnimationFrame(() => requestAnimationFrame(() => dismiss()));
  });
  window.addEventListener('pagehide', () => dismiss(true), { once: true });
  window.addEventListener('pageshow', event => { if (event.persisted) dismiss(true); });
}
