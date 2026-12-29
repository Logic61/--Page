import type { APIRoute } from 'astro';
import { buildVisitMapData, W, H } from '../lib/visit-map';

// 访客星图独立静态 SVG（dist/visit-map.svg）
// 构建时静态生成，首页用 <img loading="lazy" decoding="async"> 引用：
// 首页 HTML 直减 ~220 KB 与 260+ SVG DOM 节点，浏览器可缓存且滑到可视区再加载。
export const GET: APIRoute = () => {
  const { shapes, adminList, litCountries, areaHits, wholeLit, adminOpacity } = buildVisitMapData();

  const countryPaths = shapes
    .map((s) => {
      if (!s.d) return '';
      const on = Boolean(s.hit) && !litCountries.has(s.key);
      if (on) {
        const os = Math.min(1, s.opacity + 0.25).toFixed(2);
        return `<path d="${s.d}" fill="rgba(246,217,138,${s.opacity})" stroke="rgba(255,236,180,${os})" stroke-width="0.8"/>`;
      }
      return `<path d="${s.d}"/>`;
    })
    .join('');

  const adminPaths = adminList
    .map((a) => {
      if (!a.d) return '';
      const h = areaHits.get(a) ?? 0;
      if (h > 0) {
        const o = adminOpacity(h);
        const os = Math.min(1, o + 0.25).toFixed(2);
        return `<path d="${a.d}" fill="rgba(246,217,138,${o.toFixed(2)})" stroke="rgba(255,236,180,${os})" stroke-width="0.7"/>`;
      }
      if (wholeLit(a.country)) {
        return `<path d="${a.d}" stroke="rgba(88,60,14,0.55)" stroke-width="0.6"/>`;
      }
      return `<path d="${a.d}"/>`;
    })
    .join('');

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
    `<defs><radialGradient id="vpGlow" cx="50%" cy="46%" r="64%">` +
    `<stop offset="0%" stop-color="#f6d98a" stop-opacity="0.1"/>` +
    `<stop offset="60%" stop-color="#f6d98a" stop-opacity="0.032"/>` +
    `<stop offset="100%" stop-color="#f6d98a" stop-opacity="0"/>` +
    `</radialGradient></defs>` +
    `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#vpGlow)"/>` +
    `<g fill="rgba(246,217,138,0.055)" stroke="rgba(240,213,159,0.14)" stroke-width="0.6">${countryPaths}</g>` +
    `<g fill="none" stroke="rgba(240,213,159,0.13)" stroke-width="0.5">${adminPaths}</g>` +
    `</svg>`;

  return new Response(svg, {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
};
