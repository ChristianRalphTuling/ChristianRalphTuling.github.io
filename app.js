/* =====================================================================
   app.js  -  makes the pages work.
   You do not need to edit this file. Everything you can change is in
   content.js.
   ===================================================================== */

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
const page = document.body.dataset.page;            // 'home', 'work' or 'hire'
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = !!(navigator.connection && navigator.connection.saveData);
const noAutoplay = reduceMotion || saveData;         // respect "reduce motion" and data saver

/* ---------- Placeholders (shown until your real files exist) ---------- */
const PAL = ['#C9D9F5', '#36C5F0', '#2878FF', '#E9EDF3'];
let phN = 0;
function ph(item, cls) {
  const d = el('div', 'ph' + (cls ? ' ' + cls : ''));
  d.style.background = PAL[phN++ % PAL.length];
  const label = { video: 'Your video', photo: 'Your photo', cert: 'Certificate' }[item.type] || 'Image';
  d.append(el('b', '', label), el('small', '', 'will appear here'));
  return d;
}
function platform(url) {
  try {
    const h = new URL(url).hostname;
    if (h.includes('tiktok')) return 'TikTok';
    if (h.includes('instagram')) return 'Instagram';
    if (h.includes('youtube') || h.includes('youtu.be')) return 'YouTube';
    if (h.includes('facebook') || h.includes('fb.watch')) return 'Facebook';
    if (h.includes('drive.google') || h.includes('docs.google')) return 'Google Drive';
  } catch (e) {}
  return 'the original post';
}
const ICONS = {
  video:  '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="m16 10.5 5-3v9l-5-3"/>',
  photo:  '<rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 9"/>',
  script: '<path d="M14 3H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7z"/><path d="M14 3v4h4M9 12h6M9 16h4"/>',
  assist: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.video) + '</svg>';
}

/* ---------- Theme toggle ---------- */
const THEME_COLOR = { dark: '#0D1119', light: '#EDF1F8' };
$('#theme').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  const m = $('meta[name="theme-color"]');
  if (m) m.setAttribute('content', THEME_COLOR[next]);
  try { localStorage.setItem('theme', next); } catch (e) {}
});

/* ---------- Text that is the same on every page ---------- */
const nameParts = SITE.name.split(' ').filter(Boolean);
const initials = (nameParts[0][0] + (nameParts.length > 1 ? nameParts[nameParts.length - 1][0] : '')).toUpperCase();
document.title = {
  home: SITE.name + ' | ' + SITE.profileRole,
  work: 'My work | ' + SITE.name,
  hire: 'Hire ' + SITE.name
}[page] || SITE.name;
$('#logoFull').textContent = SITE.name;
$('#logoIni').textContent = initials;
$('#foot').textContent = '© ' + new Date().getFullYear() + ' ' + SITE.name;
const here = { work: 'work', hire: 'hire' }[page];
$$('[data-nav]').forEach(a => { if (a.dataset.nav === here) a.setAttribute('aria-current', 'page'); });

/* ---------- Shapes (used by the lightbox and the work page) ---------- */
function shape(r) {
  for (const s of [9 / 16, 16 / 9]) if (Math.abs(r / s - 1) < 0.06) return s;   // snap to the standard shapes
  return Math.min(16 / 9, Math.max(9 / 16, r));                                   // anything else keeps its own shape
}
function ratioOf(w) { return w._r || (w.type === 'video' ? 9 / 16 : 4 / 5); }
/* Landscape videos go to the big Featured row */
function isWide(w) {
  if (w.type !== 'video') return false;
  if (typeof w.wide === 'boolean') return w.wide;
  return ratioOf(w) >= 1.2;
}

/* ---------- Muted autoplay helpers (work page) ---------- */
const vids = new Set();
function ensureSrc(v) {
  if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src;
}
function playVid(v) {
  if (noAutoplay || !lb || !lb.hidden) return;
  ensureSrc(v);
  const p = v.play();
  if (p && p.catch) p.catch(err => {
    if (err && err.name === 'NotAllowedError' && v._card) v._card.classList.add('blocked');   // e.g. iPhone Low Power Mode
  });
}

/* ---------- Lightbox (videos open with sound) ---------- */
const lb = $('#lb'), stage = $('#lbStage'), cap = $('#lbCap');
let lbList = [], lbIdx = 0, lastFocus = null;

function showLB(startAt) {
  const it = lbList[lbIdx];
  const isV = it.type === 'video';
  const phClass = 'lb-ph ' + (isV && isWide(it) ? 'wide' : it.type);
  stage.innerHTML = '';
  cap.innerHTML = '';
  let linkEl = null;
  let node;

  if (isV && it.src) {
    node = document.createElement('video');
    node.className = 'lb-video';
    node.controls = true; node.loop = true; node.playsInline = true; node.muted = false;
    node.setAttribute('playsinline', '');
    node.addEventListener('loadedmetadata', () => {
      if (startAt) { try { node.currentTime = startAt; } catch (e) {} }
    }, { once: true });
    node.addEventListener('error', () => {
      /* File missing: show the poster and point to the original */
      let alt;
      if (it.poster) {
        alt = new Image();
        alt.alt = it.title; alt.className = 'lb-img'; alt.src = it.poster;
        alt.addEventListener('error', () => alt.replaceWith(ph(it, phClass)));
      } else {
        alt = ph(it, phClass);
      }
      node.replaceWith(alt);
      if (linkEl) linkEl.textContent = 'Watch on ' + platform(it.link);
    });
    node.src = it.src;
    stage.append(node);
    /* This runs inside the tap, so the browser allows sound */
    const p = node.play();
    if (p && p.catch) p.catch(err => {
      if (err && err.name === 'NotAllowedError') {
        node.muted = true;
        node.play().catch(() => {});
        cap.append(el('p', 'lb-note', 'Sound is off. Use the volume control to turn it on.'));
      }
    });
  } else if (isV ? it.poster : it.src) {
    node = new Image();
    node.alt = it.title; node.className = 'lb-img'; node.src = isV ? it.poster : it.src;
    node.addEventListener('error', () => node.replaceWith(ph(it, phClass)));
    stage.append(node);
  } else {
    stage.append(ph(it, phClass));
  }

  const head = el('h3', '', it.title);
  cap.prepend(head);
  if (it.desc) head.after(el('p', '', it.desc));
  if (it.link) {
    linkEl = el('a', '', (it.src ? 'Also on ' : 'Watch on ') + platform(it.link));
    linkEl.href = it.link; linkEl.target = '_blank'; linkEl.rel = 'noopener';
    cap.append(linkEl);
  }
  const many = lbList.length > 1;
  $('#lbPrev').hidden = $('#lbNext').hidden = !many;
}
function openLB(list, i, startAt) {
  lbList = list; lbIdx = i;
  lastFocus = document.activeElement;
  vids.forEach(v => v.pause());          // only one video plays at a time
  showLB(startAt || 0);
  lb.hidden = false;
  document.body.classList.add('lb-open');
  $('#lbClose').focus({ preventScroll: true });
}
function closeLB() {
  const v = stage.querySelector('video');
  if (v) v.pause();                      // stops the sound straight away
  lb.hidden = true;
  stage.innerHTML = '';
  document.body.classList.remove('lb-open');
  vids.forEach(x => { if (x._vis) playVid(x); });   // the videos go back to playing, muted
  if (lastFocus) lastFocus.focus({ preventScroll: true });
}
function stepLB(d) { lbIdx = (lbIdx + d + lbList.length) % lbList.length; showLB(0); }
if (lb) {
  $('#lbClose').addEventListener('click', closeLB);
  $('#lbPrev').addEventListener('click', () => stepLB(-1));
  $('#lbNext').addEventListener('click', () => stepLB(1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.id === 'lbBox') closeLB(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowLeft') stepLB(-1);
    if (e.key === 'ArrowRight') stepLB(1);
  });
}

/* =====================================================================
   HOME: photo, buttons, About, certificates
   ===================================================================== */
function initHome() {
  const navEl = $('#nav'), hero = $('#top');
  const root = document.documentElement;
  const go = () => root.classList.add('go');          // starts the fade up

  $('#hname').textContent = SITE.name;
  $('#hintro').textContent = SITE.intro;
  if (SITE.status) $('#statusText').textContent = SITE.status; else $('#status').remove();
  $('#mono').textContent = initials;
  $('#srRole').textContent = SITE.profileRole;
  $('#aboutTitle').textContent = 'About ' + SITE.firstName;
  $('#statement').textContent = SITE.statement;
  SITE.about.forEach(t => $('#aboutText').append(el('p', '', t)));
  SITE.skills.split(',').map(s => s.trim()).filter(Boolean).forEach(s => {
    $('#skills').append(el('li', '', s.charAt(0).toUpperCase() + s.slice(1)));
  });

  /* Portrait: the fade up waits for the photo, so it never pops in */
  const box = $('#portrait');
  const img = new Image();
  img.alt = SITE.name;
  img.style.objectPosition = SITE.photoPosition || '50% 20%';
  img.addEventListener('load', () => { box.classList.add('has-photo'); go(); });
  img.addEventListener('error', go);
  img.src = SITE.photo;
  box.append(img);
  setTimeout(go, 1500);                               // never wait longer than this

  /* The nav appears once the first screen is behind you */
  let tick = false;
  function onScroll() {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => {
      tick = false;
      navEl.classList.toggle('show', scrollY > innerHeight * 0.45);
      hero.classList.toggle('past', scrollY > innerHeight * 0.3);
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  initCerts();
}

/* ---------- Certificates strip: drifts left to right, swipe, hold to pause ---------- */
function initCerts() {
  const strip = $('#strip'), track = $('#track');
  const certItems = CERTS.map(c => ({ ...c, type: 'cert' }));
  const BASE = reduceMotion ? 18 : 42;      // drift speed in pixels per second
  let cw = 0, setW = 0, x = 0, v = BASE, down = false, moved = 0, lastX = 0, lastT = 0, downT = 0, flick = 0, inView = true;

  function makeCert(c, i, copy) {
    const fig = el('figure', 'cert');
    fig.dataset.i = i;
    if (copy > 0) fig.setAttribute('aria-hidden', 'true');
    const paper = el('div', 'paper');
    paper.style.setProperty('--d', (-i * 0.9) + 's');
    paper.style.setProperty('--r', [-2.5, 1.8, -1.2, 2.4, -1.8][i % 5] + 'deg');
    const box = el('div', 'cert-img');
    if (c.src) {
      const img = new Image();
      img.alt = c.title; img.draggable = false; img.src = c.src;
      img.addEventListener('error', () => img.replaceWith(ph(c)));
      box.append(img);
    } else box.append(ph(c));
    paper.append(box, el('figcaption', 'cert-name', c.title));
    fig.append(paper);
    return fig;
  }
  function buildStrip() {
    const gap = 22;
    cw = innerWidth < 600 ? 210 : 270;
    strip.style.setProperty('--cw', cw + 'px');
    strip.style.setProperty('--gap', gap + 'px');
    track.innerHTML = '';
    if (!certItems.length) return;
    setW = certItems.length * (cw + gap);
    const copies = Math.max(2, Math.ceil(strip.clientWidth / setW) + 1);
    for (let k = 0; k < copies; k++) certItems.forEach((c, i) => track.append(makeCert(c, i, k)));
  }
  function wrapX() {
    if (!setW) return;
    while (x > 0) x -= setW;
    while (x <= -setW) x += setW;
  }
  function tick(t) {
    const dt = Math.min(0.05, (t - (tick.last || t)) / 1000);
    tick.last = t;
    if (inView && setW) {
      if (!down) { v += (BASE - v) * Math.min(1, dt * 2.2); x += v * dt; }
      wrapX();
      track.style.transform = 'translate3d(' + x + 'px,0,0)';
    }
    requestAnimationFrame(tick);
  }
  strip.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    down = true; moved = 0; flick = 0; v = 0;
    lastX = e.clientX; lastT = downT = performance.now();
    try { strip.setPointerCapture(e.pointerId); } catch (err) {}
    strip.classList.add('held');
  });
  strip.addEventListener('pointermove', e => {
    if (!down) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    x += dx; moved += Math.abs(dx);
    flick = 0.7 * flick + 0.3 * (dx / Math.max(1, now - lastT) * 1000);
    lastX = e.clientX; lastT = now;
  });
  function release(e, cancelled) {
    if (!down) return;
    down = false;
    strip.classList.remove('held');
    if (!cancelled && moved < 6 && performance.now() - downT < 350) {
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const c = hit && hit.closest('.cert');
      if (c) openLB(certItems, +c.dataset.i);
    }
    if (performance.now() - lastT > 80) flick = 0;
    v = Math.max(-1600, Math.min(1600, flick));
    flick = 0;
  }
  strip.addEventListener('pointerup', e => release(e, false));
  strip.addEventListener('pointercancel', e => release(e, true));
  new IntersectionObserver(es => { inView = es[0].isIntersecting; }).observe(strip);

  buildStrip();
  requestAnimationFrame(tick);
  let rz;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => { if ((innerWidth < 600 ? 210 : 270) !== cw) buildStrip(); }, 150);
  });
}

/* =====================================================================
   WORK: videos, then photos
   ===================================================================== */
function initWork() {
  const reelGrid = $('#reelGrid'), photoGrid = $('#photoGrid'), wideList = $('#wideList');
  const wideBlock = $('#wideBlock'), reelsBlock = $('#reelsBlock');
  let lastCols = [0, 0], renderTimer = 0;

  /* If you leave out "type", it is worked out from the file name */
  const VIDEO_EXT = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;
  WORKS.forEach(w => { if (!w.type) w.type = VIDEO_EXT.test(w.src || '') ? 'video' : 'photo'; });

  function imgRatio(url) {
    return new Promise(res => {
      const im = new Image();
      im.onload = () => res(im.naturalHeight ? im.naturalWidth / im.naturalHeight : 0);
      im.onerror = () => res(0);
      im.src = url;
    });
  }
  function vidRatio(url) {
    return new Promise(res => {
      const v = document.createElement('video');
      let done = false;
      const end = r => {
        if (done) return;
        done = true;
        v.removeAttribute('src');
        try { v.load(); } catch (e) {}
        res(r);
      };
      v.muted = true; v.preload = 'metadata'; v.playsInline = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      v.addEventListener('loadedmetadata', () => end(v.videoHeight ? v.videoWidth / v.videoHeight : 0));
      v.addEventListener('error', () => end(0));
      v.src = url;
    });
  }
  function loadRatio(w) {
    if (w._p) return w._p;
    let p;
    if (w.type === 'video' && w.src) {
      const wait = new Promise(res => setTimeout(() => res(0), 1500));
      p = Promise.race([vidRatio(w.src), wait]).then(r => r || (w.poster ? imgRatio(w.poster) : 0));
    } else if (w.type === 'video') {
      p = w.poster ? imgRatio(w.poster) : Promise.resolve(0);
    } else {
      p = w.src ? imgRatio(w.src) : Promise.resolve(0);
    }
    w._p = p.then(r => (w._r = r > 0 && isFinite(r) ? shape(r) : 0));
    return w._p;
  }

  /* Videos load just before they scroll into view, and play only while visible */
  const loadObs = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) { ensureSrc(e.target); loadObs.unobserve(e.target); }
    });
  }, { rootMargin: '500px 0px' });
  const playObs = new IntersectionObserver(es => {
    es.forEach(e => {
      const v = e.target;
      v._vis = e.isIntersecting;
      if (e.isIntersecting) playVid(v); else v.pause();
    });
  }, { threshold: 0.35 });

  const MUTE_SVG = '<svg class="i-mute" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M22 9l-6 6M16 9l6 6"/></svg>';
  const PLAY_SVG = '<svg class="i-play" viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0l10 6-10 6z" fill="currentColor"/></svg>';

  const reelCols = () => (innerWidth >= 980 ? 4 : innerWidth >= 640 ? 3 : 2);
  const photoCols = () => (innerWidth >= 900 ? 3 : 2);
  function scheduleRender() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(() => renderAll(false), 120);
  }

  /* kind: 'wide' (big featured video), 'reel' (portrait video) or 'photo' */
  function makeCard(w, list, kind) {
    const idx = list.indexOf(w);
    const isV = w.type === 'video';
    const wide = kind === 'wide';
    const card = el('article', wide ? 'wcard glass' : 'card');
    const host = wide ? el('div', 'box') : card;
    host.style.aspectRatio = String(ratioOf(w));
    card.style.setProperty('--n', idx);
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', 'Open ' + w.title);
    const media = el('div', 'media');
    let vid = null;

    /* Used when a video file is missing or cannot play: show its poster instead */
    const showPoster = () => {
      vid = null;
      card.classList.add('blocked');
      if (w.poster) {
        const img = new Image();
        img.alt = w.title; img.src = w.poster;
        img.addEventListener('error', () => img.replaceWith(ph(w)));
        media.replaceChildren(img);
      } else {
        media.replaceChildren(ph(w));
      }
    };

    if (isV && w.src) {
      vid = document.createElement('video');
      vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'metadata';
      vid.setAttribute('muted', ''); vid.setAttribute('playsinline', ''); vid.setAttribute('webkit-playsinline', '');
      vid.disablePictureInPicture = true;
      if (w.poster) vid.poster = w.poster;
      vid.dataset.src = w.src + ((noAutoplay || !w.poster) ? '#t=0.1' : '');
      vid._card = card;
      vid.addEventListener('loadedmetadata', () => {
        if (!vid || !vid.videoWidth) return;
        const r = shape(vid.videoWidth / vid.videoHeight);
        const before = isWide(w);
        if (Math.abs(r - ratioOf(w)) > 0.01) { w._r = r; host.style.aspectRatio = String(r); }
        if (isWide(w) !== before) scheduleRender();      // it moved between Featured and Reels
      });
      vid.addEventListener('playing', () => card.classList.remove('blocked'));
      vid.addEventListener('error', () => {
        playObs.unobserve(vid); loadObs.unobserve(vid); vids.delete(vid);
        showPoster();
      });
      media.append(vid);
      vids.add(vid);
      loadObs.observe(vid);
      playObs.observe(vid);
    } else if (isV ? w.poster : w.src) {
      const img = new Image();
      img.alt = w.title; img.loading = 'lazy'; img.src = isV ? w.poster : w.src;
      img.addEventListener('error', () => img.replaceWith(ph(w)));
      media.append(img);
    } else {
      media.append(ph(w));
    }
    host.append(media);

    if (wide) {
      const capEl = el('div', 'wcap');
      const txt = el('div', 'wtxt');
      txt.append(el('h3', '', w.title));
      if (w.desc) txt.append(el('p', '', w.desc));
      const goEl = el('span', 'wgo');
      goEl.innerHTML = PLAY_SVG.replace('class="i-play" ', '') + '<span>Watch with sound</span>';
      capEl.append(txt, goEl);
      host.append(capEl);
      card.append(host);
    } else {
      if (isV) {
        const b = el('div', 'badge');
        b.innerHTML = MUTE_SVG + PLAY_SVG;     // muted speaker while it plays, play icon when it is paused
        card.append(b);
        if (!w.src || noAutoplay) card.classList.add('blocked');
      }
      const sc = el('div', 'scrim');
      sc.append(el('h3', '', w.title));
      if (w.desc) sc.append(el('p', '', w.desc));
      card.append(sc);
    }

    const open = () => openLB(list, idx, vid ? vid.currentTime : 0);
    card.addEventListener('click', open);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    return card;
  }

  /* Balanced columns, whatever the shapes are */
  function fillGrid(node, items, n, list, kind, animate) {
    node.classList.toggle('anim', !!animate);
    node.innerHTML = '';
    if (!items.length) {
      node.append(el('p', 'empty', 'Nothing here yet. Add an item to the WORKS list in content.js.'));
      return;
    }
    const cols = Array.from({ length: n }, () => { const c = el('div', 'col'); node.append(c); return { node: c, h: 0 }; });
    items.forEach(w => {
      const c = cols.reduce((a, b) => (b.h < a.h ? b : a));
      c.node.append(makeCard(w, list, kind));
      c.h += 1 / ratioOf(w);
    });
  }

  function renderAll(animate) {
    loadObs.disconnect(); playObs.disconnect();
    vids.forEach(v => v.pause());
    vids.clear();
    const videos = WORKS.filter(w => w.type === 'video');
    const photos = WORKS.filter(w => w.type === 'photo');
    const wide = videos.filter(isWide);
    const reels = videos.filter(w => !isWide(w));
    const videoList = wide.concat(reels);

    wideList.innerHTML = '';
    wide.forEach(w => wideList.append(makeCard(w, videoList, 'wide')));
    wideBlock.hidden = !wide.length;
    reelsBlock.hidden = !reels.length;

    lastCols = [reelCols(), photoCols()];
    fillGrid(reelGrid, reels, lastCols[0], videoList, 'reel', animate);
    fillGrid(photoGrid, photos, lastCols[1], photos, 'photo', animate);
  }

  reelGrid.append(el('p', 'empty', 'Loading…'));
  /* Read each video and photo first, so every card gets the right shape (and the
     landscape videos land in the Featured row) from the start */
  Promise.race([
    Promise.all(WORKS.map(loadRatio)),
    new Promise(r => setTimeout(r, 2200))
  ]).then(() => renderAll(false));

  let rz;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      if (lastCols[0] && (reelCols() !== lastCols[0] || photoCols() !== lastCols[1])) renderAll(false);
    }, 150);
  });
}

/* =====================================================================
   HIRE: message card, testimonials, services, process
   ===================================================================== */
function initHire() {
  /* Email and social links */
  $('#mail').href = 'mailto:' + SITE.email + '?subject=' + encodeURIComponent('Hello ' + SITE.firstName);
  $('#emailText').textContent = SITE.email;
  $('#copy').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(SITE.email); b.textContent = 'Copied'; }
    catch (err) { b.textContent = 'Copy it from below'; }
    setTimeout(() => (b.textContent = 'Copy email'), 1800);
  });
  SITE.socials.forEach(s => {
    const a = el('a', '', s.label);
    a.href = s.url; a.target = '_blank'; a.rel = 'noopener';
    $('#social').append(a);
  });

  /* Testimonials, services, process */
  TESTIMONIALS.forEach(t => {
    const c = el('figure', 'quote glass');
    const who = el('figcaption', 'who');
    who.append(el('span', 'av', t.name.charAt(0).toUpperCase()), el('b', '', t.name));
    c.append(el('div', 'qmark', '“'), el('blockquote', '', t.text), who);
    $('#quotes').append(c);
  });
  SERVICES.forEach(s => {
    const c = el('article', 'svc glass');
    const ic = el('div', 'ico');
    ic.innerHTML = icon(s.icon);
    c.append(ic, el('h3', '', s.title), el('p', '', s.text));
    $('#svcGrid').append(c);
  });
  STEPS.forEach((s, i) => {
    const c = el('article', 'step glass');
    c.append(el('div', 'num', String(i + 1).padStart(2, '0')), el('h3', '', s.title), el('p', '', s.text));
    $('#steps').append(c);
  });

  /* The message card */
  const contactForm = $('#form'), formMsg = $('#formMsg'), sendBtn = $('#send'), serviceSel = $('#service');
  serviceSel.append(new Option('Choose one (optional)', ''));
  SERVICES.forEach(s => serviceSel.append(new Option(s.title, s.title)));
  serviceSel.append(new Option('Something else', 'Something else'));

  function say(text, kind) {
    formMsg.textContent = text;
    formMsg.className = 'form-msg' + (kind ? ' ' + kind : '');
  }
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    if ($('#fTrap').value) return;                       // a bot filled the hidden field
    const data = {
      name: $('#fName').value.trim(),
      email: $('#fEmail').value.trim(),
      service: serviceSel.value,
      message: $('#fMsg').value.trim()
    };
    if (!data.name || !data.email || !data.message) { say('Please fill in your name, email and message.', 'err'); return; }

    /* No form service set up yet: open the visitor's email app instead */
    if (!SITE.formEndpoint) {
      const body = 'Hi ' + SITE.firstName + ',\n\n' + data.message + '\n\nFrom: ' + data.name + ' (' + data.email + ')' +
        (data.service ? '\nI need: ' + data.service : '');
      const subject = 'Hello ' + SITE.firstName + (data.service ? ' - ' + data.service : '');
      say('Opening your email app. Press send there to finish.', 'ok');
      location.href = 'mailto:' + SITE.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      return;
    }

    sendBtn.disabled = true;
    say('Sending…');
    try {
      const res = await fetch(SITE.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name: data.name, email: data.email, service: data.service, message: data.message,
          _subject: 'New message from ' + data.name + (data.service ? ' - ' + data.service : '')
        })
      });
      if (!res.ok) throw new Error('bad response');
      contactForm.reset();
      say('Thank you. Your message was sent, and I will reply soon.', 'ok');
    } catch (err) {
      say('That did not go through. Please email me directly at ' + SITE.email + '.', 'err');
    } finally {
      sendBtn.disabled = false;
    }
  });
}

/* ---------- Start ---------- */
if (page === 'home') initHome();
if (page === 'work') initWork();
if (page === 'hire') initHire();
