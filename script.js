/* ── Color Math ──────────────────────────────────────────── */

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex({ r, g, b }) {
  return (
    '#' +
    [r, g, b]
      .map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0'))
      .join('')
  ).toUpperCase();
}

function rgbToHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      default: h = ((r - g) / d + 4) / 6;
    }
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToRgb(h, s, l) {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function hslToHex(h, s, l) {
  return rgbToHex(hslToRgb(h, s, l));
}

function rotateHue(hsl, deg) {
  return { ...hsl, h: (hsl.h + deg + 360) % 360 };
}

/* ── Palette Generators ──────────────────────────────────── */

function buildPalette(hex, mode) {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb);
  const { h, s, l } = hsl;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // Helpers: shade/tint of base
  const shade = (pct) => hslToHex(h, clamp(s, 10, 100), clamp(l * (1 - pct), 5, 95));
  const tint  = (pct) => hslToHex(h, clamp(s * (1 - pct * 0.5), 5, 100), clamp(l + (100 - l) * pct, 5, 95));
  const hueAt = (deg, sl = s, ll = l) => hslToHex((h + deg + 360) % 360, clamp(sl, 10, 100), clamp(ll, 15, 90));

  const base = hex.startsWith('#') ? hex.toUpperCase() : ('#' + hex).toUpperCase();

  if (mode === 'analogous') {
    return [
      { hex: hueAt(-40), label: 'Analogous −40°' },
      { hex: hueAt(-20), label: 'Analogous −20°' },
      { hex: base,       label: 'Base' },
      { hex: hueAt(20),  label: 'Analogous +20°' },
      { hex: hueAt(40),  label: 'Analogous +40°' },
      { hex: hueAt(60),  label: 'Analogous +60°' },
    ];
  }

  if (mode === 'triadic') {
    return [
      { hex: shade(0.25),      label: 'Dark' },
      { hex: base,             label: 'Base' },
      { hex: tint(0.25),       label: 'Light' },
      { hex: hueAt(120),       label: 'Triadic 1' },
      { hex: hueAt(240),       label: 'Triadic 2' },
      { hex: hueAt(180),       label: 'Complement' },
    ];
  }

  if (mode === 'complementary') {
    const comp = (h + 180) % 360;
    return [
      { hex: shade(0.3),                                     label: 'Dark' },
      { hex: base,                                           label: 'Base' },
      { hex: tint(0.3),                                      label: 'Light' },
      { hex: hslToHex(comp, clamp(s, 10, 100), clamp(l, 20, 80)), label: 'Complement' },
      { hex: hslToHex(comp, clamp(s * 0.7, 10, 100), clamp(l + 10, 20, 85)), label: 'Comp Light' },
      { hex: hslToHex((h + 150) % 360, clamp(s * 0.9, 10, 100), clamp(l, 20, 80)), label: 'Split Comp' },
    ];
  }

  if (mode === 'shades') {
    return [
      { hex: hslToHex(h, clamp(s * 1.05, 5, 100), clamp(l * 0.2, 5, 95)),  label: '20%' },
      { hex: hslToHex(h, clamp(s * 1.03, 5, 100), clamp(l * 0.4, 5, 95)),  label: '40%' },
      { hex: hslToHex(h, clamp(s, 5, 100),         clamp(l * 0.65, 5, 95)), label: '65%' },
      { hex: base,                                                            label: 'Base' },
      { hex: hslToHex(h, clamp(s * 0.85, 5, 100), clamp(l + (100-l)*0.3, 5, 95)), label: '130%' },
      { hex: hslToHex(h, clamp(s * 0.65, 5, 100), clamp(l + (100-l)*0.55, 5, 95)), label: '155%' },
      { hex: hslToHex(h, clamp(s * 0.4, 5, 100),  clamp(l + (100-l)*0.75, 5, 95)), label: '175%' },
    ];
  }

  // "all" mode — mix of harmony types
  return [
    { hex: shade(0.3),             label: 'Dark Shade' },
    { hex: base,                   label: 'Base' },
    { hex: tint(0.25),             label: 'Tint' },
    { hex: hueAt(-30),             label: 'Analogous −' },
    { hex: hueAt(30),              label: 'Analogous +' },
    { hex: hueAt(180),             label: 'Complement' },
    { hex: hueAt(120),             label: 'Triadic 1' },
    { hex: hueAt(240),             label: 'Triadic 2' },
  ];
}

/* ── State ───────────────────────────────────────────────── */

let currentHex  = 'E06C75';
let currentMode = 'all';
let lockedColors = {}; // index → hex
let palette = [];

/* ── DOM Refs ────────────────────────────────────────────── */

const hexInput         = document.getElementById('hexInput');
const colorPreview     = document.getElementById('colorPreviewInput');
const colorPicker      = document.getElementById('colorPicker');
const pickerBtn        = document.getElementById('pickerBtn');
const paletteContainer = document.getElementById('paletteContainer');
const modeTabs         = document.getElementById('modeTabs');
const regenBtn         = document.getElementById('regenBtn');
const lockHint         = document.getElementById('lockHint');
const toast            = document.getElementById('toast');

/* ── Rendering ───────────────────────────────────────────── */

function isValidHex(h) {
  return /^[0-9a-fA-F]{6}$/.test(h);
}

function contrastColor(hex) {
  const { r, g, b } = hexToRgb(hex);
  // WCAG luminance
  const lum = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const L = 0.2126 * lum(r) + 0.7152 * lum(g) + 0.0722 * lum(b);
  return L > 0.35 ? '#1a1a24' : '#f0f0f4';
}

function render() {
  if (!isValidHex(currentHex)) return;

  const newPalette = buildPalette('#' + currentHex, currentMode);

  // Merge locked colors
  palette = newPalette.map((item, i) => {
    if (lockedColors[i] !== undefined) {
      return { ...item, hex: lockedColors[i], locked: true };
    }
    return { ...item, locked: false };
  });

  // Update locked count hint
  const lockedCount = Object.keys(lockedColors).length;
  lockHint.textContent = lockedCount
    ? `${lockedCount} color${lockedCount > 1 ? 's' : ''} locked`
    : 'Click a swatch to lock it';

  paletteContainer.innerHTML = '';

  palette.forEach((item, i) => {
    const swatch = document.createElement('div');
    swatch.className = 'swatch' + (item.locked ? ' locked' : '');
    swatch.style.setProperty('--delay', `${i * 35}ms`);
    swatch.style.animationDelay = `${i * 35}ms`;

    const hexNoHash = item.hex.replace('#', '');
    const textColor = contrastColor(item.hex);

    swatch.innerHTML = `
      <div class="swatch-color" style="background:${item.hex}"></div>
      <div class="swatch-info">
        <div>
          <div class="swatch-hex">${hexNoHash}</div>
          <div class="swatch-label">${item.label}</div>
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          <span class="copy-icon" title="Copy hex">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
          </span>
          <span class="lock-icon" title="${item.locked ? 'Unlock' : 'Lock'}">
            ${item.locked
              ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="0"><path d="M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM12 17a1 1 0 1 1 0-2 1 1 0 0 1 0 2zM17 11V7A5 5 0 0 0 7 7v4"/></svg>`
              : `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>`
            }
          </span>
        </div>
      </div>
    `;

    // Copy on click (click the color block)
    swatch.querySelector('.swatch-color').addEventListener('click', () => copyHex(item.hex, swatch));

    // Lock/unlock on clicking the swatch-info area (not the color block)
    swatch.querySelector('.swatch-info').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleLock(i, item.hex);
    });

    paletteContainer.appendChild(swatch);
  });
}

function copyHex(hex, swatchEl) {
  const text = hex.replace('#', '').toUpperCase();
  navigator.clipboard.writeText(text).then(() => {
    swatchEl.classList.add('copied');
    setTimeout(() => swatchEl.classList.remove('copied'), 800);
    showToast(`Copied ${text}`);
  }).catch(() => {
    // fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    swatchEl.classList.add('copied');
    setTimeout(() => swatchEl.classList.remove('copied'), 800);
    showToast(`Copied ${text}`);
  });
}

function toggleLock(i, hex) {
  if (lockedColors[i] !== undefined) {
    delete lockedColors[i];
  } else {
    lockedColors[i] = hex;
  }
  render();
}

let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1600);
}

/* ── Input Handling ──────────────────────────────────────── */

function updateFromHex(hex) {
  if (!isValidHex(hex)) return;
  currentHex = hex.toUpperCase();
  colorPreview.style.background = '#' + currentHex;
  colorPicker.value = '#' + currentHex;
  lockedColors = {}; // reset locks when color changes
  render();
}

hexInput.addEventListener('input', () => {
  const val = hexInput.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
  hexInput.value = val;
  colorPreview.style.background = isValidHex(val) ? '#' + val : '';
  if (isValidHex(val)) {
    currentHex = val.toUpperCase();
    colorPicker.value = '#' + currentHex;
    lockedColors = {};
    render();
  }
});

hexInput.addEventListener('paste', (e) => {
  e.preventDefault();
  let pasted = (e.clipboardData || window.clipboardData).getData('text');
  pasted = pasted.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
  hexInput.value = pasted;
  hexInput.dispatchEvent(new Event('input'));
});

// Color picker
pickerBtn.addEventListener('click', () => colorPicker.click());

colorPicker.addEventListener('input', () => {
  const hex = colorPicker.value.replace('#', '');
  hexInput.value = hex.toUpperCase();
  updateFromHex(hex);
});

// Mode tabs
modeTabs.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    modeTabs.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentMode = tab.dataset.mode;
    lockedColors = {};
    render();
  });
});

// Regenerate unlocked
regenBtn.addEventListener('click', () => {
  // Re-derive base from the locked + current
  // Shift hue slightly for variety
  const { h, s, l } = rgbToHsl(hexToRgb(currentHex));
  const newH = (h + (Math.random() * 20 - 10) + 360) % 360;
  const newS = Math.max(20, Math.min(95, s + (Math.random() * 10 - 5)));
  currentHex = hslToRgb(newH, newS, l).r.toString(16).padStart(2,'0').toUpperCase()
             + hslToRgb(newH, newS, l).g.toString(16).padStart(2,'0').toUpperCase()
             + hslToRgb(newH, newS, l).b.toString(16).padStart(2,'0').toUpperCase();

  // Actually just re-render without clearing locked, using current hex
  // (rebuild unlocked swatches by slightly varying their hue)
  render();
  // update input to reflect new base if no locked
  hexInput.value = currentHex;
  colorPreview.style.background = '#' + currentHex;
  colorPicker.value = '#' + currentHex;
});

/* ── Init ────────────────────────────────────────────────── */

hexInput.value = 'E06C75';
colorPreview.style.background = '#E06C75';
colorPicker.value = '#E06C75';
render();

// Focus input on load
hexInput.focus();
hexInput.setSelectionRange(hexInput.value.length, hexInput.value.length);
