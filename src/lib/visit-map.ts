import visits from '../data/visits.json';
import admin1Data from '../data/admin1-cn-us.json';
import { feature } from 'topojson-client';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import isoCountries from 'i18n-iso-countries';
import zhLocale from 'i18n-iso-countries/langs/zh.json';
import worldData from 'world-atlas/countries-110m.json';

export const W = 960;
export const H = 500;

type CountryHit = { code: string; visitors: number; views: number };
type RegionHit = { country: string; name: string; views: number };
type RangeStats = { visitors: number; views: number; countries: CountryHit[]; regions?: RegionHit[] };

const CN_PARTS = new Set(['HK', 'MO', 'TW']);

const adminEnNames: Record<string, string> = {
  北京: 'Beijing', 天津: 'Tianjin', 河北: 'Hebei', 山西: 'Shanxi', 内蒙古: 'Inner Mongolia',
  辽宁: 'Liaoning', 吉林: 'Jilin', 黑龙江: 'Heilongjiang', 上海: 'Shanghai', 江苏: 'Jiangsu',
  浙江: 'Zhejiang', 安徽: 'Anhui', 福建: 'Fujian', 江西: 'Jiangxi', 山东: 'Shandong',
  河南: 'Henan', 湖北: 'Hubei', 湖南: 'Hunan', 广东: 'Guangdong', 广西: 'Guangxi',
  海南: 'Hainan', 重庆: 'Chongqing', 四川: 'Sichuan', 贵州: 'Guizhou', 云南: 'Yunnan',
  西藏: 'Tibet', 陕西: 'Shaanxi', 甘肃: 'Gansu', 青海: 'Qinghai', 宁夏: 'Ningxia',
  新疆: 'Xinjiang', 台湾: 'Taiwan', 香港: 'Hong Kong', 澳门: 'Macau',
  阿拉巴马州: 'Alabama', 阿拉斯加州: 'Alaska', 亚利桑那州: 'Arizona', 科罗拉多州: 'Colorado',
  佛罗里达州: 'Florida', 佐治亚州: 'Georgia', 印第安纳州: 'Indiana', 堪萨斯州: 'Kansas',
  缅因州: 'Maine', 马萨诸塞州: 'Massachusetts', 明尼苏达州: 'Minnesota', 新泽西州: 'New Jersey',
  北卡罗来纳州: 'North Carolina', 北达科他州: 'North Dakota', 俄克拉何马州: 'Oklahoma',
  宾夕法尼亚州: 'Pennsylvania', 南达科他州: 'South Dakota', 得克萨斯州: 'Texas',
  怀俄明州: 'Wyoming', 康涅狄格州: 'Connecticut', 密苏里州: 'Missouri', 西弗吉尼亚州: 'West Virginia',
  伊利诺伊州: 'Illinois', 新墨西哥州: 'New Mexico', 阿肯色州: 'Arkansas', 加利福尼亚州: 'California',
  特拉华州: 'Delaware', 哥伦比亚特区: 'District of Columbia', 夏威夷州: 'Hawaii', 艾奥瓦州: 'Iowa',
  肯塔基州: 'Kentucky', 马里兰州: 'Maryland', 密歇根州: 'Michigan', 密西西比州: 'Mississippi',
  蒙大拿州: 'Montana', 新罕布什尔州: 'New Hampshire', 纽约州: 'New York', 俄亥俄州: 'Ohio',
  俄勒冈州: 'Oregon', 田纳西州: 'Tennessee', 犹他州: 'Utah', 弗吉尼亚州: 'Virginia',
  华盛顿州: 'Washington', 威斯康星州: 'Wisconsin', 美属萨摩亚: 'American Samoa', 关岛: 'Guam',
  北马里亚纳群岛: 'Northern Mariana Islands', 内布拉斯加州: 'Nebraska', 南卡罗来纳州: 'South Carolina',
  波多黎各: 'Puerto Rico', 美属维尔京群岛: 'U.S. Virgin Islands', 爱达荷州: 'Idaho',
  内华达州: 'Nevada', 佛蒙特州: 'Vermont', 路易斯安那州: 'Louisiana', 罗得岛州: 'Rhode Island',
};

const regionAliases: Record<string, string> = {
  'nei mongol': '内蒙古', xizang: '西藏', tibet: '西藏',
  'ningxia hui': '宁夏', 'xinjiang uygur': '新疆', 'guangxi zhuang': '广西',
  macao: '澳门', macau: '澳门', 'hong kong': '香港', 'hong kong sar': '香港',
};

isoCountries.registerLocale(zhLocale as Parameters<typeof isoCountries.registerLocale>[0]);

const normName = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
const shrink = (d: string) => d.replace(/\d+\.\d+/g, (n) => String(Math.round(Number(n) * 10) / 10));
export const fmtVisit = (n: number) => n.toLocaleString('zh-CN');

export function buildVisitMapData() {
  const all: RangeStats = visits.all ?? { visitors: 0, views: 0, countries: [] };

  const byCountry = new Map<string, CountryHit>();
  for (const c of all.countries) {
    const code = CN_PARTS.has(c.code) ? 'CN' : c.code;
    const prev = byCountry.get(code);
    if (prev) {
      prev.visitors += c.visitors;
      prev.views += c.views;
    } else {
      byCountry.set(code, { ...c, code });
    }
  }
  const countries = [...byCountry.values()];
  const hits = new Map(countries.map((c) => [c.code, c]));
  const hasData = countries.length > 0;
  const maxVisitors = Math.max(1, ...countries.map((c) => c.visitors));

  const projection = geoNaturalEarth1().fitExtent(
    [
      [8, 8],
      [W - 8, H - 8],
    ],
    { type: 'Sphere' },
  );
  const pathOf = geoPath(projection);

  const topo = worldData as unknown as Parameters<typeof feature>[0];
  const world = feature(topo, (topo as any).objects.countries) as unknown as {
    features: Array<{ id?: string | number | null; properties?: { name?: string } }>;
  };

  const shapes = world.features.map((f) => {
    const num = String(f.id ?? '').padStart(3, '0');
    const alpha2 = /^\d{3}$/.test(num) ? isoCountries.numericToAlpha2(num) : undefined;
    const hit = alpha2 ? hits.get(alpha2) ?? null : null;
    const opacity = hit ? 0.1 + 0.82 * (Math.log1p(hit.visitors) / Math.log1p(maxVisitors)) : 0;
    return {
      key: alpha2 ?? `x-${f.id ?? f.properties?.name ?? 'unknown'}`,
      d: shrink(pathOf(f as any) ?? ''),
      name: (alpha2 ? isoCountries.getName(alpha2, 'zh') ?? alpha2 : f.properties?.name) ?? '',
      nameEn: (alpha2 ? isoCountries.getName(alpha2, 'en') ?? alpha2 : f.properties?.name) ?? '',
      hit,
      opacity: Number(opacity.toFixed(2)),
    };
  });
  shapes.sort((a, b) => Number(Boolean(a.hit)) - Number(Boolean(b.hit)));

  const rank = [...countries]
    .sort((a, b) => b.visitors - a.visitors)
    .slice(0, 10)
    .map((c) => ({
      ...c,
      name: isoCountries.getName(c.code, 'zh') ?? c.code,
      nameEn: isoCountries.getName(c.code, 'en') ?? c.code,
    }));
  const listMax = Math.max(1, rank[0]?.visitors ?? 1);
  const updatedText = visits.updated ? String(visits.updated).slice(0, 10) : '';

  const adminTopo = admin1Data as unknown as Parameters<typeof feature>[0];
  const adminFC = feature(adminTopo, (adminTopo as any).objects.admin1) as unknown as {
    features: Array<{ properties: { name: string; country: string }; geometry: any }>;
  };
  const adminAreas = adminFC.features.map((f) => ({
    name: f.properties.name,
    nameEn: adminEnNames[f.properties.name] ?? f.properties.name,
    country: f.properties.country,
    d: shrink(pathOf(f as any) ?? ''),
  }));

  const zhByRegionName = new Map<string, string>();
  for (const [zh, en] of Object.entries(adminEnNames)) zhByRegionName.set(normName(en), zh);
  for (const [en, zh] of Object.entries(regionAliases)) zhByRegionName.set(normName(en), zh);
  const areaByKey = new Map(adminAreas.map((a) => [`${a.country}:${a.name}`, a]));

  const areaHits = new Map<(typeof adminAreas)[number], number>();
  for (const r of all.regions ?? []) {
    const zh = zhByRegionName.get(normName(r.name));
    const country = CN_PARTS.has(r.country) ? 'CN' : r.country;
    const a = zh ? areaByKey.get(`${country}:${zh}`) : undefined;
    if (!a) continue;
    areaHits.set(a, (areaHits.get(a) ?? 0) + r.views);
  }

  const litCountries = new Set([...areaHits.keys()].map((a) => a.country));
  const wholeLit = (code: string) => Boolean(hits.get(code)?.visitors) && !litCountries.has(code);
  const maxAdminHits = Math.max(1, ...areaHits.values());
  const adminOpacity = (h: number) => 0.1 + 0.82 * (Math.log1p(h) / Math.log1p(maxAdminHits));
  const adminList = [...adminAreas].sort((x, y) => Number(areaHits.has(x)) - Number(areaHits.has(y)));

  const ariaSummary = hasData
    ? `访客星图：累计 ${fmtVisit(all.views)} 次到访，来自 ${countries.length} 个国家和地区` +
      (areaHits.size ? `，${areaHits.size} 个省州亮起` : '')
    : '访客星图：访问统计尚未接入';
  const ariaSummaryEn = hasData
    ? `Visitor star map: ${fmtVisit(all.views)} visits from ${countries.length} countries and regions` +
      (areaHits.size ? `, ${areaHits.size} provinces or states lit` : '')
    : 'Visitor star map: statistics not connected yet';

  return {
    all,
    countries,
    hasData,
    rank,
    listMax,
    updatedText,
    shapes,
    adminList,
    litCountries,
    areaHits,
    wholeLit,
    adminOpacity,
    ariaSummary,
    ariaSummaryEn,
  };
}
