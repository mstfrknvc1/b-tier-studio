    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-in-view'); revealObserver.unobserve(entry.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element));
    const runways = [...document.querySelectorAll<HTMLElement>('[data-scroll-runway]')];
    const galleryRunways = [...document.querySelectorAll<HTMLElement>('[data-horizontal-gallery]')];
    const hero = document.querySelector<HTMLElement>('.hero');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobileLayout = window.matchMedia('(max-width: 700px)');
    const smootherstep = (value: number) => value * value * value * (value * (value * 6 - 15) + 10);
    const scrollPhase = (progress: number, start: number) => smootherstep(Math.max(0, Math.min(1, (progress - start) / (1 - start))));
    const orbitExit = (progress: number, direction: -1 | 1, distance: number, radius: number) => {
      const angle = progress * Math.PI * 2;
      const orbitRadius = radius * progress;
      return {
        x: direction * distance * progress - direction * orbitRadius * (1 - Math.cos(angle)),
        y: orbitRadius * Math.sin(angle),
      };
    };
    const sizeGalleries = () => galleryRunways.forEach((runway) => {
      const viewport = runway.querySelector<HTMLElement>('.gallery-sticky');
      const track = runway.querySelector<HTMLElement>('.gallery-track');
      if (!viewport || !track) return;
      if (reducedMotion) { runway.style.height = 'auto'; return; }
      const start = (window.innerWidth < 700 ? 22 : 40);
      const travel = Math.max(0, track.scrollWidth - viewport.clientWidth + start);
      runway.style.height = `${viewport.offsetHeight + travel}px`;
    });
    type HeadingStage = { heading: HTMLElement; contents: HTMLElement[]; clip: HTMLElement };
    const headingStages: HeadingStage[] = [...document.querySelectorAll<HTMLElement>('#hero-title,.project-word,#gallery-title,#about-title')].map((heading,index) => {
      const clip = heading.closest<HTMLElement>('.project-slide,section')!;
      const selector = heading.id === 'hero-title' ? '#hero-title,.hero-copy'
        : heading.classList.contains('project-word') ? '.project-word,.project-description'
        : heading.id === 'gallery-title' ? '.gallery-heading'
        : heading.id === 'about-title' ? '#about-title,.about-copy,.about-values'
        : '#community-title,.community-copy,.contact-lines';
      heading.classList.add('heading-stage');
      heading.style.setProperty('--heading-entry-x', index % 2 ? '110vw' : '-110vw');
      return { heading, clip, contents: [...clip.querySelectorAll<HTMLElement>(selector)] };
    });
    const updateHeadingVisibility = () => {
      if (mobileLayout.matches) {
        headingStages.forEach(stage => stage.heading.classList.remove('heading-waiting'));
        return;
      }
      const active = headingStages.findIndex(stage => {
        const clip = stage.clip.getBoundingClientRect();
        return stage.contents.some(content => {
          const rect = content.getBoundingClientRect();
          const entryOffset = content === stage.heading ? Number.parseFloat(getComputedStyle(content).translate) || 0 : 0;
          return Math.min(rect.right - entryOffset, clip.right, innerWidth) > Math.max(rect.left - entryOffset, clip.left, 0) + 1
            && Math.min(rect.bottom, clip.bottom, innerHeight) > Math.max(rect.top, clip.top, 0) + 1;
        });
      });
      headingStages.forEach((stage,index) => stage.heading.classList.toggle('heading-waiting', index !== active));
    };
    let sceneFrame = 0;
    const updateScrollScenes = () => {
      sceneFrame = 0;
      const viewport = window.innerHeight;
      const mobile = mobileLayout.matches;
      const mobileTitles: Array<{ heading: HTMLElement; description: HTMLElement; photo: HTMLElement; progress: number }> = [];
      if (hero) {
        const heroProgress = Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / Math.max(1, hero.offsetHeight)));
        const titleExit = scrollPhase(heroProgress, 0.48);
        const modelExit = scrollPhase(heroProgress, 0.56);
        const copyExit = scrollPhase(heroProgress, 0.68);
        const titlePath = mobile ? { x: 0, y: -viewport * 0.35 * titleExit } : orbitExit(titleExit, -1, window.innerWidth * 0.96, viewport * 0.06);
        const modelPath = orbitExit(modelExit, 1, window.innerWidth * 1.08, viewport * 0.08);
        const copyPath = orbitExit(copyExit, 1, window.innerWidth * 0.42, viewport * 0.045);
        hero.style.setProperty('--hero-exit', modelExit.toFixed(3));
        hero.style.setProperty('--hero-title-x', `${titlePath.x}px`);
        hero.style.setProperty('--hero-title-y', `${titlePath.y}px`);
        hero.style.setProperty('--hero-title-scale', `${1 + titleExit * 0.1}`);
        hero.style.setProperty('--hero-model-x', `${modelPath.x}px`);
        hero.style.setProperty('--hero-model-y', `${modelPath.y}px`);
        hero.style.setProperty('--hero-model-rotation', `${28 * modelExit}deg`);
        hero.style.setProperty('--hero-copy-x', `${copyPath.x}px`);
        hero.style.setProperty('--hero-copy-y', `${copyPath.y}px`);
      }
      runways.forEach((runway) => {
        const height = runway.offsetHeight;
        const isPinned = height > viewport + 50;
        const distance = isPinned ? Math.max(1, height - viewport) : Math.max(viewport, height);
        const documentTop = runway.getBoundingClientRect().top + window.scrollY;
        const progress = Math.max(0, Math.min(1, (window.scrollY - documentTop) / distance));
        const titleExit = scrollPhase(progress, mobile ? 0.48 : 0.52);
        const titleGrowth = mobile ? scrollPhase(progress, 0.38) : 0;
        const modelExit = scrollPhase(progress, 0.58);
        const copyExit = scrollPhase(progress, 0.7);
        const photoProgress = reducedMotion ? 1 : smootherstep(Math.max(0, Math.min(1, (progress - 0.6) / 0.22)));
        runway.style.setProperty('--news-photo-progress', photoProgress.toFixed(3));
        runway.classList.toggle('is-photo-stage', photoProgress >= 0.45);
        const copyTravel = reducedMotion ? 1 : smootherstep(Math.max(0, Math.min(1, (progress - 0.5) / 0.14)));
        const copyLift = reducedMotion ? 1 : smootherstep(Math.max(0, Math.min(1, (progress - 0.77) / 0.08)));
        runway.style.setProperty('--news-copy-travel', copyTravel.toFixed(3));
        runway.classList.toggle('news-on-right', runway.dataset.story === 'okego' || copyTravel > 0.85);
        runway.style.setProperty('--news-copy-lift', copyLift.toFixed(3));
        const model = runway.querySelector<HTMLElement>('.project-model');
        const okegoScene = model?.dataset.scene === 'okego';
        const titlePath = mobile ? { x: 0, y: -viewport * 0.45 * titleExit } : orbitExit(titleExit, 1, window.innerWidth * 1.08, viewport * 0.05);
        const modelPath = orbitExit(modelExit, okegoScene ? 1 : -1, window.innerWidth * (okegoScene ? 1.05 : 0.96), viewport * 0.1);
        const copyPath = orbitExit(copyExit, 1, window.innerWidth * 0.36, viewport * 0.045);
        // Keep the complete news beside its photo after the model leaves.
        copyPath.x *= 1 - photoProgress;
        copyPath.y *= 1 - photoProgress;
        runway.style.setProperty('--title-x', `${titlePath.x}px`);
        runway.style.setProperty('--title-y', `${titlePath.y}px`);
        runway.style.setProperty('--title-scale', `${mobile ? 1 + titleGrowth * 0.12 : 1 - titleExit * 0.035}`);
        runway.style.setProperty('--model-x', `${modelPath.x}px`);
        runway.style.setProperty('--model-y', `${modelPath.y}px`);
        runway.style.setProperty('--model-rotation', '0deg');
        runway.style.setProperty('--model-scale', `${1 + modelExit * 0.1}`);
        model?.style.setProperty('--scroll-turn-right', okegoScene ? Math.min(1, modelExit * 1.9).toFixed(3) : '0');
        runway.style.setProperty('--copy-x', `${copyPath.x}px`);
        runway.style.setProperty('--copy-y', `${copyPath.y}px`);
        runway.style.setProperty('--cue-y', `${copyPath.y * 0.65}px`);
        const newsHeading = runway.querySelector<HTMLElement>('.project-description h3');
        if (newsHeading && mobile) {
          const description = runway.querySelector<HTMLElement>('.project-description')!;
          const photo = runway.querySelector<HTMLElement>('.project-news-visual')!;
          // Move the actual news title into the space above the incoming photo.
          // Offset positions exclude the title's own transform, so scrolling back is stable.
          mobileTitles.push({ heading: newsHeading, description, photo, progress: photoProgress });
        } else newsHeading?.style.removeProperty('--mobile-news-title-y');
      });
      galleryRunways.forEach((runway) => {
        const viewport = runway.querySelector<HTMLElement>('.gallery-sticky');
        const track = runway.querySelector<HTMLElement>('.gallery-track');
        const progressBar = runway.querySelector<HTMLElement>('.gallery-progress span');
        if (!viewport || !track || reducedMotion) return;
        const distance = Math.max(1, runway.offsetHeight - viewport.offsetHeight);
        const documentTop = runway.getBoundingClientRect().top + window.scrollY;
        const stickyOffset = mobileLayout.matches ? Number.parseFloat(getComputedStyle(viewport).top) || 0 : 0;
        const progress = Math.max(0, Math.min(1, (window.scrollY - documentTop + stickyOffset) / distance));
        const start = (window.innerWidth < 700 ? 22 : 40);
        const viewportWidth = viewport.clientWidth;
        const travel = Math.max(0, track.scrollWidth - viewportWidth + start);
        const trackX = start - progress * travel;
        const cards = Array.from(track.querySelectorAll<HTMLElement>('.gallery-card'), (card) => {
          const cardCenter = trackX + card.offsetLeft + card.offsetWidth / 2;
          const signedDistance = (cardCenter - viewportWidth / 2) / Math.max(1, viewportWidth * 0.95);
          return { card, signedDistance };
        });
        track.style.transform = `translate3d(${trackX}px, -50%, 0)`;
        cards.forEach(({ card, signedDistance }) => {
          const distance = Math.abs(signedDistance);
          const focus = Math.max(0, 1 - distance);
          card.style.setProperty('--card-scale', `${0.94 + focus * 0.06}`);
          card.style.setProperty('--card-scene-rotation', `${signedDistance * -16}deg`);
        });
        if (progressBar) progressBar.style.transform = `scaleX(${progress})`;
      });
      const titlePositions = mobileTitles.map(({ heading, description, photo, progress }) => {
        const targetTop = Math.max(104 + viewport * 0.015, photo.offsetTop - heading.offsetHeight - 20);
        const naturalTop = description.offsetTop + heading.offsetTop;
        return { heading, lift: Math.max(0, naturalTop - targetTop) * progress };
      });
      titlePositions.forEach(({ heading, lift }) => heading.style.setProperty('--mobile-news-title-y', `${-lift}px`));
      updateHeadingVisibility();
    };
    const scheduleScrollScenes = () => { if (!sceneFrame) sceneFrame = requestAnimationFrame(updateScrollScenes); };
    const resizeScenes = () => { sizeGalleries(); scheduleScrollScenes(); };
    sizeGalleries();
    window.addEventListener('load', sizeGalleries, { once: true });
    window.addEventListener('resize', resizeScenes, { passive: true });
    window.addEventListener('site-nav-resize', resizeScenes);
    document.fonts?.ready.then(() => { sizeGalleries(); scheduleScrollScenes(); });
    window.addEventListener('scroll', scheduleScrollScenes, { passive: true });
    updateScrollScenes();
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) resizeScenes();
    });
    window.addEventListener('pagehide', (event) => {
      if (event.persisted) return;

      revealObserver.disconnect();
      window.removeEventListener('scroll', scheduleScrollScenes);
      window.removeEventListener('resize', resizeScenes);
      window.removeEventListener('site-nav-resize', resizeScenes);
      cancelAnimationFrame(sceneFrame);
    });
