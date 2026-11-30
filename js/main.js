/* =============================================================================
   NEKKA TURNS 29 · script
   One scrubbed GSAP timeline, pinned with ScrollTrigger:
     page turn (rotateY around the left edge) → next page's content eases in →
     per-page scroll steps (counter, wish stack) → next turn.
   Snapping settles on a page or step when you stop scrolling.
   ============================================================================= */
(() => {
  'use strict';

  // Wishes from friends: replace these samples with the real messages.
  const WISHES = [
    { from: 'yo dad', text: 'Happy 29th Birthday, Darling Madam! Back in 1997, when I first held you in my arms and looked into your eyes, I thought I was the parent so quick . Fast forward past all those PTMs and the days you were too scared to travel with me —and somehow, you have promoted yourself to CEO of our life! Today, I am happily in your hands: wrapped in your unconditional love, leaning on your guidance, and dodging your adorable anger whenever I peep out of the line. Love you endlessly, my boss lady!' },
    { from: 'Deeksha', text: "Hey Neksha! ❤️I've always felt that we were somehow meant to be friends. From our first encounter in intermediate to drifting apart because of different sections, and then unexpectedly finding our way into the same college, life has had its own way of bringing us together.I can't thank you enough for being a significant part of the journey that brought me to where I am today. You unknowingly became a bridge to something really good in my life, and I'll always be grateful for that.We've had our share of ups and downs, but I always believed we'd find our way back to each other. And here we are, with hopefully many more years of friendship ahead!Thank you for being in my life, for being understanding, forgiving and accepting of me. I may not say it often, but I truly value you.Wishing you all the happiness and success in the world, my girl! May you achieve everything your heart wishes for. I'll always wish and pray for the very best for you.Happy Birthday, Neksha! 😍❤️" },
    { from: 'Vaishnavi Akka', text: 'Happy birthday, Neksha! ❤️Even though we’ve only had a few chances to spend time together, you’ve always felt so easy and lovely to connect with. You’re such a sweet soul, and I’m so happy to have you as part of our family. Wishing you endless love and happiness. Stay lovely always 🥰❤️' },
    { from: 'Renita', text: 'I miss you! I miss our long chai times in Assini. Saskatoon might be the most boring and the coldest place on earth, but I’ve met the most amazing and the warmest people here. You are one among them! I know how stressful the journey of PR was for you! Congratulations on getting your PR! Your patience has paid off and I am really proud of your achievements! Wishing you a good health and a great year ahead! Let’s plan to meet soon! Happy 29th! 🩷' },
    { from: 'Harshitha', text: 'It is good to have you has a friend as it is hard to find a friend who shares a similar outlook on life especially regarding career and family. Thank you for being a part of my small family in Canada.You are one of the few people who are honest with others and, most importantly, honest with yourself. I see you as one of them.Continue to be yourself. Happy happy birthday Neksha!' },
    { from: 'Anirudh', text: "Happy Birthday to one of the kindest, most genuine people I know! Always grounded, thoughtful and understanding, yet never short of a silly moment. Don't ever change — wishing you a wonderful year ahead filled with all the good things you deserve." },
    { from: 'Amma', text: 'Twenty-nine years of love, laughter and pride, ❤️May happiness and success always be by your side.May your dreams bloom, your career reach new heights,And your family life be filled with love and delight.Forever my little girl, keep shining bright! ❤️' },
    { from: 'Everyone, basically', text: 'We love you a ridiculous amount. Make a wish, and please save us some cake.' },
  ];
  const NO_LINES = ['no', 'nope', 'try again', 'wrong button', 'nice try', 'yes is right there'];

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const rand = (a, b) => Math.random() * (b - a) + a;
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HAS = !!(window.gsap && window.ScrollTrigger);

  /* ------------------------------------------------------------ build DOM */
  function buildWishes() {
    const stack = $('#stack');
    WISHES.forEach((w, i) => {
      const card = document.createElement('article');
      card.className = 'wish';
      card.innerHTML = '<span class="wish__q" aria-hidden="true">“</span><p class="wish__text"></p><span class="wish__from"></span>';
      $('.wish__text', card).textContent = w.text;
      $('.wish__from', card).textContent = `– ${w.from}`;
      const len = w.text.length;
      if (len > 650) card.classList.add('wish--xl'); else if (len > 380) card.classList.add('wish--long');
      card.style.zIndex = WISHES.length - i;
      stack.appendChild(card);
    });
  }
  function buildPhotos() {
    $$('.photo[data-photo]').forEach((el) => {
      const n = el.dataset.n, cap = el.dataset.caption || '';
      el.innerHTML = `<img src="${el.dataset.photo}" alt="${cap}" decoding="async">
        <div class="photo__ph" aria-hidden="true"><svg><use href="#camera"/></svg>PHOTO 0${n}</div>`;
      const img = $('img', el), empty = () => el.classList.add('is-empty');
      if (img.complete && !img.naturalWidth) empty();
      img.addEventListener('error', empty, { once: true });
      el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', `Open photo: ${cap}`);
      el.addEventListener('click', () => Overlay.photo(el));
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); Overlay.photo(el); } });
    });
  }
  function splitFinal() {
    const el = $('#finalText'), text = el.textContent;
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(' ').map((w) => `<span style="display:inline-block;white-space:nowrap" aria-hidden="true">${[...w].map((c) => `<span class="ch">${c}</span>`).join('')}</span>`).join(' ');
  }

  /* -------------------------------------------------------------- candles */
  const Candles = (() => {
    const cake = $('#cake'), W = 660, H = 606;   // candle positions in cake-hand.webp pixels
    let list = [], lit = true, busy = false;
    // The 13 cut-out candles (tools/cut-candles.py): file number, width/height, where the flame meets the wick (% from top).
    // Photo candles (1-8) and watercolour candles (9-13) alternate so the colours spread evenly.
    const CANDLES = [
      [1, 0.1119, 16.4], [9, 0.1024, 14.3], [3, 0.0810, 14.2], [10, 0.0905, 14.8], [5, 0.0738, 12.6], [11, 0.1000, 17.2], [6, 0.0833, 13.6],
      [12, 0.1143, 17.0], [7, 0.1095, 16.5], [13, 0.1262, 17.3], [2, 0.0833, 19.0], [8, 0.1071, 15.5], [4, 0.1286, 15.9],
    ];
    function build() {
      // one neat row across the middle of the cake's top (the top spans x ≈ 160-530, centre y ≈ 118)
      const x0 = 168, x1 = 522, y = 150;
      CANDLES.forEach(([n, r, split], i) => {
        const id = String(n).padStart(2, '0');
        const c = document.createElement('span');
        c.className = 'candle';
        c.setAttribute('aria-hidden', 'true');
        const x = x0 + (x1 - x0) * (i / (CANDLES.length - 1));
        Object.assign(c.style, { left: `${(x / W * 100).toFixed(2)}%`, top: `${(y / H * 100).toFixed(2)}%` });
        c.style.setProperty('--r', r);
        c.style.setProperty('--split', `${split}%`);
        c.style.setProperty('--d', `${(0.9 + Math.random() * 0.6).toFixed(2)}s`);
        c.style.setProperty('--delay', `-${Math.random().toFixed(2)}s`);
        c.innerHTML = `<img src="assets/candles/c${id}-body.webp" alt=""><span class="candle__flame"><img src="assets/candles/c${id}-flame.webp" alt=""></span>`;
        cake.appendChild(c); list.push(c);
      });
    }
    function blow() {
      if (busy) return;
      const btn = $('#wishBtn'), flames = list.map((c) => $('.candle__flame', c));
      if (!lit) { gsap.to(flames, { scale: 1, opacity: 1, skewX: 0, duration: 0.4, stagger: 0.03, ease: 'back.out(2)' }); lit = true; btn.textContent = 'Make a wish, Nekka.'; return; }
      busy = true;
      // flames bow away from the breath, then go out left to right, each leaving a curl of smoke at its wick
      gsap.to(flames, { skewX: 16, duration: 0.25, ease: 'power2.out' });
      gsap.to(flames, { scale: 0, opacity: 0, duration: 0.3, ease: 'power2.in', stagger: 0.07, delay: 0.2 });
      flames.forEach((f, i) => gsap.delayedCall(0.3 + i * 0.07, () => {
        const s = document.createElement('span'); s.className = 'smoke'; f.parentElement.appendChild(s);
        gsap.fromTo(s, { y: 0, scale: 0.6, opacity: 0.9 }, { y: -40, x: rand(-8, 8), scale: 2.2, opacity: 0, duration: 1.2, ease: 'power1.out', onComplete: () => s.remove() });
      }));
      gsap.delayedCall(0.3 + flames.length * 0.07 + 0.3, () => {
        lit = false; busy = false;
        btn.textContent = 'Light them again';
        Confetti.corners(160);
        gsap.delayedCall(1.4, () => Deck.goPage(Deck.pageIndex('happy')));
      });
    }
    function init() { build(); $('#wishBtn').addEventListener('click', blow); }
    return { init };
  })();

  /* ------------------------------------------------------------ confetti (smooth) */
  const Confetti = (() => {
    const cv = $('#fx'), ctx = cv.getContext('2d');
    const COLORS = ['#24478F', '#2F5DA8', '#4F7FD0', '#8FB6EA', '#FFFFFF', '#F2A7B5'];
    let W = 0, H = 0, parts = [], raf = 0, last = 0;
    function size() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    function add(x, y, vx, vy) { parts.push({ x, y, vx, vy, w: rand(7, 12), h: rand(11, 18), round: Math.random() < 0.25, c: pick(COLORS), r: rand(0, 6.28), vr: rand(-6, 6), t: rand(0, 6.28), vt: rand(4, 10), sway: rand(0, 6.28) }); }
    function corners(n = 80) {
      const k = Math.min(1.1, H / 800);
      for (let i = 0; i < n; i++) { const l = i % 2 === 0; add(l ? -10 : W + 10, H + 10, rand(160, 520) * (l ? 1 : -1), -rand(900, 1450) * k); }
      start();
    }
    function frame(now) {
      const dt = Math.min(0.033, (now - last) / 1000 || 0.016); last = now;
      ctx.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.vx *= 1 - 1.4 * dt;
        p.vy = p.vy < 0 ? p.vy + 1700 * dt : Math.min(p.vy + 700 * dt, 170);
        p.sway += dt * 3;
        p.x += (p.vx + (p.vy > 0 ? Math.sin(p.sway) * 40 : 0)) * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt; p.t += p.vt * dt;
        if (p.y > H + 40 && p.vy > 0) { parts.splice(i, 1); continue; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, Math.cos(p.t));
        ctx.fillStyle = p.c;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.28); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (parts.length) raf = requestAnimationFrame(frame); else { raf = 0; ctx.clearRect(0, 0, W, H); }
    }
    function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function init() { size(); addEventListener('resize', size, { passive: true }); }
    return { init, corners };
  })();

  /* ------------------------------------------------------------- overlay */
  const Overlay = (() => {
    const el = $('#overlay'), item = $('#overlayItem');
    let from = null;
    function photo(src) {
      from = src;
      const fig = document.createElement('figure'); fig.className = 'polaroid';
      const ph = src.cloneNode(true); ['tabindex', 'role', 'aria-label', 'style'].forEach((a) => ph.removeAttribute(a)); ph.style.aspectRatio = '1';
      fig.appendChild(ph);
      fig.insertAdjacentHTML('beforeend', '<svg class="cap" viewBox="0 0 220 46" aria-hidden="true"><text x="110" y="28" text-anchor="middle"></text></svg>');
      $('text', fig).textContent = src.dataset.caption || '';
      item.innerHTML = '<button class="overlay__close" type="button" aria-label="Close"><svg viewBox="0 0 20 20"><path d="M4 4 L16 16 M16 4 L4 16"/></svg></button>';
      item.appendChild(fig);
      $('.overlay__close', item).addEventListener('click', close);
      el.hidden = false; document.body.classList.add('is-locked');
      if (window.gsap) gsap.fromTo(item, { scale: 0.85, y: 30, opacity: 0, rotation: -4 }, { scale: 1, y: 0, opacity: 1, rotation: 0, duration: 0.6, ease: 'power3.out' });
      $('.overlay__close', item).focus({ preventScroll: true });
    }
    function close() {
      const done = () => { el.hidden = true; item.innerHTML = ''; document.body.classList.remove('is-locked'); if (from) from.focus({ preventScroll: true }); };
      if (window.gsap) gsap.to(item, { scale: 0.9, y: 20, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: done }); else done();
    }
    el.addEventListener('click', (e) => { if (e.target === el) close(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.hidden) close(); });
    return { photo, isOpen: () => !el.hidden };
  })();

  /* ---------------------------------------------------------------- fit */
  function fitAll() {
    $$('.page').forEach((p) => {
      const inn = $('.page__in', p);
      inn.classList.remove('is-scaled'); inn.style.setProperty('--fit', 1);
      const cs = getComputedStyle(p);
      const avail = p.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const k = Math.min(1, avail / inn.offsetHeight);
      inn.style.setProperty('--fit', k.toFixed(3));
      inn.classList.toggle('is-scaled', k < 0.999);
    });
  }

  /* ------------------------------------------------------------- the deck */
  const Deck = (() => {
    const pages = $$('.page'), N = pages.length;
    const names = pages.map((p) => p.dataset.page);
    const pageTimes = [];
    let tl, st;
    const fired = new Set();
    const fwd = () => st && st.direction > 0;
    const once = (key, fn) => () => { if (fwd() && !fired.has(key)) { fired.add(key); fn(); } };
    const rise = (t, els, at, extra = {}) => t.fromTo(els, { y: 46, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.55, stagger: 0.07, ease: 'power3.out', ...extra }, at);

    // How each page's content arrives while the page before it turns away.
    const ENTER = {
      surprise(t, at) {
        t.fromTo($('[data-page=surprise] .lights'), { yPercent: -70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, at);
        rise(t, $$('[data-page=surprise] [data-in]'), at + 0.15);
      },
      hero(t, at) {
        t.fromTo('.fabric', { yPercent: -100 }, { yPercent: 0, duration: 0.6, ease: 'power3.out' }, at);
        t.fromTo('.balloons', { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.08 }, at + 0.1);
        t.fromTo('.name > .nwrap > img:first-child, .name > img', { y: 70, opacity: 0, rotation: (i) => (i % 2 ? 10 : -10) }, { y: 0, opacity: 1, rotation: (i) => [-5, 4, -3, 5, -4, 3][i], duration: 0.5, stagger: 0.05, ease: 'back.out(1.8)' }, at + 0.2);
        t.fromTo('.hat', { y: -140, rotation: -50, opacity: 0 }, { y: 0, rotation: -16, opacity: 1, duration: 0.5, ease: 'back.out(2)' }, at + 0.55);
        rise(t, $$('[data-page=hero] [data-in]'), at + 0.5);
      },
      count(t, at) {
        rise(t, $$('[data-page=count] [data-in]'), at + 0.1);
        t.fromTo('#champagne', { xPercent: 60, rotation: 24, opacity: 0 }, { xPercent: 0, rotation: 8, opacity: 1, duration: 0.6, ease: 'power3.out' }, at + 0.35);
      },
      photos(t, at) {
        rise(t, $$('[data-page=photos] [data-in]'), at + 0.1);
        t.fromTo('#film', { xPercent: 70, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, at + 0.3);
        t.fromTo('#fav', { scale: 0, rotation: -40 }, { scale: 1, rotation: 6, duration: 0.45, ease: 'back.out(2.2)' }, at + 0.55);
      },
      album(t, at) {
        rise(t, '#tAlbum', at + 0.1);
        t.fromTo('.album .polaroid', { y: 160, opacity: 0, rotation: (i) => (i ? 22 : -22) }, { y: 0, opacity: 1, rotation: (i) => (i ? 4 : -4), duration: 0.6, stagger: 0.12, ease: 'power3.out' }, at + 0.15);
        t.fromTo('.album .cap path', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, stagger: 0.1, ease: 'power2.out' }, at + 0.6);
      },
      letter(t, at) {
        rise(t, $$('[data-page=letter] [data-in]'), at + 0.1);
        t.fromTo('[data-line]', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.1, ease: 'power2.out' }, at + 0.4);
        t.fromTo('#bouquet', { yPercent: 50, rotation: 40, opacity: 0 }, { yPercent: 0, rotation: 12, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }, at + 0.55);
      },
      wishes(t, at) { rise(t, $$('[data-page=wishes] [data-in]'), at + 0.1); },
      candles(t, at) { rise(t, $$('[data-page=candles] [data-in]'), at + 0.1); },
      happy(t, at) {
        t.fromTo('#disco', { yPercent: -130 }, { yPercent: 0, duration: 0.6, ease: 'back.out(1.4)' }, at + 0.1);
        t.fromTo('#finalText .ch', { x: () => rand(-140, 140), y: () => rand(-200, 160), rotation: () => rand(-90, 90), opacity: 0, scale: 1.4 },
          { x: 0, y: 0, rotation: 0, opacity: 1, scale: 1, duration: 0.55, stagger: 0.02, ease: 'power3.out' }, at + 0.2);
        t.call(once('happy', () => Confetti.corners(90)), null, at + 0.8);
      },
      invite(t, at) { rise(t, $$('[data-page=invite] [data-in]'), at + 0.1); },
      final(t, at) {
        rise(t, $$('[data-page=final] [data-in]'), at + 0.1);
        t.call(once('final', () => Confetti.corners(70)), null, at + 0.8);
      },
    };

    // What scrolling does while a page is showing. Returns how long the page holds.
    const HOLD = {
      hero(t, at) {
        t.to('.balloons', { yPercent: -10, duration: 0.5 }, at);
        t.to('.name', { scale: 1.04, duration: 0.5 }, at);
        return 0.5;
      },
      count(t, at) {
        // odometer: 26 → 27 → 28 → 29, one step per scroll stop
        [1, 2, 3].forEach((k, i) => {
          const s = at + i * 0.45;
          t.to('#onesCol', { yPercent: -25 * k, duration: 0.35, ease: 'power2.inOut' }, s);
          if (k === 3) {
            t.fromTo('#champagne', { rotation: 8 }, { rotation: -10, duration: 0.18, ease: 'power2.out', yoyo: true, repeat: 1, immediateRender: false }, s + 0.2);
            t.to('#mark', { '--m': 1, duration: 0.3 }, s + 0.15);
            t.call(once('count', () => Confetti.corners(110)), null, s + 0.35);
          }
          t.addLabel(`count-${k}`, s + 0.35);
        });
        return 1.5;
      },
      wishes(t, at) {
        const cards = $$('.wish');
        const place = (j, depth) => ({ y: Math.min(depth, 3) * 14, scale: 1 - Math.min(depth, 3) * 0.04, opacity: depth > 3 ? 0 : 1 });
        cards.forEach((c, j) => gsap.set(c, { ...place(j, j), rotation: j % 2 ? 1.5 : -1.5 }));
        cards.slice(0, -1).forEach((c, j) => {
          const s = at + j * 0.32;
          t.to(c, { xPercent: -140, rotation: -14, opacity: 0, duration: 0.3, ease: 'power2.in' }, s);
          cards.slice(j + 1).forEach((n, k) => t.to(n, { ...place(0, k), duration: 0.3, ease: 'power2.out' }, s));
          t.addLabel(`wish-${j + 2}`, s + 0.3);
        });
        return (cards.length - 1) * 0.32 + 0.1;
      },
    };

    function build() {
      pages.forEach((p, i) => {
        p.insertAdjacentHTML('beforeend', '<div class="page__curl"></div><div class="page__shade"></div>');
        gsap.set(p, { zIndex: N - i, visibility: i ? 'hidden' : 'visible' });
      });
      gsap.set('#mark', { '--m': 0 });
      tl = gsap.timeline({ defaults: { ease: 'none' } });
      let t = 0;
      pages.forEach((p, i) => {
        tl.addLabel(`p${i}`, t); pageTimes.push(t);
        t += HOLD[names[i]] ? HOLD[names[i]](tl, t) : 0.25;
        if (i === N - 1) return;
        const next = pages[i + 1];
        // the page turn: hinge on the left edge and swing away, right edge sweeping right to left
        tl.set(next, { visibility: 'visible' }, t);
        tl.fromTo(p, { rotateY: 0 }, { rotateY: 104, duration: 1, ease: 'power1.in' }, t);
        tl.fromTo($('.page__curl', p), { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power1.in' }, t);
        tl.fromTo($('.page__shade', next), { opacity: 0.3 }, { opacity: 0, duration: 1, ease: 'power1.out' }, t);
        tl.set(p, { visibility: 'hidden' }, t + 0.97);
        if (ENTER[names[i + 1]]) ENTER[names[i + 1]](tl, t + 0.25);
        t += 1;
      });
      st = ScrollTrigger.create({
        animation: tl,
        trigger: '#stage',
        start: 'top top',
        end: () => `+=${Math.round(tl.duration() * innerHeight * 0.9)}`,
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        snap: { snapTo: snapTo, duration: { min: 0.3, max: 0.9 }, delay: 0.06, ease: 'power2.inOut' },
        onUpdate: ui,
      });
    }
    const scrollTime = () => (st ? st.progress * tl.duration() : 0);   // where the scroll is (the animation trails it slightly)
    function current() {
      const time = scrollTime() + 0.02;
      let i = 0; pageTimes.forEach((pt, k) => { if (time >= pt) i = k; });
      return i;
    }
    function ui(self) {
      $('#progress').style.transform = `scaleX(${self.progress.toFixed(4)})`;
      const i = current();
      $$('.nav__dot').forEach((d, k) => d.classList.toggle('is-on', k === i));
      $('#count').textContent = `${i + 1} / ${N}`;
      $('#hint').classList.toggle('is-gone', self.progress > 0.01);
      if (names[i] === 'wishes') {
        const lab = ['p' + i].concat(WISHES.slice(1).map((_, j) => `wish-${j + 2}`));
        let n = 1; lab.forEach((l, k) => { if (tl.labels[l] !== undefined && scrollTime() + 0.05 >= tl.labels[l]) n = k + 1; });
        $('#wishCount').textContent = `${n} / ${WISHES.length}`;
      }
    }
    let glide, gliding = false;
    // settle on the nearest page or step in the direction you were scrolling
    // (judged from where the scroll actually is, not where its momentum would carry it)
    function snapTo(v) {
      const cur = st ? st.progress : v;
      if (gliding) return cur;
      const ps = Object.values(tl.labels).map((x) => x / tl.duration()).sort((a, b) => a - b);
      const near = ps.find((p) => Math.abs(p - cur) < 0.0015);
      if (near !== undefined) return near;
      return v >= cur ? (ps.find((p) => p >= cur) ?? 1) : ([...ps].reverse().find((p) => p <= cur) ?? 0);
    }
    function toTime(time) {
      const y = st.start + (st.end - st.start) * (time / tl.duration());
      const o = { y: scrollY };
      if (glide) glide.kill();
      gliding = true;
      glide = gsap.to(o, { y, duration: Math.min(1.8, 0.7 + Math.abs(y - scrollY) / 4000), ease: 'power2.inOut', onUpdate: () => scrollTo(0, o.y), onComplete: () => setTimeout(() => { gliding = false; }, 250) });
    }
    const goPage = (i) => toTime(pageTimes[Math.max(0, Math.min(N - 1, i))]);
    function step(dir) {
      const times = Object.values(tl.labels).sort((a, b) => a - b), now = scrollTime();
      const nextT = dir > 0 ? times.find((x) => x > now + 0.02) : [...times].reverse().find((x) => x < now - 0.02);
      if (nextT !== undefined) toTime(nextT);
    }
    function init() {
      build();
      const dots = $('#dots');
      pages.forEach((p, i) => {
        const d = document.createElement('button');
        d.type = 'button'; d.className = 'nav__dot'; d.setAttribute('aria-label', `Page ${i + 1}`);
        d.addEventListener('click', () => goPage(i));
        dots.appendChild(d);
      });
      $$('[data-go=next]').forEach((b) => b.addEventListener('click', () => goPage(current() + 1)));
      addEventListener('keydown', (e) => {
        if (Overlay.isOpen()) return;
        if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); step(1); }
        if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
      });
    }
    return { init, goPage, pageIndex: (n) => names.indexOf(n) };
  })();

  /* -------------------------------------------------------- small extras */
  function extras() {
    // NO runs away
    const no = $('#noBtn'); let n = 0;
    const dodge = (e) => { if (e) e.preventDefault(); n = (n + 1) % NO_LINES.length; no.textContent = NO_LINES[n]; no.style.transform = `translate(${rand(-110, 110).toFixed(0)}px, ${rand(-50, 30).toFixed(0)}px) rotate(${rand(-10, 10).toFixed(0)}deg)`; };
    no.addEventListener('click', dodge);
    if (matchMedia('(hover: hover)').matches) no.addEventListener('pointerenter', dodge);
    $('#yesBtn').addEventListener('click', () => { Confetti.corners(90); setTimeout(() => Deck.goPage(Deck.pageIndex('final')), 700); });
    $('#throwBtn').addEventListener('click', () => Confetti.corners(60));
  }

  /* ----------------------------------------------------------------- boot */
  function loadAll() {
    const imgs = $$('img').map((i) => i.currentSrc || i.src).filter((s) => !/photos\//.test(s));
    let done = 0;
    const bar = $('#loadBar');
    const one = (src) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = () => { done++; bar.style.transform = `scaleX(${done / imgs.length})`; r(); }; i.src = src; });
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    return Promise.race([Promise.all([...imgs.map(one), fonts]), new Promise((r) => setTimeout(r, 8000))]);
  }
  function boot() {
    buildWishes(); buildPhotos(); splitFinal();
    if (!HAS || REDUCED) {               // plain, readable scrolling page
      document.documentElement.classList.add('static');
      document.body.classList.remove('is-locked');
      $('#loader').classList.add('is-done');
      $('#nav').hidden = true;
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    Confetti.init(); Candles.init(); extras();
    loadAll().then(() => {
      fitAll();
      Deck.init();
      addEventListener('resize', () => { fitAll(); });
      ScrollTrigger.addEventListener('refreshInit', fitAll);
      $('#loader').classList.add('is-done');
      document.body.classList.remove('is-locked');
      gsap.fromTo('[data-page=message] [data-intro]', { y: 40, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.9, stagger: 0.1, ease: 'power3.out', delay: 0.2 });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
