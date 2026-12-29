// 生成知识点结构化数据（knowledge.json）与全局搜索索引（search-index.json）
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const text = readFileSync(join(root, '巫', '知识点.txt'), 'utf8').replace(/\r\n/g, '\n');
const lines = text.split('\n');
const outData = join(root, 'src', 'data');

// 英文侧数据（TypeScript 模块，Node 22.18+/24 默认 type-strip，可直接 import）
const { knowledgeEn } = await import(pathToFileURL(join(root, 'src', 'data', 'knowledge.en.ts')).href);
const { essaysEn } = await import(pathToFileURL(join(root, 'src', 'data', 'xianwen.en.ts')).href);

const nums = { 一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,十一:11,十二:12,十三:13,十四:14,十五:15,十六:16,十七:17,十八:18,十九:19,二十:20,二十一:21,二十二:22,二十三:23,二十四:24,二十五:25,二十六:26,二十七:27,二十八:28,二十九:29,三十:30,三十一:31,三十二:32,三十三:33,三十四:34,三十五:35,三十六:36,三十七:37,三十八:38,三十九:39,四十:40,四十一:41,四十二:42,四十三:43,四十四:44,四十五:45,四十六:46,四十七:47,四十八:48,四十九:49,五十:50,五十一:51,五十二:52,五十三:53,五十四:54,五十五:55,五十六:56,五十七:57,五十八:58,五十九:59,六十:60 };

const headRe = /^([一二三四五六七八九十百]+|\d{1,2})[：:、](.+)$/;
const markerRe = /^#?人道(传承人|传人)?好友内容#?$/;
const norm = (s) => s.replace(/[#？?！!，。、：:；;""''（）()「」『』\s]/g, '');
const cleanTitle = (s) => s.replace(/^#+/, '').replace(/#+$/, '').replace(/\s+$/, '').trim();

function lev(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[m][n];
}
const commonPrefixLen = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; };

// ---------- 目录块（阿拉伯或中文数字的连续行） ----------
const runs = [];
let run = null;
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].trim().match(headRe);
  if (m && m[2].trim().length < 60) {
    const num = /^\d+$/.test(m[1]) ? parseInt(m[1], 10) : nums[m[1]];
    if (!run) run = { entries: [] };
    run.entries.push({ line: i, num, title: cleanTitle(m[2]) });
  } else if (run) { runs.push(run); run = null; }
}
if (run) runs.push(run);
runs.sort((a, b) => b.entries.length - a.entries.length);
const tocA = runs[0], tocB = runs[1];
const tocAmap = Object.fromEntries(tocA.entries.map(e => [e.num, e.title]));
const tocBmap = Object.fromEntries(tocB.entries.map(e => [e.num, e.title]));

const prefaceStart = lines.findIndex(l => l.includes('个人前言'));
const prefaceLines = [];
for (let i = prefaceStart + 1; i < tocA.entries[0].line; i++) {
  const t = lines[i].trim();
  if (t) prefaceLines.push(t.replace(/^\d+[：:]\s*/, ''));
}
const jinggaoIdx = lines.findIndex((l, idx) => idx > tocB.entries[0].line && l.includes('敬告：本脉上古祝法来历'));
const noticeLines = [];
for (let i = jinggaoIdx; i < lines.length && i < jinggaoIdx + 8; i++) {
  const t = lines[i].trim();
  if (!t) continue;
  if (/^[一二三四五六七八九十百]+[：:]/.test(t) && i > jinggaoIdx) break;
  noticeLines.push(t.replace(/^敬告：/, ''));
}

const partAStart = lines.findIndex(l => /^一：什么是修炼？/.test(l.trim()));
const partBStart = lines.findIndex(l => /^一：什么是祝法？/.test(l.trim()));
if (partAStart < 0 || partBStart < 0) throw new Error('无法定位内容分区');
const partA = lines.slice(partAStart, tocB.entries[0].line);
const partB = lines.slice(partBStart);

// ---------- 顶层判断 ----------
function makeTopJudge(tocMap) {
  return (n, title) => {
    const t = tocMap[n];
    if (!t) return false;
    const a = norm(title), b = norm(t);
    return a === b || lev(a, b) <= 3 || commonPrefixLen(a, b) >= 6;
  };
}
const isQ = (s) => /[？?]$/.test(s) || /^(为什么|怎么|可以|有没有|是不是|要不要|如何|能不能|为何)/.test(s);

function parsePart(region, tocMap) {
  const items = [];
  const isTop = makeTopJudge(tocMap);
  let cur = null;
  let lastTop = 0;
  let prevQuestion = false;
  let first = true;
  const flush = () => {
    if (!cur) return;
    const paras = cur.content.map(p => p.trim()).filter(Boolean);
    if (paras.length) items.push({ ...cur, content: paras, excerpt: paras[0].slice(0, 110) });
    cur = null;
  };
  for (const line of region) {
    const t = line.trim();
    if (!t) { if (cur) cur.content.push(''); continue; }
    if (markerRe.test(t)) continue;
    const hm = t.match(headRe);
    if (hm) {
      const num = /^\d+$/.test(hm[1]) ? parseInt(hm[1], 10) : nums[hm[1]];
      const title = cleanTitle(hm[2]);
      const tocHit = isTop(num, title);
      const seqHit = num === lastTop + 1;
      const top = first || tocHit || (seqHit && prevQuestion);
      if (top) {
        flush();
        cur = { num: String(hm[1]), n: num, title, content: [] };
        lastTop = num;
        prevQuestion = isQ(title);
        first = false;
      } else {
        if (cur) cur.content.push('【' + title + '】');
        else { cur = { num: String(hm[1]), n: num, title, content: [] }; lastTop = num; prevQuestion = isQ(title); first = false; }
      }
      continue;
    }
    if (cur) cur.content.push(t);
  }
  flush();
  return items;
}

const itemsA = parsePart(partA, tocAmap);
const itemsB = parsePart(partB, tocBmap);

// ---------- 分类 ----------
const CATS = [
  { id: 'jichu', name: '修炼基础' },
  { id: 'shicheng', name: '师承与传承' },
  { id: 'xiuxing', name: '修行与境界' },
  { id: 'zhufa-yangsheng', name: '祝法与养生' },
  { id: 'zongjiao', name: '宗教与神道' },
];
function categorize(t) {
  if (/祝法|祝由|缘法|养生|辟谷|艾灸|拔罐|吃什么|禁色|断情禁欲|马阴藏相|补药|素食/.test(t)) return 'zhufa-yangsheng';
  if (/传承|师父|老师|师传|师寻|收费|拜师|明师|考核|收徒|门户|忽悠|劝人|教什么/.test(t)) return 'shicheng';
  if (/神通|功能|气功|治病|炼形|飞升|维度|先天|胎息|道心|功感|神识|天眼|内景|幻境|修证|外丹|地仙|玄关|经脉|丹田|周天|杂念|聪明|脾气|火候|体系|次第|导引|古法|丹道|比喻|元神|识神|精气神|暗物质|声波|科学|长生|境界|反应|意识|修丹|心性/.test(t)) return 'xiuxing';
  if (/神|佛|宗教|膜拜|功德|福报|放生|行善|鲁班|鬼神|迷信|因果|业力|爱狗|顶礼|崇拜/.test(t)) return 'zongjiao';
  return 'jichu';
}

const allItems = [];
for (const it of itemsA) allItems.push({ id: 'a-' + it.n, part: '修炼基础认知', num: it.num, title: it.title, category: categorize(it.title), content: it.content, excerpt: it.excerpt });
for (const it of itemsB) allItems.push({ id: 'b-' + it.n, part: '祝法与修行', num: it.num, title: it.title, category: categorize(it.title), content: it.content, excerpt: it.excerpt });

const faqPatterns = ['什么是修炼', '修炼求什么', '为什么求道那么困难', '没有传承', '人的命是不是注定', '修炼就是修心', '如何防止忽悠', '佛道兼修', '什么是祝法', '天赋', '辟谷', '修行与神通', '求神拜佛', '完整传承', '修行吃什么'];
const faqIds = [];
for (const pat of faqPatterns) {
  const hit = allItems.find(it => !faqIds.includes(it.id) && it.title.includes(pat));
  if (hit) faqIds.push(hit.id);
}

const knowledge = { notice: noticeLines.join('\n'), preface: prefaceLines, categories: CATS, faqIds, items: allItems };
writeFileSync(join(outData, 'knowledge.json'), JSON.stringify(knowledge, null, 2), 'utf8');

const index = [];
// 英文检索字段：与页面同规则按数组下标对齐（中文源存在重复 id）；缺失回落中文
if (knowledgeEn.items.length !== allItems.length) {
  console.warn('[gen-knowledge] knowledge.en.ts 条目数不匹配: ' + knowledgeEn.items.length + ' vs ' + allItems.length);
}
for (let i = 0; i < allItems.length; i++) {
  const it = allItems[i];
  const en = knowledgeEn.items[i];
  index.push({
    type: 'knowledge', id: it.id, title: it.title, snippet: it.excerpt,
    category: CATS.find(c => c.id === it.category)?.name || '',
    titleEn: en?.title || '', snippetEn: en?.excerpt || '',
    categoryEn: knowledgeEn.categories[it.category] || '',
    url: '/changshi#k-' + it.id,
  });
}
// 秘闻十一篇的英文标题/摘要：巫-en/*.md 按 slug 对应
const enDir = join(root, '巫-en');
const articleEnBySlug = {};
if (existsSync(enDir)) {
  for (const f of readdirSync(enDir).filter(f => f.endsWith('.md')).sort()) {
    const md = readFileSync(join(enDir, f), 'utf8');
    const fm = md.match(/^---\n([\s\S]*?)\n---/);
    if (!fm) continue;
    const get = (k) => { const m = fm[1].match(new RegExp('^' + k + ':\\s*(.+)$', 'm')); return m ? m[1].trim() : ''; };
    const slug = get('slug');
    if (slug) articleEnBySlug[slug] = { title: get('title'), summary: get('summary').replace(/^["']|["']$/g, '') };
  }
}
for (const f of readdirSync(join(root, '巫')).filter(f => f.endsWith('.md')).sort()) {
  const md = readFileSync(join(root, '巫', f), 'utf8');
  const fm = md.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) continue;
  const get = (k) => { const m = fm[1].match(new RegExp('^' + k + ':\s*(.+)$', 'm')); return m ? m[1].trim() : ''; };
  const slug = get('slug');
  if (!slug) continue;
  const en = articleEnBySlug[slug];
  index.push({
    type: 'article', id: slug, title: '《' + (get('title') || f) + '》', snippet: get('summary'), category: '神机秘闻',
    titleEn: en ? '《' + en.title + '》' : '', snippetEn: en ? en.summary : '', categoryEn: 'Shenji Miwen',
    url: '/miwen/' + slug,
  });
}
// ---------- 法门与闲文的独立篇章 ----------
// 这些页面正文直接写在 .astro 里，没有 frontmatter 可读，故在此登记条目，
// 让顶栏的全局搜索也能搜到它们。
const PAGES = [
  {
    id: 'famen-tixi',
    title: '《古往今来的体系》',
    snippet: '修炼分炼神、炼形、培养道心三大方面；法门有存思、存神、精思、导引、服食、祝音、内丹、采炁等；依得炁来源又分内求与外求，依力量归属再分自力与它力。',
    category: '法门',
    url: '/famen/tixi',
  },
  {
    id: 'shendao-famen',
    title: '《神道法》',
    snippet: '神道分自力与它力：祖先神道与三不朽、祖师神道，封神法香火神道，传教积功受封神官，附庸神明祖师壮大种子。香火有毒，断绝道途。',
    category: '法门 · 神道法',
    url: '/shendao/jieshao',
  },
  {
    id: 'tongshen-famen',
    title: '《通神》',
    snippet: '通神即与神相通，一门古老秘技：神有所择，人有所学；神明有等级、血脉有亲疏；四途分流——通神者、侍神者、神使、密修者。',
    category: '法门 · 通神',
    url: '/tongshen/jieshao',
  },
  {
    id: 'zhuyanshu-yuanwen',
    title: '《驻颜术》',
    snippet: '古往今来，多少人追求容颜不老？却苦求无果？——驻颜术原文与作用五项。',
    category: '法门 · 驻颜术',
    url: '/zhuyanshu/jieshao',
  },
  {
    id: 'yangsheng-yishen',
    title: '《养生表 · 益肾》',
    snippet: '止遗 5k、还阳 5k、肾养阳 6800元：调理遗精、疏通下肢经络调补肾阳、滋阴养阳健腰益肾。',
    category: '法门 · 养生',
    url: '/aozhan/jieshao#yishen',
  },
  {
    id: 'yangsheng-daoyin',
    title: '《养生表 · 导引桩功》',
    snippet: '秘传八段锦、秘传五禽戏、秘传五段锦、延年六式、十经引、养气桩、保元桩。',
    category: '法门 · 养生',
    url: '/aozhan/jieshao#daoyin',
  },
  {
    id: 'yangsheng-yitai',
    title: '《养生表 · 仪态》',
    snippet: '滋阴驻颜 2w、美体塑形术 36800元（含头颈、胸背、腰胯、腰腹、肩臂、腿足、整体与瘦身分部价格）。',
    category: '法门 · 养生',
    url: '/aozhan/jieshao#yitai',
  },
  {
    id: 'yangsheng-zonghe',
    title: '《养生表 · 综合调理》',
    snippet: '情志调理、体弱、三高、温肠、痔疮调理、风寒调理、颈部调养、腰部调养、膝腿调养、肩臂调养。',
    category: '法门 · 养生',
    url: '/aozhan/jieshao#zonghe',
  },
  {
    id: 'yangsheng-shoujue',
    title: '《养生表 · 手诀》',
    snippet: '采药诀、定丹诀、养脏诀、肺气诀、坎离诀、肩颈诀、降火诀、秘子午诀、平衡诀、升降诀、任脉诀、督脉诀、龙虎诀。',
    category: '法门 · 养生',
    url: '/aozhan/jieshao#shoujue',
  },
  {
    id: 'xianwen-why-not-known',
    title: '《为什么修炼这种事情，自古以来普罗大众绝大部分不知道？》',
    snippet: '阶级、变故、限制、古来有成者——四重门槛叠在一起，便足够抹杀九成七的求道之人。',
    category: '闲文',
    url: '/xianwen/why-not-known',
  },
  {
    id: 'xianwen-seeking-the-way',
    title: '《论人求道杂谈》',
    snippet: '求道之难，不在虔诚与资质，而在「是人家挑人」。隐与秘、师与徒、考核与人心，一篇说尽。',
    category: '闲文',
    url: '/xianwen/seeking-the-way',
  },
  {
    id: 'xianwen-daily-nourishing',
    title: '《日常养生修炼功法（问答）》',
    snippet: '广播体操、八部金刚功、八段锦、五禽戏——大众最常见的基础养生功法，就在眼前。',
    category: '闲文',
    url: '/xianwen/daily-nourishing',
  },
  {
    id: 'xianwen-what-is-cultivation',
    title: '《何为修炼？它们的目的是什么？》',
    snippet: '修巫、修真、修仙、修佛，最终目的都是长生；打坐六问，与「没有传承别自己瞎折腾」。',
    category: '闲文',
    url: '/xianwen/what-is-cultivation',
  },
  {
    id: 'xianwen-what-master-teaches',
    title: '《修炼之中师父、老师教什么？》',
    snippet: '师父与老师之别；真法、火候、心性、经验四教；明师难得，明师难得，明师难得。',
    category: '闲文',
    url: '/xianwen/what-master-teaches',
  },
  {
    id: 'xianwen-questions-not-asked',
    title: '《道友基本有哪些不问？》',
    snippet: '不问寿、不问师、不问修为——不查户口，是礼貌，也是分寸。',
    category: '闲文',
    url: '/xianwen/questions-not-asked',
  },
  {
    id: 'xianwen-why-sect-exclusivity',
    title: '《为什么要有门户之见？》',
    snippet: '各家有各家的体系与言语，门户之见既是自家的安全保证，也是对别人的安全保证。',
    category: '闲文',
    url: '/xianwen/why-sect-exclusivity',
  },
  {
    id: 'xianwen-persuade-or-not',
    title: '《要不要劝人修炼？》',
    snippet: '用不着、没必要——不向往的人劝之无益，机缘与考核先筛掉了绝大多数人。',
    category: '闲文',
    url: '/xianwen/persuade-or-not',
  },
  {
    id: 'xianwen-ascension-and-dimensions',
    title: '《飞升、高低维等问题》',
    snippet: '这个世界就是最好的；虚幻法界、升维之说与香火之辩，以及「身死道消」的老话。',
    category: '闲文',
    url: '/xianwen/ascension-and-dimensions',
  },
  {
    id: 'xianwen-refining-the-form',
    title: '《炼形概论》',
    snippet: '炼形非炼体：后天炼行与先天炼形之别，返年轻、孩婴、先天之体、人仙之体。',
    category: '闲文',
    url: '/xianwen/refining-the-form',
  },
  {
    id: 'xianwen-refining-the-form-2',
    title: '《练形2》',
    snippet: '收敛、金玉、罡煞、太阴、祝音、存思、导引——炼形诸名相与先后天之别。',
    category: '闲文',
    url: '/xianwen/refining-the-form-2',
  },
  {
    id: 'xianwen-what-cultivators-eat-1',
    title: '《修行吃什么（一）》',
    snippet: '饮食补消耗是一整套体系：服食、阶段、目的，皆非一句吃素或辟谷可以概括。',
    category: '闲文',
    url: '/xianwen/what-cultivators-eat-1',
  },
  {
    id: 'xianwen-what-cultivators-eat-2',
    title: '《修行吃什么（二）》',
    snippet: '练功到一定地步饭量反而增加；吃素吃肉的缘由与练形炼神之别，全凭各自。',
    category: '闲文',
    url: '/xianwen/what-cultivators-eat-2',
  },
  {
    id: 'xianwen-abstain-or-not',
    title: '《修炼之中，用不用禁色？》',
    snippet: '节欲胜于禁欲，禁欲胜于纵欲——纯阳之体、漏丹与「中华憋精」，六条说清。',
    category: '闲文',
    url: '/xianwen/abstain-or-not',
  },
  {
    id: 'xianwen-sword-immortal',
    title: '《剑仙相关浅谈》',
    snippet: '剑仙是笼统的大概念：剑仙法、剑器、剑侠、丹剑四脉，以及四则剑仙杂谈。',
    category: '闲文',
    url: '/xianwen/sword-immortal',
  },
  {
    id: 'xianwen-daoyin-not-heterodox',
    title: '《导引法是旁门左道么？》',
    snippet: '丹道盛行以前，存思、导引、炼气、服气皆为道家正统修法；导引另有专门的入道法。',
    category: '闲文',
    url: '/xianwen/daoyin-not-heterodox',
  },
  {
    id: 'xianwen-cost-of-powers',
    title: '《使用功能的代价后果》',
    snippet: '天生与后得的神通，用过度则虚弱、刺痛乃至寿命锐减——宗门为何要封禁。',
    category: '闲文',
    url: '/xianwen/cost-of-powers',
  },
  {
    id: 'xianwen-cultivation-and-powers',
    title: '《修行与神通》',
    snippet: '神通是长生路上的副产品：自力、外物、鬼神诸途，与「这种东西不要奢望」。',
    category: '闲文',
    url: '/xianwen/cultivation-and-powers',
  },
  {
    id: 'xianwen-decline-of-wu-dao',
    title: '《道家、巫家、修炼为什么衰落了？》',
    snippet: '并非衰落，只是外界不知：巫教变故、道家未断，隐传秘传向来是人家挑人。',
    category: '闲文',
    url: '/xianwen/decline-of-wu-dao',
  },
  {
    id: 'xianwen-free-teaching-refused',
    title: '《可以免费教我修道么？我真的一心向道，求求你了！！！》',
    snippet: '孔子收腊肉、五斗米教收五斗米——自古真想学东西，要钱也要态度，我不欠你什么。',
    category: '闲文',
    url: '/xianwen/free-teaching-refused',
  },
  {
    id: 'xianwen-when-success',
    title: '《好好修炼，什么时候能够成仙？》',
    snippet: '修炼没有包票：也许几月起色，也许一辈子养生长乐，也许一辈子都不会成功。',
    category: '闲文',
    url: '/xianwen/when-success',
  },
  {
    id: 'xianwen-why-so-harsh',
    title: '《群主你为什么说话那么难听？》',
    snippet: '言语是否伤人，取决于听的人的经历；难听与否，本身就是一层筛选。',
    category: '闲文',
    url: '/xianwen/why-so-harsh',
  },
  {
    id: 'xianwen-end-of-dharma',
    title: '《末法时代来了？》',
    snippet: '神佛靠香火而活，香火本质是人的心念；科技与虚拟现实兴起，才是它们着急的缘由。',
    category: '闲文',
    url: '/xianwen/end-of-dharma',
  },
  {
    id: 'xianwen-aimless-musing',
    title: '《无病呻吟》',
    snippet: '得传承数年后的一篇随笔：关于传承、家庭、生死、婚姻与传道，五处透彻。',
    category: '闲文',
    url: '/xianwen/aimless-musing',
  },
  {
    id: 'xianwen-zhu-method-intro',
    title: '《祝法介绍》',
    snippet: '巫，祝也：而祝则祭主，沟通神明、世间。大祝、小祝、丧祝、甸祝、诅祝、司祝、男巫、女巫，兼及祝祷与祝由。',
    category: '闲文',
    url: '/xianwen/zhu-method-intro',
  },
  {
    id: 'xianwen-wu-zhu-lineage',
    title: '《巫祝脉络》',
    snippet: '巫之总体宏观与巫祝之体系：从氏族时代处于权力之巅的巫，到巫道合流，以及祭祀体系与巫医体系两大脉络。',
    category: '闲文',
    url: '/xianwen/wu-zhu-lineage',
  },
  {
    id: 'xianwen-esoteric-transmission',
    title: '《隐秘传承》',
    snippet: '特殊隐秘巫的修炼、巫祝传承与流转总结：祝术与灵魂的秘密如何成为修炼法门，静定、存思、音决与役使鬼神的传承。',
    category: '闲文',
    url: '/xianwen/esoteric-transmission',
  },
];
// 英文侧：法门五个篇章手写；闲文各篇从 xianwen.en.ts 按 slug 取（id 去掉 'xianwen-' 前缀）
const PAGES_EN = {
  'famen-tixi': {
    titleEn: '《The Systems of Past and Present》',
    snippetEn: 'Cultivation divides into refining the spirit, refining the form and nurturing the dao-heart; methods include cunsi, cunshen, jingsi, daoyin, fushi, incantation tones, inner alchemy and qi-gathering; by qi-source, inner-seeking and outer-seeking; by power, self-power and other-power.',
    categoryEn: 'Paths',
  },
  'shendao-famen': {
    titleEn: '《Shendao — the Way of Gods》',
    snippetEn: 'The divine way divides into self-power and other-power: the ancestral divine way and the Three Imperishables, the patriarchal way, the enfeoffing rite of the incense-fire divine way, spreading religion to be enfeoffed a divine official, and vassal gods or patriarchs to swell the seed. Incense-fire is poison — it severs the path.',
    categoryEn: 'Paths · Shendao',
  },
  'tongshen-famen': {
    titleEn: '《Tongshen》',
    snippetEn: 'Tongshen is communication with the gods, an ancient secret art: the gods choose, people learn; gods have ranks, bloodlines have kinship and distance; four paths branch — the communicant, the serving attendant, the divine envoy, the hidden cultivator.',
    categoryEn: 'Paths · Tongshen',
  },
  'zhuyanshu-yuanwen': {
    titleEn: '《Zhuyan — Preserving the Countenance》',
    snippetEn: 'Down the ages, how many have sought a face that never ages, and sought in vain? — The Zhuyan text and its five effects.',
    categoryEn: 'Paths · Zhuyanshu',
  },
  'yangsheng-yishen': {
    titleEn: 'Yangsheng Table — Kidney Care',
    snippetEn: 'Stopping nocturnal emission, restoring yang, and kidney yang nourishment — prices and indications.',
    categoryEn: 'Paths · Nourishing Life',
  },
  'yangsheng-daoyin': {
    titleEn: 'Yangsheng Table — Daoyin & Standing',
    snippetEn: 'Secret Baduanjin, secret Wuqinxi, secret Wuduanjin, six longevity forms, ten-meridian guidance, qi-nourishing stance and yuan-preserving stance.',
    categoryEn: 'Paths · Nourishing Life',
  },
  'yangsheng-yitai': {
    titleEn: 'Yangsheng Table — Posture & Form',
    snippetEn: 'Yin-nourishing beauty and body shaping, with partial prices for neck, chest/back, hips, waist, arms, legs and slimming.',
    categoryEn: 'Paths · Nourishing Life',
  },
  'yangsheng-zonghe': {
    titleEn: 'Yangsheng Table — General Conditioning',
    snippetEn: 'Emotional conditioning, physical weakness, three highs, intestinal warming, hemorrhoids, wind-cold, neck, lower back, knees and shoulders.',
    categoryEn: 'Paths · Nourishing Life',
  },
  'yangsheng-shoujue': {
    titleEn: 'Yangsheng Table — Hand Seals',
    snippetEn: 'Thirteen hand seals including Caiyao, Dingdan, Yangzang, Feiqi, Kanli, Jianghuo, Ziwu, Pingheng, Shengjiang, Renmai, Dumai and Longhu.',
    categoryEn: 'Paths · Nourishing Life',
  },
};
const essayEnById = Object.fromEntries(essaysEn.map((e) => [e.id, e]));
for (const p of PAGES) {
  let extra = PAGES_EN[p.id] || {};
  const essay = p.id.startsWith('xianwen-') ? essayEnById[p.id.slice('xianwen-'.length)] : null;
  if (essay) extra = { titleEn: '《' + essay.title + '》', snippetEn: essay.summary, categoryEn: 'Essays' };
  index.push({ type: 'page', ...p, titleEn: '', snippetEn: '', categoryEn: '', ...extra });
}
writeFileSync(join(outData, 'search-index.json'), JSON.stringify(index, null, 2), 'utf8');
// 同步输出压缩版到 public/，供 SearchOverlay 点击搜索时按需 fetch（不再内联进全站 60+ HTML）
const outPublic = join(root, 'public');
writeFileSync(join(outPublic, 'search-index.json'), JSON.stringify(index), 'utf8');
// 同步输出修炼常识问答正文到 public/changshi-answers.json，供 /changshi 展开或搜索时按需加载
const changshiAnswers = allItems.map((it, i) => {
  const en = knowledgeEn.items[i];
  return en ? [it.content, en.content] : [it.content];
});
writeFileSync(join(outPublic, 'changshi-answers.json'), JSON.stringify(changshiAnswers), 'utf8');

console.log('条目: ' + allItems.length + '（基础 ' + itemsA.length + ' + 祝法 ' + itemsB.length + '） FAQ: ' + faqIds.length + ' 索引: ' + index.length);
const counts = {};
for (const it of allItems) counts[it.category] = (counts[it.category] || 0) + 1;
console.log('分类: ' + JSON.stringify(counts));
