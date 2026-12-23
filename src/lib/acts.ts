// The wait, one act per step. Each plays once on the dealt cards and leaves the table as
// it found it. Wait steps may move for up to 2.4 seconds (docs/DESIGN.md, Motion).
const EASE = 'cubic-bezier(.16,1,.3,1)';
const NS = 'http://www.w3.org/2000/svg';
export type Act = 'deal' | 'spirits' | 'ripple' | 'frequency' | 'hands' | 'splines' | 'texting' | 'peek';
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const columnsOf = (spread: HTMLElement) => getComputedStyle(spread).gridTemplateColumns.split(' ').length;

interface P { x: number; y: number; h: number }
const hop = (c: HTMLElement | undefined, frames: Keyframe[], o: KeyframeAnimationOptions = {}) => c?.animate?.(frames, { duration: 320, easing: EASE, ...o });

// A smooth curve through the points (Catmull-Rom, drawn as Beziers).
const curve = (pts: P[]) => pts.reduce((d, p, i) => {
  if (!i) return `M${p.x} ${p.y}`;
  const a = pts[i - 2] || pts[i - 1], b = pts[i - 1], e = pts[i + 1] || p;
  return `${d}C${b.x + (p.x - a.x) / 6} ${b.y + (p.y - a.y) / 6} ${p.x - (e.x - b.x) / 6} ${p.y - (e.y - b.y) / 6} ${p.x} ${p.y}`;
}, '');

function net(spread: HTMLElement) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'net'); svg.setAttribute('aria-hidden', 'true');
  spread.append(svg);
  return {
    path(d: string, cls: string, delay: number) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d); p.setAttribute('class', cls); p.setAttribute('pathLength', '1');
      p.style.animationDelay = `${delay}ms`; svg.append(p);
    },
    dot(p: P) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', String(p.x)); c.setAttribute('cy', String(p.y)); c.setAttribute('r', '7'); svg.append(c);
    },
    async clear() { svg.style.opacity = '0'; await wait(320); svg.remove(); },
  };
}

export async function play(act: Act, spread: HTMLElement) {
  const C = [...spread.querySelectorAll<HTMLElement>('.card')];
  const n = C.length, k = columnsOf(spread);
  const at: P[] = C.map((c) => ({ x: c.offsetLeft + c.offsetWidth / 2, y: c.offsetTop + c.offsetHeight / 2, h: c.offsetHeight }));
  switch (act) {
    case 'deal': return wait(n * 70 + 1500); // the dealing itself is CSS
    case 'spirits': {
      const groups = (n < 4 ? [[0, 1, 2]] : [[1, k + 2, 3], [3 * k - 3, 2 * k - 2, 3 * k - 1], [k, 2 * k + 1, k + 2], [k - 3, 2 * k - 2, k - 1]])
        .filter((g) => g.every((i) => i < n));
      const s = net(spread);
      groups.forEach((g, j) => {
        s.path(`M${g.map((i) => `${at[i].x} ${at[i].y}`).join('L')}`, 'signal', j * 350);
        g.forEach((i, m) => { s.dot(at[i]); hop(C[i], [{ translate: '0 0' }, { translate: '0 -10px' }, { translate: '0 0' }], { duration: 600, delay: j * 350 + m * 200 }); });
      });
      await wait(3000); return s.clear();
    }
    case 'ripple':
      C.forEach((c, i) => hop(c, [{ translate: '0 0' }, { translate: '0 -16px' }, { translate: '0 0' }], { duration: 520, delay: i * 60 }));
      return wait(n * 60 + 1500);
    case 'frequency':
      C.forEach((c, i) => {
        const y = Math.round(Math.sin((i % k) * 1.35 + Math.floor(i / k) * 0.9) * 22);
        hop(c, [{ translate: '0 0' }, { translate: `0 ${y}px`, offset: 0.25 }, { translate: `0 ${-y}px`, offset: 0.55 }, { translate: `0 ${Math.round(y / 2)}px`, offset: 0.8 }, { translate: '0 0' }], { duration: 2400, easing: 'ease-in-out' });
      });
      return wait(3000);
    case 'hands': {
      const two = [C[k + k / 2 - 1], C[k + k / 2]];
      two.forEach((c, i) => {
        if (!c) return;
        const s = i ? -1 : 1, lean = { translate: `${s * 9}px -10px`, rotate: `${s * 9}deg` };
        c.style.zIndex = '3';
        hop(c, [{ translate: '0 0', rotate: '0deg' }, { ...lean, offset: 0.25 }, { ...lean, offset: 0.75 }, { translate: '0 0', rotate: '0deg' }], { duration: 2000, easing: 'ease-in-out' });
      });
      await wait(2600); two.forEach((c) => { if (c) c.style.zIndex = ''; }); return;
    }
    case 'splines': {
      const s = net(spread);
      const bend = (b: P, i: number, down: boolean): P => ({ ...b, x: b.x + (down ? (i % 2 ? -1 : 1) * b.h * 0.16 : 0), y: b.y + (down ? 0 : (i % 2 ? -1 : 1) * b.h * 0.28) });
      for (let c = 0; c < k; c++) {
        const pts = at.filter((_, i) => i % k === c).map((b, i) => bend(b, i + c, true));
        if (pts.length > 1) s.path(curve(pts), 'blue', 640 + c * 70);
      }
      for (let y = 0; y * k < n; y++) s.path(curve(at.slice(y * k, (y + 1) * k).map((b, i) => bend(b, i + y, false))), 'signal', y * 240);
      await wait(3600); return s.clear();
    }
    case 'texting': {
      const from = n < 10 ? 0 : k + 1;
      for (let t = 0; t < 2; t++) [0, 1, 2].forEach((i) => hop(C[from + i], [{ translate: '0 0' }, { translate: '0 -22px' }, { translate: '0 0' }], { duration: 480, delay: t * 900 + i * 150 }));
      return wait(2700);
    }
    case 'peek': {
      const half = 'rotateY(125deg) translateY(-8px)';
      hop(C[Math.min(n - 1, 18)], [{ transform: 'rotateY(180deg)' }, { transform: half, offset: 0.3 }, { transform: half, offset: 0.75 }, { transform: 'rotateY(180deg)' }], { duration: 1700, easing: 'linear' });
      return wait(2500);
    }
  }
}
