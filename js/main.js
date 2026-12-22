/* Dhruv & Mokshika — Shubh Vivah invitation */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GU_DIGITS = '૦૧૨૩૪૫૬૭૮૯';
  const toGu = (s) => String(s).replace(/\d/g, (d) => GU_DIGITS[d]);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reflow = (el) => void el.offsetWidth;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  /* ───────────── shared SVG defs (marigolds, leaves, diya) ───────────── */
  const NS = 'http://www.w3.org/2000/svg';
  document.body.insertAdjacentHTML('afterbegin', `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="g-mo" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffd98a"/><stop offset=".5" stop-color="#ff9a1f"/><stop offset="1" stop-color="#cc5508"/></radialGradient>
      <radialGradient id="g-my" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff4b0"/><stop offset=".5" stop-color="#ffc928"/><stop offset="1" stop-color="#d48f00"/></radialGradient>
      <linearGradient id="g-leaf" x1="0" x2="1"><stop offset="0" stop-color="#6d9a43"/><stop offset="1" stop-color="#3d6a25"/></linearGradient>
      <linearGradient id="g-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d27c"/><stop offset=".5" stop-color="#c58b2c"/><stop offset="1" stop-color="#7a4e12"/></linearGradient>
      <radialGradient id="g-flame" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff6a00"/></radialGradient>
      <radialGradient id="g-glow"><stop offset="0" stop-color="#ffd76a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb300" stop-opacity="0"/></radialGradient>
      <radialGradient id="g-bulb"><stop offset="0" stop-color="#fff7cf"/><stop offset=".35" stop-color="#ffd56b"/><stop offset="1" stop-color="#ffb300" stop-opacity="0"/></radialGradient>
      ${['mo', 'my'].map((c) => `
      <symbol id="mg-${c}" viewBox="-10 -10 20 20">
        ${Array.from({ length: 10 }, (_, k) => {
          const a = (k * Math.PI) / 5;
          return `<circle cx="${(Math.cos(a) * 5.6).toFixed(2)}" cy="${(Math.sin(a) * 5.6).toFixed(2)}" r="4.3" fill="url(#g-${c})"/>`;
        }).join('')}
        <circle r="5.2" fill="url(#g-${c})" stroke="rgba(140,60,0,.3)" stroke-width=".6"/>
        <circle r="1.8" fill="rgba(150,60,0,.35)"/>
      </symbol>`).join('')}
    </defs>
  </svg>`);

  /* ───────────── language ───────────── */
  const langHooks = [];
  let lang = params.get('lang') || store.get('dm-lang') || 'en';
  if (!['en', 'gu'].includes(lang)) lang = 'en';
  let langAnimTimer;
  function setLang(l, animate) {
    lang = l;
    root.dataset.lang = l;
    root.lang = l === 'gu' ? 'gu' : 'en';
    store.set('dm-lang', l);
    langHooks.forEach((fn) => fn(l));
    if (animate && !reduceMotion) {
      // the newly shown language fades in (see .lang-anim in the stylesheet)
      root.classList.remove('lang-anim');
      reflow(root);
      root.classList.add('lang-anim');
      clearTimeout(langAnimTimer);
      langAnimTimer = setTimeout(() => root.classList.remove('lang-anim'), 700);
    }
  }
  const tr = (en, gu) => (lang === 'gu' ? gu : en);

  /* ───────────── guest name (?to=Name) ───────────── */
  const guest = (params.get('to') || '').trim().slice(0, 60);
  function applyGuest() {
    $$('.guest-name').forEach((el) => {
      const def = lang === 'gu' ? el.dataset.defaultGu : el.dataset.defaultEn;
      el.textContent = guest ? guest + (el.closest('.dear') && lang === 'en' ? ',' : '') : (def || '');
    });
  }
  langHooks.push(applyGuest);

  /* ───────────── toast ───────────── */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ───────────── text preparation for the reveal animations ───────────── */
  // Headings: wrap every word in a mask so it can rise into place. Words are split on
  // spaces only, so Gujarati conjuncts stay intact. The word index restarts per language.
  function splitWords(el) {
    let n = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          if (!c.textContent.trim()) return;
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span');
            w.className = 'w';
            const wi = document.createElement('span');
            wi.className = 'wi';
            wi.textContent = part;
            wi.style.setProperty('--wi', n++);
            w.appendChild(wi);
            frag.appendChild(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') {
          if (c.classList.contains('t-en') || c.classList.contains('t-gu')) n = 0;
          walk(c);
        }
      });
    };
    walk(el);
  }
  $$('.sec-title, .cd-title, .closing-quote, .venue-card h3').forEach((el) => {
    splitWords(el);
    el.classList.add('reveal', 'split');
  });
  // Garba poem: one line at a time
  $$('.poem p[lang="gu"]').forEach((p) => {
    p.innerHTML = p.innerHTML.split(/<br\s*\/?>/i)
      .map((line, i) => `<span class="ln" style="--i:${i}">${line.trim()}</span>`).join('');
  });
  // staggered groups: index each child
  $$('.stagger').forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty('--i', i)));

  /* ───────────── toran (hanging marigold garland) ───────────── */
  function buildToran(el) {
    const small = el.classList.contains('small');
    const W = 480;
    const H = small ? 86 : 120;
    const n = small ? 9 : 11;
    const sag = small ? 10 : 16;
    const ropeY = (x) => 8 + sag * (1 - ((x - W / 2) / (W / 2)) ** 2);
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin meet" xmlns="${NS}">`;
    s += `<path d="M-6 ${ropeY(-6).toFixed(1)} Q ${W / 2} ${(2 * ropeY(W / 2) - ropeY(0)).toFixed(1)} ${W + 6} ${ropeY(W + 6).toFixed(1)}" stroke="#b07a2a" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-dasharray="5 2.5"/>`;
    // mango leaves along the rope
    for (let i = 0; i < n - 1; i++) {
      const x = 12 + (i + 0.5) * ((W - 24) / (n - 1));
      const y = ropeY(x) + 1;
      const rot = ((i % 2) ? 10 : -10);
      s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})"><path d="M0 0 C6 7 6 22 0 32 C-6 22 -6 7 0 0Z" fill="url(#g-leaf)"/><path d="M0 2 L0 30" stroke="rgba(255,255,255,.35)" stroke-width=".8"/></g>`;
    }
    // hanging strands — they unfurl from the centre outwards (--d), then sway
    for (let i = 0; i < n; i++) {
      const x = 12 + i * ((W - 24) / (n - 1));
      const y0 = ropeY(x);
      const count = small ? (i % 2 ? 3 : 4) : (i % 2 ? 4 : 6);
      const gap = 12.5;
      const len = count * gap + 4;
      const d = (Math.abs(i - (n - 1) / 2) * 0.07).toFixed(2);
      let g = `<g class="strand" style="animation-delay:${(-i * 0.41).toFixed(2)}s;--d:${d}s">`;
      g += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y0 + len}" stroke="#8a5a1c" stroke-width="1"/>`;
      for (let k = 0; k < count; k++) {
        const c = (k + i) % 2 ? 'my' : 'mo';
        g += `<use href="#mg-${c}" x="${x - 7}" y="${y0 + 6 + k * gap - 7}" width="14" height="14"/>`;
      }
      const by = y0 + len + 6;
      g += i % 2
        ? `<circle cx="${x}" cy="${by}" r="3.6" fill="#c2183c"/><circle cx="${x - 1}" cy="${by - 1}" r="1.2" fill="rgba(255,255,255,.5)"/>`
        : `<path d="M${x - 4.5} ${by + 2} Q${x - 4.5} ${by - 6} ${x} ${by - 6} Q${x + 4.5} ${by - 6} ${x + 4.5} ${by + 2} Z" fill="url(#g-brass)"/><circle cx="${x}" cy="${by + 3}" r="1.5" fill="#7a4e12"/>`;
      g += '</g>';
      s += g;
    }
    s += '</svg>';
    el.innerHTML = s;
    if (!el.closest('.hero')) el.dataset.io = ''; // the hero's garland is part of the opening choreography
  }
  $$('[data-toran]').forEach(buildToran);

  /* ───────────── string lights (garba) ───────────── */
  function buildLights(el) {
    const W = 480;
    const cols = ['#ffd56b', '#ff9a3c', '#ff7aa2', '#ffe9a8'];
    let s = `<svg viewBox="0 0 ${W} 90" preserveAspectRatio="xMidYMin meet" xmlns="${NS}">`;
    [[8, 40, 0], [26, 30, 1]].forEach(([top, sag, row]) => {
      const y = (x) => top + sag * (1 - ((x - W / 2) / (W / 2)) ** 2);
      s += `<path d="M0 ${top} Q ${W / 2} ${top + 2 * sag} ${W} ${top}" stroke="rgba(233,199,123,.35)" stroke-width="1" fill="none"/>`;
      for (let i = 0; i < 16; i++) {
        const x = 15 + i * 30 + row * 15;
        if (x > W - 5) continue;
        const cy = y(x) + 4;
        // bulbs switch on left → right; the same offset turns the twinkle into a gentle chase
        s += `<circle cx="${x}" cy="${cy}" r="9" fill="url(#g-bulb)" class="bulb" style="--bd:${(i * 0.075 + row * 0.04).toFixed(3)}s"/>`;
        s += `<circle cx="${x}" cy="${cy}" r="2.6" fill="${cols[(i + row) % cols.length]}"/>`;
      }
    });
    el.innerHTML = s + '</svg>';
  }
  $$('[data-lights]').forEach(buildLights);

  /* ───────────── diyas ───────────── */
  const DIYA = `<svg class="diya" viewBox="0 0 60 60" xmlns="${NS}">
    <ellipse class="glow" cx="30" cy="20" rx="22" ry="22" fill="url(#g-glow)"/>
    <path class="flame" d="M30 5 C35 13 38 21 30 29 C22 21 25 13 30 5Z" fill="url(#g-flame)"/>
    <path d="M6 33 Q30 28 54 33 Q50 50 30 53 Q10 50 6 33Z" fill="url(#g-brass)"/>
    <path d="M52 31 Q58 30 59 27 Q56 33 52 34Z" fill="#c58b2c"/>
    <ellipse cx="30" cy="33" rx="24" ry="4" fill="#7a4e12" opacity=".55"/>
    <path d="M14 42 Q30 46 46 42" stroke="rgba(255,240,190,.6)" stroke-width="1.2" fill="none"/>
  </svg>`;
  $$('.diya-slot').forEach((el) => { el.innerHTML = DIYA; });

  /* ───────────── gold sparks for the breaking seal ───────────── */
  const SPARKS = 14;
  $('.seal-burst').innerHTML = Array.from({ length: SPARKS }, (_, i) =>
    `<i style="--a:${(i * (360 / SPARKS) + (i % 2) * 9).toFixed(1)}deg;--r:${58 + (i % 3) * 20}px"></i>`).join('');

  /* ───────────── petals (canvas) ───────────── */
  // Each petal has a depth (z): near petals are larger, faster and more opaque, so the
  // shower reads as layered space. Motion is time-based, so 60 Hz and 120 Hz screens match.
  const petals = (() => {
    const cv = $('#petals');
    const cx = cv.getContext('2d');
    const palette = [
      ['#ffc266', '#f08a12'], ['#ffe07a', '#f0b21a'], ['#f9b4c4', '#e0607e'],
      ['#fff7ea', '#efd9bb'], ['#ef5a6f', '#b3263a'],
    ];
    let W = 0, H = 0, list = [], ambient = 0, running = false, last = 0, clock = 0;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(burst) {
      const z = 0.45 + Math.random() * 0.55;
      return {
        x: Math.random() * W,
        y: burst ? -20 - Math.random() * H * 0.45 : -20 - Math.random() * H * 0.5,
        z,
        s: (5.5 + Math.random() * 6) * (0.6 + z * 0.65),
        r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.045,
        f: Math.random() * 6.28, vf: 0.025 + Math.random() * 0.045,
        vx: burst ? (Math.random() - 0.5) * 2.4 : 0,
        vy: burst ? 2 + Math.random() * 2.4 : 0.4 + z * 0.8,
        term: 0.45 + z * 0.9, // terminal fall speed
        sway: Math.random() * 6.28, sw: 0.25 + Math.random() * 0.8,
        c: palette[(Math.random() * palette.length) | 0], burst,
      };
    }
    function draw(p) {
      const fade = Math.min(1, (H + 30 - p.y) / 140);
      cx.save();
      cx.globalAlpha = (0.5 + p.z * 0.5) * clamp(fade, 0, 1);
      cx.translate(p.x, p.y);
      cx.rotate(p.r);
      const flip = Math.cos(p.f);
      cx.scale(1, Math.max(0.22, Math.abs(flip)));
      const g = cx.createLinearGradient(0, -p.s, 0, p.s);
      g.addColorStop(0, flip > 0 ? p.c[0] : p.c[1]);
      g.addColorStop(1, flip > 0 ? p.c[1] : p.c[0]);
      cx.fillStyle = g;
      cx.beginPath();
      cx.moveTo(0, -p.s);
      cx.bezierCurveTo(p.s * 0.95, -p.s * 0.55, p.s * 0.6, p.s * 0.75, 0, p.s);
      cx.bezierCurveTo(-p.s * 0.6, p.s * 0.75, -p.s * 0.95, -p.s * 0.55, 0, -p.s);
      cx.fill();
      cx.strokeStyle = 'rgba(255,255,255,.35)'; cx.lineWidth = 0.7;
      cx.beginPath(); cx.moveTo(0, -p.s * 0.7); cx.lineTo(0, p.s * 0.7); cx.stroke();
      cx.restore();
    }
    function tick(now) {
      const dt = last ? clamp((now - last) / 16.667, 0, 3) : 1;
      last = now;
      clock += dt;
      const wind = Math.sin(clock * 0.004) * 0.35 + Math.sin(clock * 0.0011 + 1) * 0.25;
      cx.clearRect(0, 0, W, H);
      let amb = 0;
      for (const p of list) if (!p.burst) amb++;
      while (amb < ambient) { list.push(make(false)); amb++; }
      list = list.filter((p) => {
        p.vy += (p.term - p.vy) * 0.022 * dt; // air drag eases bursts into a drift
        p.vx *= 0.985 ** dt;
        p.sway += 0.02 * dt;
        p.x += (p.vx + Math.sin(p.sway) * p.sw + wind * p.z) * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt; p.f += p.vf * dt;
        if (p.y > H + 30) return false;
        if (p.y > -30) draw(p);
        return true;
      });
      if (list.length || ambient) requestAnimationFrame(tick);
      else { running = false; last = 0; }
    }
    function ensure() { if (!running) { running = true; last = 0; requestAnimationFrame(tick); } }
    addEventListener('resize', resize);
    resize();
    return {
      ambient(n) { ambient = reduceMotion ? 0 : n; ensure(); },
      burst(n) { if (reduceMotion) return; for (let i = 0; i < n; i++) list.push(make(true)); ensure(); },
    };
  })();

  /* ───────────── music: own song if present, else a soft generated raag ───────────── */
  const music = (() => {
    const btn = $('#musicToggle');
    let ctx = null, master = null, bus = null, timer = null, playing = false, fileAudio = null, mode = null;
    let next = 0, tanpuraNext = 0, tanpuraStep = 0, deg = 5, phraseLeft = 0;
    const SA = 261.63; // C4
    const RATIOS = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3]; // Bhupali: Sa Re Ga Pa Dha
    const NOTES = [];
    [0.5, 1, 2].forEach((o) => RATIOS.forEach((r) => NOTES.push(SA * o * r)));

    function setUI(on) { btn.setAttribute('aria-pressed', String(on)); }

    function initCtx() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0;
      const comp = ctx.createDynamicsCompressor();
      const conv = ctx.createConvolver();
      const len = ctx.sampleRate * 3.2;
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = ir.getChannelData(c);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.4;
      }
      conv.buffer = ir;
      const wet = ctx.createGain(); wet.gain.value = 0.5;
      const dry = ctx.createGain(); dry.gain.value = 0.75;
      bus = ctx.createGain();
      bus.connect(dry); bus.connect(conv); conv.connect(wet);
      dry.connect(master); wet.connect(master);
      master.connect(comp); comp.connect(ctx.destination);
      return true;
    }

    // santoor-like hammered pluck
    function pluck(f, t, v) {
      const dur = 1.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(1400, t + 0.6);
      lp.connect(g); g.connect(bus);
      [[1, 'triangle', 1], [1.003, 'sine', 0.6], [2.004, 'sine', 0.28], [3.01, 'sine', 0.08]].forEach(([m, type, a]) => {
        const o = ctx.createOscillator(); o.type = type; o.frequency.value = f * m;
        const og = ctx.createGain(); og.gain.value = a;
        o.connect(og); og.connect(lp);
        o.start(t); o.stop(t + dur + 0.05);
      });
    }

    // tanpura drone pluck (Pa Sa Sa Sa')
    function tanpura(f, t) {
      const dur = 4.2;
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
      const o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = f * 1.002;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 7;
      lp.frequency.setValueAtTime(2600, t); lp.frequency.exponentialRampToValueAtTime(380, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.045, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
      o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(bus);
      o.start(t); o2.start(t); o.stop(t + dur); o2.stop(t + dur);
    }

    function schedule() {
      const ahead = ctx.currentTime + 0.6;
      while (tanpuraNext < ahead) {
        const seq = [SA * 0.375, SA * 0.5, SA * 0.5, SA * 0.25];
        tanpura(seq[tanpuraStep % 4], tanpuraNext);
        tanpuraStep++;
        tanpuraNext += 1.15;
      }
      while (next < ahead) {
        const beat = 0.34;
        if (phraseLeft <= 0) {
          // breathe, then land on Sa or Pa
          next += beat * (2 + ((Math.random() * 3) | 0));
          deg = Math.random() < 0.6 ? 5 : 8;
          phraseLeft = 7 + ((Math.random() * 6) | 0);
          pluck(NOTES[deg] / 2, next, 0.09);
        }
        if (Math.random() < 0.18) { next += beat; phraseLeft--; continue; }
        const steps = [-2, -1, -1, 0, 1, 1, 2];
        deg = Math.min(13, Math.max(3, deg + steps[(Math.random() * steps.length) | 0]));
        const v = 0.11 + Math.random() * 0.05;
        pluck(NOTES[deg], next, v);
        if (Math.random() < 0.16) pluck(NOTES[deg], next + 0.085, v * 0.55); // santoor tremolo
        next += beat * (Math.random() < 0.2 ? 2 : 1);
        phraseLeft--;
      }
    }

    function startSynth() {
      if (!ctx && !initCtx()) return;
      ctx.resume();
      next = ctx.currentTime + 0.3; tanpuraNext = ctx.currentTime + 0.05;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.7, ctx.currentTime + 2.5);
      clearInterval(timer);
      timer = setInterval(schedule, 150);
      schedule();
      mode = 'synth';
    }
    function stopSynth() {
      if (!ctx) return;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
      clearInterval(timer);
      setTimeout(() => { if (!playing && ctx) ctx.suspend(); }, 700);
    }

    function play() {
      playing = true; setUI(true);
      if (mode === 'file' && fileAudio) { fileAudio.play().catch(() => {}); return; }
      if (mode === 'synth') { startSynth(); return; }
      // first time: unlock audio inside the gesture, then prefer the couple's own song file
      if (!ctx) initCtx();
      if (ctx) ctx.resume();
      fileAudio = new Audio('assets/audio/song.mp3');
      fileAudio.loop = true; fileAudio.volume = 0.7;
      fileAudio.play().then(() => { mode = 'file'; if (!playing) fileAudio.pause(); })
        .catch(() => { fileAudio = null; if (playing) startSynth(); else mode = 'synth'; });
    }
    function pause() {
      playing = false; setUI(false);
      if (mode === 'file' && fileAudio) fileAudio.pause();
      else stopSynth();
    }
    btn.addEventListener('click', () => (playing ? pause() : play()));
    document.addEventListener('visibilitychange', () => {
      if (!playing) return;
      if (document.hidden) { if (fileAudio) fileAudio.pause(); if (ctx) ctx.suspend(); }
      else if (mode === 'file' && fileAudio) fileAudio.play().catch(() => {});
      else if (ctx) ctx.resume();
    });
    return { play, pause };
  })();

  /* ───────────── scroll engine: progress bar, timeline thread, parallax ───────────── */
  const progressEl = $('#progress');
  const timelines = $$('.timeline');
  const parallaxEls = $$('[data-parallax]');
  const activeParallax = new Set(reduceMotion ? [] : parallaxEls);
  if (!reduceMotion && 'IntersectionObserver' in window) {
    activeParallax.clear();
    const pio = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) activeParallax.add(e.target); else activeParallax.delete(e.target);
    }), { rootMargin: '25% 0px' });
    parallaxEls.forEach((el) => pio.observe(el));
  }
  let frameQueued = false;
  function scrollFrame() {
    frameQueued = false;
    const vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    progressEl.style.setProperty('--sp', max > 0 ? clamp(scrollY / max, 0, 1).toFixed(4) : '0');
    timelines.forEach((t) => {
      const r = t.getBoundingClientRect();
      const p = reduceMotion ? 1 : clamp((vh * 0.78 - r.top) / r.height, 0, 1);
      t.style.setProperty('--p', p.toFixed(3));
    });
    activeParallax.forEach((el) => {
      // measure the frame, not the moving photo, so the effect never feeds back on itself
      const r = el.parentElement.getBoundingClientRect();
      const p = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
      el.style.setProperty('--py', `${(-p * Number(el.dataset.parallax) * r.height).toFixed(1)}px`);
    });
  }
  function requestFrame() {
    if (!frameQueued) { frameQueued = true; requestAnimationFrame(scrollFrame); }
  }
  addEventListener('scroll', requestFrame, { passive: true });
  addEventListener('resize', requestFrame);

  /* ───────────── reveal on scroll ───────────── */
  let io = null;
  function markIn(el) {
    el.classList.add('in');
    el.dispatchEvent(new CustomEvent('reveal'));
  }
  function observe(el) { if (io) io.observe(el); else markIn(el); }
  function startReveals() {
    const els = $$('.reveal, .stagger, [data-io]');
    if (reduceMotion || !('IntersectionObserver' in window)) { els.forEach(markIn); return; }
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        // also catch anything skipped past in one jump (anchor links, fast flings)
        if (e.isIntersecting || e.boundingClientRect.bottom < 0) {
          io.unobserve(e.target);
          markIn(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
  }

  /* ───────────── hero choreography ───────────── */
  const hero = $('.hero');
  function playHero() {
    hero.classList.add('play');
    $('.toran', hero).classList.add('in');
    setTimeout(() => hero.classList.add('settled'), reduceMotion ? 0 : 5200);
  }

  /* ───────────── envelope ───────────── */
  // 0.00s seal breaks, text bows out, envelope glides to centre
  // 0.35s flap swings open · 1.10s letter rises · 2.00s an ivory iris opens from the letter
  // 3.05s the page is revealed and the hero choreography starts
  const envScreen = $('#envelopeScreen');
  const envelope = $('#envelope');
  let opened = false;
  function openInvite(chosen) {
    if (opened) return;
    opened = true;
    if (chosen) setLang(chosen);
    music.play();
    if (reduceMotion) { revealPage(); return; }
    const r = envelope.getBoundingClientRect();
    envelope.style.setProperty('--dy', `${Math.round(innerHeight / 2 - (r.top + r.height / 2))}px`);
    envScreen.classList.add('opening');
    setTimeout(() => {
      const iris = $('.env-iris', envScreen);
      const lr = $('.env-letter', envScreen).getBoundingClientRect();
      const ir = iris.getBoundingClientRect();
      iris.style.setProperty('--ix', `${Math.round(lr.left + lr.width / 2 - ir.left)}px`);
      iris.style.setProperty('--iy', `${Math.round(lr.top + lr.height / 2 - ir.top)}px`);
      envScreen.classList.add('iris');
    }, 2000);
    setTimeout(revealPage, 3050);
  }
  function revealPage() {
    envScreen.classList.add('gone');
    document.body.classList.remove('locked');
    document.body.classList.add('opened');
    window.scrollTo(0, 0);
    playHero();
    startReveals();
    requestFrame();
    setTimeout(() => {
      petals.burst(70);
      petals.ambient(innerWidth > 700 ? 12 : 7);
    }, reduceMotion ? 0 : 600);
    setTimeout(() => { envScreen.hidden = true; }, 900);
  }
  $('#seal').addEventListener('click', () => openInvite());
  envelope.addEventListener('click', (e) => { if (!e.target.closest('.seal')) openInvite(); });
  $$('.open-btn').forEach((b) => b.addEventListener('click', () => openInvite(b.dataset.open)));

  /* ───────────── language toggle ───────────── */
  $('#langToggle').addEventListener('click', () => setLang(lang === 'en' ? 'gu' : 'en', true));

  /* ───────────── countdown: counts up on first view, then rolls like an odometer ───────────── */
  const TARGET = Date.parse('2027-02-22T12:39:00+05:30');
  const cdGrid = $('#cdGrid');
  const cd = {};
  $$('[data-cd]').forEach((el) => { cd[el.dataset.cd] = el; });
  let counting = false;
  function remaining() {
    const diff = TARGET - Date.now();
    if (diff <= 0) return null;
    return {
      d: Math.floor(diff / 864e5),
      h: Math.floor(diff / 36e5) % 24,
      m: Math.floor(diff / 6e4) % 60,
      s: Math.floor(diff / 1e3) % 60,
    };
  }
  const fmt = (n) => { const t = String(n).padStart(2, '0'); return lang === 'gu' ? toGu(t) : t; };
  function setDigits(el, text, roll) {
    if (el.dataset.v === text) return;
    el.dataset.v = text;
    const cur = el.lastElementChild;
    if (!roll || !cur || reduceMotion) {
      el.textContent = '';
      const s = document.createElement('span');
      s.className = 'dg';
      s.textContent = text;
      el.appendChild(s);
      return;
    }
    [...el.children].forEach((c) => { if (c !== cur) c.remove(); });
    cur.className = 'dg dg-out';
    const s = document.createElement('span');
    s.className = 'dg dg-in';
    s.textContent = text;
    el.appendChild(s);
    setTimeout(() => cur.remove(), 650);
  }
  function renderCountdown(force) {
    const v = remaining();
    if (!v) {
      cdGrid.hidden = true;
      $('.cd-done').hidden = false;
      return;
    }
    if (counting) return;
    Object.keys(v).forEach((k) => setDigits(cd[k], fmt(v[k]), force !== true));
  }
  cdGrid.addEventListener('reveal', () => {
    if (reduceMotion || !remaining()) return;
    counting = true;
    const start = performance.now();
    const DUR = 1900;
    const step = (now) => {
      const t = clamp((now - start) / DUR, 0, 1);
      const e = 1 - (1 - t) ** 4;
      const v = remaining();
      if (!v) { counting = false; renderCountdown(); return; }
      Object.keys(v).forEach((k) => setDigits(cd[k], fmt(Math.round(v[k] * e)), false));
      if (t < 1) requestAnimationFrame(step); else counting = false;
    };
    requestAnimationFrame(step);
  });
  langHooks.push(() => renderCountdown(true));
  renderCountdown(true);
  setInterval(renderCountdown, 1000);

  /* ───────────── scratch card (Hast Melap muhurat) ───────────── */
  (() => {
    const wrap = $('#scratch');
    if (!wrap) return;
    const cv = $('canvas', wrap);
    const c = cv.getContext('2d', { willReadFrequently: true });
    let drawing = false, moves = 0, done = false;
    cv.removeAttribute('aria-hidden');
    cv.tabIndex = 0;
    cv.setAttribute('role', 'button');
    function label() { cv.setAttribute('aria-label', tr('Reveal the Hast Melap time', 'હસ્ત મેળાપનો સમય જુઓ')); }
    function paint() {
      if (done) return;
      const r = wrap.getBoundingClientRect();
      if (!r.width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.globalCompositeOperation = 'source-over';
      const g = c.createLinearGradient(0, 0, r.width, r.height);
      [[0, '#9b6a1f'], [0.25, '#e2b85c'], [0.45, '#f7e3a1'], [0.6, '#c38f33'], [0.8, '#eccb79'], [1, '#9a6720']]
        .forEach(([o, col]) => g.addColorStop(o, col));
      c.fillStyle = g; c.fillRect(0, 0, r.width, r.height);
      for (let i = 0; i < 70; i++) {
        c.fillStyle = `rgba(255,255,255,${(Math.random() * 0.55).toFixed(2)})`;
        c.beginPath(); c.arc(Math.random() * r.width, Math.random() * r.height, Math.random() * 1.6, 0, 6.29); c.fill();
      }
      c.fillStyle = 'rgba(80,40,6,.8)';
      c.font = lang === 'gu' ? '700 17px Rasa, serif' : '600 14px Cinzel, serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(tr('✦  SCRATCH HERE  ✦', '✦  અહીં ઘસો  ✦'), r.width / 2, r.height / 2);
      label();
    }
    function reveal() {
      if (done) return;
      done = true;
      wrap.classList.add('done');
      petals.burst(50);
    }
    function check() {
      const d = c.getImageData(0, 0, cv.width, cv.height).data;
      let clear = 0, total = 0;
      for (let i = 3; i < d.length; i += 64) { total++; if (d[i] < 40) clear++; }
      if (total && clear / total > 0.35) reveal();
    }
    function at(e) {
      const r = cv.getBoundingClientRect();
      c.globalCompositeOperation = 'destination-out';
      c.beginPath(); c.arc(e.clientX - r.left, e.clientY - r.top, 20, 0, 6.29); c.fill();
      if (++moves % 6 === 0) check();
    }
    cv.addEventListener('pointerdown', (e) => { drawing = true; cv.setPointerCapture(e.pointerId); at(e); });
    cv.addEventListener('pointermove', (e) => { if (drawing) at(e); });
    ['pointerup', 'pointercancel'].forEach((t) => cv.addEventListener(t, () => { drawing = false; if (!done) check(); }));
    cv.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } });
    langHooks.push(paint);
    addEventListener('resize', paint);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(paint);
    paint();
  })();

  /* ───────────── gallery: filter, fold, lightbox ───────────── */
  (() => {
    const grid = $('#gallery-grid');
    const items = $$('a', grid);
    const moreBtn = $('#moreBtn');
    const FOLD = 10;
    let expanded = false;
    let visible = items.slice();
    let idx = 0;

    items.forEach((a, i) => {
      a.classList.add('reveal');
      a.style.setProperty('--delay', `${(i % 2) * 90}ms`);
      const im = $('img', a);
      const loaded = () => im.classList.add('loaded');
      if (im.complete && im.naturalWidth) loaded();
      else { im.addEventListener('load', loaded, { once: true }); im.addEventListener('error', loaded, { once: true }); }
    });

    function fold() {
      const inFilter = items.filter((a) => !a.classList.contains('hide'));
      inFilter.forEach((a, i) => a.classList.toggle('folded', !expanded && i >= FOLD));
      const extra = inFilter.length - FOLD;
      moreBtn.hidden = expanded || extra <= 0;
      $('#moreCount').textContent = extra > 0 ? `(+${lang === 'gu' ? toGu(extra) : extra})` : '';
      visible = inFilter; // the lightbox can browse every photo in the current filter
    }
    // after a filter change, replay the entrance for the photos on screen (in reading order)
    function replay() {
      const shown = items.filter((a) => !a.classList.contains('hide') && !a.classList.contains('folded'));
      const onScreen = [];
      shown.forEach((a, i) => {
        a.classList.remove('in');
        const r = a.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) onScreen.push(a);
        else { a.style.setProperty('--delay', `${(i % 2) * 90}ms`); observe(a); }
      });
      reflow(grid);
      onScreen.forEach((a, k) => {
        a.style.setProperty('--delay', `${Math.min(k, 10) * 60}ms`);
        a.classList.add('in');
      });
    }
    moreBtn.addEventListener('click', () => { expanded = true; fold(); });
    $$('.chip').forEach((chip) => chip.addEventListener('click', () => {
      if (chip.classList.contains('active')) return;
      const f = chip.dataset.filter;
      $$('.chip').forEach((c) => { c.classList.toggle('active', c === chip); c.setAttribute('aria-selected', String(c === chip)); });
      grid.classList.add('swap');
      setTimeout(() => {
        items.forEach((a) => a.classList.toggle('hide', f !== 'all' && a.dataset.cat !== f));
        fold();
        grid.classList.remove('swap');
        if (!reduceMotion) replay();
      }, reduceMotion ? 0 : 230);
    }));
    langHooks.push(fold);
    fold();

    /* lightbox: the photo zooms out of its thumbnail (FLIP) and back into it on close */
    const lb = $('#lightbox');
    const img = $('img', lb);
    const cap = $('figcaption', lb);
    const EASE = 'cubic-bezier(.16, 1, .3, 1)';
    let lastFocus = null, ratio = 1.5, token = 0;
    const thumbOf = (a) => $('img', a);
    function fit() {
      const maxW = Math.min(innerWidth * 0.96, 900);
      const maxH = innerHeight * 0.84;
      const w = Math.min(maxW, maxH / ratio);
      img.style.width = `${Math.round(w)}px`;
      img.style.height = `${Math.round(w * ratio)}px`;
    }
    function caption() {
      const t = `${idx + 1} / ${visible.length}`;
      cap.textContent = lang === 'gu' ? toGu(t) : t;
    }
    function useThumb(a) {
      const t = thumbOf(a);
      ratio = (t.naturalHeight || t.height || 3) / (t.naturalWidth || t.width || 2);
      img.src = t.currentSrc || t.src;
      img.alt = t.alt;
      fit();
    }
    function loadFull(a, my) {
      const href = a.getAttribute('href');
      const pre = new Image();
      pre.src = href;
      (pre.decode ? pre.decode() : Promise.resolve()).then(() => { if (my === token) img.src = href; }).catch(() => {});
      [1, -1].forEach((d) => { const n = visible[(idx + d + visible.length) % visible.length]; new Image().src = n.getAttribute('href'); });
    }
    function flipFrom(rect) {
      const to = img.getBoundingClientRect();
      const dx = rect.left + rect.width / 2 - (to.left + to.width / 2);
      const dy = rect.top + rect.height / 2 - (to.top + to.height / 2);
      return `translate(${dx}px, ${dy}px) scale(${rect.width / to.width})`;
    }
    function open(i) {
      lastFocus = document.activeElement;
      idx = i;
      const a = visible[idx];
      const my = ++token;
      useThumb(a);
      lb.classList.remove('closing');
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      caption();
      img.getAnimations().forEach((x) => x.cancel());
      const from = thumbOf(a).getBoundingClientRect();
      if (!reduceMotion && from.width) {
        img.animate([{ transform: flipFrom(from), borderRadius: '12px' }, { transform: 'none', borderRadius: '6px' }],
          { duration: 620, easing: EASE });
      }
      loadFull(a, my);
      $('.lb-close', lb).focus({ preventScroll: true });
    }
    async function go(dir) {
      const my = ++token;
      const nextIdx = (idx + dir + visible.length) % visible.length;
      if (!reduceMotion) {
        img.getAnimations().forEach((x) => x.cancel());
        await img.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 44}px) scale(.97)` }],
          { duration: 170, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
        if (my !== token) return;
      }
      idx = nextIdx;
      const a = visible[idx];
      useThumb(a);
      caption();
      if (img.decode) await img.decode().catch(() => {});
      if (my !== token) return;
      img.getAnimations().forEach((x) => x.cancel());
      if (!reduceMotion) {
        img.animate([{ opacity: 0, transform: `translateX(${dir * 44}px) scale(.97)` }, { opacity: 1, transform: 'none' }],
          { duration: 460, easing: EASE });
      }
      loadFull(a, my);
    }
    function close() {
      if (lb.hidden || lb.classList.contains('closing')) return;
      token++;
      const a = visible[idx];
      const t = a && thumbOf(a);
      const rect = t && a.offsetParent ? t.getBoundingClientRect() : null;
      const inView = rect && rect.width && rect.bottom > 0 && rect.top < innerHeight;
      lb.classList.add('closing');
      img.getAnimations().forEach((x) => x.cancel());
      const anim = reduceMotion
        ? null
        : inView
          ? img.animate([{ transform: 'none', borderRadius: '6px' }, { transform: flipFrom(rect), borderRadius: '12px' }],
            { duration: 460, easing: 'cubic-bezier(.65, 0, .35, 1)', fill: 'forwards' })
          : img.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)' }],
            { duration: 280, easing: 'ease-in', fill: 'forwards' });
      const finish = () => {
        lb.hidden = true;
        lb.classList.remove('closing');
        img.getAnimations().forEach((x) => x.cancel());
        document.body.style.overflow = '';
        if (lastFocus) lastFocus.focus({ preventScroll: true });
      };
      if (anim) anim.finished.then(finish, finish); else finish();
    }
    items.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); open(visible.indexOf(a)); }));
    $('.lb-close', lb).addEventListener('click', close);
    $('.lb-nav.prev', lb).addEventListener('click', () => go(-1));
    $('.lb-nav.next', lb).addEventListener('click', () => go(1));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.tagName === 'FIGURE') close(); });
    document.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    });
    addEventListener('resize', () => { if (!lb.hidden) fit(); });
    let sx = null;
    lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
      sx = null;
    });
  })();

  /* ───────────── RSVP → WhatsApp ───────────── */
  (() => {
    const form = $('#rsvpForm');
    const out = $('#guestCount');
    let count = 2;
    const renderCount = () => { out.textContent = lang === 'gu' ? toGu(count) : String(count); };
    const replayClass = (el, cls) => { el.classList.remove(cls); reflow(el); el.classList.add(cls); };
    $$('[data-step]', form).forEach((b) => b.addEventListener('click', () => {
      const before = count;
      count = Math.min(25, Math.max(1, count + Number(b.dataset.step)));
      renderCount();
      if (count !== before && !reduceMotion) replayClass(out, 'bump');
    }));
    langHooks.push(renderCount);
    if (guest) form.elements.name.value = guest;

    const EV = {
      en: { day1: 'Mangalik Prasango (21 Feb)', garba: 'Garba & Bhojan (21 Feb)', jaan: 'Jaan Prasthan (22 Feb)', lagna: 'Shubh Lagna (22 Feb)' },
      gu: { day1: 'માંગલિક પ્રસંગો (૨૧ ફેબ્રુ.)', garba: 'ગરબા અને ભોજન (૨૧ ફેબ્રુ.)', jaan: 'જાન પ્રસ્થાન (૨૨ ફેબ્રુ.)', lagna: 'શુભ લગ્ન (૨૨ ફેબ્રુ.)' },
    };
    let to = '919824662603';
    $$('button[type="submit"]', form).forEach((b) => b.addEventListener('click', () => { to = b.dataset.to; }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (e.submitter && e.submitter.dataset.to) to = e.submitter.dataset.to;
      const name = form.elements.name.value.trim();
      const err = $('#formError');
      if (!name) {
        err.hidden = false;
        if (!reduceMotion) replayClass(form.elements.name, 'shake');
        form.elements.name.focus();
        return;
      }
      err.hidden = true;
      const evs = $$('input[name="ev"]:checked', form).map((i) => EV[lang][i.value]);
      const msg = form.elements.msg.value.trim();
      const lines = lang === 'gu'
        ? [
          'જય જિનેન્દ્ર 🙏',
          '',
          '*ધ્રુવ & મોક્ષિકાના શુભ લગ્ન — પ્રતિભાવ*',
          `નામ: ${name}`,
          `વ્યક્તિ: ${toGu(count)}`,
          evs.length ? `હાજરી: ${evs.join(', ')}` : 'હાજર રહી શકીશું નહીં, પણ અમારા આશીર્વાદ સદાય સાથે છે 🙏',
          msg ? `શુભેચ્છા: ${msg}` : '',
        ]
        : [
          'Jai Jinendra 🙏',
          '',
          "*RSVP — Dhruv & Mokshika's wedding*",
          `Name: ${name}`,
          `Guests: ${count}`,
          evs.length ? `Attending: ${evs.join(', ')}` : 'Sorry, we can’t make it — sending all our blessings 🙏',
          msg ? `Blessing: ${msg}` : '',
        ];
      const text = lines.filter((l, i) => l || i === 1).join('\n');
      window.open(`https://wa.me/${to}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    });
  })();

  /* ───────────── add to calendar (.ics) ───────────── */
  $('#addCal').addEventListener('click', () => {
    const RES = 'A/18 Kalpavruksh\\, Kanthshil Park-1\\, Opp. J.V. Patel ITI\\, Anand-Sojitra Road\\, Karamsad\\, Anand 388325';
    const BHOJAN = 'Visha Oswal Jain Kelavani Mandal\\, beside I.B. Patel Gujarati School\\, Nana Bazaar\\, V.V. Nagar\\, Anand';
    const VENUE = 'Maheta Wadi\\, Akshat Charitable Trust Complex\\, Behind Nilkanth Mahadev Mandir\\, Amalsad 396310';
    const events = [
      ['Ganesh Sthapana · Mandap Muhurat · Pithi', '2027-02-21T09:30:00+05:30', 150, RES],
      ['Garba', '2027-02-21T16:30:00+05:30', 90, ''],
      ['Swaruchi Bhojan', '2027-02-21T18:00:00+05:30', 150, BHOJAN],
      ['Jaan Prasthan', '2027-02-22T03:30:00+05:30', 30, ''],
      ['Hast Melap — Dhruv & Mokshika', '2027-02-22T12:39:00+05:30', 120, VENUE],
    ];
    const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const now = fmt(new Date());
    const body = events.map(([title, start, mins, loc], i) => {
      const s = new Date(start);
      const e = new Date(s.getTime() + mins * 60000);
      return [
        'BEGIN:VEVENT',
        `UID:dhruv-mokshika-${i}@shubh-vivah`,
        `DTSTAMP:${now}`,
        `DTSTART:${fmt(s)}`,
        `DTEND:${fmt(e)}`,
        `SUMMARY:${title}`,
        loc ? `LOCATION:${loc}` : '',
        'DESCRIPTION:Wedding of Chi. Dhruv & Chi. Mokshika',
        'END:VEVENT',
      ].filter(Boolean).join('\r\n');
    }).join('\r\n');
    const ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Dhruv & Mokshika//Shubh Vivah//EN\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\n${body}\r\nEND:VCALENDAR\r\n`;
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'Dhruv-Mokshika-Wedding.ics' });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  });

  /* ───────────── share ───────────── */
  function shareUrl() {
    const u = new URL(location.href);
    u.searchParams.delete('to');
    u.hash = '';
    return u.toString();
  }
  $('#shareBtn').addEventListener('click', async () => {
    const data = {
      title: 'Dhruv & Mokshika · Shubh Vivah',
      text: tr('You are warmly invited to the wedding of Dhruv & Mokshika — 22 February 2027 🌼',
        'ચિ. ધ્રુવ અને ચિ. મોક્ષિકાના શુભ લગ્નમાં આપને સસ્નેહ આમંત્રણ — તા. ૨૨.૦૨.૨૦૨૭ 🌼'),
      url: shareUrl(),
    };
    if (navigator.share) {
      try { await navigator.share(data); } catch { /* dismissed */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(`${data.text}\n${data.url}`);
      toast(tr('Invitation link copied!', 'આમંત્રણ લિંક કૉપી થઈ ગઈ!'));
    } catch {
      toast(data.url);
    }
  });

  /* ───────────── blessings shower ───────────── */
  $('#blessBtn').addEventListener('click', () => {
    petals.burst(140);
    toast(tr('🙏 Thank you for your blessings!', '🙏 આપના આશીર્વાદ બદલ ખૂબ ખૂબ આભાર!'));
  });

  /* ───────────── host helper: ?host → make personalised links ───────────── */
  if (params.has('host')) {
    const panel = document.createElement('div');
    panel.className = 'host-panel';
    panel.innerHTML = `
      <b>Personalised invite link</b>
      <input type="text" placeholder="Guest / family name, e.g. Mehta Parivar">
      <select><option value="gu">ગુજરાતી</option><option value="en">English</option></select>
      <button type="button">Copy link</button>
      <small></small>`;
    document.body.appendChild(panel);
    const [inp, sel, btn, small] = [$('input', panel), $('select', panel), $('button', panel), $('small', panel)];
    btn.addEventListener('click', async () => {
      const u = new URL(location.href);
      u.search = '';
      u.hash = '';
      if (inp.value.trim()) u.searchParams.set('to', inp.value.trim());
      u.searchParams.set('lang', sel.value);
      small.textContent = u.toString();
      try { await navigator.clipboard.writeText(u.toString()); toast('Link copied'); } catch { /* shown below */ }
    });
  }

  /* ───────────── init ───────────── */
  setLang(lang);
  requestFrame();
})();
