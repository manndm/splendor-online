/* =========================================================================
   0A. RESPONSIVE VIEWPORT SCALE-TO-FIT & FULLSCREEN
   ========================================================================= */
const REF_BOARD_W = 1380;
const REF_BOARD_H = 760;
let currentBoardScale = 1;

function isCompactViewportMode() {
  return window.matchMedia('(max-width: 900px), (max-height: 520px)').matches;
}

function updateBoardViewportScale() {
  const stage = document.getElementById('viewportStage');
  const root = document.getElementById('boardScaleRoot');
  if (!stage || !root) return;

  // On phones / compact viewports, render native responsive CSS at 1:1 instead of shrinking desktop
  if (isCompactViewportMode()) {
    document.documentElement.classList.add('compact-layout');
    currentBoardScale = 1;
    root.style.width = '100%';
    root.style.height = 'auto';
    root.style.minHeight = '100%';
    root.style.transform = 'none';
    return;
  }

  document.documentElement.classList.remove('compact-layout');
  const cs = window.getComputedStyle(stage);
  const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
  const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);

  const availW = Math.max(260, stage.clientWidth - padX);
  const availH = Math.max(220, stage.clientHeight - padY);

  if (availW >= 1280 && availH >= 720) {
    currentBoardScale = 1;
    root.style.width = '100%';
    root.style.height = '100%';
    root.style.minHeight = '';
    root.style.transform = 'none';
    return;
  }

  const scale = Math.min(availW / REF_BOARD_W, availH / REF_BOARD_H);
  currentBoardScale = scale;
  const virtualW = Math.max(REF_BOARD_W, Math.round(availW / scale));
  const virtualH = Math.max(REF_BOARD_H, Math.round(availH / scale));

  root.style.width = virtualW + 'px';
  root.style.height = virtualH + 'px';
  root.style.minHeight = '';
  root.style.transform = `scale(${scale.toFixed(4)})`;
}

window.addEventListener('resize', updateBoardViewportScale);
window.addEventListener('orientationchange', () => {
  setTimeout(updateBoardViewportScale, 80);
  setTimeout(updateBoardViewportScale, 260);
});
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', updateBoardViewportScale);
}

function toggleFullscreenMode() {
  const doc = document;
  const elem = doc.documentElement;
  const isFS = doc.fullscreenElement || doc.webkitFullscreenElement;
  if (!isFS) {
    const req = elem.requestFullscreen || elem.webkitRequestFullscreen;
    if (req) {
      req.call(elem).then(() => {
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock('landscape').catch(() => {});
        }
        setTimeout(updateBoardViewportScale, 120);
      }).catch(() => {
        showToast('On iPhone Safari, tap Share → "Add to Home Screen" for fullscreen.');
      });
    } else {
      showToast('On iPhone Safari, tap Share → "Add to Home Screen" for fullscreen.');
    }
  } else {
    const exit = doc.exitFullscreen || doc.webkitExitFullscreen;
    if (exit) exit.call(doc).catch(() => {});
    setTimeout(updateBoardViewportScale, 120);
  }
}

document.addEventListener('fullscreenchange', updateBoardViewportScale);
document.addEventListener('webkitfullscreenchange', updateBoardViewportScale);

/* =========================================================================
   0B. WEBRTC ICE / STUN / TURN CONFIGURATION
   ========================================================================= */
const DEFAULT_STUN_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' }
];

const CUSTOM_TURN_SERVERS = [];

function buildPeerJsOptions() {
  let userSavedTurn = [];
  try {
    const raw = localStorage.getItem('splendor_custom_turn_json');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) userSavedTurn = parsed;
    }
  } catch (_) {}

  return {
    debug: 1,
    config: {
      iceServers: [...DEFAULT_STUN_SERVERS, ...CUSTOM_TURN_SERVERS, ...userSavedTurn],
      iceCandidatePoolSize: 10
    }
  };
}

function hasTurnRelayConfigured() {
  const opts = buildPeerJsOptions();
  return opts.config.iceServers.some(s => {
    const u = Array.isArray(s.urls) ? s.urls.join(',') : String(s.urls || '');
    return u.startsWith('turn:') || u.startsWith('turns:');
  });
}

/* =========================================================================
   1. OFFICIAL 90 DEVELOPMENT CARDS & 10 NOBLES DATASET
   ========================================================================= */
const COLORS = ['white', 'blue', 'green', 'red', 'black'];
const ALL_TOKENS = ['white', 'blue', 'green', 'red', 'black', 'gold'];

const COLOR_META = {
  white: { name: 'Diamond' },
  blue:  { name: 'Sapphire' },
  green: { name: 'Emerald' },
  red:   { name: 'Ruby' },
  black: { name: 'Onyx' },
  gold:  { name: 'Gold' }
};

let NEXT_CARD_ID = 1;
function C(tier, bonus, vp, k, w, r, u, g) {
  return {
    id: NEXT_CARD_ID++,
    tier,
    bonus,
    vp,
    cost: { white: w, blue: u, green: g, red: r, black: k }
  };
}

const ALL_CARDS = [
  // BLACK (18)
  C(1,'black',0, 0,1,1,1,1), C(1,'black',0, 0,0,1,0,2), C(1,'black',0, 0,2,0,0,2), C(1,'black',0, 1,0,3,0,1),
  C(1,'black',0, 0,0,0,0,3), C(1,'black',0, 0,1,1,2,1), C(1,'black',0, 0,2,1,2,0), C(1,'black',1, 0,0,0,4,0),
  C(2,'black',1, 0,3,0,2,2), C(2,'black',1, 2,3,0,0,3), C(2,'black',2, 0,0,2,1,4), C(2,'black',2, 0,5,0,0,0),
  C(2,'black',2, 0,0,3,0,5), C(2,'black',3, 6,0,0,0,0),
  C(3,'black',3, 0,3,3,3,5), C(3,'black',4, 0,0,7,0,0), C(3,'black',4, 3,0,6,0,3), C(3,'black',5, 3,0,7,0,0),

  // BLUE (18)
  C(1,'blue',0, 1,1,1,0,1), C(1,'blue',0, 2,1,0,0,0), C(1,'blue',0, 2,0,0,0,2), C(1,'blue',0, 0,0,1,1,3),
  C(1,'blue',0, 3,0,0,0,0), C(1,'blue',0, 1,1,2,0,1), C(1,'blue',0, 0,1,2,0,2), C(1,'blue',1, 0,0,4,0,0),
  C(2,'blue',1, 0,0,3,2,2), C(2,'blue',1, 3,0,0,2,3), C(2,'blue',2, 4,2,1,0,0), C(2,'blue',2, 0,0,0,5,0),
  C(2,'blue',2, 0,5,0,3,0), C(2,'blue',3, 0,0,0,6,0),
  C(3,'blue',3, 5,3,3,0,3), C(3,'blue',4, 0,7,0,0,0), C(3,'blue',4, 3,6,0,3,0), C(3,'blue',5, 0,7,0,3,0),

  // GREEN (18)
  C(1,'green',0, 1,1,1,1,0), C(1,'green',0, 0,2,0,1,0), C(1,'green',0, 0,0,2,2,0), C(1,'green',0, 0,1,0,3,1),
  C(1,'green',0, 0,0,3,0,0), C(1,'green',0, 2,1,1,1,0), C(1,'green',0, 2,0,2,1,0), C(1,'green',1, 4,0,0,0,0),
  C(2,'green',1, 2,2,0,3,0), C(2,'green',1, 0,3,3,0,2), C(2,'green',2, 1,4,0,2,0), C(2,'green',2, 0,0,0,0,5),
  C(2,'green',2, 0,0,0,5,3), C(2,'green',3, 0,0,0,0,6),
  C(3,'green',3, 3,5,3,3,0), C(3,'green',4, 0,0,0,7,0), C(3,'green',4, 0,3,0,6,3), C(3,'green',5, 0,0,0,7,3),

  // RED (18)
  C(1,'red',0, 1,1,0,1,1), C(1,'red',0, 0,0,0,2,1), C(1,'red',0, 0,2,2,0,0), C(1,'red',0, 3,1,1,0,0),
  C(1,'red',0, 0,3,0,0,0), C(1,'red',0, 1,2,0,1,1), C(1,'red',0, 2,2,0,0,1), C(1,'red',1, 0,4,0,0,0),
  C(2,'red',1, 3,2,2,0,0), C(2,'red',1, 3,0,2,3,0), C(2,'red',2, 0,1,0,4,2), C(2,'red',2, 5,0,0,0,0),
  C(2,'red',2, 5,3,0,0,0), C(2,'red',3, 0,0,6,0,0),
  C(3,'red',3, 3,3,0,5,3), C(3,'red',4, 0,0,0,0,7), C(3,'red',4, 0,0,3,3,6), C(3,'red',5, 0,0,3,0,7),

  // WHITE (18)
  C(1,'white',0, 1,0,1,1,1), C(1,'white',0, 1,0,2,0,0), C(1,'white',0, 2,0,0,2,0), C(1,'white',0, 1,3,0,1,0),
  C(1,'white',0, 0,0,0,3,0), C(1,'white',0, 1,0,1,1,2), C(1,'white',0, 1,0,0,2,2), C(1,'white',1, 0,0,0,0,4),
  C(2,'white',1, 2,0,2,0,3), C(2,'white',1, 0,2,3,3,0), C(2,'white',2, 2,0,4,0,1), C(2,'white',2, 0,0,5,0,0),
  C(2,'white',2, 3,0,5,0,0), C(2,'white',3, 0,6,0,0,0),
  C(3,'white',3, 3,0,5,3,3), C(3,'white',4, 7,0,0,0,0), C(3,'white',4, 6,3,3,0,0), C(3,'white',5, 7,3,0,0,0)
];

const ALL_NOBLES = [
  { id: 'N1', name: 'Mary Stuart',           vp: 3, req: { green: 4, red: 4 } },
  { id: 'N2', name: 'Isabella of Castile',   vp: 3, req: { black: 4, white: 4 } },
  { id: 'N3', name: 'Niccolò Machiavelli',   vp: 3, req: { white: 4, blue: 4 } },
  { id: 'N4', name: 'Suleiman I',            vp: 3, req: { blue: 4, green: 4 } },
  { id: 'N5', name: 'Henry VIII',            vp: 3, req: { black: 4, red: 4 } },
  { id: 'N6', name: 'Charles V',             vp: 3, req: { black: 3, red: 3, white: 3 } },
  { id: 'N7', name: 'Catherine de\' Medici', vp: 3, req: { green: 3, blue: 3, red: 3 } },
  { id: 'N8', name: 'Anne of Brittany',      vp: 3, req: { green: 3, blue: 3, white: 3 } },
  { id: 'N9', name: 'Francis I of France',   vp: 3, req: { black: 3, red: 3, green: 3 } },
  { id: 'N10',name: 'Elizabeth of Austria',  vp: 3, req: { black: 3, blue: 3, white: 3 } }
];

const BOT_PROFILES = [
  { name: 'Lorenzo',  style: 'noble' },
  { name: 'Beatrice', style: 'engine' },
  { name: 'Cosimo',   style: 'rush' }
];

/* =========================================================================
   2. ASSET MANIFEST & LIGHTWEIGHT IMAGE HELPERS (with onerror fallbacks)
   ========================================================================= */
const FALLBACK_ASSETS = {
  ui: {
    logoGem: 'assets/ui/logo_gem.svg',
    dividerFiligree: 'assets/ui/divider_filigree.svg',
    laurelCrest: 'assets/ui/laurel_crest.svg',
    vpLaurel: 'assets/ui/vp_laurel.svg',
    cardFrame: 'assets/ui/card_frame.svg'
  },
  chips: {
    white: 'assets/chips/diamond.svg',
    blue: 'assets/chips/sapphire.svg',
    green: 'assets/chips/emerald.svg',
    red: 'assets/chips/ruby.svg',
    black: 'assets/chips/onyx.svg',
    gold: 'assets/chips/gold.svg'
  },
  gems: {
    white: 'assets/chips/gem_diamond.svg',
    blue: 'assets/chips/gem_sapphire.svg',
    green: 'assets/chips/gem_emerald.svg',
    red: 'assets/chips/gem_ruby.svg',
    black: 'assets/chips/gem_onyx.svg',
    gold: 'assets/chips/gem_gold.svg'
  },
  cardBacks: {
    '1': 'assets/cards/backs/tier1.svg',
    '2': 'assets/cards/backs/tier2.svg',
    '3': 'assets/cards/backs/tier3.svg'
  },
  cardArt: {
    '1': ['assets/cards/art/t1_canal.jpg', 'assets/cards/art/t1_market.jpg', 'assets/cards/art/t1_workshop.jpg', 'assets/cards/art/t1_harbor.jpg'],
    '2': ['assets/cards/art/t2_cathedral.jpg', 'assets/cards/art/t2_library.jpg'],
    '3': ['assets/cards/art/t3_mine.jpg', 'assets/cards/art/t3_palazzo.jpg']
  },
  nobles: {
    N1: 'assets/nobles/noble_05.jpg',
    N2: 'assets/nobles/noble_02.jpg',
    N3: 'assets/nobles/noble_04.jpg',
    N4: 'assets/nobles/noble_03.jpg',
    N5: 'assets/nobles/noble_01.jpg',
    N6: 'assets/nobles/noble_01.jpg',
    N7: 'assets/nobles/noble_02.jpg',
    N8: 'assets/nobles/noble_05.jpg',
    N9: 'assets/nobles/noble_03.jpg',
    N10: 'assets/nobles/noble_02.jpg'
  },
  noblePositions: {
    'assets/nobles/noble_01.jpg': 'center 18%',
    'assets/nobles/noble_02.jpg': 'center 18%',
    'assets/nobles/noble_03.jpg': 'center 24%',
    'assets/nobles/noble_04.jpg': 'center 22%',
    'assets/nobles/noble_05.jpg': 'center 18%'
  },
  portraits: {
    guild_master: 'assets/portraits/guild_master.svg',
    lorenzo: 'assets/portraits/lorenzo.svg',
    beatrice: 'assets/portraits/beatrice.svg',
    cosimo: 'assets/portraits/cosimo.svg',
    default: 'assets/portraits/default.svg'
  }
};

let ASSET_MANIFEST = FALLBACK_ASSETS;

// Hydrate from assets/manifest.json when served over HTTP(S) (GitHub Pages parity)
if (typeof fetch === 'function' && location.protocol !== 'file:') {
  fetch('assets/manifest.json')
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (data && data.chips && data.nobles && data.cardArt) {
        ASSET_MANIFEST = data;
        if (typeof renderAll === 'function' && viewState) renderAll();
      }
    })
    .catch(() => {});
}

function handleAssetError(img, fallbackLabel) {
  if (!img || img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = '1';
  const badge = document.createElement('span');
  badge.className = 'asset-fallback-badge';
  badge.textContent = fallbackLabel || '?';
  img.replaceWith(badge);
}

function portraitAssetForPlayer(player, isMe) {
  if (isMe) return ASSET_MANIFEST.portraits.guild_master;
  const key = String(player?.name || '').toLowerCase();
  if (key.includes('lorenzo')) return ASSET_MANIFEST.portraits.lorenzo;
  if (key.includes('beatrice')) return ASSET_MANIFEST.portraits.beatrice;
  if (key.includes('cosimo')) return ASSET_MANIFEST.portraits.cosimo;
  return ASSET_MANIFEST.portraits.default;
}

function vpLaurelSVG(vp, size = 32) {
  const src = ASSET_MANIFEST.ui.vpLaurel;
  return `<span class="vp-laurel-wrap" style="width:${size}px;height:${Math.round(size * 0.9)}px;"><img src="${src}" alt="" loading="lazy" onerror="handleAssetError(this,'${vp}')" /><span class="vp-laurel-text">${vp}</span></span>`;
}

function cardFiligreeFrameSVG() {
  return `<img src="${ASSET_MANIFEST.ui.cardFrame}" alt="" aria-hidden="true" loading="lazy" onerror="this.style.display='none'" />`;
}

function gemSVG(color, size = 22) {
  const src = ASSET_MANIFEST.gems[color] || ASSET_MANIFEST.gems.gold;
  const label = color ? color.slice(0, 1).toUpperCase() : 'G';
  return `<img class="p-gem-img" src="${src}" width="${size}" height="${size}" alt="${color}" loading="lazy" onerror="handleAssetError(this,'${label}')" />`;
}

function glossyChipSVG(color, size = 56) {
  const src = ASSET_MANIFEST.chips[color] || ASSET_MANIFEST.chips.gold;
  const label = color ? color.slice(0, 1).toUpperCase() : 'G';
  return `<img class="asset-chip-img" src="${src}" width="${size}" height="${size}" alt="${color} chip" loading="lazy" onerror="handleAssetError(this,'${label}')" />`;
}

function deckBackSVG(tier) {
  const src = ASSET_MANIFEST.cardBacks[String(tier)] || ASSET_MANIFEST.cardBacks['1'];
  return `<img class="deck-back-svg" src="${src}" alt="Level ${tier} deck back" loading="lazy" onerror="this.style.display='none'" />`;
}

function cardArtworkSVG(card) {
  const list = ASSET_MANIFEST.cardArt[String(card?.tier || 1)] || ASSET_MANIFEST.cardArt['1'];
  const src = list[(card?.id || 0) % list.length];
  return `<img src="${src}" alt="Tier ${card?.tier || 1} illustration" loading="lazy" onerror="this.style.display='none'" />`;
}

// Keep active board nobles mapped to distinct portrait images (no repeats while enough files exist)
const activeNoblePortraitCache = new Map();

function resetActiveNoblePortraits() {
  activeNoblePortraitCache.clear();
}

function getUniqueNoblePortraitPool() {
  const seen = new Set();
  const pool = [];
  for (const src of Object.values(ASSET_MANIFEST.nobles || {})) {
    if (src && !seen.has(src)) {
      seen.add(src);
      pool.push(src);
    }
  }
  return pool;
}

function assignUniqueNoblePortraits(activeNobles) {
  if (!Array.isArray(activeNobles) || activeNobles.length === 0) return;
  const pool = getUniqueNoblePortraitPool();
  if (pool.length === 0) return;

  const used = new Set();
  // First preserve any valid existing cached assignments for currently active nobles
  for (const noble of activeNobles) {
    const cached = activeNoblePortraitCache.get(noble.id);
    if (cached && pool.includes(cached) && !used.has(cached)) {
      used.add(cached);
    }
  }
  // Assign preferred portrait if free, otherwise pick first unused distinct file
  for (const noble of activeNobles) {
    const existing = activeNoblePortraitCache.get(noble.id);
    if (existing && pool.includes(existing) && used.has(existing)) continue;
    const preferred = ASSET_MANIFEST.nobles[noble.id];
    let chosen = (preferred && !used.has(preferred)) ? preferred : pool.find(p => !used.has(p));
    if (!chosen) chosen = preferred || pool[0];
    activeNoblePortraitCache.set(noble.id, chosen);
    used.add(chosen);
  }
}

function noblePortraitSVG(noble) {
  const id = noble?.id;
  const src = (id && activeNoblePortraitCache.get(id)) || ASSET_MANIFEST.nobles[id] || ASSET_MANIFEST.portraits.default;
  const pos = (ASSET_MANIFEST.noblePositions && ASSET_MANIFEST.noblePositions[src]) || 'center 18%';
  const label = (noble?.name || 'N').slice(0, 1).toUpperCase();
  return `<img src="${src}" alt="${escapeHTML(noble?.name || 'Noble')}" style="object-position:${pos};" loading="lazy" onerror="handleAssetError(this,'${label}')" />`;
}

/* =========================================================================
   3. WEB AUDIO SYNTH & TOASTS
   ========================================================================= */
const Sound = {
  enabled: true,
  ctx: null,
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(freq, dur, type = 'sine', vol = 0.09, delay = 0) {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch (_) {}
  },
  chip()    { this.tone(940, 0.065, 'triangle', 0.1); this.tone(1410, 0.05, 'sine', 0.06, 0.02); },
  card()    { this.tone(340, 0.1, 'triangle', 0.1); this.tone(540, 0.13, 'sine', 0.08, 0.045); },
  dealTick(){ this.tone(300 + Math.random() * 130, 0.05, 'triangle', 0.065); },
  shuffle() {
    for (let i = 0; i < 6; i++) this.tone(220 + i * 28, 0.04, 'sawtooth', 0.04, i * 0.05);
  },
  gold()    { this.tone(784, 0.11, 'sine', 0.09); this.tone(1046, 0.21, 'sine', 0.09, 0.065); },
  fanfare() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.32, 'triangle', 0.1, i * 0.085)); }
};

function showToast(text, duration = 3600) {
  const box = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = 'toast-msg';
  el.textContent = text;
  box.appendChild(el);
  setTimeout(() => el.remove(), duration);
}

/* =========================================================================
   4. MODERN GPU-ACCELERATED VFX & FLIP TURN-ROTATION ENGINE
   ========================================================================= */
function centerOfSelector(sel) {
  const el = document.querySelector(sel);
  if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

// Smooth quadratic Bezier curved flight using requestAnimationFrame + transform: translate3d
function flyCurvedElement({ el, from, to, duration = 520, delay = 0, arc = -44, scaleFrom = 1, scaleTo = 0.78, tiltDeg = 0, onArrive }) {
  setTimeout(() => {
    const layer = document.getElementById('fxLayer');
    layer.appendChild(el);

    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy) || 1;
    // Perpendicular control point for a natural parabolic arc
    const nx = -dy / dist;
    const ny = dx / dist;
    const cx = from.x + dx * 0.5 + nx * arc;
    const cy = from.y + dy * 0.5 + ny * arc;

    const easeOutQuint = t => 1 - Math.pow(1 - t, 4);
    const start = performance.now();

    function frame(now) {
      const raw = Math.min(1, (now - start) / duration);
      const t = easeOutQuint(raw);
      const inv = 1 - t;

      const x = inv * inv * from.x + 2 * inv * t * cx + t * t * to.x;
      const y = inv * inv * from.y + 2 * inv * t * cy + t * t * to.y;
      const sc = scaleFrom + (scaleTo - scaleFrom) * t;
      const rot = tiltDeg * Math.sin(raw * Math.PI);

      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
      if (raw < 1) {
        requestAnimationFrame(frame);
      } else {
        el.remove();
        if (typeof onArrive === 'function') onArrive();
      }
    }
    requestAnimationFrame(frame);
  }, delay);
}

function makeFlyingChipNode(color, sizePx = 46) {
  const wrap = document.createElement('div');
  wrap.className = 'fx-particle';
  wrap.style.width = sizePx + 'px';
  wrap.style.height = sizePx + 'px';
  wrap.style.marginLeft = (-sizePx / 2) + 'px';
  wrap.style.marginTop = (-sizePx / 2) + 'px';
  wrap.style.filter = 'drop-shadow(0 8px 16px rgba(0,0,0,0.65))';
  wrap.innerHTML = glossyChipSVG(color, sizePx);
  return wrap;
}

function makeFlyingCardNode(bonusColor, tier, vp = 0, w = 92, h = 118, goldenGlow = false) {
  const wrap = document.createElement('div');
  wrap.className = `fx-particle dev-card theme-${bonusColor || 'blue'}`;
  wrap.style.width = w + 'px';
  wrap.style.height = h + 'px';
  wrap.style.marginLeft = (-w / 2) + 'px';
  wrap.style.marginTop = (-h / 2) + 'px';
  wrap.style.boxShadow = goldenGlow
    ? '0 0 26px rgba(244,210,132,0.85), 0 18px 36px rgba(0,0,0,0.85)'
    : '0 18px 34px rgba(0,0,0,0.8)';
  wrap.innerHTML = goldenGlow
    ? `<div class="card-art-layer">${deckBackSVG(tier || 3)}</div>`
    : `
    <div class="card-art-layer">${cardArtworkSVG({ id: (tier || 1) * 7, tier: tier || 1, bonus: bonusColor || 'blue' })}</div>
    <div class="card-vignette"></div>
    <div class="card-filigree-frame">${cardFiligreeFrameSVG()}</div>
    <div class="card-top-bar">
      <div class="card-vp-badge">${vp > 0 ? vpLaurelSVG(vp, 30) : ''}</div>
      <div class="card-bonus-gem">${gemSVG(bonusColor || 'gold', 22)}</div>
    </div>
  `;
  return wrap;
}

function triggerChipArrivalPulse(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  el.classList.remove('pulse-arrival', 'badge-pop-fx');
  void el.offsetWidth;
  el.classList.add('pulse-arrival', 'badge-pop-fx');
  setTimeout(() => el.classList.remove('pulse-arrival', 'badge-pop-fx'), 480);
}

function triggerDiscountColLanding(color) {
  const col = document.getElementById(`invDiscCol-${color}`);
  if (!col) return;
  const glowMap = {
    white: 'rgba(241,245,249,0.75)',
    blue: 'rgba(59,130,246,0.8)',
    green: 'rgba(34,197,94,0.8)',
    red: 'rgba(239,68,68,0.8)',
    black: 'rgba(161,161,170,0.7)'
  };
  col.classList.remove('card-landed');
  void col.offsetWidth;
  col.classList.add('card-landed');
  col.style.boxShadow = `0 0 18px ${glowMap[color] || 'rgba(255,255,255,0.5)'}`;
  setTimeout(() => {
    col.classList.remove('card-landed');
    col.style.boxShadow = 'none';
  }, 460);
}

function spawnGoldenRingBurst(pt) {
  const ring = document.createElement('div');
  ring.className = 'fx-ring-burst';
  ring.style.left = pt.x + 'px';
  ring.style.top = pt.y + 'px';
  document.getElementById('fxLayer').appendChild(ring);
  setTimeout(() => ring.remove(), 620);
}

// Track market replenishment slot for 3D flip-in animation
let pendingReplenishKey = null;

// Ceremonial Opening Shuffle & Deal Animation
let isDealingAnimationActive = false;
const revealedMarketSlots = new Set();
const revealedNobles = new Set();
let dealTimeouts = [];

function clearDealTimers() {
  dealTimeouts.forEach(t => clearTimeout(t));
  dealTimeouts = [];
}

function runDealTableCeremony(onFinished) {
  clearDealTimers();
  resetActiveNoblePortraits();
  if (viewState && viewState.nobles) assignUniqueNoblePortraits(viewState.nobles);
  document.getElementById('fxLayer').innerHTML = '';
  isDealingAnimationActive = true;
  revealedMarketSlots.clear();
  revealedNobles.clear();
  renderAll();

  Sound.shuffle();
  [1, 2, 3].forEach(tier => {
    const deckEl = document.getElementById(`deckPile-${tier}`);
    if (deckEl) deckEl.classList.add('shuffling');
  });

  dealTimeouts.push(setTimeout(() => {
    [1, 2, 3].forEach(tier => {
      const deckEl = document.getElementById(`deckPile-${tier}`);
      if (deckEl) deckEl.classList.remove('shuffling');
    });
  }, 500));

  // Cascade Nobles
  if (viewState && viewState.nobles) {
    viewState.nobles.forEach((noble, nIdx) => {
      dealTimeouts.push(setTimeout(() => {
        const toPt = centerOfSelector(`#nobleTile-${noble.id}`);
        const fromPt = { x: window.innerWidth / 2, y: -50 };
        const node = makeFlyingCardNode('gold', 3, 3, 110 * currentBoardScale, 80 * currentBoardScale, true);
        Sound.dealTick();
        flyCurvedElement({
          el: node,
          from: fromPt,
          to: toPt,
          duration: 420,
          arc: 0,
          scaleFrom: 0.85,
          scaleTo: 1,
          onArrive: () => {
            revealedNobles.add(noble.id);
            const domNoble = document.getElementById(`nobleTile-${noble.id}`);
            if (domNoble) domNoble.classList.remove('concealed-deal');
          }
        });
      }, 300 + nIdx * 95));
    });
  }

  // Deal 12 market cards with 3D flip settle
  const dealOrder = [];
  for (const tier of [3, 2, 1]) {
    for (let slotIdx = 0; slotIdx < 4; slotIdx++) dealOrder.push({ tier, slotIdx });
  }

  dealOrder.forEach(({ tier, slotIdx }, idx) => {
    dealTimeouts.push(setTimeout(() => {
      const card = viewState?.market?.[tier]?.[slotIdx];
      if (!card) return;
      const fromPt = centerOfSelector(`#deckPile-${tier}`);
      const toPt = centerOfSelector(`#marketSlot-${tier}-${slotIdx}`);
      const s = currentBoardScale;
      const node = makeFlyingCardNode(card.bonus, tier, card.vp, 92 * s, 115 * s, false);
      Sound.dealTick();

      flyCurvedElement({
        el: node,
        from: fromPt,
        to: toPt,
        duration: 340,
        arc: -18 * s,
        scaleFrom: 0.72,
        scaleTo: 1,
        tiltDeg: 5,
        onArrive: () => {
          revealedMarketSlots.add(`${tier}-${slotIdx}`);
          const domCard = document.getElementById(`marketSlot-${tier}-${slotIdx}`);
          if (domCard) {
            domCard.classList.remove('concealed-deal');
            domCard.classList.add('flip-replenish');
            setTimeout(() => domCard.classList.remove('flip-replenish'), 640);
          }
        }
      });
    }, 460 + idx * 72));
  });

  const totalCeremonyMs = 460 + dealOrder.length * 72 + 440;
  dealTimeouts.push(setTimeout(() => {
    isDealingAnimationActive = false;
    renderAll();
    if (typeof onFinished === 'function') onFinished();
  }, totalCeremonyMs));
}

let lastAnimatedSeq = 0;
function playActionAnimation(anim) {
  if (!anim || anim.seq <= lastAnimatedSeq) return;
  lastAnimatedSeq = anim.seq;

  const mySeat = getLocalSeatIdx();
  const isMe = anim.seatIdx === mySeat;
  const s = currentBoardScale;

  if (anim.type === 'DEAL_TABLE') {
    runDealTableCeremony(() => maybeTriggerBotTurn());
    return;
  }

  if (anim.type === 'TAKE_GEMS') {
    Sound.chip();
    anim.colors.forEach((c, idx) => {
      const from = centerOfSelector(`#bankChip-${c}`);
      const leftTarget = centerOfSelector(`#pCard-${anim.seatIdx} .p-gem-${c}`);
      const chipSize = Math.round(44 * s);

      // Arc flight to active player's card in left sidebar
      flyCurvedElement({
        el: makeFlyingChipNode(c, chipSize),
        from,
        to: leftTarget,
        duration: 480,
        delay: idx * 95,
        arc: -36 * s,
        scaleFrom: 1.04,
        scaleTo: 0.45,
        onArrive: () => triggerChipArrivalPulse(`#pCard-${anim.seatIdx} .p-gem-${c}`)
      });

      // Simultaneous curved flight to right COLLECTED CHIPS panel when you are the active player
      if (isMe) {
        const rightTarget = centerOfSelector(`#invChip-${c}`);
        flyCurvedElement({
          el: makeFlyingChipNode(c, Math.round(52 * s)),
          from,
          to: rightTarget,
          duration: 520,
          delay: idx * 95,
          arc: -48 * s,
          scaleFrom: 1.08,
          scaleTo: 0.98,
          onArrive: () => triggerChipArrivalPulse(`#invChip-${c}`)
        });
      }
    });
  }
  else if (anim.type === 'DISCARD_GEMS') {
    Sound.chip();
    anim.colors.forEach((c, idx) => {
      const from = isMe ? centerOfSelector(`#invChip-${c}`) : centerOfSelector(`#pCard-${anim.seatIdx} .p-gem-${c}`);
      const to = centerOfSelector(`#bankChip-${c}`);
      flyCurvedElement({
        el: makeFlyingChipNode(c, Math.round(38 * s)),
        from,
        to,
        duration: 430,
        delay: idx * 75,
        arc: 28 * s,
        scaleFrom: 0.85,
        scaleTo: 0.95,
        onArrive: () => triggerChipArrivalPulse(`#bankChip-${c} .chip-qty-badge`)
      });
    });
  }
  else if (anim.type === 'BUY_CARD') {
    const spent = anim.spentColors || [];
    const paymentBeatMs = spent.length > 0 ? Math.min(260, 110 + spent.length * 32) : 0;

    // Beat 1: Payment pulses from player's inventory into Gem Bank
    spent.forEach((c, idx) => {
      const from = isMe ? centerOfSelector(`#invChip-${c}`) : centerOfSelector(`#pCard-${anim.seatIdx} .p-gem-${c}`);
      const to = centerOfSelector(`#bankChip-${c}`);
      flyCurvedElement({
        el: makeFlyingChipNode(c, Math.round(28 * s)),
        from,
        to,
        duration: 280,
        delay: idx * 35,
        arc: 22 * s,
        scaleFrom: 0.78,
        scaleTo: 0.65
      });
    });

    // Beat 2: Lift purchased card & fly to discount column (for You) or left player card (for rivals)
    const fromCard = anim.source === 'market'
      ? centerOfSelector(`#marketSlot-${anim.tier}-${anim.slotIdx}`)
      : (isMe ? centerOfSelector('#humanReservedContainer') : centerOfSelector(`#pCard-${anim.seatIdx}`));

    const toTarget = isMe
      ? centerOfSelector(`#invDiscCol-${anim.bonus}`)
      : centerOfSelector(`#pCard-${anim.seatIdx} .p-disc-${anim.bonus}`);

    setTimeout(() => {
      Sound.card();
      flyCurvedElement({
        el: makeFlyingCardNode(anim.bonus, anim.tier, anim.vp || 0, Math.round(104 * s), Math.round(132 * s), false),
        from: fromCard,
        to: toTarget,
        duration: 540,
        arc: isMe ? -42 * s : 34 * s,
        scaleFrom: 1.06,
        scaleTo: isMe ? 0.48 : 0.25,
        tiltDeg: isMe ? 8 : -8,
        onArrive: () => {
          if (isMe) triggerDiscountColLanding(anim.bonus);
          triggerChipArrivalPulse(`#pCard-${anim.seatIdx} .p-disc-${anim.bonus}`);
        }
      });
    }, paymentBeatMs);
  }
  else if (anim.type === 'RESERVE_CARD') {
    Sound.gold();
    const fromCard = anim.source === 'market'
      ? centerOfSelector(`#marketSlot-${anim.tier}-${anim.slotIdx}`)
      : centerOfSelector(`#deckPile-${anim.tier}`);

    const toRes = isMe
      ? centerOfSelector(`#resSlot-${Math.min(2, anim.resSlotIdx || 0)}`)
      : centerOfSelector(`#pCard-${anim.seatIdx}`);

    flyCurvedElement({
      el: makeFlyingCardNode(anim.bonus || 'blue', anim.tier, 0, Math.round(96 * s), Math.round(120 * s), false),
      from: fromCard,
      to: toRes,
      duration: 520,
      arc: isMe ? -38 * s : 32 * s,
      scaleFrom: 1.04,
      scaleTo: isMe ? 0.72 : 0.28,
      tiltDeg: 7
    });

    if (anim.gotGold) {
      const fromGold = centerOfSelector('#bankChip-gold');
      const leftGold = centerOfSelector(`#pCard-${anim.seatIdx} .p-gem-gold`);
      flyCurvedElement({
        el: makeFlyingChipNode('gold', Math.round(44 * s)),
        from: fromGold,
        to: leftGold,
        duration: 500,
        delay: 110,
        arc: -36 * s,
        scaleFrom: 1.06,
        scaleTo: 0.46,
        onArrive: () => triggerChipArrivalPulse(`#pCard-${anim.seatIdx} .p-gem-gold`)
      });

      if (isMe) {
        const rightGold = centerOfSelector('#invChip-gold');
        flyCurvedElement({
          el: makeFlyingChipNode('gold', Math.round(52 * s)),
          from: fromGold,
          to: rightGold,
          duration: 530,
          delay: 110,
          arc: -46 * s,
          scaleFrom: 1.08,
          scaleTo: 0.98,
          onArrive: () => triggerChipArrivalPulse('#invChip-gold')
        });
      }
    }
  }

  // Beat 3: Optional Noble Visit at End of Turn (golden aura + ring burst on VP badge)
  if (anim.nobleVisit) {
    setTimeout(() => {
      Sound.fanfare();
      const fromNoble = centerOfSelector('#noblesContainer');
      const toVp = isMe
        ? centerOfSelector('#invLaurelBadge')
        : centerOfSelector(`#pCard-${anim.seatIdx} .p-vp-pill`);

      flyCurvedElement({
        el: makeFlyingCardNode('gold', 3, 3, Math.round(108 * s), Math.round(80 * s), true),
        from: fromNoble,
        to: toVp,
        duration: 580,
        arc: -40 * s,
        scaleFrom: 1.08,
        scaleTo: 0.42,
        tiltDeg: 5,
        onArrive: () => {
          spawnGoldenRingBurst(toVp);
          triggerChipArrivalPulse(`#pCard-${anim.seatIdx} .p-vp-pill`);
          if (isMe) triggerChipArrivalPulse('#invLaurelBadge');
        }
      });
    }, 360);
  }
}

/* =========================================================================
   5. MULTIPLAYER SESSION & PEERJS HOST-AUTHORITATIVE ARCHITECTURE
   ========================================================================= */
const PEER_PREFIX = 'splendor-room-';
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function getOrCreateSessionToken() {
  let tok = sessionStorage.getItem('splendor_session_tok');
  if (!tok) {
    tok = 'st_' + Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
    sessionStorage.setItem('splendor_session_tok', tok);
  }
  return tok;
}

const MY_SESSION_TOKEN = getOrCreateSessionToken();

const net = {
  mode: 'local',
  inOnlineLobby: false,
  peer: null,
  roomCode: '',
  hostConn: null,
  clientConns: new Map(),
  lobbySeats: [],
  onlineDifficulty: 'standard',
  onlineHoverReveal: false,
  myClientSeatIdx: 0,
  disconnectGraceTimer: null,
  joinWatchdogTimer: null
};

function generateRoomCode() {
  let code = '';
  for (let i = 0; i < 5; i++) code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return code;
}

function getPlayerDisplayName() {
  const raw = (document.getElementById('playerNameInput').value || '').trim();
  return raw.slice(0, 18) || 'Merchant';
}

function teardownNetwork() {
  if (net.disconnectGraceTimer) clearTimeout(net.disconnectGraceTimer);
  if (net.joinWatchdogTimer) clearTimeout(net.joinWatchdogTimer);
  if (net.hostConn) {
    try { net.hostConn.close(); } catch (_) {}
    net.hostConn = null;
  }
  net.clientConns.forEach(entry => {
    try { entry.conn.close(); } catch (_) {}
  });
  net.clientConns.clear();
  if (net.peer) {
    try { net.peer.destroy(); } catch (_) {}
    net.peer = null;
  }
  net.mode = 'local';
  net.inOnlineLobby = false;
  net.roomCode = '';
  updateTopBarBadges();
}

function updateTopBarBadges() {
  const roomBadge = document.getElementById('roomModeBadge');
  const copyBtn = document.getElementById('copyRoomTopBtn');

  if (net.mode === 'local') {
    copyBtn.style.display = 'none';
    const count = viewState && !viewState.isIdle ? viewState.players.length : (1 + localConfig.botCount);
    roomBadge.textContent = viewState && viewState.isIdle ? 'Table Ready' : `Local · ${count}P`;
    return;
  }

  copyBtn.style.display = net.roomCode ? 'inline-flex' : 'none';
  if (net.mode === 'host') {
    const pCnt = net.inOnlineLobby
      ? net.lobbySeats.length
      : (viewState ? viewState.players.length : net.lobbySeats.length);
    roomBadge.textContent = `Room ${net.roomCode} · ${pCnt}P`;
  } else {
    const ok = net.hostConn && net.hostConn.open;
    const pCnt = viewState && !viewState.isIdle ? viewState.players.length : '';
    roomBadge.textContent = ok
      ? `Room ${net.roomCode}${pCnt ? ` · ${pCnt}P` : ''}`
      : `Connecting ${net.roomCode}...`;
  }
}

/* ---- HOST ROOM CREATION & LOBBY ---- */
function openHostRoom(attempt = 0) {
  teardownNetwork();
  if (botTimer) clearTimeout(botTimer);

  net.mode = 'host';
  net.inOnlineLobby = true;
  const code = generateRoomCode();
  net.roomCode = code;

  net.lobbySeats = [
    { type: 'host', name: getPlayerDisplayName(), sessionToken: MY_SESSION_TOKEN, connected: true }
  ];

  document.getElementById('hostPreCreateBox').style.display = 'none';
  document.getElementById('hostLobbyBox').style.display = 'block';
  document.getElementById('hostRoomCodeDisplay').textContent = '.....';
  renderHostLobbySeats();

  const peer = new Peer(PEER_PREFIX + code, buildPeerJsOptions());
  net.peer = peer;

  peer.on('open', () => {
    document.getElementById('hostRoomCodeDisplay').textContent = code;
    updateTopBarBadges();
    showToast(`Room ${code} is open! Share the code or Invite Link.`);
    renderHostLobbySeats();
  });

  peer.on('disconnected', () => {
    if (net.peer && !net.peer.destroyed) {
      try { net.peer.reconnect(); } catch (_) {}
    }
  });

  peer.on('error', err => {
    if (err.type === 'unavailable-id' && attempt < 4) {
      openHostRoom(attempt + 1);
      return;
    }
    showToast(`Network Error: ${err.type || err.message}`);
  });

  peer.on('connection', conn => setupHostIncomingConnection(conn));
}

function returnHostToLobbyForRematch() {
  if (net.mode !== 'host') return;
  if (botTimer) clearTimeout(botTimer);
  net.inOnlineLobby = true;
  net.lobbySeats = net.lobbySeats.filter(s => s.type !== 'human' || Array.from(net.clientConns.values()).some(c => c.sessionToken === s.sessionToken));
  updateTopBarBadges();
  renderHostLobbySeats();
  broadcastLobbyState();
  switchMenuTab('host');
  openModal('menuModal');
}

function setupHostIncomingConnection(conn) {
  setTimeout(() => {
    if (conn.peerConnection) {
      conn.peerConnection.addEventListener('iceconnectionstatechange', () => {
        if (conn.peerConnection.iceConnectionState === 'failed') {
          showToast('A guest failed NAT traversal. Configure TURN Relay in Settings if on strict Wi-Fi/hotspot.');
        }
      });
    }
  }, 50);

  conn.on('data', msg => {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'HELLO') {
      handleClientHello(conn, msg);
    } else if (msg.type === 'UPDATE_NAME') {
      const meta = net.clientConns.get(conn.peer);
      if (!meta) return;
      const newName = String(msg.name || 'Merchant').trim().slice(0, 18) || 'Merchant';
      meta.name = newName;

      const lobbySeat = net.lobbySeats.find(s => s.sessionToken === meta.sessionToken);
      if (lobbySeat) {
        lobbySeat.name = newName;
        renderHostLobbySeats();
        broadcastLobbyState();
      }
      if (!net.inOnlineLobby && masterState && !masterState.isIdle && masterState.players[meta.seatIdx]) {
        masterState.players[meta.seatIdx].name = newName;
        broadcastStateFromHost();
      }
    } else if (msg.type === 'ACTION') {
      const meta = net.clientConns.get(conn.peer);
      if (!meta || net.inOnlineLobby || !masterState || masterState.isIdle) return;
      handleAuthoritativePlayerAction(meta.seatIdx, msg.action);
    }
  });

  conn.on('close', () => handleClientDisconnect(conn.peer));
  conn.on('error', () => handleClientDisconnect(conn.peer));
}

function handleClientHello(conn, msg) {
  const cleanName = String(msg.name || 'Guest').trim().slice(0, 18) || 'Guest';
  const sTok = String(msg.sessionToken || '');

  if (!net.inOnlineLobby && masterState && !masterState.isIdle && !masterState.gameOver && masterState.isOnlineMatch) {
    const existingSeat = masterState.players.findIndex(p => p.sessionToken && p.sessionToken === sTok);
    if (existingSeat !== -1) {
      const p = masterState.players[existingSeat];
      p.connected = true;
      p.tempBotControl = false;
      p.peerId = conn.peer;
      p.name = cleanName || p.name;
      net.clientConns.set(conn.peer, { conn, seatIdx: existingSeat, sessionToken: sTok, name: p.name });

      const ls = net.lobbySeats.find(s => s.sessionToken === sTok);
      if (ls) ls.name = p.name;

      if (net.disconnectGraceTimer) {
        clearTimeout(net.disconnectGraceTimer);
        net.disconnectGraceTimer = null;
      }

      addMasterLog(`${p.name} reconnected and reclaimed their seat.`);
      showToast(`${p.name} reclaimed Seat #${existingSeat + 1}!`);
      conn.send({ type: 'JOIN_ACCEPTED', seatIdx: existingSeat, roomCode: net.roomCode, inProgress: true });
      broadcastStateFromHost();
      return;
    }
    conn.send({ type: 'JOIN_REJECTED', reason: 'Online match is already in progress.' });
    setTimeout(() => conn.close(), 350);
    return;
  }

  if (!net.inOnlineLobby && masterState && masterState.gameOver) {
    net.inOnlineLobby = true;
  }

  let seatIdx = net.lobbySeats.findIndex(s => s.sessionToken && s.sessionToken === sTok);
  if (seatIdx !== -1) {
    net.lobbySeats[seatIdx].peerId = conn.peer;
    net.lobbySeats[seatIdx].name = cleanName;
    net.lobbySeats[seatIdx].connected = true;
  } else {
    if (net.lobbySeats.length >= 4) {
      const botIdx = net.lobbySeats.findIndex(s => s.type === 'bot');
      if (botIdx !== -1) {
        net.lobbySeats.splice(botIdx, 1);
      } else {
        conn.send({ type: 'JOIN_REJECTED', reason: 'Room is full (4/4 players).' });
        setTimeout(() => conn.close(), 350);
        return;
      }
    }
    net.lobbySeats.push({
      type: 'human',
      name: cleanName,
      sessionToken: sTok,
      peerId: conn.peer,
      connected: true
    });
    seatIdx = net.lobbySeats.length - 1;
  }

  net.clientConns.set(conn.peer, { conn, seatIdx, sessionToken: sTok, name: cleanName });
  Sound.gold();
  showToast(`${cleanName} joined Room ${net.roomCode}!`);
  conn.send({ type: 'JOIN_ACCEPTED', seatIdx, roomCode: net.roomCode, inProgress: false });
  updateTopBarBadges();
  broadcastLobbyState();
  renderHostLobbySeats();
}

function handleClientDisconnect(peerId) {
  const meta = net.clientConns.get(peerId);
  if (!meta) return;
  net.clientConns.delete(peerId);

  if (net.inOnlineLobby || !masterState || masterState.isIdle || !masterState.isOnlineMatch) {
    net.lobbySeats = net.lobbySeats.filter(s => s.peerId !== peerId);
    showToast(`${meta.name} left the lobby.`);
    updateTopBarBadges();
    broadcastLobbyState();
    renderHostLobbySeats();
    return;
  }

  const p = masterState.players[meta.seatIdx];
  if (!p || p.isPermanentBot) return;
  p.connected = false;
  addMasterLog(`${p.name} disconnected (AI stands by in 8s).`);
  showToast(`${p.name} disconnected — AI steps in after 8s until they rejoin.`);
  broadcastStateFromHost();
  scheduleDisconnectBotCheck();
}

function scheduleDisconnectBotCheck() {
  if (net.mode !== 'host' || net.inOnlineLobby || !masterState || masterState.isIdle || masterState.gameOver) return;
  const active = masterState.players[masterState.currentPlayerIdx];
  if (!active || active.isPermanentBot || active.connected) return;

  if (active.tempBotControl) {
    maybeTriggerBotTurn();
    return;
  }

  if (net.disconnectGraceTimer) clearTimeout(net.disconnectGraceTimer);
  net.disconnectGraceTimer = setTimeout(() => {
    if (!masterState || masterState.isIdle || masterState.gameOver || net.inOnlineLobby) return;
    const curr = masterState.players[masterState.currentPlayerIdx];
    if (curr && !curr.connected && !curr.isPermanentBot) {
      curr.tempBotControl = true;
      if (getTotalTokens(curr) > 10) botDiscardExcess(curr);
      masterState.awaitingActionType = null;
      addMasterLog(`AI Steward took over for disconnected ${curr.name}.`);
      broadcastStateFromHost();
      maybeTriggerBotTurn();
    }
  }, 8000);
}

function forceImmediateBotTakeover(seatIdx) {
  if (net.mode !== 'host' || net.inOnlineLobby || !masterState || masterState.isIdle) return;
  const p = masterState.players[seatIdx];
  if (!p || p.connected) return;
  if (net.disconnectGraceTimer) clearTimeout(net.disconnectGraceTimer);
  p.tempBotControl = true;
  if (getTotalTokens(p) > 10) botDiscardExcess(p);
  if (masterState.currentPlayerIdx === seatIdx) masterState.awaitingActionType = null;
  addMasterLog(`Host enabled AI Steward for ${p.name}.`);
  broadcastStateFromHost();
  maybeTriggerBotTurn();
}

function broadcastLobbyState() {
  const summary = net.lobbySeats.map((s, idx) => ({
    idx,
    type: s.type,
    name: s.name
  }));
  net.clientConns.forEach(meta => {
    const updatedIdx = net.lobbySeats.findIndex(s => s.sessionToken === meta.sessionToken);
    if (updatedIdx !== -1) meta.seatIdx = updatedIdx;
    if (meta.conn.open) {
      meta.conn.send({
        type: 'LOBBY_UPDATE',
        roomCode: net.roomCode,
        yourSeatIdx: updatedIdx,
        hoverAllowed: net.onlineHoverReveal,
        seats: summary
      });
    }
  });
}

function renderHostLobbySeats() {
  if (net.lobbySeats[0]) net.lobbySeats[0].name = getPlayerDisplayName();
  const list = document.getElementById('hostSeatList');
  list.innerHTML = net.lobbySeats.map((s, i) => {
    const role = s.type === 'host' ? 'Host' : (s.type === 'bot' ? 'AI Bot' : 'Connected');
    const removeBtn = i > 0
      ? `<button class="btn-ui" style="padding:2px 8px; font-size:0.7rem;" onclick="removeLobbySeat(${i})">Remove</button>`
      : '';
    return `
      <div class="seat-row">
        <div><strong>${i + 1}. ${escapeHTML(s.name)}</strong> <span style="color:var(--text-dim); font-size:0.74rem;">· ${role}</span></div>
        ${removeBtn}
      </div>
    `;
  }).join('');

  document.getElementById('addLobbyBotBtn').disabled = net.lobbySeats.length >= 4;
  document.getElementById('hostStartMatchBtn').disabled = net.lobbySeats.length < 2 || !net.peer || !net.peer.open;
}

function removeLobbySeat(idx) {
  const s = net.lobbySeats[idx];
  if (!s || idx === 0) return;
  if (s.peerId && net.clientConns.has(s.peerId)) {
    const c = net.clientConns.get(s.peerId).conn;
    try { c.send({ type: 'JOIN_REJECTED', reason: 'Removed from lobby by Host.' }); c.close(); } catch (_) {}
    net.clientConns.delete(s.peerId);
  }
  net.lobbySeats.splice(idx, 1);
  updateTopBarBadges();
  renderHostLobbySeats();
  broadcastLobbyState();
}

/* ---- CLIENT JOIN ROOM ---- */
function joinOnlineRoom(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 5) {
    showToast('Enter a valid 5-character room code.');
    return;
  }

  localStorage.setItem('splendor_player_name', getPlayerDisplayName());

  teardownNetwork();
  if (botTimer) clearTimeout(botTimer);
  net.mode = 'client';
  net.roomCode = code;
  updateTopBarBadges();

  const statusEl = document.getElementById('clientLobbyStatus');
  statusEl.textContent = `Connecting to Room ${code}...`;
  document.getElementById('connectJoinBtn').disabled = true;
  document.getElementById('leaveJoinBtn').style.display = 'inline-block';

  const peer = new Peer(buildPeerJsOptions());
  net.peer = peer;

  net.joinWatchdogTimer = setTimeout(() => {
    if (net.mode === 'client' && (!net.hostConn || !net.hostConn.open)) {
      const hint = hasTurnRelayConfigured()
        ? 'Verify the Host tab is open and VPNs are disabled.'
        : 'Direct P2P blocked by firewall/hotspot. Disable VPNs or configure a TURN Relay below.';
      statusEl.innerHTML = `<span style="color:var(--danger);">Connection timed out (${code}).</span><br/><span style="color:var(--text-soft); font-size:0.76rem;">${hint}</span>`;
      document.getElementById('connectJoinBtn').disabled = false;
      document.getElementById('networkRelayDrawer').open = true;
    }
  }, 12500);

  peer.on('open', () => {
    const conn = peer.connect(PEER_PREFIX + code, { reliable: true, serialization: 'json' });
    net.hostConn = conn;

    setTimeout(() => {
      if (conn.peerConnection) {
        conn.peerConnection.addEventListener('iceconnectionstatechange', () => {
          if (conn.peerConnection.iceConnectionState === 'failed') {
            if (net.joinWatchdogTimer) clearTimeout(net.joinWatchdogTimer);
            statusEl.innerHTML = `<span style="color:var(--danger);">NAT/Firewall blocked direct P2P.</span><br/><span style="color:var(--text-soft); font-size:0.76rem;">Disable VPN/hotspot or save a TURN Relay below.</span>`;
            document.getElementById('connectJoinBtn').disabled = false;
            document.getElementById('networkRelayDrawer').open = true;
          }
        });
      }
    }, 50);

    conn.on('open', () => {
      if (net.joinWatchdogTimer) clearTimeout(net.joinWatchdogTimer);
      statusEl.textContent = `Connected to Room ${code}...`;
      updateTopBarBadges();
      conn.send({
        type: 'HELLO',
        name: getPlayerDisplayName(),
        sessionToken: MY_SESSION_TOKEN
      });
    });

    conn.on('data', msg => handleClientIncomingData(msg));

    conn.on('close', () => {
      if (net.joinWatchdogTimer) clearTimeout(net.joinWatchdogTimer);
      updateTopBarBadges();
      if (net.mode === 'client') {
        statusEl.textContent = 'Connection to Host closed.';
        showToast('Connection to Host closed.');
      }
      document.getElementById('connectJoinBtn').disabled = false;
    });

    conn.on('error', () => {
      if (net.joinWatchdogTimer) clearTimeout(net.joinWatchdogTimer);
      statusEl.textContent = 'Connection error.';
      document.getElementById('connectJoinBtn').disabled = false;
    });
  });

  peer.on('error', err => {
    if (net.joinWatchdogTimer) clearTimeout(net.joinWatchdogTimer);
    statusEl.textContent = `Could not reach room ${code} (${err.type === 'peer-unavailable' ? 'Room not found' : err.type}).`;
    document.getElementById('connectJoinBtn').disabled = false;
    updateTopBarBadges();
  });
}

function handleClientIncomingData(msg) {
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'JOIN_REJECTED') {
    const reason = msg.reason || 'Unable to join room.';
    sessionStorage.removeItem('splendor_last_joined_room');
    teardownNetwork();
    document.getElementById('clientLobbyStatus').textContent = `Declined: ${reason}`;
    showToast(reason);
    document.getElementById('connectJoinBtn').disabled = false;
    document.getElementById('leaveJoinBtn').style.display = 'none';
    return;
  }

  if (msg.type === 'JOIN_ACCEPTED') {
    net.myClientSeatIdx = msg.seatIdx;
    sessionStorage.setItem('splendor_last_joined_room', msg.roomCode);
    updateTopBarBadges();
    Sound.gold();
    if (msg.inProgress) {
      closeModal('menuModal');
      showToast('Rejoined match in progress!');
    }
    return;
  }

  if (msg.type === 'LOBBY_UPDATE') {
    net.myClientSeatIdx = msg.yourSeatIdx;
    closeModal('gameOverModal');
    switchMenuTab('join');
    openModal('menuModal');
    document.getElementById('clientLobbyStatus').textContent =
      `Room ${msg.roomCode} Lobby · Waiting for Host to deal...`;
    document.getElementById('clientSeatList').innerHTML = msg.seats.map(s => `
      <div class="seat-row">
        <div><strong>${s.idx + 1}. ${escapeHTML(s.name)}</strong> ${s.idx === net.myClientSeatIdx ? '<span style="color:var(--green-ok);">(You)</span>' : ''}</div>
        <span style="font-size:0.74rem; color:var(--text-dim);">${s.type === 'bot' ? 'AI Bot' : (s.type === 'host' ? 'Host' : 'Player')}</span>
      </div>
    `).join('');
    return;
  }

  if (msg.type === 'STATE_SYNC') {
    net.myClientSeatIdx = msg.yourSeatIdx;
    const incomingAnim = msg.view?.lastAnim;
    const isFreshDeal = incomingAnim && incomingAnim.type === 'DEAL_TABLE' && incomingAnim.seq > lastAnimatedSeq;

    // Detect newly replenished market slot for 3D flip animation
    detectMarketReplenishment(viewState, msg.view);
    viewState = msg.view;
    closeModal('menuModal');

    if (isFreshDeal) {
      lastAnimatedSeq = incomingAnim.seq;
      runDealTableCeremony(() => syncClientTurnModals());
    } else {
      renderAll();
      playActionAnimation(incomingAnim);
      syncClientTurnModals();
    }

    if (viewState.gameOver && !document.getElementById('gameOverModal').classList.contains('open')) {
      showGameOverModal();
    }
  }
}

function detectMarketReplenishment(prevView, nextView) {
  pendingReplenishKey = null;
  if (!prevView || !nextView || prevView.isIdle || nextView.isIdle) return;
  for (const tier of [1, 2, 3]) {
    for (let s = 0; s < 4; s++) {
      const oldId = prevView.market?.[tier]?.[s]?.id;
      const newId = nextView.market?.[tier]?.[s]?.id;
      if (newId && oldId && newId !== oldId) {
        pendingReplenishKey = `${tier}-${s}`;
        return;
      }
    }
  }
}

/* =========================================================================
   6. IDLE TABLE, MASTER STATE & SANITIZED VIEW STATE
   ========================================================================= */
let localConfig = {
  botCount: 2,
  difficulty: 'standard',
  hoverReveal: false
};

let masterState = null;
let viewState = null;
let stagedGems = [];
let selectedModalAction = null;
let botTimer = null;
let animSeqCounter = 1;

function getLocalSeatIdx() {
  return net.mode === 'client' ? net.myClientSeatIdx : 0;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let pass = 0; pass < 4; pass++) {
    for (let j = a.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [a[j], a[k]] = [a[k], a[j]];
    }
  }
  return a;
}

function emptyGems(withGold = false) {
  const obj = { white: 0, blue: 0, green: 0, red: 0, black: 0 };
  if (withGold) obj.gold = 0;
  return obj;
}

function escapeHTML(str) {
  return String(str || '').replace(/[&<>"']/g, ch => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[ch]));
}

function getBonuses(player) {
  const b = emptyGems(false);
  for (const c of player.cards) b[c.bonus]++;
  return b;
}

function getPlayerVP(player) {
  let vp = 0;
  for (const c of player.cards) vp += c.vp;
  for (const n of player.nobles) vp += n.vp;
  return vp;
}

function getTotalTokens(player) {
  return ALL_TOKENS.reduce((sum, c) => sum + player.tokens[c], 0);
}

function evaluatePurchase(player, card) {
  if (!card || card.hidden) return { canAfford: false, goldNeeded: 99, spend: emptyGems(true) };
  const bonuses = getBonuses(player);
  const spend = emptyGems(true);
  let goldNeeded = 0;

  for (const c of COLORS) {
    const net = Math.max(0, card.cost[c] - bonuses[c]);
    const payColor = Math.min(player.tokens[c], net);
    spend[c] = payColor;
    goldNeeded += (net - payColor);
  }
  spend.gold = goldNeeded;
  return { canAfford: goldNeeded <= player.tokens.gold, goldNeeded, spend };
}

function getEligibleNobles(noblesList, player) {
  const bonuses = getBonuses(player);
  return noblesList.filter(noble =>
    Object.entries(noble.req).every(([col, cnt]) => bonuses[col] >= cnt)
  );
}

function initIdleTable() {
  resetActiveNoblePortraits();
  if (botTimer) clearTimeout(botTimer);
  clearDealTimers();
  isDealingAnimationActive = false;
  stagedGems = [];

  const myName = getPlayerDisplayName();
  masterState = {
    isIdle: true,
    isOnlineMatch: false,
    players: [
      {
        id: 0,
        name: myName,
        style: 'human',
        isPermanentBot: false,
        tempBotControl: false,
        sessionToken: MY_SESSION_TOKEN,
        connected: true,
        tokens: emptyGems(true),
        cards: [],
        reserved: [],
        nobles: []
      }
    ],
    bank: { white: 7, blue: 7, green: 7, red: 7, black: 7, gold: 5 },
    decks: {
      1: ALL_CARDS.filter(c => c.tier === 1),
      2: ALL_CARDS.filter(c => c.tier === 2),
      3: ALL_CARDS.filter(c => c.tier === 3)
    },
    market: {
      1: [null, null, null, null],
      2: [null, null, null, null],
      3: [null, null, null, null]
    },
    nobles: [],
    firstPlayerIdx: 0,
    currentPlayerIdx: 0,
    round: 1,
    finalRoundTriggered: false,
    gameOver: false,
    botDifficulty: 'standard',
    hoverAllowed: false,
    awaitingActionType: null,
    pendingNobles: [],
    logs: ['Open Settings (⚙) to deal a local or online match.'],
    lastAnim: null
  };

  viewState = buildSanitizedViewForSeat(0);
  renderAll();
}

function buildSanitizedViewForSeat(viewerSeatIdx) {
  const ms = masterState;
  return {
    isIdle: Boolean(ms.isIdle),
    inOnlineRoom: ms.isOnlineMatch,
    roomCode: net.roomCode,
    hoverAllowed: ms.hoverAllowed,
    round: ms.round,
    firstPlayerIdx: ms.firstPlayerIdx,
    currentPlayerIdx: ms.currentPlayerIdx,
    finalRoundTriggered: ms.finalRoundTriggered,
    gameOver: ms.gameOver,
    awaitingActionType: ms.awaitingActionType,
    eligibleNoblesForTurn: ms.currentPlayerIdx === viewerSeatIdx ? ms.pendingNobles : [],
    bank: { ...ms.bank },
    deckCounts: {
      1: ms.decks[1].length,
      2: ms.decks[2].length,
      3: ms.decks[3].length
    },
    market: {
      1: ms.market[1].map(c => c ? { ...c, cost: { ...c.cost } } : null),
      2: ms.market[2].map(c => c ? { ...c, cost: { ...c.cost } } : null),
      3: ms.market[3].map(c => c ? { ...c, cost: { ...c.cost } } : null)
    },
    nobles: ms.nobles.map(n => ({ ...n, req: { ...n.req } })),
    players: ms.players.map((p, idx) => ({
      id: idx,
      name: p.name,
      isPermanentBot: p.isPermanentBot,
      tempBotControl: p.tempBotControl,
      connected: p.connected,
      tokens: { ...p.tokens },
      cards: p.cards.map(c => ({ ...c, cost: { ...c.cost } })),
      nobles: p.nobles.map(n => ({ ...n, req: { ...n.req } })),
      reserved: p.reserved.map(entry => {
        const isOwner = idx === viewerSeatIdx;
        const canOpponentSee = ms.hoverAllowed && entry.wasPublic;
        if (isOwner || canOpponentSee || ms.gameOver) {
          return {
            wasPublic: entry.wasPublic,
            hidden: false,
            tier: entry.card.tier,
            card: { ...entry.card, cost: { ...entry.card.cost } }
          };
        }
        return {
          wasPublic: entry.wasPublic,
          hidden: true,
          tier: entry.card.tier,
          card: { hidden: true, tier: entry.card.tier }
        };
      })
    })),
    logs: ms.logs.slice(0, 50),
    lastAnim: ms.lastAnim ? { ...ms.lastAnim } : null
  };
}

function broadcastStateFromHost() {
  if (!masterState) return;
  const incomingAnim = masterState.lastAnim;
  const isFreshDeal = incomingAnim && incomingAnim.type === 'DEAL_TABLE' && incomingAnim.seq > lastAnimatedSeq;

  const nextLocalView = buildSanitizedViewForSeat(0);
  detectMarketReplenishment(viewState, nextLocalView);
  viewState = nextLocalView;

  if (net.mode === 'host' && !net.inOnlineLobby && masterState.isOnlineMatch) {
    net.clientConns.forEach(meta => {
      const sIdx = masterState.players.findIndex(p => p.sessionToken === meta.sessionToken);
      if (sIdx !== -1 && meta.conn.open) {
        meta.seatIdx = sIdx;
        meta.conn.send({
          type: 'STATE_SYNC',
          yourSeatIdx: sIdx,
          view: buildSanitizedViewForSeat(sIdx)
        });
      }
    });
  }

  if (isFreshDeal) {
    lastAnimatedSeq = incomingAnim.seq;
    runDealTableCeremony(() => {
      syncClientTurnModals();
      maybeTriggerBotTurn();
    });
  } else {
    renderAll();
    playActionAnimation(incomingAnim);
    syncClientTurnModals();
  }

  if (viewState.gameOver && !document.getElementById('gameOverModal').classList.contains('open')) {
    showGameOverModal();
  }
}

function addMasterLog(msg) {
  masterState.logs.unshift(msg);
  if (masterState.logs.length > 60) masterState.logs.pop();
}

/* ---- START LOCAL OR ONLINE MATCH ---- */
function startLocalMatch() {
  teardownNetwork();
  if (botTimer) clearTimeout(botTimer);

  const myName = getPlayerDisplayName();
  const bots = shuffle(BOT_PROFILES).slice(0, localConfig.botCount);
  const seatDefs = [
    { name: myName, isPermanentBot: false, style: 'human', sessionToken: MY_SESSION_TOKEN, connected: true }
  ];
  bots.forEach(b => {
    seatDefs.push({ name: b.name, isPermanentBot: true, style: b.style, sessionToken: null, connected: true });
  });

  const hoverActive = localConfig.difficulty === 'hard' ? false : localConfig.hoverReveal;
  initMasterMatch(seatDefs, localConfig.difficulty, hoverActive, false);
}

function startHostedOnlineMatch() {
  if (net.mode !== 'host' || net.lobbySeats.length < 2) return;
  if (botTimer) clearTimeout(botTimer);

  net.inOnlineLobby = false;
  net.lobbySeats[0].name = getPlayerDisplayName();
  const seatDefs = net.lobbySeats.map(s => {
    if (s.type === 'bot') {
      return {
        name: s.name,
        isPermanentBot: true,
        style: s.botProfile.style,
        sessionToken: null,
        connected: true
      };
    }
    return {
      name: s.name,
      isPermanentBot: false,
      style: 'human',
      sessionToken: s.sessionToken,
      peerId: s.peerId || null,
      connected: true
    };
  });

  closeModal('menuModal');
  updateTopBarBadges();
  initMasterMatch(seatDefs, net.onlineDifficulty, net.onlineHoverReveal, true);
}

function initMasterMatch(seatDefs, botDifficulty, hoverAllowed, isOnlineMatch) {
  stagedGems = [];
  const totalPlayers = seatDefs.length;
  const gemPerColor = totalPlayers === 2 ? 4 : (totalPlayers === 3 ? 5 : 7);

  const decks = {
    1: shuffle(ALL_CARDS.filter(c => c.tier === 1)),
    2: shuffle(ALL_CARDS.filter(c => c.tier === 2)),
    3: shuffle(ALL_CARDS.filter(c => c.tier === 3))
  };

  const market = {
    1: decks[1].splice(0, 4),
    2: decks[2].splice(0, 4),
    3: decks[3].splice(0, 4)
  };

  const nobles = shuffle(ALL_NOBLES).slice(0, totalPlayers + 1);
  const bank = {
    white: gemPerColor,
    blue: gemPerColor,
    green: gemPerColor,
    red: gemPerColor,
    black: gemPerColor,
    gold: 5
  };

  const players = seatDefs.map((d, idx) => ({
    id: idx,
    name: d.name,
    style: d.style,
    isPermanentBot: d.isPermanentBot,
    tempBotControl: false,
    sessionToken: d.sessionToken,
    peerId: d.peerId || null,
    connected: d.connected,
    tokens: emptyGems(true),
    cards: [],
    reserved: [],
    nobles: []
  }));

  const firstPlayerIdx = Math.floor(Math.random() * totalPlayers);

  masterState = {
    isIdle: false,
    isOnlineMatch: Boolean(isOnlineMatch),
    players,
    bank,
    decks,
    market,
    nobles,
    firstPlayerIdx,
    currentPlayerIdx: firstPlayerIdx,
    round: 1,
    finalRoundTriggered: false,
    gameOver: false,
    botDifficulty,
    hoverAllowed,
    awaitingActionType: null,
    pendingNobles: [],
    logs: [],
    lastAnim: { seq: ++animSeqCounter, type: 'DEAL_TABLE' }
  };

  addMasterLog(`Dealt ${totalPlayers}P match (${gemPerColor} gems/color). ${players[firstPlayerIdx].name} takes first turn.`);
  broadcastStateFromHost();
}

/* =========================================================================
   7. AUTHORITATIVE MOVE VALIDATION & EXECUTION
   ========================================================================= */
function dispatchPlayerAction(action) {
  if (isDealingAnimationActive) return;
  if (net.mode === 'client') {
    if (net.hostConn && net.hostConn.open) {
      net.hostConn.send({ type: 'ACTION', action });
    } else {
      showToast('Not connected to Host!');
    }
    return;
  }
  handleAuthoritativePlayerAction(0, action);
}

function isBankGemSelectionValid(bankObj, sel) {
  if (!Array.isArray(sel) || sel.length === 0 || sel.length > 3) return false;
  if (!sel.every(c => COLORS.includes(c))) return false;
  if (sel.length === 2 && sel[0] === sel[1]) return bankObj[sel[0]] >= 4;
  const unique = new Set(sel);
  if (unique.size !== sel.length) return false;
  if (!sel.every(c => bankObj[c] >= 1)) return false;
  const availCount = COLORS.filter(c => bankObj[c] > 0).length;
  return sel.length === Math.min(3, availCount);
}

function handleAuthoritativePlayerAction(seatIdx, action) {
  if (!masterState || masterState.isIdle || masterState.gameOver || !action) return;
  if (masterState.currentPlayerIdx !== seatIdx) return;

  const player = masterState.players[seatIdx];

  if (masterState.awaitingActionType === 'DISCARD') {
    if (action.kind !== 'DISCARD') return;
    const ret = action.returnTokens || {};
    let totalReturned = 0;
    for (const c of ALL_TOKENS) {
      const cnt = Number(ret[c] || 0);
      if (cnt < 0 || cnt > player.tokens[c]) return;
      totalReturned += cnt;
    }
    if (getTotalTokens(player) - totalReturned !== 10) return;

    const animColors = [];
    const parts = [];
    for (const c of ALL_TOKENS) {
      const cnt = Number(ret[c] || 0);
      if (cnt > 0) {
        player.tokens[c] -= cnt;
        masterState.bank[c] += cnt;
        parts.push(`${cnt} ${COLOR_META[c].name}`);
        for (let k = 0; k < cnt; k++) animColors.push(c);
      }
    }
    addMasterLog(`${player.name} returned ${parts.join(', ')}.`);
    masterState.lastAnim = { seq: ++animSeqCounter, type: 'DISCARD_GEMS', seatIdx, colors: animColors };
    masterState.awaitingActionType = null;
    resolveAuthoritativeNobles(player);
    return;
  }

  if (masterState.awaitingActionType === 'CHOOSE_NOBLE') {
    if (action.kind !== 'CHOOSE_NOBLE') return;
    const noble = masterState.pendingNobles.find(n => n.id === action.nobleId);
    if (!noble) return;
    masterState.awaitingActionType = null;
    masterState.pendingNobles = [];
    claimAuthoritativeNoble(player, noble);
    masterState.lastAnim = { seq: ++animSeqCounter, type: 'NOBLE_ONLY', seatIdx, nobleVisit: noble };
    finishAuthoritativeTurn(player);
    return;
  }

  if (action.kind === 'TAKE_GEMS') {
    const gems = action.gems;
    if (!isBankGemSelectionValid(masterState.bank, gems)) return;
    const counts = {};
    for (const c of gems) {
      masterState.bank[c]--;
      player.tokens[c]++;
      counts[c] = (counts[c] || 0) + 1;
    }
    const summary = Object.entries(counts).map(([c, n]) => `${n} ${COLOR_META[c].name}`).join(', ');
    addMasterLog(`${player.name} collected ${summary}.`);
    masterState.lastAnim = { seq: ++animSeqCounter, type: 'TAKE_GEMS', seatIdx, colors: gems.slice() };
    postAuthoritativeAction(player);
  }
  else if (action.kind === 'RESERVE') {
    if (player.reserved.length >= 3) return;
    const tier = Number(action.tier);
    if (![1, 2, 3].includes(tier)) return;
    let card = null;
    let wasPublic = false;
    const slotIdx = Number(action.slotIdx || 0);

    if (action.source === 'market') {
      if (slotIdx < 0 || slotIdx > 3) return;
      card = masterState.market[tier][slotIdx];
      if (!card) return;
      wasPublic = true;
      masterState.market[tier][slotIdx] = masterState.decks[tier].length > 0 ? masterState.decks[tier].shift() : null;
    } else if (action.source === 'deck') {
      if (masterState.decks[tier].length === 0) return;
      card = masterState.decks[tier].shift();
      wasPublic = false;
    } else {
      return;
    }

    const resSlotIdx = player.reserved.length;
    player.reserved.push({ card, wasPublic });
    let gotGold = false;
    if (masterState.bank.gold > 0) {
      masterState.bank.gold--;
      player.tokens.gold++;
      gotGold = true;
    }

    const goldTxt = gotGold ? ' (+1 Gold)' : '';
    if (wasPublic) {
      addMasterLog(`${player.name} reserved Level ${roman(tier)} ${COLOR_META[card.bonus].name}${goldTxt}.`);
    } else {
      addMasterLog(`${player.name} blind-reserved Level ${roman(tier)} deck card${goldTxt}.`);
    }
    masterState.lastAnim = {
      seq: ++animSeqCounter,
      type: 'RESERVE_CARD',
      seatIdx,
      source: action.source,
      tier,
      slotIdx,
      resSlotIdx,
      bonus: wasPublic ? card.bonus : null,
      gotGold
    };
    postAuthoritativeAction(player);
  }
  else if (action.kind === 'BUY') {
    let card = null;
    const tier = Number(action.tier || 1);
    const slotIdx = Number(action.slotIdx || 0);

    if (action.source === 'market') {
      if (![1, 2, 3].includes(tier) || slotIdx < 0 || slotIdx > 3) return;
      card = masterState.market[tier][slotIdx];
    } else if (action.source === 'reserved') {
      if (!player.reserved[slotIdx]) return;
      card = player.reserved[slotIdx].card;
    }
    if (!card) return;

    const { canAfford, spend } = evaluatePurchase(player, card);
    if (!canAfford) return;

    const spentColors = [];
    for (const c of ALL_TOKENS) {
      player.tokens[c] -= spend[c];
      masterState.bank[c] += spend[c];
      for (let k = 0; k < spend[c]; k++) spentColors.push(c);
    }

    if (action.source === 'market') {
      masterState.market[tier][slotIdx] = masterState.decks[tier].length > 0 ? masterState.decks[tier].shift() : null;
    } else {
      player.reserved.splice(slotIdx, 1);
    }

    player.cards.push(card);
    const vpNote = card.vp > 0 ? ` (+${card.vp} VP)` : '';
    addMasterLog(`${player.name} bought Level ${roman(card.tier)} ${COLOR_META[card.bonus].name}${vpNote}.`);
    masterState.lastAnim = {
      seq: ++animSeqCounter,
      type: 'BUY_CARD',
      seatIdx,
      source: action.source,
      tier: card.tier,
      slotIdx,
      vp: card.vp,
      bonus: card.bonus,
      spentColors
    };
    postAuthoritativeAction(player);
  }
}

function isBotControlled(player) {
  return player.isPermanentBot || player.tempBotControl;
}

function postAuthoritativeAction(player) {
  if (getTotalTokens(player) > 10) {
    if (!isBotControlled(player) && player.connected) {
      masterState.awaitingActionType = 'DISCARD';
      broadcastStateFromHost();
      return;
    } else {
      botDiscardExcess(player);
    }
  }
  resolveAuthoritativeNobles(player);
}

function resolveAuthoritativeNobles(player) {
  const eligible = getEligibleNobles(masterState.nobles, player);
  if (eligible.length === 1) {
    claimAuthoritativeNoble(player, eligible[0]);
    if (masterState.lastAnim) masterState.lastAnim.nobleVisit = eligible[0];
    finishAuthoritativeTurn(player);
  } else if (eligible.length > 1) {
    if (!isBotControlled(player) && player.connected) {
      masterState.awaitingActionType = 'CHOOSE_NOBLE';
      masterState.pendingNobles = eligible;
      broadcastStateFromHost();
      return;
    } else {
      claimAuthoritativeNoble(player, eligible[0]);
      if (masterState.lastAnim) masterState.lastAnim.nobleVisit = eligible[0];
      finishAuthoritativeTurn(player);
    }
  } else {
    finishAuthoritativeTurn(player);
  }
}

function claimAuthoritativeNoble(player, noble) {
  masterState.nobles = masterState.nobles.filter(n => n.id !== noble.id);
  player.nobles.push(noble);
  addMasterLog(`Noble ${noble.name} visited ${player.name} (+3 VP).`);
}

function finishAuthoritativeTurn(player) {
  masterState.awaitingActionType = null;
  masterState.pendingNobles = [];

  if (!masterState.finalRoundTriggered && getPlayerVP(player) >= 15) {
    masterState.finalRoundTriggered = true;
    addMasterLog(`${player.name} reached ${getPlayerVP(player)} VP! Final round triggered.`);
    Sound.fanfare();
  }

  const nextIdx = (masterState.currentPlayerIdx + 1) % masterState.players.length;
  if (nextIdx === masterState.firstPlayerIdx) {
    if (masterState.finalRoundTriggered) {
      masterState.gameOver = true;
      broadcastStateFromHost();
      return;
    }
    masterState.round++;
  }

  masterState.currentPlayerIdx = nextIdx;
  broadcastStateFromHost();

  const nextPlayer = masterState.players[nextIdx];
  if (!nextPlayer.connected && !nextPlayer.isPermanentBot && !nextPlayer.tempBotControl) {
    scheduleDisconnectBotCheck();
  } else {
    maybeTriggerBotTurn();
  }
}

/* =========================================================================
   8. BOT AI ENGINE
   ========================================================================= */
function maybeTriggerBotTurn() {
  if (isDealingAnimationActive) return;
  if (net.mode === 'client' || net.inOnlineLobby || !masterState || masterState.isIdle || masterState.gameOver || masterState.awaitingActionType) return;
  const active = masterState.players[masterState.currentPlayerIdx];
  if (!isBotControlled(active)) return;

  if (botTimer) clearTimeout(botTimer);
  botTimer = setTimeout(() => runBotTurn(active), 860);
}

function cardDeficit(player, card) {
  const bonuses = getBonuses(player);
  let missing = 0;
  const perColorMissing = emptyGems(false);
  for (const c of COLORS) {
    const net = Math.max(0, card.cost[c] - bonuses[c]);
    const short = Math.max(0, net - player.tokens[c]);
    perColorMissing[c] = short;
    missing += short;
  }
  return {
    effectiveMissing: Math.max(0, missing - player.tokens.gold),
    perColorMissing,
    totalNetCost: COLORS.reduce((s, c) => s + Math.max(0, card.cost[c] - bonuses[c]), 0)
  };
}

function nobleUtilityForBonus(player, bonusColor) {
  const bonuses = getBonuses(player);
  let score = 0;
  for (const n of masterState.nobles) {
    if (n.req[bonusColor] && bonuses[bonusColor] < n.req[bonusColor]) {
      const still = Object.entries(n.req).reduce((s, [col, req]) => s + Math.max(0, req - bonuses[col]), 0);
      score += 3.6 / Math.max(1, still);
    }
  }
  return score;
}

function scoreCardForBot(bot, card, isFromReserve = false) {
  const vpNow = getPlayerVP(bot);
  const bonuses = getBonuses(bot);
  const totalCards = bot.cards.length;
  const { totalNetCost } = cardDeficit(bot, card);

  let projectedVP = vpNow + card.vp;
  const tempBonuses = { ...bonuses, [card.bonus]: bonuses[card.bonus] + 1 };
  if (masterState.nobles.some(n => Object.entries(n.req).every(([c, r]) => tempBonuses[c] >= r))) {
    projectedVP += 3;
  }
  if (projectedVP >= 15) return 500 + projectedVP * 10 - totalNetCost;

  const engineWeight = totalCards < 6 ? 2.6 : (totalCards < 10 ? 1.4 : 0.45);
  let marketDemand = 0;
  for (const t of [1, 2, 3]) {
    for (const mc of masterState.market[t]) {
      if (mc && mc.cost[card.bonus] > bonuses[card.bonus]) marketDemand += 0.25;
    }
  }

  let val = card.vp * 3.4 + engineWeight + marketDemand + nobleUtilityForBonus(bot, card.bonus);
  val -= totalNetCost * 0.48;
  if (isFromReserve) val += 0.65;

  if (bot.style === 'noble') val += nobleUtilityForBonus(bot, card.bonus) * 0.85;
  if (bot.style === 'engine' && card.tier === 1) val += 1.1;
  if (bot.style === 'rush' && card.vp >= 3) val += 1.6;
  return val;
}

function runBotTurn(bot) {
  if (!masterState || masterState.isIdle || masterState.gameOver || net.inOnlineLobby || isDealingAnimationActive) return;
  const seatIdx = bot.id;
  const diff = masterState.botDifficulty || 'standard';

  const affordable = [];
  for (const tier of [3, 2, 1]) {
    masterState.market[tier].forEach((card, slotIdx) => {
      if (!card) return;
      const ev = evaluatePurchase(bot, card);
      if (ev.canAfford) {
        affordable.push({
          source: 'market', tier, slotIdx, card,
          score: scoreCardForBot(bot, card, false) - ev.goldNeeded * (diff === 'hard' ? 0.75 : 0.35)
        });
      }
    });
  }
  bot.reserved.forEach((entry, slotIdx) => {
    const ev = evaluatePurchase(bot, entry.card);
    if (ev.canAfford) {
      affordable.push({
        source: 'reserved', tier: entry.card.tier, slotIdx, card: entry.card,
        score: scoreCardForBot(bot, entry.card, true) - ev.goldNeeded * 0.35
      });
    }
  });
  affordable.sort((a, b) => b.score - a.score);

  if (diff === 'easy' && affordable.length > 1 && Math.random() < 0.35) {
    handleAuthoritativePlayerAction(seatIdx, { kind: 'BUY', source: affordable[1].source, tier: affordable[1].tier, slotIdx: affordable[1].slotIdx });
    return;
  }

  if (affordable.length > 0 && (affordable[0].score >= 1.8 || getTotalTokens(bot) >= 9)) {
    handleAuthoritativePlayerAction(seatIdx, { kind: 'BUY', source: affordable[0].source, tier: affordable[0].tier, slotIdx: affordable[0].slotIdx });
    return;
  }

  if (diff === 'hard' && bot.reserved.length < 3) {
    for (const opp of masterState.players) {
      if (opp.id === bot.id) continue;
      const oppVP = getPlayerVP(opp);
      if (oppVP >= 10) {
        for (const tier of [3, 2]) {
          for (let s = 0; s < 4; s++) {
            const c = masterState.market[tier][s];
            if (c && c.vp >= 3 && oppVP + c.vp >= 15 && evaluatePurchase(opp, c).canAfford) {
              handleAuthoritativePlayerAction(seatIdx, { kind: 'RESERVE', source: 'market', tier, slotIdx: s });
              return;
            }
          }
        }
      }
    }
  }

  const candidates = [];
  bot.reserved.forEach(entry => {
    const def = cardDeficit(bot, entry.card);
    candidates.push({ card: entry.card, isReserved: true, def, val: scoreCardForBot(bot, entry.card, true) / (def.effectiveMissing + 1.2) });
  });
  for (const tier of [1, 2, 3]) {
    masterState.market[tier].forEach((card, slotIdx) => {
      if (!card) return;
      const def = cardDeficit(bot, card);
      candidates.push({ card, tier, slotIdx, isReserved: false, def, val: scoreCardForBot(bot, card, false) / (def.effectiveMissing + 1.35) });
    });
  }
  candidates.sort((a, b) => b.val - a.val);

  if (diff !== 'easy' && bot.reserved.length < 2 && masterState.bank.gold > 0 && getTotalTokens(bot) <= 9) {
    const highPrize = candidates.find(c => !c.isReserved && c.card.vp >= 3 && c.def.effectiveMissing <= 2);
    if (highPrize && Math.random() < (diff === 'hard' ? 0.8 : 0.45)) {
      handleAuthoritativePlayerAction(seatIdx, { kind: 'RESERVE', source: 'market', tier: highPrize.tier, slotIdx: highPrize.slotIdx });
      return;
    }
  }

  const colorWeights = emptyGems(false);
  candidates.slice(0, diff === 'easy' ? 2 : 4).forEach((t, rank) => {
    const mult = (4 - rank) * t.val;
    for (const c of COLORS) {
      if (t.def.perColorMissing[c] > 0) colorWeights[c] += t.def.perColorMissing[c] * mult;
    }
  });
  for (const c of COLORS) colorWeights[c] += masterState.bank[c] * 0.05;

  const availColors = COLORS.filter(c => masterState.bank[c] > 0).sort((a, b) => colorWeights[b] - colorWeights[a]);
  let bestSame = null;
  for (const c of COLORS) {
    if (masterState.bank[c] >= 4 && candidates[0] && candidates[0].def.perColorMissing[c] >= 2) {
      if (!bestSame || colorWeights[c] > colorWeights[bestSame]) bestSame = c;
    }
  }

  const diffPick = availColors.slice(0, Math.min(3, availColors.length));
  const diffScore = diffPick.reduce((s, c) => s + colorWeights[c], 0);
  const sameScore = bestSame ? colorWeights[bestSame] * 1.75 : -1;

  if (bestSame && (sameScore > diffScore || getTotalTokens(bot) === 8)) {
    handleAuthoritativePlayerAction(seatIdx, { kind: 'TAKE_GEMS', gems: [bestSame, bestSame] });
    return;
  }

  if (diffPick.length > 0 && getTotalTokens(bot) < 10) {
    handleAuthoritativePlayerAction(seatIdx, { kind: 'TAKE_GEMS', gems: diffPick });
    return;
  }

  if (affordable.length > 0) {
    handleAuthoritativePlayerAction(seatIdx, { kind: 'BUY', source: affordable[0].source, tier: affordable[0].tier, slotIdx: affordable[0].slotIdx });
    return;
  }

  if (bot.reserved.length < 3) {
    for (const tier of [2, 3, 1]) {
      const idx = masterState.market[tier].findIndex(c => c !== null);
      if (idx !== -1) {
        handleAuthoritativePlayerAction(seatIdx, { kind: 'RESERVE', source: 'market', tier, slotIdx: idx });
        return;
      }
      if (masterState.decks[tier].length > 0) {
        handleAuthoritativePlayerAction(seatIdx, { kind: 'RESERVE', source: 'deck', tier, slotIdx: 0 });
        return;
      }
    }
  }

  if (diffPick.length > 0) {
    handleAuthoritativePlayerAction(seatIdx, { kind: 'TAKE_GEMS', gems: diffPick });
  } else {
    addMasterLog(`${bot.name} had no legal moves and passed.`);
    finishAuthoritativeTurn(bot);
  }
}

function botDiscardExcess(bot) {
  const needed = emptyGems(false);
  bot.reserved.forEach(r => {
    const def = cardDeficit(bot, r.card);
    for (const c of COLORS) needed[c] += def.perColorMissing[c] * 3;
  });

  const animColors = [];
  while (getTotalTokens(bot) > 10) {
    let worstColor = null;
    let worstScore = Infinity;
    for (const c of COLORS) {
      if (bot.tokens[c] > 0) {
        const sc = needed[c] - bot.tokens[c] * 0.5;
        if (sc < worstScore) { worstScore = sc; worstColor = c; }
      }
    }
    if (!worstColor) worstColor = 'gold';
    bot.tokens[worstColor]--;
    masterState.bank[worstColor]++;
    animColors.push(worstColor);
  }
  if (animColors.length) addMasterLog(`${bot.name} returned ${animColors.length} excess chip(s).`);
}

/* =========================================================================
   9. UI RENDERING (UNIFIED TURN-SORTED PLAYERS WITH FLIP, MARKET, INVENTORY)
   ========================================================================= */
function roman(n) { return n === 1 ? 'I' : (n === 2 ? 'II' : 'III'); }

function isLocalTurnInteractive() {
  if (!viewState || viewState.isIdle || viewState.gameOver || viewState.awaitingActionType) return false;
  if (isDealingAnimationActive) return false;
  if (net.mode === 'host' && net.inOnlineLobby) return false;
  return viewState.currentPlayerIdx === getLocalSeatIdx();
}

function renderCardHTML(card, viewerPlayer, extraAttrs = '', extraClass = '') {
  const ev = evaluatePurchase(viewerPlayer, card);
  let affordClass = '';
  if (isLocalTurnInteractive() && ev.canAfford) {
    affordClass = ev.goldNeeded === 0 ? 'can-buy-direct' : 'can-buy-gold';
  }

  const costPips = COLORS
    .filter(c => card.cost[c] > 0)
    .map(c => `<div class="cost-pip gem-bg-${c}">${card.cost[c]}</div>`)
    .join('');

  const vpBadgeHTML = card.vp > 0
    ? `<div class="card-vp-badge">${vpLaurelSVG(card.vp, 36)}</div>`
    : `<div class="card-vp-num"></div>`;

  const goldPillHTML = affordClass === 'can-buy-gold'
    ? `<div class="card-gold-pill">★ GOLD</div>`
    : '';

  return `
    <div class="dev-card theme-${card.bonus} ${affordClass} ${extraClass}" ${extraAttrs}>
      <div class="card-art-layer">${cardArtworkSVG(card)}</div>
      <div class="card-vignette"></div>
      <div class="card-filigree-frame">${cardFiligreeFrameSVG()}</div>
      <div class="card-top-bar">
        ${vpBadgeHTML}
        <div class="card-bonus-gem">${gemSVG(card.bonus, 22)}</div>
      </div>
      ${goldPillHTML}
      <div class="card-costs-stack">${costPips}</div>
    </div>
  `;
}

// Track previous player top positions for smooth FLIP upward turn-rotation transitions
let prevActiveSeatForFlip = -1;

function renderPlayersTurnOrder(me, mySeat) {
  const container = document.getElementById('playersTurnList');
  const prevRects = new Map();
  const shouldFlip = prevActiveSeatForFlip !== -1 && prevActiveSeatForFlip !== viewState.currentPlayerIdx && !viewState.isIdle;

  if (shouldFlip) {
    container.querySelectorAll('.p-card').forEach(el => {
      prevRects.set(el.id, el.getBoundingClientRect());
    });
  }
  prevActiveSeatForFlip = viewState.isIdle ? -1 : viewState.currentPlayerIdx;

  // Dynamic Turn Order: active player is ALWAYS #1 at top, followed by 2., 3., 4.
  const N = viewState.players.length;
  const startIdx = viewState.isIdle ? 0 : viewState.currentPlayerIdx;
  const sortedIndices = [];
  for (let offset = 0; offset < N; offset++) {
    sortedIndices.push((startIdx + offset) % N);
  }

  container.innerHTML = sortedIndices.map((pIdx, orderPos) => {
    const p = viewState.players[pIdx];
    const isMe = pIdx === mySeat;
    const isActive = !viewState.isIdle && !viewState.gameOver && !isDealingAnimationActive && orderPos === 0;
    const bonuses = getBonuses(p);
    const vp = getPlayerVP(p);
    const initials = (p.name || 'M').slice(0, 1).toUpperCase();

    let dotCls = p.isPermanentBot ? 'bot' : (p.connected ? 'online' : 'offline');
    let turnLabel = '';
    if (viewState.isIdle) {
      turnLabel = 'Waiting for Deal';
    } else if (viewState.gameOver) {
      turnLabel = 'Finished';
    } else if (orderPos === 0) {
      turnLabel = isMe ? 'YOUR TURN · ACTIVE' : 'ACTIVE TURN';
    } else if (orderPos === 1) {
      turnLabel = 'Next Turn';
    } else {
      turnLabel = `In ${orderPos} Turns`;
    }
    if (!p.isPermanentBot && !p.connected) {
      turnLabel = p.tempBotControl ? 'AI Steward' : 'Reconnecting...';
    }

    const matrixCols = ALL_TOKENS.map(c => {
      const isGold = c === 'gold';
      const discVal = isGold ? '★' : bonuses[c];
      const discZero = !isGold && discVal === 0;
      const gemCnt = p.tokens[c];
      const gemZero = gemCnt === 0;

      return `
        <div class="p-res-col">
          <div class="p-disc-pip p-disc-${c} gem-bg-${c} ${discZero ? 'is-zero' : ''}">${discVal}</div>
          ${isActive
            ? `<div class="p-gem-pip p-gem-${c} ${gemZero ? 'is-zero' : ''}">${glossyChipSVG(c, 24)}<span class="p-chip-mini-count">${gemCnt}</span></div>`
            : `<div class="p-gem-pip p-gem-${c} gem-bg-${c} ${gemZero ? 'is-zero' : ''}">${gemCnt}</div>`}
        </div>
      `;
    }).join('');

    const resMinis = p.reserved.map((entry, rIdx) => {
      const canInspect = !isMe && viewState.hoverAllowed && entry.wasPublic && !entry.hidden;
      return `<span class="res-mini-badge tier-${entry.tier} ${canInspect ? 'inspectable' : ''}"
                    ${canInspect ? `data-seat="${pIdx}" data-ridx="${rIdx}"` : ''}>${roman(entry.tier)}</span>`;
    }).join('');

    const takeoverBtn = (net.mode === 'host' && !net.inOnlineLobby && !p.isPermanentBot && !p.connected && !p.tempBotControl)
      ? `<button class="log-drawer-btn" onclick="forceImmediateBotTakeover(${pIdx})">AI Step-In</button>`
      : '';

    return `
      <div class="p-card ${isActive ? 'is-active' : ''}" id="pCard-${pIdx}">
        <div class="p-top">
          <div class="p-ident">
            <div class="p-avatar">
              <img class="p-avatar-img" src="${portraitAssetForPlayer(p, isMe)}" alt="${escapeHTML(p.name)}" onerror="handleAssetError(this,'${escapeHTML(initials)}')" />
              <span class="p-conn-dot ${dotCls}"></span>
            </div>
            <div class="p-title-wrap">
              <div class="p-name-line">${orderPos + 1}. ${escapeHTML(p.name)}${isMe ? ' (You)' : ''}</div>
              <div class="p-turn-sub">${escapeHTML(turnLabel)}</div>
            </div>
          </div>
          <div class="p-vp-pill">${vp} VP</div>
        </div>
        <div class="p-matrix">${matrixCols}</div>
        ${(p.reserved.length > 0 || p.nobles.length > 0 || takeoverBtn) ? `
          <div class="p-extra-row">
            <span>${p.nobles.length ? `Nobles: ${p.nobles.length}` : ''} ${takeoverBtn}</span>
            <div class="p-res-minis">${resMinis}</div>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  // Execute smooth FLIP layout animation when turn order rotates
  if (shouldFlip && prevRects.size > 0) {
    const scaleDiv = currentBoardScale || 1;
    container.querySelectorAll('.p-card').forEach(el => {
      const oldRect = prevRects.get(el.id);
      if (!oldRect) return;
      const newRect = el.getBoundingClientRect();
      const deltaY = (oldRect.top - newRect.top) / scaleDiv;
      if (Math.abs(deltaY) > 1) {
        el.style.transition = 'none';
        el.style.transform = `translate3d(0, ${deltaY.toFixed(1)}px, 0)`;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            el.style.transition = 'transform 0.46s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.28s ease, box-shadow 0.28s ease';
            el.style.transform = 'translate3d(0, 0, 0)';
          });
        });
      }
    });
  }

  // Bind optional hover reserve tooltip when enabled in settings
  container.querySelectorAll('.res-mini-badge.inspectable').forEach(el => {
    el.addEventListener('mouseenter', e => {
      const sIdx = Number(el.dataset.seat);
      const rIdx = Number(el.dataset.ridx);
      const entry = viewState.players[sIdx]?.reserved[rIdx];
      if (!entry || entry.hidden) return;
      const tip = document.getElementById('hoverCardTooltip');
      tip.innerHTML = `<div style="width:130px; height:162px;">${renderCardHTML(entry.card, me)}</div>`;
      tip.style.display = 'block';
      positionTooltip(e);
    });
    el.addEventListener('mousemove', positionTooltip);
    el.addEventListener('mouseleave', () => {
      document.getElementById('hoverCardTooltip').style.display = 'none';
    });
  });
}

function dashedCardSilhouetteHTML() {
  return `
    <div class="reserved-silhouette">
      <img src="${ASSET_MANIFEST.ui.logoGem}" width="20" height="20" alt="" aria-hidden="true" style="opacity:0.22;filter:grayscale(0.6);" onerror="this.style.display='none'" />
    </div>
  `;
}

function renderRightInventory(me, myBonuses) {
  const myVP = getPlayerVP(me);
  const totalHeld = getTotalTokens(me);

  document.getElementById('invHeaderTitle').textContent = `YOUR INVENTORY · ${myVP} VP`;
  document.getElementById('invVpNum').textContent = String(myVP);
  const nobleTxt = me.nobles.length > 0 ? ` · ${me.nobles.length} Noble${me.nobles.length > 1 ? 's' : ''}` : '';
  document.getElementById('invNoblesSub').textContent = `${totalHeld} / 10 Chips${nobleTxt}`;

  // 1. Collected Chips (2x3 Tactile Glossy Grid)
  document.getElementById('invCollectedChips').innerHTML = ALL_TOKENS.map(color => {
    const cnt = me.tokens[color];
    return `
      <div class="inv-chip-item ${cnt === 0 ? 'zero-chip' : ''}" id="invChip-${color}" title="${COLOR_META[color].name}: ${cnt}">
        ${glossyChipSVG(color, 54)}
        <div class="chip-shimmer-mask"></div>
        <div class="chip-qty-badge">${cnt}</div>
      </div>
    `;
  }).join('');

  // 2. Overlapping Vertical Development Card Columns (Discounts)
  document.getElementById('invDiscountCols').innerHTML = COLORS.map(color => {
    const ownedInColor = me.cards.filter(c => c.bonus === color);
    if (ownedInColor.length === 0) {
      return `
        <div class="disc-col" id="invDiscCol-${color}">
          <div class="disc-col-empty">
            ${gemSVG(color, 16)}
            <span>+0</span>
          </div>
        </div>
      `;
    }

    // Show up to 5 stacked peeks so tall engines never overflow
    const visibleStack = ownedInColor.slice(-5);
    const stackHTML = visibleStack.map((card, idx) => {
      const isBottom = idx === visibleStack.length - 1;
      return `
        <div class="mini-owned-card theme-${color} ${isBottom ? 'bottom-card' : ''}">
          <span>+1</span>
          <span>${gemSVG(color, 12)}</span>
          ${isBottom ? `<div class="mini-art">${cardArtworkSVG(card)}</div>` : ''}
        </div>
      `;
    }).join('');

    return `
      <div class="disc-col" id="invDiscCol-${color}" title="${COLOR_META[color].name} Discount: +${ownedInColor.length}">
        <div class="disc-col-stack">${stackHTML}</div>
        <div class="disc-total-pill">+${ownedInColor.length}</div>
      </div>
    `;
  }).join('');

  // 3. Reserved Cards (3 Clean Vertical Silhouettes or Cards)
  document.getElementById('humanReservedContainer').innerHTML = [0, 1, 2].map(i => {
    const entry = me.reserved[i];
    if (!entry) return `<div id="resSlot-${i}">${dashedCardSilhouetteHTML()}</div>`;
    return `<div id="resSlot-${i}" style="height:102px;">${renderCardHTML(entry.card, me, `onclick="onReservedCardClick(${i})"`)}</div>`;
  }).join('');

  document.getElementById('humanReserveCount').textContent = `Reserved (${me.reserved.length}/3)`;
}

function renderAll() {
  if (!viewState) return;
  const mySeat = getLocalSeatIdx();
  const me = viewState.players[mySeat] || viewState.players[0];
  const myBonuses = getBonuses(me);

  // Top Bar
  updateTopBarBadges();
  document.getElementById('roundBadge').textContent = viewState.isIdle ? '—' : String(viewState.round);
  document.getElementById('finalRoundBadge').style.display = viewState.finalRoundTriggered ? 'inline-block' : 'none';

  // Left Sidebar: Players + 2-Line Recent Log + Full Slide-out Log
  renderPlayersTurnOrder(me, mySeat);

  const recentTwo = viewState.logs.slice(0, 2);
  document.getElementById('recentLogPreview').innerHTML = recentTwo
    .map(l => `<div class="recent-log-line">• ${escapeHTML(l)}</div>`)
    .join('');

  document.getElementById('fullLogContainer').innerHTML = viewState.logs
    .map(l => `<div class="history-item">${escapeHTML(l)}</div>`)
    .join('');

  // Center Top: Nobles (3 VP)
  if (viewState.isIdle) {
    document.getElementById('noblesContainer').innerHTML = [1, 2, 3, 4].map(() =>
      `<div class="noble-silhouette"></div>`
    ).join('');
  } else {
    assignUniqueNoblePortraits(viewState.nobles);
    document.getElementById('noblesContainer').innerHTML = viewState.nobles.map(noble => {
      let missingTotal = 0;
      const reqPips = Object.entries(noble.req).map(([col, cnt]) => {
        const met = myBonuses[col] >= cnt;
        missingTotal += Math.max(0, cnt - myBonuses[col]);
        return `<div class="noble-req-pip gem-bg-${col} ${met ? 'met' : ''}">${cnt}</div>`;
      }).join('');
      const hideDuringDeal = isDealingAnimationActive && !revealedNobles.has(noble.id);

      return `
        <div class="noble-tile ${missingTotal <= 2 ? 'close-claim' : ''} ${hideDuringDeal ? 'concealed-deal' : ''}"
             id="nobleTile-${noble.id}" title="${escapeHTML(noble.name)} (3 VP)">
          <div class="noble-art-bg">${noblePortraitSVG(noble)}</div>
          <div class="noble-vp-laurel">${vpLaurelSVG(noble.vp || 3, 30)}</div>
          <div class="noble-bottom-bar">
            <div class="noble-reqs">${reqPips}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Center Middle: 3x4 Market with compact numeric deck counts (16), (26), (36)
  const replKey = pendingReplenishKey;
  pendingReplenishKey = null;

  document.getElementById('marketContainer').innerHTML = [3, 2, 1].map(tier => {
    let unrevealedInRow = 0;
    if (isDealingAnimationActive) {
      for (let s = 0; s < 4; s++) {
        if (viewState.market[tier][s] && !revealedMarketSlots.has(`${tier}-${s}`)) unrevealedInRow++;
      }
    }
    const deckCnt = viewState.deckCounts[tier] + unrevealedInRow;
    const deckHTML = `
      <div class="level-deck-slot ${deckCnt === 0 || viewState.isIdle ? 'empty' : ''}"
           id="deckPile-${tier}" onclick="onDeckClick(${tier})"
           title="Level ${roman(tier)} Deck (${deckCnt} remaining — click to blind-reserve)">
        ${deckBackSVG(tier)}
        <span class="level-tier-tag">${roman(tier)}</span>
        <span class="level-count-badge">${deckCnt}</span>
      </div>
    `;

    const slotsHTML = [0, 1, 2, 3].map(slotIdx => {
      const slotKey = `${tier}-${slotIdx}`;
      const card = viewState.market[tier][slotIdx];
      if (!card) return `<div class="empty-card-slot" id="marketSlot-${slotKey}"></div>`;
      const hideDuringDeal = isDealingAnimationActive && !revealedMarketSlots.has(slotKey);
      const flipCls = (!isDealingAnimationActive && replKey === slotKey) ? 'flip-replenish' : '';
      return renderCardHTML(
        card,
        me,
        `id="marketSlot-${slotKey}" onclick="onMarketCardClick(${tier}, ${slotIdx})"`,
        `${hideDuringDeal ? 'concealed-deal' : ''} ${flipCls}`
      );
    }).join('');

    return `<div class="market-row">${deckHTML}${slotsHTML}</div>`;
  }).join('');

  // Center Bottom: Gem Bank + UNDO / TAKE GEMS
  if (!isLocalTurnInteractive() && stagedGems.length > 0) stagedGems = [];
  const stagedMap = {};
  stagedGems.forEach(c => stagedMap[c] = (stagedMap[c] || 0) + 1);

  document.getElementById('bankChipsContainer').innerHTML = ALL_TOKENS.map(color => {
    const rem = viewState.bank[color] - (stagedMap[color] || 0);
    const isGold = color === 'gold';
    const selectedCnt = stagedMap[color] || 0;
    const disabled = (!isGold && !isLocalTurnInteractive()) || (rem <= 0 && selectedCnt === 0);

    return `
      <div class="gloss-chip ${isGold ? 'gold-bank' : ''} ${disabled && selectedCnt === 0 ? 'disabled' : ''} ${selectedCnt > 0 ? 'staged' : ''}"
           id="bankChip-${color}"
           data-color="${color}"
           onclick="onBankChipClick('${color}')"
           title="${COLOR_META[color].name} (${viewState.bank[color]} available)">
        ${glossyChipSVG(color, 60)}
        <div class="chip-qty-badge">${rem}</div>
        ${selectedCnt > 0 ? `<div class="chip-staged-pill">+${selectedCnt}</div>` : ''}
      </div>
    `;
  }).join('');

  const validGems = isBankGemSelectionValid(viewState.bank, stagedGems);
  document.getElementById('clearGemsBtn').disabled = stagedGems.length === 0 || !isLocalTurnInteractive();
  document.getElementById('confirmGemsBtn').disabled = !validGems || !isLocalTurnInteractive();

  // Right Sidebar: Your Inventory
  renderRightInventory(me, myBonuses);

  updateBoardViewportScale();
}

function positionTooltip(e) {
  const tip = document.getElementById('hoverCardTooltip');
  const cx = e.touches ? e.touches[0].clientX : e.clientX;
  const cy = e.touches ? e.touches[0].clientY : e.clientY;
  tip.style.left = Math.min(window.innerWidth - 150, cx + 14) + 'px';
  tip.style.top = Math.min(window.innerHeight - 175, cy - 20) + 'px';
}

/* =========================================================================
   10. INTERACTIVE CONTROLS & MODALS
   ========================================================================= */
function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function canStageGemColor(color) {
  if (!viewState || viewState.bank[color] <= 0) return false;
  if (stagedGems.length === 0) return true;
  if (stagedGems.length === 1) {
    if (stagedGems[0] === color) return viewState.bank[color] >= 4;
    return true;
  }
  if (stagedGems.length === 2) {
    if (stagedGems[0] === stagedGems[1]) return false;
    if (stagedGems.includes(color)) return false;
    return true;
  }
  return false;
}

function onBankChipClick(color) {
  if (!isLocalTurnInteractive() || color === 'gold') return;
  if (!canStageGemColor(color)) {
    const idx = stagedGems.lastIndexOf(color);
    if (idx !== -1) {
      stagedGems.splice(idx, 1);
      Sound.chip();
      renderAll();
    }
    return;
  }
  stagedGems.push(color);
  Sound.chip();
  renderAll();
}

function confirmStagedGems() {
  if (!isLocalTurnInteractive()) return;
  if (!isBankGemSelectionValid(viewState.bank, stagedGems)) return;
  const gemsToSend = stagedGems.slice();
  stagedGems = [];
  dispatchPlayerAction({ kind: 'TAKE_GEMS', gems: gemsToSend });
}

function onMarketCardClick(tier, slotIdx) {
  if (!isLocalTurnInteractive()) return;
  const card = viewState.market[tier][slotIdx];
  if (!card) return;
  stagedGems = [];
  renderAll();
  selectedModalAction = { source: 'market', tier, slotIdx, card };
  populateCardActionModal();
}

function onReservedCardClick(slotIdx) {
  if (!isLocalTurnInteractive()) return;
  const me = viewState.players[getLocalSeatIdx()];
  const entry = me.reserved[slotIdx];
  if (!entry || entry.hidden) return;
  stagedGems = [];
  renderAll();
  selectedModalAction = { source: 'reserved', tier: entry.card.tier, slotIdx, card: entry.card };
  populateCardActionModal();
}

function onDeckClick(tier) {
  if (!isLocalTurnInteractive()) return;
  if (viewState.deckCounts[tier] === 0) return;
  const me = viewState.players[getLocalSeatIdx()];
  if (me.reserved.length >= 3) {
    showToast('Reserved slots full (3/3).');
    return;
  }
  stagedGems = [];
  selectedModalAction = { source: 'deck', tier, slotIdx: 0, card: null };

  document.getElementById('cardModalTitle').textContent = `Blind-Reserve Level ${roman(tier)} Card`;
  document.getElementById('cardModalPreview').innerHTML = `
    <div class="level-deck-slot" style="width:120px; height:156px; cursor:default;">
      ${deckBackSVG(tier)}
      <span class="level-tier-tag" style="font-size:0.78rem;">${roman(tier)}</span>
      <span class="level-count-badge">${viewState.deckCounts[tier]}</span>
    </div>
  `;
  const goldMsg = viewState.bank.gold > 0
    ? 'Draw the top card privately into your reserve slots and take <strong>1 Gold</strong>.'
    : 'Draw the top card privately into your reserve slots (0 Gold remaining).';
  document.getElementById('cardModalBreakdown').innerHTML = `<p>${goldMsg}</p>`;

  const resBtn = document.getElementById('reserveCardBtn');
  resBtn.style.display = 'inline-block';
  resBtn.disabled = false;
  resBtn.textContent = viewState.bank.gold > 0 ? 'Blind Reserve (+1 Gold)' : 'Blind Reserve (0 Gold)';
  document.getElementById('buyCardBtn').style.display = 'none';
  openModal('cardActionModal');
}

function populateCardActionModal() {
  const me = viewState.players[getLocalSeatIdx()];
  const { source, card } = selectedModalAction;
  const ev = evaluatePurchase(me, card);
  const bonuses = getBonuses(me);

  document.getElementById('cardModalTitle').textContent =
    `Level ${roman(card.tier)} ${COLOR_META[card.bonus].name} (${card.vp} VP)`;
  document.getElementById('cardModalPreview').innerHTML = renderCardHTML(card, me);

  const lines = [`<div><strong style="color:var(--text);">Discount Bonus:</strong> +1 ${COLOR_META[card.bonus].name}</div>`];
  const spendParts = ALL_TOKENS.filter(c => ev.spend[c] > 0).map(c => `${ev.spend[c]} ${COLOR_META[c].name}`);

  if (ev.canAfford) {
    lines.push(`<div style="margin-top:6px; color:var(--green-ok);"><strong>Cost After Discounts:</strong> ${spendParts.length ? spendParts.join(', ') : 'Free (covered by discounts)'}</div>`);
  } else {
    const missing = COLORS.filter(c => Math.max(0, card.cost[c] - bonuses[c]) > me.tokens[c])
      .map(c => `${Math.max(0, card.cost[c] - bonuses[c]) - me.tokens[c]} ${COLOR_META[c].name}`);
    lines.push(`<div style="margin-top:6px; color:var(--danger);"><strong>Missing ${ev.goldNeeded - me.tokens.gold} chip(s):</strong> ${missing.join(', ')}</div>`);
  }
  document.getElementById('cardModalBreakdown').innerHTML = lines.join('');

  const resBtn = document.getElementById('reserveCardBtn');
  if (source === 'market') {
    resBtn.style.display = 'inline-block';
    resBtn.disabled = me.reserved.length >= 3;
    resBtn.textContent = me.reserved.length >= 3
      ? 'Reserve Full (3/3)'
      : (viewState.bank.gold > 0 ? 'Reserve (+1 Gold)' : 'Reserve (0 Gold)');
  } else {
    resBtn.style.display = 'none';
  }

  const buyBtn = document.getElementById('buyCardBtn');
  buyBtn.style.display = 'inline-block';
  buyBtn.disabled = !ev.canAfford;
  openModal('cardActionModal');
}

let tempDiscardReturn = null;
function syncClientTurnModals() {
  if (!viewState || viewState.isIdle || isDealingAnimationActive) return;
  const isMyTurn = viewState.currentPlayerIdx === getLocalSeatIdx();

  if (isMyTurn && viewState.awaitingActionType === 'DISCARD') {
    if (!document.getElementById('discardModal').classList.contains('open')) {
      tempDiscardReturn = emptyGems(true);
      renderDiscardModalState();
      openModal('discardModal');
    }
  } else {
    closeModal('discardModal');
  }

  if (isMyTurn && viewState.awaitingActionType === 'CHOOSE_NOBLE') {
    if (!document.getElementById('nobleChoiceModal').classList.contains('open')) {
      openNobleChoiceModal(viewState.eligibleNoblesForTurn || []);
    }
  } else {
    closeModal('nobleChoiceModal');
  }
}

function renderDiscardModalState() {
  const me = viewState.players[getLocalSeatIdx()];
  const currentTotal = getTotalTokens(me);
  const returnedCount = ALL_TOKENS.reduce((s, c) => s + tempDiscardReturn[c], 0);
  const netRemaining = currentTotal - returnedCount;
  const needToDrop = netRemaining - 10;

  document.getElementById('discardPromptText').innerHTML = needToDrop > 0
    ? `Holding <strong>${currentTotal}</strong> chips. Select <strong>${needToDrop}</strong> more chip(s) to return.`
    : `Returning ${returnedCount} chip(s), keeping 10.`;

  document.getElementById('discardChipsGrid').innerHTML = ALL_TOKENS.map(color => {
    if (me.tokens[color] === 0) return '';
    const heldNow = me.tokens[color] - tempDiscardReturn[color];
    const retNow = tempDiscardReturn[color];
    return `
      <div style="display:flex; flex-direction:column; align-items:center; gap:6px;">
        <div class="gloss-chip ${heldNow === 0 ? 'disabled' : ''}" onclick="toggleDiscardToken('${color}')">
          ${glossyChipSVG(color, 54)}
          <div class="chip-qty-badge">${heldNow}</div>
          ${retNow > 0 ? `<div class="chip-staged-pill" style="background:#f87171; color:#fff;">-${retNow}</div>` : ''}
        </div>
        ${retNow > 0 ? `<button class="btn-ui" style="padding:2px 8px; font-size:0.68rem;" onclick="undoDiscardToken('${color}')">Undo</button>` : ''}
      </div>
    `;
  }).join('');

  document.getElementById('confirmDiscardBtn').disabled = (netRemaining !== 10);
}

function toggleDiscardToken(color) {
  const me = viewState.players[getLocalSeatIdx()];
  const returnedCount = ALL_TOKENS.reduce((s, c) => s + tempDiscardReturn[c], 0);
  if (getTotalTokens(me) - returnedCount <= 10) return;
  if (me.tokens[color] - tempDiscardReturn[color] <= 0) return;
  tempDiscardReturn[color]++;
  Sound.chip();
  renderDiscardModalState();
}

function undoDiscardToken(color) {
  if (tempDiscardReturn[color] > 0) {
    tempDiscardReturn[color]--;
    Sound.chip();
    renderDiscardModalState();
  }
}

function openNobleChoiceModal(eligible) {
  assignUniqueNoblePortraits(eligible);
  document.getElementById('nobleChoiceGrid').innerHTML = eligible.map(noble => {
    const reqPips = Object.entries(noble.req)
      .map(([col, cnt]) => `<div class="noble-req-pip gem-bg-${col} met">${cnt}</div>`)
      .join('');
    return `
      <div class="noble-tile close-claim" style="cursor:pointer;" onclick="selectHumanNoble('${noble.id}')" title="${escapeHTML(noble.name)} (3 VP)">
        <div class="noble-art-bg">${noblePortraitSVG(noble)}</div>
        <div class="noble-vp-laurel">${vpLaurelSVG(noble.vp || 3, 30)}</div>
        <div class="noble-bottom-bar">
          <div class="noble-reqs">${reqPips}</div>
        </div>
      </div>
    `;
  }).join('');
  openModal('nobleChoiceModal');
}

function selectHumanNoble(nobleId) {
  closeModal('nobleChoiceModal');
  dispatchPlayerAction({ kind: 'CHOOSE_NOBLE', nobleId });
}

function showGameOverModal() {
  Sound.fanfare();
  const mySeat = getLocalSeatIdx();
  const ranked = viewState.players.slice().sort((a, b) => {
    const vpDiff = getPlayerVP(b) - getPlayerVP(a);
    if (vpDiff !== 0) return vpDiff;
    return a.cards.length - b.cards.length;
  });

  const top = ranked[0];
  const topVP = getPlayerVP(top);
  const coWinners = ranked.filter(p => getPlayerVP(p) === topVP && p.cards.length === top.cards.length);

  document.getElementById('winnerHeadline').textContent = coWinners.length > 1
    ? `Shared Victory · ${coWinners.map(w => w.name).join(' & ')}`
    : (top.id === mySeat ? `Victory · You Won!` : `${top.name} Wins!`);

  document.getElementById('standingsTable').innerHTML = `
    <thead>
      <tr><th>#</th><th>Player</th><th>VP</th><th>Cards</th><th>Nobles</th></tr>
    </thead>
    <tbody>
      ${ranked.map((p, idx) => `
        <tr style="${p.id === mySeat ? 'background:rgba(217,177,95,0.12); font-weight:700;' : ''}">
          <td>${idx + 1}</td>
          <td>${escapeHTML(p.name)}${p.id === mySeat ? ' (You)' : ''}</td>
          <td><strong>${getPlayerVP(p)}</strong></td>
          <td>${p.cards.length}</td>
          <td>${p.nobles.length}</td>
        </tr>
      `).join('')}
    </tbody>
  `;
  document.getElementById('playAgainBtn').textContent = net.mode === 'host' ? 'Return to Room Lobby' : 'Settings / Rematch';
  openModal('gameOverModal');
}

/* =========================================================================
   11. EVENT LISTENERS & BOOT
   ========================================================================= */
function buildInviteLink(code) {
  const url = new URL(window.location.href);
  url.searchParams.set('room', code);
  return url.toString();
}

function copyTextWithToast(txt, msg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => showToast(msg)).catch(() => showToast(txt));
  } else {
    showToast(txt);
  }
}

// Log Drawer Controls
function toggleLogDrawer(open) {
  document.getElementById('logDrawer').classList.toggle('open', open);
  document.getElementById('logDrawerBackdrop').classList.toggle('open', open);
}
document.getElementById('openLogDrawerBtn').addEventListener('click', () => toggleLogDrawer(true));
document.getElementById('closeLogDrawerBtn').addEventListener('click', () => toggleLogDrawer(false));
document.getElementById('logDrawerBackdrop').addEventListener('click', () => toggleLogDrawer(false));

document.getElementById('dismissRotateBtn').addEventListener('click', () => {
  document.getElementById('rotateOverlay').classList.add('dismissed');
  updateBoardViewportScale();
});

document.getElementById('fullscreenBtn').addEventListener('click', toggleFullscreenMode);

document.getElementById('clearGemsBtn').addEventListener('click', () => {
  stagedGems = [];
  Sound.chip();
  renderAll();
});

document.getElementById('confirmGemsBtn').addEventListener('click', confirmStagedGems);
document.getElementById('closeCardModalBtn').addEventListener('click', () => closeModal('cardActionModal'));

document.getElementById('reserveCardBtn').addEventListener('click', () => {
  if (!selectedModalAction) return;
  closeModal('cardActionModal');
  dispatchPlayerAction({
    kind: 'RESERVE',
    source: selectedModalAction.source,
    tier: selectedModalAction.tier,
    slotIdx: selectedModalAction.slotIdx
  });
});

document.getElementById('buyCardBtn').addEventListener('click', () => {
  if (!selectedModalAction) return;
  closeModal('cardActionModal');
  dispatchPlayerAction({
    kind: 'BUY',
    source: selectedModalAction.source,
    tier: selectedModalAction.tier,
    slotIdx: selectedModalAction.slotIdx
  });
});

document.getElementById('confirmDiscardBtn').addEventListener('click', () => {
  closeModal('discardModal');
  dispatchPlayerAction({ kind: 'DISCARD', returnTokens: { ...tempDiscardReturn } });
});

document.getElementById('soundToggleBtn').addEventListener('click', e => {
  Sound.enabled = !Sound.enabled;
  e.currentTarget.textContent = Sound.enabled ? '🔊' : '🔇';
  if (Sound.enabled) Sound.chip();
});

document.getElementById('rulesBtn').addEventListener('click', () => openModal('rulesModal'));
document.getElementById('menuBtn').addEventListener('click', () => openModal('menuModal'));
document.getElementById('closeMenuModalBtn').addEventListener('click', () => closeModal('menuModal'));

document.getElementById('playAgainBtn').addEventListener('click', () => {
  closeModal('gameOverModal');
  if (net.mode === 'host') returnHostToLobbyForRematch();
  else openModal('menuModal');
});

document.getElementById('copyRoomTopBtn').addEventListener('click', () => {
  if (net.roomCode) copyTextWithToast(buildInviteLink(net.roomCode), `Invite link copied (Room ${net.roomCode})`);
});

function switchMenuTab(tab) {
  document.querySelectorAll('#modeTabGroup .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.getElementById('tabLocalSection').style.display = tab === 'local' ? 'block' : 'none';
  document.getElementById('tabHostSection').style.display  = tab === 'host'  ? 'block' : 'none';
  document.getElementById('tabJoinSection').style.display  = tab === 'join'  ? 'block' : 'none';
  document.getElementById('networkRelayDrawer').style.display = (tab === 'host' || tab === 'join') ? 'block' : 'none';
}

document.querySelectorAll('#modeTabGroup .seg-btn').forEach(btn => {
  btn.addEventListener('click', () => switchMenuTab(btn.dataset.tab));
});

document.getElementById('saveTurnBtn').addEventListener('click', () => {
  const raw = document.getElementById('customTurnInput').value.trim();
  const status = document.getElementById('turnSavedStatus');
  if (!raw) {
    localStorage.removeItem('splendor_custom_turn_json');
    status.textContent = 'Cleared custom TURN relay.';
    return;
  }
  try {
    const parsed = JSON.parse(raw);
    const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.iceServers) ? parsed.iceServers : null);
    if (!arr) throw new Error('Expected JSON array of iceServers');
    localStorage.setItem('splendor_custom_turn_json', JSON.stringify(arr));
    status.textContent = `Saved ${arr.length} relay server(s).`;
    showToast('TURN Relay saved.');
  } catch (e) {
    status.innerHTML = `<span style="color:var(--danger);">${escapeHTML(e.message)}</span>`;
  }
});

document.getElementById('clearTurnBtn').addEventListener('click', () => {
  localStorage.removeItem('splendor_custom_turn_json');
  document.getElementById('customTurnInput').value = '';
  document.getElementById('turnSavedStatus').textContent = 'Reset to default STUN.';
});

document.querySelectorAll('#botCountGroup .seg-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#botCountGroup .seg-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

document.querySelectorAll('#diffGroup .seg-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#diffGroup .seg-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('localHoverRow').style.display = btn.dataset.diff === 'hard' ? 'none' : 'block';
  });
});

document.querySelectorAll('#localHoverGroup .seg-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#localHoverGroup .seg-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

document.getElementById('startLocalBtn').addEventListener('click', () => {
  localConfig.botCount = Number(document.querySelector('#botCountGroup .seg-btn.active').dataset.bots);
  localConfig.difficulty = document.querySelector('#diffGroup .seg-btn.active').dataset.diff;
  localConfig.hoverReveal = document.querySelector('#localHoverGroup .seg-btn.active').dataset.hover === 'on';
  closeModal('menuModal');
  startLocalMatch();
});

document.getElementById('createRoomBtn').addEventListener('click', () => openHostRoom(0));

document.getElementById('copyCodeBtn').addEventListener('click', () => {
  if (net.roomCode) copyTextWithToast(net.roomCode, `Code ${net.roomCode} copied`);
});

document.getElementById('copyInviteBtn').addEventListener('click', () => {
  if (net.roomCode) copyTextWithToast(buildInviteLink(net.roomCode), 'Invite link copied');
});

document.getElementById('addLobbyBotBtn').addEventListener('click', () => {
  if (net.lobbySeats.length >= 4) return;
  const usedNames = new Set(net.lobbySeats.map(s => s.name));
  const prof = BOT_PROFILES.find(b => !usedNames.has(b.name)) || BOT_PROFILES[0];
  net.lobbySeats.push({ type: 'bot', name: prof.name, botProfile: prof, connected: true });
  updateTopBarBadges();
  renderHostLobbySeats();
  broadcastLobbyState();
});

document.getElementById('onlineBotDiffBtn').addEventListener('click', e => {
  const order = ['easy', 'standard', 'hard'];
  const next = order[(order.indexOf(net.onlineDifficulty) + 1) % order.length];
  net.onlineDifficulty = next;
  e.currentTarget.textContent = `Bot AI: ${next.charAt(0).toUpperCase() + next.slice(1)}`;
});

document.querySelectorAll('#onlineHoverGroup .seg-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#onlineHoverGroup .seg-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    net.onlineHoverReveal = btn.dataset.hover === 'on';
    broadcastLobbyState();
  });
});

document.getElementById('closeRoomBtn').addEventListener('click', () => {
  teardownNetwork();
  document.getElementById('hostPreCreateBox').style.display = 'block';
  document.getElementById('hostLobbyBox').style.display = 'none';
  renderAll();
});

document.getElementById('hostStartMatchBtn').addEventListener('click', startHostedOnlineMatch);

document.getElementById('connectJoinBtn').addEventListener('click', () => {
  joinOnlineRoom(document.getElementById('joinCodeInput').value);
});

document.getElementById('leaveJoinBtn').addEventListener('click', () => {
  sessionStorage.removeItem('splendor_last_joined_room');
  teardownNetwork();
  document.getElementById('clientLobbyStatus').textContent = 'Disconnected.';
  document.getElementById('clientSeatList').innerHTML = '';
  document.getElementById('connectJoinBtn').disabled = false;
  document.getElementById('leaveJoinBtn').style.display = 'none';
});

let nameSyncTimer = null;
document.getElementById('playerNameInput').addEventListener('input', () => {
  const newName = getPlayerDisplayName();
  localStorage.setItem('splendor_player_name', newName);

  if (net.mode === 'local' && masterState && masterState.players[0]) {
    masterState.players[0].name = newName;
    viewState = buildSanitizedViewForSeat(0);
    renderAll();
  } else if (net.mode === 'host') {
    if (net.lobbySeats[0]) {
      net.lobbySeats[0].name = newName;
      renderHostLobbySeats();
      broadcastLobbyState();
    }
    if (!net.inOnlineLobby && masterState && !masterState.isIdle && masterState.players[0]) {
      masterState.players[0].name = newName;
      broadcastStateFromHost();
    }
  } else if (net.mode === 'client' && net.hostConn && net.hostConn.open) {
    clearTimeout(nameSyncTimer);
    nameSyncTimer = setTimeout(() => {
      if (net.hostConn && net.hostConn.open) {
        net.hostConn.send({ type: 'UPDATE_NAME', name: getPlayerDisplayName() });
      }
    }, 200);
  }
});

document.getElementById('playerNameInput').addEventListener('keydown', e => {
  const joinTabOpen = document.getElementById('tabJoinSection').style.display !== 'none';
  const notConnectedYet = net.mode !== 'client' || !net.hostConn || !net.hostConn.open;
  if (e.key === 'Enter' && joinTabOpen && notConnectedYet) {
    const codeVal = document.getElementById('joinCodeInput').value.trim();
    if (codeVal.length === 5) joinOnlineRoom(codeVal);
  }
});

document.getElementById('joinCodeInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') joinOnlineRoom(document.getElementById('joinCodeInput').value);
});

(function boot() {
  const savedName = localStorage.getItem('splendor_player_name');
  if (savedName) document.getElementById('playerNameInput').value = savedName;

  const savedTurn = localStorage.getItem('splendor_custom_turn_json');
  if (savedTurn) document.getElementById('customTurnInput').value = savedTurn;

  initIdleTable();
  updateBoardViewportScale();
  openModal('menuModal');

  const params = new URLSearchParams(window.location.search);
  const urlRoom = params.get('room');
  if (urlRoom) {
    const clean = urlRoom.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
    if (clean.length === 5) {
      document.getElementById('joinCodeInput').value = clean;
      switchMenuTab('join');

      const previouslyJoinedRoom = sessionStorage.getItem('splendor_last_joined_room');
      if (previouslyJoinedRoom === clean && savedName) {
        joinOnlineRoom(clean);
      } else {
        document.getElementById('clientLobbyStatus').textContent =
          `Room ${clean} ready — enter your Merchant Name above and click Join Room.`;
        setTimeout(() => {
          const nameInput = document.getElementById('playerNameInput');
          nameInput.focus();
          nameInput.select();
        }, 60);
      }
    }
  }
})();
