/* Odyssey Academy — instant navigation (SPA-style), interactions & motion. No dependencies. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;

  /* =====================================================
     Global (runs once): header, progress, menu, to-top
     ===================================================== */
  const header = $('.header');
  const progress = $('.progress');
  const toTop = $('.to-top');
  const onScroll = () => {
    const y = scrollY;
    header && header.classList.toggle('scrolled', y > 20);
    toTop && toTop.classList.toggle('show', y > 700);
    if (progress) {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop && toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  const menuBtn = $('.menu-btn');
  const closeMenu = () => { document.body.classList.remove('menu-open'); menuBtn && menuBtn.setAttribute('aria-expanded', 'false'); };
  menuBtn && menuBtn.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  $('.scrim') && $('.scrim').addEventListener('click', closeMenu);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // parallax on hero art (global listener, looks up current page's art)
  if (!reduced && canHover) {
    addEventListener('mousemove', (e) => {
      const art = $('.hero-art');
      if (!art) return;
      const x = e.clientX / innerWidth - 0.5; const y = e.clientY / innerHeight - 0.5;
      art.style.transform = `translate(${x * -14}px, ${y * -14}px)`;
    }, { passive: true });
  }

  /* =====================================================
     Per-page setup (runs on load and after every route change)
     ===================================================== */
  let cleanups = [];
  const later = (fn) => cleanups.push(fn);

  function initPage(root) {
    cleanups.forEach((fn) => fn());
    cleanups = [];

    // split headings into words
    $$('[data-split]', root).forEach((el) => {
      let i = 0;
      const wrap = (node) => {
        const w = document.createElement('span'); w.className = 'w';
        const inner = document.createElement('span'); inner.style.setProperty('--i', i++);
        node.replaceWith(w); inner.appendChild(node); w.appendChild(inner);
      };
      const walk = (node) => {
        [...node.childNodes].forEach((child) => {
          if (child.nodeType === 3) {
            const frag = document.createDocumentFragment();
            child.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
              const w = document.createElement('span'); w.className = 'w';
              const inner = document.createElement('span'); inner.style.setProperty('--i', i++);
              inner.textContent = part; w.appendChild(inner); frag.appendChild(w);
            });
            child.replaceWith(frag);
          } else if (child.nodeType === 1 && child.classList.contains('rotator')) {
            wrap(child);
          } else if (child.nodeType === 1) {
            walk(child);
          }
        });
      };
      walk(el);
    });

    // stagger + reveal
    $$('[data-stagger]', root).forEach((group) => {
      [...group.children].forEach((c, i) => { if (!c.hasAttribute('data-reveal')) c.setAttribute('data-reveal', ''); c.style.setProperty('--d', i); });
    });
    const revealEls = $$('[data-reveal], [data-split]', root);
    if ('IntersectionObserver' in window && !reduced) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach((el) => io.observe(el));
      later(() => io.disconnect());
    } else {
      revealEls.forEach((el) => el.classList.add('is-in'));
    }

    // rotating word
    $$('.rotator', root).forEach((el) => {
      const words = (el.dataset.words || '').split(',').map((w) => w.trim()).filter(Boolean);
      if (words.length < 2 || reduced) return;
      let i = 0;
      const t = setInterval(() => {
        i = (i + 1) % words.length;
        const s = document.createElement('span'); s.className = 'word'; s.textContent = words[i];
        el.replaceChildren(s);
      }, 2600);
      later(() => clearInterval(t));
    });

    // count-up
    if ('IntersectionObserver' in window && !reduced) {
      const cio = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          cio.unobserve(e.target);
          const el = e.target; const end = parseFloat(el.dataset.count); const t0 = performance.now();
          const tick = (t) => {
            const p = Math.min(1, (t - t0) / 1400);
            el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      }, { threshold: 0.6 });
      $$('[data-count]', root).forEach((c) => cio.observe(c));
      later(() => cio.disconnect());
    }

    // 3D tilt
    if (!reduced && canHover) {
      $$('[data-tilt]', root).forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2) + 'deg');
          card.style.setProperty('--rx', (-((e.clientY - r.top) / r.height - 0.5) * 6).toFixed(2) + 'deg');
        });
        card.addEventListener('mouseleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
      });
    }

    // tabs
    $$('[data-tabs]', root).forEach((box) => {
      const tabs = $$('[role="tab"]', box);
      const panels = $$('[role="tabpanel"]', box);
      const select = (tab) => {
        tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
        panels.forEach((p) => {
          const on = p.id === tab.getAttribute('aria-controls');
          p.hidden = !on;
          if (on) { p.classList.remove('anim'); void p.offsetWidth; p.classList.add('anim'); }
        });
      };
      tabs.forEach((t, i) => {
        t.addEventListener('click', () => select(t));
        t.addEventListener('keydown', (e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
          n.focus(); select(n);
        });
      });
    });

    // gallery filters
    $$('[data-filter]', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.filter;
        $$('[data-filter]', root).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        $$('[data-gallery] a', root).forEach((a, i) => {
          const show = f === 'all' || a.dataset.cat === f;
          a.classList.toggle('is-hidden', !show);
          a.classList.remove('pop');
          if (show && !reduced) { a.style.animationDelay = (i * 40) + 'ms'; void a.offsetWidth; a.classList.add('pop'); }
        });
      });
    });

    // lightbox
    const lb = $('.lightbox', root);
    if (lb) {
      const img = $('img', lb); const cap = $('p', lb);
      $$('[data-lightbox]', root).forEach((a) => a.addEventListener('click', (e) => {
        e.preventDefault();
        img.src = a.getAttribute('href');
        img.alt = a.dataset.caption || '';
        cap.textContent = a.dataset.caption || '';
        lb.classList.toggle('wide', a.hasAttribute('data-wide'));
        lb.showModal();
      }));
      $('button', lb).addEventListener('click', () => lb.close());
      lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    }

    // enquiry form -> WhatsApp
    $$('form[data-whatsapp]', root).forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        const lines = ['Assalamu alaikum, Odyssey Academy.', form.dataset.title || 'Enquiry', ''];
        for (const [k, v] of new FormData(form).entries()) { if (String(v).trim()) lines.push(`${k}: ${v}`); }
        window.open(`https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
      });
    });
  }

  initPage(document);

  /* =====================================================
     Instant navigation: prefetch + swap <main> without reload
     ===================================================== */
  const cache = new Map();
  const keyOf = (url) => url.pathname.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/(.)\/$/, '$1') || '/';
  const isInternal = (a) => {
    if (!a || a.target || a.hasAttribute('download') || a.hasAttribute('data-lightbox')) return false;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return false;
    if (/\.\w+$/.test(url.pathname) && !url.pathname.endsWith('.html')) return false; // files (images, xml…)
    return url;
  };
  const fetchPage = (url) => {
    const k = keyOf(url);
    if (!cache.has(k)) {
      cache.set(k, fetch(url.pathname, { credentials: 'same-origin' })
        .then((r) => { if (!r.ok && r.status !== 404) throw new Error(r.status); return r.text(); })
        .catch((err) => { cache.delete(k); throw err; }));
    }
    return cache.get(k);
  };
  const prefetch = (a) => { const url = isInternal(a); if (url) fetchPage(url).catch(() => {}); };

  const navLinks = $$('.nav a');
  const setActive = (path) => navLinks.forEach((a) => {
    const on = keyOf(new URL(a.href)) === path;
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });

  let navId = 0;
  let current = keyOf(location); // path of the page currently rendered
  async function go(url, { push = true } = {}) {
    const samePage = keyOf(url) === current;
    if (samePage && url.hash) {
      if (push) history.pushState({}, '', url);
      const t = document.getElementById(url.hash.slice(1));
      t && t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      return;
    }
    if (samePage && push) { scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); closeMenu(); return; }
    const id = ++navId;
    document.documentElement.classList.add('is-loading');
    let html;
    try { html = await fetchPage(url); } catch { location.href = url.href; return; }
    if (id !== navId) return; // a newer click won
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const next = $('main', doc);
    if (!next) { location.href = url.href; return; }

    const swap = () => {
      $('main').replaceWith(document.adoptNode(next));
      document.title = doc.title;
      const desc = $('meta[name="description"]', doc);
      desc && $('meta[name="description"]').setAttribute('content', desc.content);
      const canon = $('link[rel="canonical"]', doc);
      canon && $('link[rel="canonical"]') && $('link[rel="canonical"]').setAttribute('href', canon.getAttribute('href'));
      if (push) history.pushState({}, '', url);
      current = keyOf(url);
      setActive(current);
      closeMenu();
      const target = url.hash && document.getElementById(url.hash.slice(1));
      target ? target.scrollIntoView() : scrollTo(0, 0);
      initPage($('main'));
      onScroll();
    };

    if (document.startViewTransition && !reduced) {
      try { await document.startViewTransition(swap).finished; } catch { /* animation skipped */ }
    } else swap();
    document.documentElement.classList.remove('is-loading');
    const main = $('main');
    main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
  }

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    const url = isInternal(a);
    if (!url) return;
    e.preventDefault();
    go(url);
  });
  addEventListener('popstate', () => go(new URL(location.href), { push: false }));

  // prefetch on intent (hover / touch / focus) …
  ['mouseover', 'touchstart', 'focusin'].forEach((ev) =>
    document.addEventListener(ev, (e) => { const a = e.target.closest && e.target.closest('a[href]'); a && prefetch(a); }, { passive: true }));
  // … and warm up all menu pages once the browser is idle
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
  const warm = () => idle(() => navLinks.forEach(prefetch));
  document.readyState === 'complete' ? warm() : addEventListener('load', warm);
})();
