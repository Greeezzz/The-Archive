export const isLightColor = (hex) => {
  if (!hex) return false;
  const cleanHex = hex.replace('#', '');
  if (cleanHex.length < 6) return true;
  const r = parseInt(cleanHex.slice(0, 2), 16);
  const g = parseInt(cleanHex.slice(2, 4), 16);
  const b = parseInt(cleanHex.slice(4, 6), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 150;
};

const channel = (c) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

const contrast = (a, b) => {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

/**
 * The entry color as a *text* color: some character colors are near-black
 * (#1A1A1A, #2D2C2C), which vanish as small mono labels on the dark panel.
 * Lightens the hue toward white until it clears 4.5:1 on `bg`.
 */
export const readableOn = (hex, bg = '#111316') => {
  if (!hex || !hex.startsWith('#') || hex.length < 4) return '#e9ecef';
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  let [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  if ([r, g, b].some(Number.isNaN)) return '#e9ecef';

  for (let step = 0; step < 20; step += 1) {
    const current = `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;
    if (contrast(current, bg) >= 4.5) return current;
    r += (255 - r) * 0.12;
    g += (255 - g) * 0.12;
    b += (255 - b) * 0.12;
  }
  return '#e9ecef';
};

const toHex = (r, g, b) =>
  `#${[r, g, b].map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')).join('').toUpperCase()}`;

const colorDist = (a, b) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/**
 * Sample up to `count` distinct dominant colors from a loaded same-origin image.
 * Returns uppercase `#RRGGBB` strings, or `[]` if canvas sampling is unavailable.
 */
export const extractPalette = (imgEl, count = 4) => {
  if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return [];
  try {
    const size = 48;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return [];
    ctx.drawImage(imgEl, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    const buckets = new Map();
    const step = 24;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 200) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      // Skip near-pure white / near-pure black background pixels so swatches reflect the art.
      if (r > 244 && g > 244 && b > 244) continue;
      if (r < 14 && g < 14 && b < 14) continue;
      const br = Math.round(r / step) * step;
      const bg = Math.round(g / step) * step;
      const bb = Math.round(b / step) * step;
      const key = `${br},${bg},${bb}`;
      const cur = buckets.get(key) || { count: 0, r: 0, g: 0, b: 0 };
      cur.count += 1;
      cur.r += r;
      cur.g += g;
      cur.b += b;
      buckets.set(key, cur);
    }

    const sorted = [...buckets.values()]
      .map((entry) => ({
        count: entry.count,
        rgb: [entry.r / entry.count, entry.g / entry.count, entry.b / entry.count],
      }))
      .sort((a, b) => b.count - a.count);

    const picked = [];
    for (const candidate of sorted) {
      if (picked.length >= count) break;
      const tooClose = picked.some((p) => colorDist(p.rgb, candidate.rgb) < 46);
      if (!tooClose) picked.push(candidate);
    }

    // Relax distance threshold if the artwork is monochromatic.
    if (picked.length < Math.min(count, sorted.length)) {
      for (const candidate of sorted) {
        if (picked.length >= count) break;
        const hex = toHex(...candidate.rgb);
        if (!picked.some((p) => toHex(...p.rgb) === hex)) picked.push(candidate);
      }
    }

    return picked.map((p) => toHex(...p.rgb));
  } catch {
    return [];
  }
};

