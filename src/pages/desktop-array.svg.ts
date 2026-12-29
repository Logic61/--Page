import type { APIRoute } from 'astro';
import { ringUses } from '../components/ritual/ritual.js';

// 九星芒阵桌面端独立静态资源（dist/desktop-array.svg）
// 首页仅在桌面端（>=769px 且非 is-mobile）fetch 并注入 #desktopArrayHost，
// 让移动端首页 HTML 彻底甩掉 184 KB（2292 个 SVG <use> 节点）与 17 张雷纹图请求。
export const GET: APIRoute = () => {
  const n2 = (v: number) => Math.round(v * 10) / 10;
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const TAU = Math.PI * 2;

  const LEI = Array.from({ length: 17 }, (_, i) => `lei-${i + 1}`);
  const leiRing = (r: number, n: number, s: number, offset: number) =>
    ringUses(
      LEI.map((id) => ({ id, scale: s })),
      r,
      n,
      { offset, scaleCycle: [1] },
    );

  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const starPolylines = (n: number, k: number, R: number, rotDeg = 0) => {
    const rot = (rotDeg * Math.PI) / 180;
    const g = gcd(n, k);
    const polys: Array<Array<[number, number]>> = [];
    for (let s = 0; s < g; s++) {
      const pts: Array<[number, number]> = [];
      let idx = s;
      for (let j = 0; j <= n / g; j++) {
        const a = rot + (idx * TAU) / n;
        pts.push([Math.cos(a) * R, Math.sin(a) * R]);
        idx = (idx + k) % n;
      }
      polys.push(pts);
    }
    return polys;
  };

  const beadsAlong = (pts: Array<[number, number]>, spacing: number, sc: number, rotDeg = 0) => {
    const out: string[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI + rotDeg;
      const n = Math.max(1, Math.round(len / spacing));
      for (let j = 0; j <= n; j++) {
        const t = j / n;
        out.push(
          `<use href="#lei-2" transform="translate(${n2(x1 + dx * t)} ${n2(y1 + dy * t)}) rotate(${n2(ang)}) scale(${n2(sc)})"/>`,
        );
      }
    }
    return out;
  };
  const beadStroke = (polys: Array<Array<[number, number]>>, spacing: number, sc: number, rotDeg = 0) =>
    polys.flatMap((p) => beadsAlong(p, spacing, sc, rotDeg)).join('');

  const petalPath = (aDeg: number, r1: number, r2: number, halfDeg: number) => {
    const a = (aDeg * Math.PI) / 180;
    const h = (halfDeg * Math.PI) / 180;
    const p = (r: number, ang: number) => `${n2(Math.cos(ang) * r)} ${n2(Math.sin(ang) * r)}`;
    return `M ${p(r1, a - h)} Q ${p(r2, a - h / 2)} ${p(r2, a)} Q ${p(r2, a + h / 2)} ${p(r1, a + h)} Q ${p((r1 + r2) / 2, a)} ${p(r1, a - h)} Z`;
  };

  const ring950 = `<circle class="a-ring" r="950"/><circle class="a-ring a-thin" r="912"/>`;
  const nonagramWeb =
    beadStroke(starPolylines(9, 2, 884, 0), 30, 0.32) +
    beadStroke(starPolylines(9, 4, 884, 20), 30, 0.32) +
    beadStroke(starPolylines(9, 3, 862, 10), 30, 0.26);
  const nodes9 = Array.from({ length: 9 }, (_, i) => {
    const a = (i * TAU) / 9;
    return `<g transform="translate(${n2(Math.cos(a) * 884)} ${n2(Math.sin(a) * 884)})"><circle class="a-node" r="11"/><circle class="a-node-ring" r="19"/></g>`;
  }).join('');

  const lei0 = leiRing(976, 68, 0.72, 0.5);
  const lei1 = leiRing(848, 51, 0.64, 0.5);
  const lei2 = leiRing(745, 51, 0.6, 0.5);
  const lei3 = leiRing(642, 34, 0.54, 0.5);
  const lei4 = leiRing(562, 34, 0.46, 0.5);
  const lei5 = leiRing(392, 34, 0.4, 0.5);

  const trackFor = (r: number) =>
    `<circle class="a-track a-ring a-thin" r="${n2(r - 25)}"/><circle class="a-track a-ring a-thin" r="${n2(r + 25)}"/>`;
  const track0 = trackFor(976);
  const track1 = trackFor(848);
  const track2 = trackFor(745);
  const track3 = trackFor(642);
  const track4 = trackFor(562);
  const track5 = trackFor(392);

  const lotus9 = Array.from({ length: 9 }, (_, i) => `<path class="a-poly" d="${petalPath(i * 40 + 20, 596, 700, 15)}"/>`).join('');
  const lotusInner9 = Array.from({ length: 9 }, (_, i) => `<path class="a-poly a-faint" d="${petalPath(i * 40, 468, 540, 13)}"/>`).join('');
  const nonagramInner = beadStroke(starPolylines(9, 6, 442, 0), 22, 0.22);
  const ring430 = `<circle class="a-ring a-thin" r="414"/>`;
  const beads54 = ringUses([{ id: 'bead-border' }], 356, 54, { scaleCycle: [1] });
  const ring300 = beadStroke(starPolylines(60, 1, 300, 0), 26, 0.2);

  const corePoly =
    beadStroke(starPolylines(9, 1, 236, 0), 18, 0.22) +
    beadStroke(starPolylines(9, 1, 236, 20), 18, 0.22);
  const core = `<g class="a-taiji"><use href="#taiji" transform="scale(1.15)"/></g><image class="a-wu-img" href="${base}/祝字-gold.png" x="-70" y="-70" width="140" height="140" preserveAspectRatio="xMidYMid meet"/>`;

  const leiDefs = Array.from(
    { length: 17 },
    (_, i) =>
      `<image id="lei-${i + 1}" href="${base}/leiwen/${i + 1}-gold.png" x="-50" y="-50" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>`,
  ).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="array-bg" viewBox="0 0 2000 2000" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><g id="taiji" stroke="currentColor" fill="none" stroke-width="2.8"><circle r="100"/><path d="M0 -100 A50 50 0 0 1 0 0 A50 50 0 0 0 0 100"/><circle cx="0" cy="-50" r="12" fill="currentColor" stroke="none"/><circle cx="0" cy="50" r="12" fill="currentColor" stroke="none"/></g>${leiDefs}</defs><g transform="translate(1000 1000)"><g class="array-body"><g class="a-rotate-cw"><g class="a-dim"><g>${ring950}</g><g>${nonagramWeb}</g><g>${nodes9}</g></g><circle class="a-sheen" r="932"/></g><g class="a-rotate-ccw"><g class="a-dim"><g>${lotus9}</g></g><circle class="a-sheen2" r="668"/></g><g class="a-rotate-cw"><g class="a-dim"><g>${lotusInner9}</g><g>${nonagramInner}</g><g>${ring430}</g><g>${beads54}</g><g>${ring300}</g></g></g><g class="a-rotate-cw"><g class="a-track">${track0}</g></g><g class="a-rotate-ccw"><g class="a-track">${track1}</g></g><g class="a-rotate-cw"><g class="a-track">${track2}</g></g><g class="a-rotate-ccw"><g class="a-track">${track3}</g></g><g class="a-rotate-cw"><g class="a-track">${track4}</g></g><g class="a-rotate-ccw"><g class="a-track">${track5}</g></g><g class="a-dim">${corePoly}</g><g class="a-bright">${core}</g></g><g class="a-rotate-cw"><g class="a-bright a-rune">${lei0}</g></g><g class="a-rotate-ccw"><g class="a-bright a-rune">${lei1}</g></g><g class="a-rotate-cw"><g class="a-bright a-rune">${lei2}</g></g><g class="a-rotate-ccw"><g class="a-bright a-rune">${lei3}</g></g><g class="a-rotate-cw"><g class="a-bright a-rune">${lei4}</g></g><g class="a-rotate-ccw"><g class="a-bright a-rune">${lei5}</g></g></g></svg>`;

  return new Response(svg, {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
};
