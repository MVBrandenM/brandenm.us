/* brandenm.us — interactions & motion (no dependencies) */
(() => {
  'use strict';

  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ------------------------------------------------------------------
     Clock (Washington, D.C.) + year
     ------------------------------------------------------------------ */
  const clockFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
  const tickClock = () => { const t = clockFmt.format(new Date()); $$('[data-clock]').forEach((el) => { el.textContent = t; }); };
  tickClock();
  setInterval(tickClock, 15000);
  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* ------------------------------------------------------------------
     Intro: wait for the portrait, lift the curtain, then play
     ------------------------------------------------------------------ */
  const onReady = [];
  const curtain = $('.curtain');
  const heroImg = $('.hero__portrait img, .r-hero__photo img');
  const imageReady = heroImg
    ? Promise.race([
        (heroImg.complete && heroImg.naturalWidth ? Promise.resolve() : new Promise((r) => { heroImg.addEventListener('load', r, { once: true }); heroImg.addEventListener('error', r, { once: true }); }))
          .then(() => (heroImg.decode ? heroImg.decode().catch(() => {}) : null)),
        wait(2600),
      ])
    : Promise.resolve();
  const fontsReady = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, wait(1800)]) : Promise.resolve();

  Promise.all([imageReady, fontsReady]).then(async () => {
    if (doc.classList.contains('from-nav')) {
      requestAnimationFrame(() => doc.classList.add('is-lifted'));
      await wait(reduced ? 0 : 420);
    }
    requestAnimationFrame(() => doc.classList.add('is-ready'));
    if (doc.classList.contains('from-nav')) setTimeout(() => doc.classList.remove('from-nav', 'is-lifted'), 1200);
    onReady.forEach((fn) => fn());
  });

  /* ------------------------------------------------------------------
     Page-to-page transition (curtain)
     ------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || !curtain) return;
    if (a.target === '_blank' || a.hasAttribute('download') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || /^(mailto|tel):/i.test(href)) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (/\.(pdf|jpe?g|png|avif|svg)$/i.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    try { sessionStorage.setItem('bm-nav', '1'); } catch (_) {}
    closeDialog($('#menu'));
    curtain.classList.add('is-in');
    setTimeout(() => { location.href = url.href; }, reduced ? 0 : 640);
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && curtain) { curtain.classList.remove('is-in'); doc.classList.add('is-ready'); }
  });

  /* ------------------------------------------------------------------
     Dialogs (contact + mobile menu) with enter/exit motion
     ------------------------------------------------------------------ */
  function openDialog(dlg) {
    if (!dlg || dlg.open) return;
    dlg.showModal();
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.add('is-open')));
  }
  function closeDialog(dlg) {
    if (!dlg || !dlg.open) return Promise.resolve();
    dlg.classList.remove('is-open');
    return wait(reduced ? 0 : 380).then(() => {
      dlg.close();
      if (!$$('dialog[open]').length) document.body.style.overflow = '';
    });
  }
  $$('dialog').forEach((dlg) => {
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(dlg); });
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg || e.target.closest('[data-close]')) closeDialog(dlg);
    });
  });

  const contact = $('#contact');
  const menu = $('#menu');
  $$('[data-open-contact]').forEach((el) => el.addEventListener('click', async (e) => {
    e.preventDefault();
    if (menu && menu.open) await closeDialog(menu);
    openDialog(contact);
  }));
  $$('[data-open-menu]').forEach((el) => el.addEventListener('click', () => openDialog(menu)));
  if (menu) $$('a', menu).forEach((a) => {
    if (a.target === '_blank') a.addEventListener('click', () => closeDialog(menu));
  });
  if (location.hash === '#contact') onReady.push(() => setTimeout(() => openDialog(contact), 700));

  // Copy to clipboard
  $$('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    const text = btn.getAttribute('data-copy');
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      btn.closest('dialog, body').appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (__) {}
      ta.remove();
    }
    btn.textContent = ok ? 'Copied' : 'Press ⌘C';
    btn.classList.toggle('is-done', ok);
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('is-done'); }, 1800);
  }));

  /* ------------------------------------------------------------------
     Header: solid background once scrolled; tone follows section
     ------------------------------------------------------------------ */
  const header = $('#header');
  const onScrollHeader = () => { if (header) header.classList.toggle('is-solid', window.scrollY > 24); };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ------------------------------------------------------------------
     Split headings into words for staggered reveals
     ------------------------------------------------------------------ */
  $$('[data-split]').forEach((el) => {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const inner = document.createElement('span'); inner.textContent = p; inner.style.setProperty('--wi', i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    $$('.w', el).forEach((w) => w.setAttribute('aria-hidden', 'true'));
  });

  /* ------------------------------------------------------------------
     Count-up numbers
     ------------------------------------------------------------------ */
  const fmt = new Intl.NumberFormat('en-US');
  const countUp = (el) => {
    const target = Number(el.getAttribute('data-count'));
    if (reduced) { el.textContent = fmt.format(target); return; }
    const dur = 1900; const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = fmt.format(Math.round(target * e));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  };

  /* ------------------------------------------------------------------
     Reveal on view
     ------------------------------------------------------------------ */
  const revealTargets = $$('[data-reveal], [data-split], [data-reveal-draw]');
  const startReveals = () => {
    if (!('IntersectionObserver' in window) || reduced) {
      revealTargets.forEach((el) => el.classList.add('is-in'));
      $$('[data-count]').forEach(countUp);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        el.classList.add('is-in');
        $$('[data-count]', el).forEach((c) => { if (!c._done) { c._done = true; countUp(c); } });
        io.unobserve(el);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach((el) => io.observe(el));
  };
  onReady.push(startReveals);

  /* ------------------------------------------------------------------
     Marquee: duplicate content for a seamless loop
     ------------------------------------------------------------------ */
  $$('.marquee__track').forEach((track) => { track.innerHTML += track.innerHTML; });

  /* ------------------------------------------------------------------
     Home: section dots + header tone
     ------------------------------------------------------------------ */
  const sections = $$('[data-section]');
  const dots = $$('.dots a');
  if (sections.length && 'IntersectionObserver' in window) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = en.target.id;
        dots.forEach((d) => d.setAttribute('aria-current', d.getAttribute('href') === '#' + id ? 'true' : 'false'));
        if (header) header.dataset.tone = en.target.classList.contains('panel--dark') ? 'dark' : 'gray';
      });
    }, { threshold: 0.55 });
    sections.forEach((s) => so.observe(s));
  }

  /* ------------------------------------------------------------------
     Hero parallax: pointer depth + scroll drift
     ------------------------------------------------------------------ */
  const portrait = $('[data-parallax]');
  const headline = $('[data-headline]');
  /* Mouse/trackpad only: on phones a script-driven scroll transform lags
     behind momentum scrolling and makes the portrait jitter. */
  if (portrait && !reduced && finePointer) {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const apply = () => {
      cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
      const sy = Math.min(window.scrollY, window.innerHeight);
      portrait.style.setProperty('--px', (cx * -14).toFixed(2) + 'px');
      portrait.style.setProperty('--py', (cy * -10 + sy * 0.22).toFixed(2) + 'px');
      if (headline) {
        headline.style.setProperty('--hx', (cx * 8).toFixed(2) + 'px');
        headline.style.setProperty('--hy', (cy * 5 - sy * 0.08).toFixed(2) + 'px');
      }
      raf = (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) ? requestAnimationFrame(apply) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(apply); };
    window.addEventListener('pointermove', (e) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
      kick();
    }, { passive: true });
    // One update per frame while scrolling, never a second animation loop.
    window.addEventListener('scroll', () => { if (window.scrollY < window.innerHeight * 1.2) kick(); }, { passive: true });
  }

  /* ------------------------------------------------------------------
     Resume page: tabs
     ------------------------------------------------------------------ */
  const tablist = $('[role="tablist"]');
  if (tablist) {
    const tabs = $$('[role="tab"]', tablist);
    const ink = $('.tabs__ink', tablist);
    const bar = $('.tabs-bar');
    const dl = $('[data-section-pdf]');
    const keyOf = (tab) => tab.getAttribute('aria-controls').replace(/^panel-/, '');

    const moveInk = (tab) => {
      if (!ink || !tab) return;
      ink.style.setProperty('--x', tab.offsetLeft + 'px');
      ink.style.setProperty('--w', tab.offsetWidth + 'px');
    };

    const select = (tab, { focus = false, scroll = false, push = true } = {}) => {
      if (!tab) return;
      const current = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (!panel) return;
        if (on) {
          panel.hidden = false;
          if (current && current !== tab && !reduced) {
            panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering');
          }
        } else {
          panel.hidden = true; panel.classList.remove('is-entering');
        }
      });
      moveInk(tab);
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
      if (dl) {
        const pdf = tab.getAttribute('data-pdf');
        dl.classList.toggle('is-off', !pdf);
        if (pdf) {
          dl.href = pdf; dl.removeAttribute('aria-hidden'); dl.removeAttribute('tabindex');
          const label = $('span', dl); if (label) label.textContent = tab.getAttribute('data-pdf-label');
        } else {
          dl.removeAttribute('href'); dl.setAttribute('aria-hidden', 'true'); dl.setAttribute('tabindex', '-1');
        }
      }
      if (focus) tab.focus();
      if (push) history.replaceState(null, '', '#' + keyOf(tab));
      if (scroll && bar) {
        const top = bar.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(bar).top) || 0);
        if (window.scrollY > top + 2 || scroll === 'force') window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
      }
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, { scroll: 'force' }));
      tab.addEventListener('keydown', (e) => {
        let j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') j = 0;
        if (e.key === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j], { focus: true }); }
      });
    });
    $$('[data-goto-tab]').forEach((btn) => btn.addEventListener('click', (e) => {
      e.preventDefault();
      select(tabs.find((t) => keyOf(t) === btn.getAttribute('data-goto-tab')), { scroll: 'force' });
    }));

    const fromHash = () => tabs.find((t) => '#' + keyOf(t) === location.hash);
    const initial = fromHash() || tabs[0];
    select(initial, { push: false });
    if (fromHash()) onReady.push(() => setTimeout(() => select(initial, { scroll: 'force', push: false }), reduced ? 0 : 500));
    window.addEventListener('hashchange', () => { const t = fromHash(); if (t) select(t, { scroll: 'force', push: false }); });
    window.addEventListener('resize', () => moveInk(tabs.find((t) => t.getAttribute('aria-selected') === 'true')));
    if (document.fonts) document.fonts.ready.then(() => moveInk(tabs.find((t) => t.getAttribute('aria-selected') === 'true')));
  }
})();
