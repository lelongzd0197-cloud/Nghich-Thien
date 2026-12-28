import fs from 'fs';
import zlib from 'zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const body = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function renderIcon(size, maskable = false) {
  const buf = Buffer.alloc(size * size * 4);
  const setPx = (x, y, r, g, b, a = 255) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || iy < 0 || ix >= size || iy >= size) return;
    const idx = (iy * size + ix) * 4;
    buf[idx] = r;
    buf[idx + 1] = g;
    buf[idx + 2] = b;
    buf[idx + 3] = a;
  };

  // Background gradient (#0b1210 -> #162621)
  for (let y = 0; y < size; y++) {
    const t = y / size;
    const r = Math.round(11 + t * 11);
    const g = Math.round(18 + t * 20);
    const b = Math.round(16 + t * 17);
    for (let x = 0; x < size; x++) {
      setPx(x, y, r, g, b, 255);
    }
  }

  const cx = size / 2;
  const cy = size / 2;
  const scale = maskable ? 0.68 : 0.84;
  const outerR = (size * scale) / 2;
  const innerR = outerR * 0.82;
  const borderW = Math.max(2, size * 0.028);

  // Border frame for standard icon
  if (!maskable) {
    const pad = Math.round(size * 0.045);
    const fw = Math.max(2, Math.round(size * 0.015));
    for (let y = pad; y < size - pad; y++) {
      for (let x = pad; x < size - pad; x++) {
        const edge =
          x < pad + fw || x >= size - pad - fw || y < pad + fw || y >= size - pad - fw;
        if (edge) setPx(x, y, 229, 193, 106, 255);
      }
    }
  }

  // Golden circle + Jade inner ring + Taiji Yin-Yang + Jade Sword emblem
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);

      if (Math.abs(dist - outerR) <= borderW) {
        setPx(x, y, 245, 211, 118, 255); // Gold outer ring
        continue;
      }
      if (Math.abs(dist - innerR) <= borderW * 0.55) {
        setPx(x, y, 107, 224, 194, 230); // Jade inner ring
        continue;
      }
      if (dist <= innerR * 0.72) {
        const rTaiji = innerR * 0.72;
        const dTop = Math.hypot(dx, dy + rTaiji / 2);
        const dBot = Math.hypot(dx, dy - rTaiji / 2);
        const isTopDot = dTop <= rTaiji * 0.16;
        const isBotDot = dBot <= rTaiji * 0.16;

        let isLight = dx >= 0;
        if (dTop <= rTaiji / 2) isLight = true;
        if (dBot <= rTaiji / 2) isLight = false;
        if (isTopDot) isLight = false;
        if (isBotDot) isLight = true;

        if (isLight) {
          setPx(x, y, 242, 232, 204, 255);
        } else {
          setPx(x, y, 22, 34, 32, 255);
        }
      }
    }
  }

  // Vertical Jade Sword slicing cleanly through the center crest
  const bladeW = Math.max(4, Math.round(size * 0.045 * scale));
  const swordTop = Math.round(cy - outerR * 0.96);
  const swordBot = Math.round(cy + outerR * 0.96);
  const guardY = Math.round(cy + outerR * 0.44);
  for (let y = swordTop; y <= swordBot; y++) {
    const isTip = y < swordTop + bladeW * 1.4;
    const halfW = isTip
      ? Math.max(1, Math.round(((y - swordTop) / (bladeW * 1.4)) * (bladeW / 2)))
      : Math.floor(bladeW / 2);
    for (let x = Math.round(cx) - halfW - 1; x <= Math.round(cx) + halfW + 1; x++) {
      if (y < guardY) {
        const isCore = Math.abs(x - cx) <= Math.max(1, halfW * 0.45);
        setPx(x, y, isCore ? 232 : 107, isCore ? 255 : 224, isCore ? 249 : 194, 255);
      } else if (y <= guardY + Math.max(3, Math.round(size * 0.03))) {
        // Handled by crossguard below
      } else {
        setPx(x, y, 181, 52, 37, 255);
      }
    }
  }
  const guardHalf = Math.round(outerR * 0.24);
  const guardH = Math.max(4, Math.round(size * 0.032));
  for (let y = guardY; y < guardY + guardH; y++) {
    for (let x = Math.round(cx) - guardHalf; x <= Math.round(cx) + guardHalf; x++) {
      setPx(x, y, 253, 224, 71, 255);
    }
  }

  return encodePng(size, size, buf);
}

fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/pwa-192x192.png', renderIcon(192, false));
fs.writeFileSync('public/pwa-512x512.png', renderIcon(512, false));
fs.writeFileSync('public/pwa-maskable-512x512.png', renderIcon(512, true));
fs.writeFileSync('public/apple-touch-icon.png', renderIcon(180, false));
console.log('Generated PWA PNG icons in public/');
