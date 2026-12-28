document.addEventListener('DOMContentLoaded', function () {
  const loadingScreen = document.querySelector('.loading-screen');
  const main = document.getElementById('main-content');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pixelGlitchTimer;

  {
    const siteHeader = document.querySelector('.site-header');
    const skipLink = document.querySelector('.skip-link');
    const loadingStage = document.querySelector('.loading-stage');
    const logoStage = document.querySelector('.intro-logo-stage');
    const logoButton = document.querySelector('.intro-logo-button');
    const loadingStartedAt = performance.now();
    const markWrap = document.querySelector('.loading-mark-wrap');
    const svg = markWrap.querySelector('svg');
    const canvas = markWrap.querySelector('canvas');
    const context = canvas.getContext('2d');

    siteHeader.inert = true;
    skipLink.inert = true;
    main.inert = true;

    if (context) {
      const image = new Image();
      image.onload = function () {
        function drawMark() {
          context.clearRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
        }

        drawMark();
        markWrap.classList.add('is-pixel-ready');

        if (reduceMotion.matches) {
          return;
        }

        pixelGlitchTimer = window.setInterval(function () {
          const shouldGlitch = Math.random() < 0.42;
          drawMark();
          markWrap.classList.toggle('is-glitching', shouldGlitch);

          if (!shouldGlitch) {
            return;
          }

          const sliceCount = 1 + Math.floor(Math.random() * 3);
          for (let index = 0; index < sliceCount; index += 1) {
            const y = Math.floor(Math.random() * canvas.height);
            const height = 1 + Math.floor(Math.random() * 3);
            const offset = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.floor(Math.random() * 7));
            context.clearRect(0, y, canvas.width, height);
            context.drawImage(image, 0, y, canvas.width, height, offset, y, canvas.width, height);
          }
        }, 75);
      };
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML);
    }

    function showLogoStage() {
      const minimumDisplayTime = 2000;
      const remainingDisplayTime = Math.max(
        0,
        minimumDisplayTime - (performance.now() - loadingStartedAt)
      );

      window.setTimeout(function () {
        window.clearInterval(pixelGlitchTimer);

        function revealLogo() {
          loadingStage.hidden = true;
          logoStage.hidden = false;
          logoStage.classList.add('is-visible');
          logoButton.focus();
        }

        if (reduceMotion.matches) {
          revealLogo();
          return;
        }

        loadingScreen.classList.add('is-logo-revealing');
        window.setTimeout(revealLogo, 420);
      }, remainingDisplayTime);
    }

    function revealPortfolio() {
      loadingScreen.classList.add('is-exiting');
      window.setTimeout(function () {
        loadingScreen.remove();
        document.documentElement.classList.remove('intro-active');
        siteHeader.inert = false;
        skipLink.inert = false;
        main.inert = false;
        main.setAttribute('aria-busy', 'false');
        document.getElementById('hero-title').focus({ preventScroll: true });
      }, reduceMotion.matches ? 0 : 520);
    }

    logoButton.addEventListener('click', function () {
      logoButton.disabled = true;
      logoStage.classList.add('is-entering');
      window.setTimeout(revealPortfolio, reduceMotion.matches ? 0 : 1000);
    });

    if (document.readyState === 'complete') {
      showLogoStage();
    } else {
      window.addEventListener('load', showLogoStage, { once: true });
    }
  }

  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.site-nav');
  const navLinks = Array.from(navigation.querySelectorAll('a[href^="#"]'));

  function setMenuOpen(isOpen) {
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    navigation.classList.toggle('is-open', isOpen);
    document.body.classList.toggle('menu-open', isOpen);
  }

  menuButton.addEventListener('click', function () {
    setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      setMenuOpen(false);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      setMenuOpen(false);
    }
  });

  document.addEventListener('click', function (event) {
    if (
      menuButton.getAttribute('aria-expanded') === 'true' &&
      !navigation.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });

  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

    revealElements.forEach(function (element) {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach(function (element) {
      element.classList.add('is-visible');
    });
  }

  const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
  const projectCards = Array.from(document.querySelectorAll('.project-card[data-category]'));

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      const filter = button.dataset.filter;
      filterButtons.forEach(function (filterButton) {
        filterButton.setAttribute('aria-pressed', String(filterButton === button));
      });

      projectCards.forEach(function (card) {
        card.hidden = filter !== 'all' && card.dataset.category !== filter;
      });
    });
  });

  const navSections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute('href'));
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }

        navLinks.forEach(function (link) {
          if (link.getAttribute('href') === '#' + entry.target.id) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });

    navSections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  const progressBar = document.querySelector('.scroll-progress');
  const backToTop = document.querySelector('.back-to-top-float');
  let scrollFrame = 0;

  function updateScrollState() {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    progressBar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, progress)) + ')';
    backToTop.hidden = window.scrollY < 650;
    scrollFrame = 0;
  }

  updateScrollState();

  window.addEventListener('scroll', function () {
    if (!scrollFrame) {
      scrollFrame = window.requestAnimationFrame(updateScrollState);
    }
  }, { passive: true });

  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  });

  const hero = document.querySelector('.hero');
  const heroVisual = document.querySelector('[data-tilt]');
  const heroPhoto = document.querySelector('.hero-photo-frame');
  const heroPhotoImage = heroPhoto.querySelector('.hero-photo-image');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const finePointer = window.matchMedia('(pointer: fine)');
  let portraitSwitching = false;

  heroPhoto.addEventListener('click', function () {
    if (portraitSwitching) {
      return;
    }

    portraitSwitching = true;
    const showCameraPortrait = !heroPhoto.classList.contains('is-alternate');

    function switchPortrait() {
      const imageSource = showCameraPortrait ? 'ron-camera.png' : 'ron-photo.png';
      heroPhoto.classList.toggle('is-alternate', showCameraPortrait);
      document.documentElement.classList.toggle('theme-red', showCameraPortrait);
      themeColorMeta.setAttribute(
        'content',
        getComputedStyle(document.documentElement).getPropertyValue('--dark').trim()
      );
      heroPhoto.setAttribute('aria-pressed', String(showCameraPortrait));
      heroPhoto.setAttribute(
        'aria-label',
        showCameraPortrait ? 'Switch to the phone portrait' : 'Switch to the camera portrait'
      );
      heroPhotoImage.src = imageSource;
      heroPhotoImage.alt = showCameraPortrait
        ? 'Ron Joshua holding a camera'
        : 'Ron Joshua holding a phone';

      heroPhoto.removeAttribute('aria-busy');
      document.documentElement.classList.remove('is-theme-glitching');
      portraitSwitching = false;
    }

    if (reduceMotion.matches) {
      switchPortrait();
      return;
    }

    heroPhoto.setAttribute('aria-busy', 'true');
    document.documentElement.classList.add('is-theme-glitching');
    window.setTimeout(switchPortrait, 520);
  });

  if (finePointer.matches && !reduceMotion.matches) {
    hero.addEventListener('pointermove', function (event) {
      const bounds = hero.getBoundingClientRect();
      hero.style.setProperty('--pointer-x', (event.clientX - bounds.left) + 'px');
      hero.style.setProperty('--pointer-y', (event.clientY - bounds.top) + 'px');
    });

    heroVisual.addEventListener('pointermove', function (event) {
      const bounds = heroVisual.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      heroVisual.style.setProperty('--tilt-x', (-y * 4).toFixed(2) + 'deg');
      heroVisual.style.setProperty('--tilt-y', (x * 5).toFixed(2) + 'deg');
    });

    heroVisual.addEventListener('pointerleave', function () {
      heroVisual.style.setProperty('--tilt-x', '0deg');
      heroVisual.style.setProperty('--tilt-y', '0deg');
    });

    projectCards.forEach(function (card) {
      card.addEventListener('pointermove', function (event) {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        card.style.setProperty('--card-x', (-y * 2.5).toFixed(2) + 'deg');
        card.style.setProperty('--card-y', (x * 3).toFixed(2) + 'deg');
      });

      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--card-x', '0deg');
        card.style.setProperty('--card-y', '0deg');
      });
    });
  }
});
