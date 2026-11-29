(() => {
  'use strict';

  const CHANNEL = 'https://www.youtube.com/@divyaamritnaad';
  const $ = (sel, root = document) => root.querySelector(sel);

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('#menuBtn');
  const nav = $('#nav');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  /* ---------- Weekday mantra (index follows Date.getDay(): 0 = Sunday) ---------- */
  const DAYS = [
    { short: 'रवि',   hi: 'रविवार',   en: 'Sunday',    devHi: 'सूर्य देव',   devEn: 'Surya',     m: 'ॐ सूर्याय नमः',            r: 'Om Suryaya Namah',               q: 'surya mantra' },
    { short: 'सोम',   hi: 'सोमवार',   en: 'Monday',    devHi: 'भगवान शिव',   devEn: 'Shiva',     m: 'ॐ नमः शिवाय',              r: 'Om Namah Shivaya',               q: 'om namah shivaya' },
    { short: 'मंगल',  hi: 'मंगलवार',  en: 'Tuesday',   devHi: 'हनुमान जी',   devEn: 'Hanuman',   m: 'ॐ हनुमते नमः',             r: 'Om Hanumate Namah',              q: 'hanuman' },
    { short: 'बुध',   hi: 'बुधवार',   en: 'Wednesday', devHi: 'गणेश जी',     devEn: 'Ganesha',   m: 'ॐ गं गणपतये नमः',          r: 'Om Gam Ganapataye Namah',        q: 'ganesh' },
    { short: 'गुरु',  hi: 'गुरुवार',  en: 'Thursday',  devHi: 'भगवान विष्णु', devEn: 'Vishnu',    m: 'ॐ नमो भगवते वासुदेवाय',    r: 'Om Namo Bhagavate Vasudevaya',   q: 'vishnu' },
    { short: 'शुक्र', hi: 'शुक्रवार', en: 'Friday',    devHi: 'माँ लक्ष्मी',  devEn: 'Lakshmi',   m: 'ॐ श्रीं महालक्ष्म्यै नमः', r: 'Om Shreem Mahalakshmyai Namah',  q: 'lakshmi' },
    { short: 'शनि',   hi: 'शनिवार',   en: 'Saturday',  devHi: 'शनि देव',     devEn: 'Shani',     m: 'ॐ शं शनैश्चराय नमः',       r: 'Om Sham Shanaishcharaya Namah',  q: 'shani' }
  ];

  const today = new Date().getDay();
  const strip = $('#dayStrip');
  const dayButtons = [];

  function showDay(i) {
    const d = DAYS[i];
    $('#dayHi').textContent = d.hi;
    $('#dayEn').textContent = d.en;
    $('#devHi').textContent = d.devHi;
    $('#devEn').textContent = '(' + d.devEn + ')';
    $('#mantraHi').textContent = d.m;
    $('#mantraRoman').textContent = d.r;
    $('#mantraLink').href = CHANNEL + '/search?query=' + encodeURIComponent(d.q);
    dayButtons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    const sel = dayButtons[i];
    if (sel && strip.scrollWidth > strip.clientWidth) {
      strip.scrollLeft = sel.offsetLeft - (strip.clientWidth - sel.offsetWidth) / 2;
    }
  }

  // Start the strip on Monday so the week reads Mon to Sun, like most calendars in India.
  [1, 2, 3, 4, 5, 6, 0].forEach((i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'day-btn' + (i === today ? ' today' : '');
    b.lang = 'hi';
    b.textContent = DAYS[i].short;
    b.setAttribute('aria-label', DAYS[i].en + (i === today ? ' (today)' : ''));
    b.addEventListener('click', () => showDay(i));
    strip.appendChild(b);
    dayButtons[i] = b;
  });
  showDay(today);

  /* ---------- 108-bead jaap counter ---------- */
  const KEY = 'dan-mala-v1';
  const BEADS = 108;
  const state = { count: 0, rounds: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && Number.isInteger(saved.count) && Number.isInteger(saved.rounds) &&
        saved.count >= 0 && saved.count < BEADS && saved.rounds >= 0) {
      state.count = saved.count;
      state.rounds = saved.rounds;
    }
  } catch (e) { /* storage unavailable: counter still works for this visit */ }

  const NS = 'http://www.w3.org/2000/svg';
  const svg = $('#malaSvg');
  const beads = [];
  for (let i = 0; i < BEADS; i++) {
    const a = (i / BEADS) * 2 * Math.PI - Math.PI / 2;
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', (120 + 108 * Math.cos(a)).toFixed(2));
    c.setAttribute('cy', (120 + 108 * Math.sin(a)).toFixed(2));
    c.setAttribute('r', '2.6');
    c.setAttribute('class', 'bead');
    svg.appendChild(c);
    beads.push(c);
  }

  const countEl = $('#malaCount');
  let flashTimer = 0;
  function paint(msg) {
    beads.forEach((b, i) => b.classList.toggle('on', i < state.count));
    countEl.textContent = msg || ('मनका ' + state.count + '/' + BEADS + ' · माला ' + (state.rounds + 1));
    countEl.lang = 'hi';
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  $('#tap').addEventListener('click', () => {
    state.count += 1;
    if (state.count >= BEADS) {
      state.count = 0;
      state.rounds += 1;
      paint('माला पूर्ण! कुल माला: ' + state.rounds);
      clearTimeout(flashTimer);
      flashTimer = setTimeout(() => paint(), 3500);
      try { if (navigator.vibrate) navigator.vibrate([40, 60, 40]); } catch (e) { /* ignore */ }
    } else {
      clearTimeout(flashTimer);
      paint();
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { /* ignore */ }
    }
    save();
  });

  const resetBtn = $('#resetMala');
  let resetArmed = false;
  let resetTimer = 0;
  resetBtn.addEventListener('click', () => {
    if (!resetArmed) {
      resetArmed = true;
      resetBtn.textContent = 'Tap again to reset';
      resetTimer = setTimeout(() => { resetArmed = false; resetBtn.textContent = 'Reset counter'; }, 3000);
      return;
    }
    clearTimeout(resetTimer);
    resetArmed = false;
    resetBtn.textContent = 'Reset counter';
    state.count = 0;
    state.rounds = 0;
    save();
    paint();
  });
  paint();

  /* ---------- Latest uploads (reads videos.json, refreshed by the GitHub Action) ---------- */
  const grid = $('#videoGrid');
  const dlg = $('#player');
  const box = $('#playerBox');

  function openVideo(v) {
    box.replaceChildren();
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0';
    f.title = v.title || 'Video';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    box.appendChild(f);
    if (typeof dlg.showModal === 'function') {
      dlg.showModal();
    } else {
      window.open('https://www.youtube.com/watch?v=' + v.id, '_blank', 'noopener');
    }
  }
  function closeVideo() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', () => box.replaceChildren());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) closeVideo(); });
  $('#playerClose').addEventListener('click', closeVideo);

  function videoCard(v) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'vcard';
    b.setAttribute('aria-label', 'Play: ' + v.title);

    const thumb = document.createElement('span');
    thumb.className = 'thumb';
    const img = document.createElement('img');
    img.loading = 'lazy';
    img.alt = '';
    img.src = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg';
    const play = document.createElement('span');
    play.className = 'play';
    thumb.append(img, play);

    const meta = document.createElement('span');
    meta.className = 'vmeta';
    const h = document.createElement('h3');
    h.textContent = v.title;
    meta.appendChild(h);
    const d = v.published ? new Date(v.published) : null;
    if (d && !isNaN(d)) {
      const t = document.createElement('time');
      t.dateTime = d.toISOString();
      t.textContent = d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
      meta.appendChild(t);
    }

    b.append(thumb, meta);
    b.addEventListener('click', () => openVideo(v));
    return b;
  }

  async function loadVideos() {
    let list = [];
    try {
      const r = await fetch('videos.json', { cache: 'no-cache' });
      if (r.ok) {
        const j = await r.json();
        if (Array.isArray(j)) {
          list = j.filter((v) => v && typeof v.id === 'string' && /^[\w-]{11}$/.test(v.id) && typeof v.title === 'string');
        }
      }
    } catch (e) { /* keep the empty state already in the page */ }
    if (!list.length) return;
    grid.replaceChildren(...list.slice(0, 12).map(videoCard));
  }
  loadVideos();

  /* ---------- Share + footer ---------- */
  const here = location.href.split('#')[0];
  const wa = $('#waShare');
  wa.href = 'https://wa.me/?text=' + encodeURIComponent('दिव्य अमृत नाद, the Divine Nectar of Sound: ' + here);
  $('#year').textContent = String(new Date().getFullYear());
})();
