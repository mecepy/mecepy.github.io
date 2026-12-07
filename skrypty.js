(function () {
  // === 1. IKONY SVG DO PROJEKTÓW ===
  const ICONS = {
    cards: `<svg viewBox="0 0 24 24"><rect x="5" y="3" width="11" height="16" rx="2"/><path d="M9 19h8a2 2 0 0 0 2-2V7"/><path d="M10.5 9.5c-.8-1-2.5-.5-2.5.8 0 1.4 2.5 2.7 2.5 2.7S13 11.7 13 10.3c0-1.3-1.7-1.8-2.5-.8Z"/></svg>`,
    tools: `<svg viewBox="0 0 24 24"><line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="10" cy="17" r="2"/></svg>`,
    lock: `<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
    code: `<svg viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    wrench: `<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-5.6 5.6a1.5 1.5 0 0 0 2.1 2.1l5.6-5.6a4 4 0 0 0 5.4-5.4l-2.1 2.1-2.1-2.1 2.1-2.1Z"/></svg>`,
    gamepad: `<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="4"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="16" cy="11" r="1"/><circle cx="18" cy="13" r="1"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z"/><path d="M18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/></svg>`
  };

  // === 2. POWIADOMIENIE (TOAST) ===
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  // === 3. JĘZYK (PL / EN) ===
  let currentLang = localStorage.getItem('mecepy_lang') || 'pl';

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('mecepy_lang', lang);
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-pl][data-en]').forEach((el) => {
      el.textContent = lang === 'en' ? el.dataset.en : el.dataset.pl;
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    renderProjects();
  }

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });

  // === 4. RENDEROWANIE PROJEKTÓW Z projekty.js ===
  function renderProjects() {
    const grid = document.getElementById('projectsGrid');
    if (!grid || !Array.isArray(window.PROJEKTY)) return;

    grid.innerHTML = '';
    window.PROJEKTY.forEach((item) => {
      const name = currentLang === 'en' ? (item.nazwaEN || item.nazwaPL) : item.nazwaPL;
      const iconSvg = ICONS[item.ikona] || ICONS.lock;

      if (item.aktywny && item.link) {
        const a = document.createElement('a');
        a.className = 'project-tile active';
        a.href = item.link;
        a.innerHTML = `
          <span class="tile-icon">${iconSvg}</span>
          <span class="tile-name">${name}</span>
        `;
        grid.appendChild(a);
      } else {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'project-tile soon';
        const statusText = currentLang === 'en' ? 'In progress' : 'W przygotowaniu';
        btn.innerHTML = `
          <span class="tile-icon">${iconSvg}</span>
          <span class="tile-name">${name}</span>
          ${item.nazwaPL !== 'Wkrótce' ? `<span class="tile-meta">${statusText}</span>` : ''}
        `;
        btn.addEventListener('click', () => {
          showToast(
            currentLang === 'en'
              ? 'This project is currently in progress.'
              : 'Ten projekt jest obecnie w przygotowaniu.'
          );
        });
        grid.appendChild(btn);
      }
    });
  }

  // === 5. KOPIOWANIE NICKU (na podstronie social.html) ===
  document.querySelectorAll('[data-copy]').forEach((el) => {
    el.addEventListener('click', async () => {
      const value = el.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(
          currentLang === 'en'
            ? `Copied: ${value}`
            : `Skopiowano: ${value}`
        );
      } catch (e) {
        showToast(value);
      }
    });
  });

  // === 5b. WYŁĄCZONE ZAKŁADKI (np. Portfolio OFF) ===
  document.querySelectorAll('[data-soon-pl]').forEach((el) => {
    el.addEventListener('click', () => {
      showToast(
        currentLang === 'en'
          ? (el.dataset.soonEn || 'This section is currently disabled.')
          : el.dataset.soonPl
      );
    });
  });

  // === 6. FILTRY I POWIĘKSZANIE PRAC (na podstronie portfolio.html) ===
  const filterBtns = document.querySelectorAll('.filter-btn');
  const workCards = document.querySelectorAll('.work-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      workCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lbImg = document.getElementById('lightboxImg');
    const lbCap = document.getElementById('lightboxCaption');
    const lbClose = document.getElementById('lightboxClose');

    document.querySelectorAll('.work-thumb').forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const img = thumb.querySelector('img');
        if (!img) return;
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = thumb.dataset.caption || img.alt || '';
        lightbox.classList.add('open');
      });
    });

    const closeLb = () => lightbox.classList.remove('open');
    lbClose.addEventListener('click', closeLb);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLb();
    });
  }

  // === 7. SUBTELNE TŁO KOSMOSU (CANVAS) ===
  function initSpace() {
    const canvas = document.getElementById('spaceCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let stars = [];
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(180, Math.max(70, Math.floor((width * height) / 9500)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.15 + 0.35,
        depth: Math.random() * 0.8 + 0.2,
        baseAlpha: Math.random() * 0.55 + 0.15,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.008 + 0.003,
        driftY: -(Math.random() * 0.08 + 0.02)
      }));
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 18;
      targetY = (e.clientY / window.innerHeight - 0.5) * 18;
    });

    function draw() {
      ctx.clearRect(0, 0, width, height);
      mouseX += (targetX - mouseX) * 0.04;
      mouseY += (targetY - mouseY) * 0.04;

      for (const s of stars) {
        if (!reducedMotion) {
          s.phase += s.speed;
          s.y += s.driftY;
          if (s.y < -5) {
            s.y = height + 5;
            s.x = Math.random() * width;
          }
        }
        const twinkle = Math.sin(s.phase) * 0.22;
        const alpha = Math.max(0.08, Math.min(0.85, s.baseAlpha + twinkle));
        const px = s.x - mouseX * s.depth;
        const py = s.y - mouseY * s.depth;

        ctx.fillStyle = `rgba(226, 232, 245, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) requestAnimationFrame(draw);
    }

    resize();
    draw();
  }

  // Start
  applyLanguage(currentLang);
  initSpace();
})();
