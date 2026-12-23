import { formatDate } from './grid';
import { BAND } from '../components/Band';
import bugSvg from '../../public/wvp-bug.svg?raw';

// Draws the share card in the browser, in two sizes: a post, 1080 by 1350, and a story,
// 1080 by 1920. Always Lab night. Its type is the host page's: --pw-font-label (EMOUJIA),
// --pw-font-display (the lines and the essence), --pw-font-mono (the rest), read from the
// mount. On a story only the band sits in the top 250 pixels and nothing sits in the
// bottom 340, where the phone draws its own controls.
const INK = '#0A0E2A', WHITE = '#FFFFFF', MUTED = '#B4BAD6', BLUE = '#133284', EDGE = '#3D5BB8', SIGNAL = '#FA3A6B';
const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"';
const BUG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(bugSvg)}`;
const W = 1080, L = 72, R = 1008, WIDE = R - L;
const MAX_BYTES = 560 * 1024; // the email route takes a card under 600 KB

export interface Cards { post: string; story: string }
export interface CardFonts { label: string; display: string; mono: string }
export function fontsFrom(el: Element): CardFonts {
  const cs = getComputedStyle(el);
  const read = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
  return {
    label: read('--pw-font-label', '"Shapiro Wide", Arial, sans-serif'),
    display: read('--pw-font-display', '"Shapiro", "Arial Black", Arial, sans-serif'),
    mono: read('--pw-font-mono', '"DM Mono", monospace'),
  };
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, tracking: number, align: 'left' | 'right' = 'left') {
  const chars = [...text];
  const width = chars.reduce((w, c) => w + ctx.measureText(c).width + tracking, -tracking);
  let cx = align === 'right' ? x - width : x;
  for (const c of chars) { ctx.fillText(c, cx, y); cx += ctx.measureText(c).width + tracking; }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = []; let line = '';
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  // No lone word on the last line.
  if (lines.length > 1 && !lines[lines.length - 1].includes(' ')) {
    const prev = lines[lines.length - 2].split(' ');
    if (prev.length > 1) { lines[lines.length - 1] = `${prev.pop()} ${lines[lines.length - 1]}`; lines[lines.length - 2] = prev.join(' '); }
  }
  return lines;
}

// The largest size at which every word fits the space. A long essence gets smaller; it
// never runs off the card and never loses a word.
function fit(ctx: CanvasRenderingContext2D, text: string, family: string, height: number) {
  let size = 116, lines: string[] = [];
  for (; size >= 16; size -= 2) {
    ctx.font = `400 ${size}px ${family}, ${EMOJI}`;
    lines = wrap(ctx, text, WIDE);
    const most = size >= 88 ? 2 : size >= 60 ? 3 : Infinity;
    if (lines.length <= most && lines.length * size * 1.04 <= height && lines.every((l) => ctx.measureText(l).width <= WIDE)) break;
  }
  return { size, lines };
}

export async function renderShareCard(emojis: string[], essence: string, fonts: CardFonts, story: boolean, art = true): Promise<HTMLCanvasElement> {
  // Shapiro ships one weight per face (400) and the site turns synthesis off.
  await Promise.all([`400 26px ${fonts.label}`, `400 60px ${fonts.display}`, `400 22px ${fonts.mono}`].map((f) => document.fonts.load(f).catch(() => null)));
  const H = story ? 1920 : 1350;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'alphabetic';

  const bandH = story ? 250 : 131;
  const band = art ? await loadImage(BAND) : null;
  if (band) ctx.drawImage(band, 0, 0, (860 * bandH) / 104, bandH);
  ctx.fillStyle = EDGE; ctx.fillRect(0, bandH, W, 2);

  let y = bandH + (story ? 76 : 36);
  ctx.fillStyle = WHITE; ctx.font = `400 26px ${fonts.label}`; spaced(ctx, 'EMOUJIA', L, y + 39, 3);
  ctx.fillStyle = MUTED; ctx.font = `400 22px ${fonts.mono}`; spaced(ctx, 'READ BY A MACHINE', R, y + 38, 1, 'right');
  y += story ? 150 : 122;
  ctx.font = `400 46px ${fonts.display}`; ctx.fillText('I let an oracle read my most-used emoji.', L, y, WIDE);

  const few = emojis.length < 4;
  const cardsH = few ? 400 : 480, gap = 16, top = story ? H - 1020 : H - 250 - cardsH;
  const from = y + 26, room = top - 24 - from;
  const { size, lines } = fit(ctx, essence, fonts.display, room);
  const first = from + (room - lines.length * size * 1.04) / 2;
  ctx.fillStyle = WHITE; lines.forEach((l, i) => ctx.fillText(l, L, first + size * 0.82 + i * size * 1.04));

  const card = (e: string, x: number, cy: number, w: number, h: number, s: number) => {
    ctx.fillStyle = BLUE; ctx.fillRect(x, cy, w, h);
    ctx.strokeStyle = EDGE; ctx.lineWidth = 2; ctx.strokeRect(x + 1, cy + 1, w - 2, h - 2);
    // Centred by its measured width, never by textAlign: Safari's "center" pushes a joined
    // emoji (a phoenix, a burning heart, a rainbow flag) to the right, half off its card.
    ctx.font = `${s}px ${EMOJI}`; ctx.fillStyle = WHITE;
    const m = ctx.measureText(e);
    ctx.fillText(e, x + (w - m.width) / 2, cy + h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  };
  if (few) emojis.forEach((e, i) => card(e, L + i * (301 + gap), top, 301, cardsH, 210));
  else {
    const big = 360, w = (WIDE - big - gap * 3) / 3, h = (cardsH - gap * 2) / 3;
    card(emojis[0], L, top, big, cardsH, 270);
    emojis.slice(1, 10).forEach((e, i) => card(e, L + big + gap + (i % 3) * (w + gap), top + Math.floor(i / 3) * (h + gap), w, h, 104));
  }

  y = top + cardsH + 92;
  ctx.fillStyle = WHITE; ctx.font = `400 60px ${fonts.display}`; ctx.fillText('What do yours say?', L, y);
  ctx.fillStyle = SIGNAL; ctx.font = `400 34px ${fonts.mono}`; spaced(ctx, 'EMOUJIA.COM', R, y - 4, 1, 'right');
  y = top + cardsH + 142;
  const bug = art ? await loadImage(BUG) : null;
  if (bug) ctx.drawImage(bug, L, y, 56, 56);
  ctx.fillStyle = WHITE; ctx.font = `400 21px ${fonts.mono}`;
  spaced(ctx, `RECORD · LAB · EMOUJIA · ${formatDate()} · MACHINE UNREVIEWED`, 148, y + 36, 0.6);
  return c;
}

function jpeg(c: HTMLCanvasElement): string {
  let out = '';
  for (const q of [0.9, 0.82, 0.72, 0.6]) { out = c.toDataURL('image/jpeg', q); if (out.length * 0.75 < MAX_BYTES) break; }
  return out;
}

// If the drawings taint the canvas on some browser, draw without them rather than fail.
export async function shareCards(emojis: string[], essence: string, fonts: CardFonts): Promise<Cards | null> {
  for (const art of [true, false]) {
    try {
      return { post: jpeg(await renderShareCard(emojis, essence, fonts, false, art)), story: jpeg(await renderShareCard(emojis, essence, fonts, true, art)) };
    } catch { /* try again without the drawings */ }
  }
  return null;
}
