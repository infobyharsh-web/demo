/* Dhruv & Mokshika — wedding invitation */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const WEDDING = new Date('2027-02-22T12:39:00+05:30').getTime(); // Hast Melap muhurat
  const RSVP_TO = '919824662603';
  const gu = (v) => String(v).replace(/\d/g, (d) => '૦૧૨૩૪૫૬૭૮૯'[d]); // Gujarati digits

  /* ───────────── artwork built in code ───────────── */
  function buildLights(el) {
    const W = 480;
    const swags = [[0, 160], [160, 320], [320, 480]];
    let path = '', bulbs = '';
    swags.forEach(([a, b], si) => {
      const mx = (a + b) / 2, dip = 64;
      path += `M${a} 6Q${mx} ${dip} ${b} 6`;
      for (let k = 1; k < 7; k++) {
        const t = k / 7;
        const x = (1 - t) ** 2 * a + 2 * (1 - t) * t * mx + t * t * b;
        const y = (1 - t) ** 2 * 6 + 2 * (1 - t) * t * dip + t * t * 6;
        const d = (-((si * 7 + k) * 0.43) % 2.6).toFixed(2);
        bulbs += `<g class="bulb" style="--d:${d}s"><circle cx="${x.toFixed(1)}" cy="${(y + 5).toFixed(1)}" r="10" fill="url(#gGlow)"/><circle cx="${x.toFixed(1)}" cy="${(y + 5).toFixed(1)}" r="3" fill="#ffe3a0"/></g>`;
      }
    });
    el.innerHTML = `<svg viewBox="0 0 ${W} 90" aria-hidden="true"><path d="${path}" fill="none" stroke="#3b4166" stroke-width="1.2"/>${bulbs}</svg>`;
  }

  $$('[data-lights]').forEach(buildLights);

  /* ───────────── music: own song if present, else a soft generated raag ───────────── */
  const music = (() => {
    const btn = $('#musicToggle');
    const keep = $('#songKeepsake'), keepLabel = $('#songLabel');
    let ctx = null, master = null, bus = null, timer = null, playing = false, fileAudio = null, mode = null;
    let next = 0, tanpuraNext = 0, tanpuraStep = 0, deg = 5, phraseLeft = 0;
    const SA = 261.63;
    const RATIOS = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3]; // Bhupali: Sa Re Ga Pa Dha
    const NOTES = [];
    [0.5, 1, 2].forEach((o) => RATIOS.forEach((r) => NOTES.push(SA * o * r)));

    function setUI(on) {
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? 'ગીત અટકાવો' : 'અમારું ગીત વગાડો');
      keep.classList.toggle('playing', on);
      keepLabel.textContent = on ? 'ગીત અટકાવો' : 'અમારું ગીત વગાડો';
    }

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

    function pluck(f, t, v) { // santoor-like hammered string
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

    function tanpura(f, t) { // drone: Pa Sa Sa Sa'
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
        if (Math.random() < 0.16) pluck(NOTES[deg], next + 0.085, v * 0.55);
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
      // first time: unlock audio inside the tap, then prefer the couple's own song file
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
    const toggle = () => (playing ? pause() : play());
    btn.addEventListener('click', toggle);
    keep.addEventListener('click', toggle);
    document.addEventListener('visibilitychange', () => {
      if (!playing) return;
      if (document.hidden) { if (fileAudio) fileAudio.pause(); if (ctx) ctx.suspend(); }
      else if (mode === 'file' && fileAudio) fileAudio.play().catch(() => {});
      else if (ctx) ctx.resume();
    });
    return { play, pause };
  })();

  /* ───────────── falling petals ───────────── */
  const petals = (() => {
    const cv = $('#petals');
    const c = cv.getContext('2d');
    let w = 0, h = 0, dpr = 1, list = [], last = 0, running = false;
    const COLORS = ['#f4bccb', '#eda3b7', '#f7d3dc', '#e99bb0'];
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(top) {
      const z = 0.5 + Math.random() * 0.7;
      return {
        x: Math.random() * w, y: top ? -20 - Math.random() * h * 0.3 : Math.random() * h,
        z, r: 4.5 * z + 2, vy: 14 + 22 * z, sway: 14 + Math.random() * 18,
        ph: Math.random() * 6.28, spin: (Math.random() - 0.5) * 1.6, a: Math.random() * 6.28,
        col: COLORS[(Math.random() * COLORS.length) | 0],
      };
    }
    function frame(t) {
      if (!running) return;
      const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
      c.clearRect(0, 0, w, h);
      list.forEach((p, i) => {
        p.y += p.vy * dt; p.ph += dt * 0.9; p.a += p.spin * dt;
        const x = p.x + Math.sin(p.ph) * p.sway;
        if (p.y > h + 20) list[i] = make(true);
        c.save(); c.translate(x, p.y); c.rotate(p.a); c.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(p.ph * 1.3)));
        c.globalAlpha = 0.55 + 0.35 * p.z; c.fillStyle = p.col;
        c.beginPath(); c.moveTo(0, -p.r);
        c.bezierCurveTo(p.r, -p.r * 0.6, p.r * 0.8, p.r * 0.7, 0, p.r);
        c.bezierCurveTo(-p.r * 0.8, p.r * 0.7, -p.r, -p.r * 0.6, 0, -p.r);
        c.fill(); c.restore();
      });
      requestAnimationFrame(frame);
    }
    function start() {
      if (reduceMotion || running) return;
      size();
      const count = Math.round(Math.min(18, Math.max(10, w / 60)));
      list = Array.from({ length: count }, () => make(false));
      running = true; last = performance.now();
      requestAnimationFrame(frame);
    }
    window.addEventListener('resize', () => { if (running) size(); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) running = false;
      else if (list.length && !running && !reduceMotion) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    });
    return { start };
  })();

  /* ───────────── scroll reveals ───────────── */
  function staggerGroup(nodes, step = 0.09, max = 0.6) {
    nodes.forEach((n, i) => {
      n.classList.add('reveal');
      n.style.setProperty('--dl', `${Math.min(max, i * step).toFixed(2)}s`);
    });
  }
  $$('.ev').forEach((sec) => {
    staggerGroup($$(':scope > :is(p, h2, h3, a, .garba-art, .feast-art), :scope > .ritual', sec));
    $$('.ev-scene', sec).forEach((s) => s.classList.add('reveal', 'r-fade'));
  });
  staggerGroup($$('.arch-card > :not(.bells)'), 0.07, 0.5);
  staggerGroup([$('.cd-title'), ...$$('.cd-cell')], 0.1);
  staggerGroup([$('.ks-hint'), $('.ks-title')]);
  $$('.polaroid').forEach((p, i) => { p.classList.add('reveal'); p.style.setProperty('--dl', `${(i % 2) * 0.12}s`); });
  $('.scroll-hint').classList.add('reveal', 'r-fade');
  $$('.keepsake').forEach((k, i) => { k.classList.add('reveal', 'r-scale'); k.style.setProperty('--dl', `${(i % 2) * 0.12}s`); });
  staggerGroup($$('.closing-arch > :not(.fl)'), 0.12, 0.8);
  $('.closing-mono').classList.add('r-blur');
  $$('.ev-vows .fl, .closing .fl').forEach((f) => f.classList.add('reveal', 'r-scale'));

  const io = 'IntersectionObserver' in window && !reduceMotion
    ? new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
    : null;
  $$('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

  /* ───────────── gentle parallax on photographs ───────────── */
  const parallax = reduceMotion ? [] : $$('[data-parallax]');
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const vh = innerHeight;
      parallax.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const off = (r.top + r.height / 2 - vh / 2) * -0.06;
        img.style.translate = `0 ${off.toFixed(1)}px`;
      });
      ticking = false;
    });
  }
  if (parallax.length) { addEventListener('scroll', onScroll, { passive: true }); onScroll(); }

  /* ───────────── envelope ───────────── */
  const screen = $('#envelopeScreen');
  let opened = false;
  function openInvite() {
    if (opened) return; opened = true;
    music.play();
    screen.classList.add('opening');
    const t = reduceMotion ? 0 : 1;
    setTimeout(() => {
      screen.classList.add('leaving');
      document.body.classList.remove('locked');
      window.scrollTo(0, 0);
      $('.hero').classList.add('play');
      $('#musicToggle').classList.add('show');
      petals.start();
    }, 1900 * t);
    setTimeout(() => screen.remove(), 2900 * t);
  }
  $('#openBtn').addEventListener('click', openInvite);
  $('#seal').addEventListener('click', openInvite);
  $('#envelope').addEventListener('click', openInvite);

  /* ───────────── countdown ───────────── */
  const cd = Object.fromEntries($$('[data-cd]').map((b) => [b.dataset.cd, b]));
  function setNum(el, v) {
    const s = gu(String(v).padStart(2, '0'));
    if (el.textContent === s) return;
    el.textContent = s;
    el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
  }
  function tick() {
    let s = Math.max(0, Math.floor((WEDDING - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s -= d * 86400;
    const h = Math.floor(s / 3600); s -= h * 3600;
    const m = Math.floor(s / 60); s -= m * 60;
    setNum(cd.d, d); setNum(cd.h, h); setNum(cd.m, m); setNum(cd.s, s);
  }
  tick(); setInterval(tick, 1000);

  /* ───────────── dialogs ───────────── */
  function openDialog(d) {
    if (d.open) return;
    d.classList.remove('closing');
    d.showModal();
    document.documentElement.classList.add('modal');
  }
  function closeDialog(d) {
    if (!d.open || d.classList.contains('closing')) return;
    if (reduceMotion) { d.close(); return; }
    d.classList.add('closing');
    setTimeout(() => { d.classList.remove('closing'); d.close(); }, 250);
  }
  $$('dialog.sheet').forEach((d) => {
    d.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(d); });
    d.addEventListener('close', () => document.documentElement.classList.remove('modal'));
    $('.sheet-close', d).addEventListener('click', () => closeDialog(d));
    d.addEventListener('click', (e) => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDialog(d);
    });
  });
  $$('[data-dialog]').forEach((b) => b.addEventListener('click', () => openDialog($('#' + b.dataset.dialog))));

  /* story book */
  const storyDlg = $('#storyDialog'), track = $('#storyTrack');
  const pages = $$('.story-page', track), dotsWrap = $('#storyDots');
  const prev = $('.story-prev', storyDlg), nextBtn = $('.story-next', storyDlg);
  let page = 0;
  pages.forEach((_, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', `પાનું ${gu(i + 1)}`);
    b.addEventListener('click', () => goTo(i, true));
    dotsWrap.appendChild(b);
  });
  const dots = $$('button', dotsWrap);
  function mark(i) {
    page = i;
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
    prev.disabled = i === 0; nextBtn.disabled = i === pages.length - 1;
  }
  function goTo(i, smooth) {
    i = Math.max(0, Math.min(pages.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
    mark(i);
  }
  track.addEventListener('scroll', () => {
    const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    if (i !== page) mark(i);
  }, { passive: true });
  prev.addEventListener('click', () => goTo(page - 1, true));
  nextBtn.addEventListener('click', () => goTo(page + 1, true));
  storyDlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') goTo(page + 1, true);
    if (e.key === 'ArrowLeft') goTo(page - 1, true);
  });
  $$('.polaroid').forEach((p) => p.addEventListener('click', () => {
    openDialog(storyDlg);
    goTo(+p.dataset.page, false);
  }));

  /* rsvp */
  const form = $('#rsvpForm');
  const nameField = $('.field', form), nameInput = $('input[name="name"]', form);
  const err = $('#formError'), whenYes = $('.when-yes', form), countEl = $('#guestCount');
  let attending = true, guests = 2;
  const pressed = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); };
  $$('[data-attend]', form).forEach((b) => b.addEventListener('click', () => {
    attending = b.dataset.attend === 'yes';
    $$('[data-attend]', form).forEach((x) => pressed(x, x === b));
    whenYes.classList.toggle('off', !attending);
  }));
  $$('[data-step]', form).forEach((b) => b.addEventListener('click', () => {
    guests = Math.max(1, Math.min(12, guests + +b.dataset.step));
    countEl.textContent = gu(guests);
  }));
  $$('.fns .pill', form).forEach((b) => b.addEventListener('click', () => pressed(b, !b.classList.contains('on'))));
  nameInput.addEventListener('input', () => { nameField.classList.remove('err'); err.hidden = true; });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    if (!name) {
      err.hidden = false;
      nameField.classList.remove('err'); void nameField.offsetWidth; nameField.classList.add('err');
      nameInput.focus();
      return;
    }
    const fns = $$('.fns .pill.on', form).map((b) => b.textContent.trim());
    const lines = [
      'હાજરી · ધ્રુવ સંગ મોક્ષિકા',
      `નામ: ${name}`,
      attending ? 'હાજરી: હા, જરૂર આવીશું' : 'હાજરી: માફ કરશો, નહીં આવી શકીએ',
    ];
    if (attending) {
      lines.push(`મહેમાનો: ${gu(guests)}`);
      if (fns.length) lines.push('પ્રસંગો:', ...fns.map((f) => `• ${f}`));
    }
    window.open(`https://wa.me/${RSVP_TO}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });
})();
