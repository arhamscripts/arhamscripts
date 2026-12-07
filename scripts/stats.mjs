// Renders 04 / Activity (contribution heatmap, streaks, languages) in the same design system.
// Uses the GraphQL API when GITHUB_TOKEN is set (GitHub Actions); otherwise falls back to
// public endpoints so it can also run locally without credentials. Run: npm run stats
import { Doc, W, write, sectionHead, kpiBand, measure, r, MONTHS } from './lib.mjs';

const USER = process.env.GH_USER || 'arhamscripts';
const TOKEN = process.env.GITHUB_TOKEN;
const NOISE = new Set(['CMake', 'Makefile', 'Batchfile', 'Dockerfile', 'Procfile', 'Jupyter Notebook']);
const FLUTTER_RUNNERS = new Set(['C++', 'C', 'Swift', 'Kotlin', 'Objective-C', 'HTML', 'Java']);
function addLangs(acc, repoLangs) {
  const dart = 'Dart' in repoLangs;
  for (const [k, v] of Object.entries(repoLangs)) {
    if (NOISE.has(k) || (dart && FLUTTER_RUNNERS.has(k))) continue;
    acc[k] = (acc[k] || 0) + v;
  }
}
const UA = { 'User-Agent': 'profile-readme-stats' };
async function get(url, as = 'json') {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}. Set GITHUB_TOKEN to avoid the anonymous rate limit.`);
  return as === 'json' ? res.json() : res.text();
}

async function viaGraphQL() {
  const query = `query($login:String!){user(login:$login){
    contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}
    repositories(ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,first:100){totalCount nodes{stargazerCount
      languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { ...UA, Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: USER } }),
  });
  const { data, errors } = await res.json();
  if (errors || !data?.user) throw new Error(JSON.stringify(errors ?? res.status));
  const LV = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
  const cal = data.user.contributionsCollection.contributionCalendar;
  const days = cal.weeks.flatMap((w) => w.contributionDays.map((x) => ({ date: x.date, count: x.contributionCount, level: LV[x.contributionLevel] })));
  const langs = {};
  let stars = 0;
  for (const n of data.user.repositories.nodes) {
    stars += n.stargazerCount;
    addLangs(langs, Object.fromEntries(n.languages.edges.map((e) => [e.node.name, e.size])));
  }
  return { days, total: cal.totalContributions, repos: data.user.repositories.totalCount, stars, langs };
}

async function viaPublic() {
  const html = await get(`https://github.com/users/${USER}/contributions`, 'text');
  const cells = {};
  for (const m of html.matchAll(/<td[^>]*?data-date="(\d{4}-\d{2}-\d{2})"[^>]*?id="([^"]+)"[^>]*?data-level="(\d)"/g)) cells[m[2]] = { date: m[1], level: +m[3], count: 0 };
  for (const m of html.matchAll(/<tool-tip[^>]*?for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const n = /^(\d[\d,]*) contribution/.exec(m[2].trim());
    if (cells[m[1]] && n) cells[m[1]].count = +n[1].replace(/,/g, '');
  }
  const days = Object.values(cells).sort((a, b) => a.date.localeCompare(b.date));
  if (!days.length) throw new Error('Could not parse contribution calendar');
  const repos = await get(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`);
  const own = repos.filter((x) => !x.fork && !x.private);
  // One request instead of one per repo: weight each repo's primary language by its size.
  // (The Action uses GraphQL with a token and gets exact per-language byte counts.)
  const langs = {};
  for (const repo of own) if (repo.language) addLangs(langs, { [repo.language]: repo.size * 1024 });
  return { days, total: days.reduce((s, x) => s + x.count, 0), repos: own.length, stars: own.reduce((s, x) => s + x.stargazers_count, 0), langs };
}

function streaks(days) {
  let longest = 0, run = 0;
  for (const x of days) { run = x.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  let i = days.length - 1, current = 0;
  if (i >= 0 && days[i].count === 0) i--; // today may simply not have happened yet
  for (; i >= 0 && days[i].count > 0; i--) current++;
  return { current, longest };
}

const data = TOKEN ? await viaGraphQL() : await viaPublic();
const { current, longest } = streaks(data.days);
const stamp = new Date().toISOString().slice(0, 10);
console.log(`days=${data.days.length} total=${data.total} streak=${current}/${longest} repos=${data.repos} langs=${Object.keys(data.langs).length}`);

async function activity(t) {
  const d = new Doc(t, W, 800);
  let y = sectionHead(d, { num: '04', label: 'ACTIVITY', meta: `SYNCED ${stamp}  ·  DAILY`, title: 'Commit history' });

  // ---- heatmap: columns are weeks, starting Sunday
  const days = data.days;
  const first = new Date(days[0].date + 'T00:00:00Z');
  const offset = first.getUTCDay();
  const weeks = Math.ceil((days.length + offset) / 7);
  const gap = 3.5;
  const cell = (W - gap * (weeks - 1)) / weeks;
  const opac = [t.cellEmpty, 0.28, 0.5, 0.74, 1];
  let lastMonth = -1;
  const gridTop = y + 18;
  days.forEach((x, i) => {
    const k = i + offset, col = Math.floor(k / 7), row = k % 7;
    const cx = col * (cell + gap), cy = gridTop + row * (cell + gap);
    const dt = new Date(x.date + 'T00:00:00Z');
    if (row === 0 || i === 0) {
      const m = dt.getUTCMonth();
      if (m !== lastMonth && dt.getUTCDate() <= 7 && col < weeks - 2) {
        d.T(cx, y, MONTHS[m], { f: 'mm400', size: 9, fill: t.mute, ls: 1 });
      }
      lastMonth = dt.getUTCDate() <= 7 ? m : lastMonth;
    }
    const lv = x.level ?? 0;
    d.add(`<rect x="${r(cx)}" y="${r(cy)}" width="${r(cell)}" height="${r(cell)}" rx="2" fill="${lv ? t.accShape : t.fg}" fill-opacity="${opac[lv]}"/>`);
  });
  y = gridTop + 7 * (cell + gap) - gap;

  // legend
  y += 26;
  d.T(0, y, `${data.total.toLocaleString('en-US')} CONTRIBUTIONS IN THE LAST YEAR`, { f: 'mm400', size: 9.5, fill: t.mute, ls: 1 });
  const lw = 5 * 11 + 4 * 4;
  const lx = W - lw - measure('MORE', 'mm400', 9.5, 1) - 10;
  d.T(lx - 10, y, 'LESS', { f: 'mm400', size: 9.5, fill: t.mute, ls: 1, anchor: 'end' });
  opac.forEach((o, i) => d.add(`<rect x="${lx + i * 15}" y="${y - 9}" width="11" height="11" rx="2" fill="${i ? t.accShape : t.fg}" fill-opacity="${o}"/>`));
  d.T(lx + lw + 10, y, 'MORE', { f: 'mm400', size: 9.5, fill: t.mute, ls: 1 });

  // ---- KPI band
  y += 34;
  y = kpiBand(d, y, [
    { value: data.total.toLocaleString('en-US'), label: 'CONTRIBUTIONS|LAST 12 MONTHS' },
    { value: String(data.days.filter((x) => x.count > 0).length), label: 'ACTIVE DAYS|LAST 12 MONTHS' },
    { value: String(longest), suffix: 'd', label: current > 1 ? `LONGEST STREAK|${current}-DAY RUN ONGOING` : 'LONGEST STREAK|LAST 12 MONTHS' },
    { value: String(data.repos), label: 'PUBLIC|REPOSITORIES' },
  ]);

  // ---- languages: one stacked bar in a single-hue ramp
  const entries = Object.entries(data.langs).sort((a, b) => b[1] - a[1]);
  const sum = entries.reduce((s, [, v]) => s + v, 0);
  if (sum > 0) {
    const top = entries.slice(0, 5);
    const rest = entries.slice(5).reduce((s, [, v]) => s + v, 0);
    if (rest > 0) top.push(['Other', rest]);
    y += 34;
    d.hline(0, W, y + 0.5);
    y += 34;
    d.T(0, y, 'LANGUAGES', { f: 'mm500', size: 10, fill: t.fg, ls: 1.2 });
    d.T(W, y, 'BY CODE VOLUME  ·  GENERATED CODE EXCLUDED', { f: 'mm400', size: 9.5, fill: t.mute, ls: 1, anchor: 'end' });
    y += 20;
    const ramp = [1, 0.72, 0.5, 0.34, 0.22, 0.12];
    let x = 0;
    const barGap = 3;
    const usable = W - barGap * (top.length - 1);
    top.forEach(([, v], i) => {
      const w = Math.max(2, (v / sum) * usable);
      d.add(`<rect x="${r(x)}" y="${y}" width="${r(w)}" height="8" rx="1.5" fill="${i < 5 ? t.accShape : t.fg}" fill-opacity="${i < 5 ? ramp[i] : 0.14}"/>`);
      x += w + barGap;
    });
    y += 38;
    let lxp = 0;
    top.forEach(([name, v], i) => {
      const pct = ((v / sum) * 100).toFixed(1) + '%';
      d.add(`<rect x="${r(lxp)}" y="${y - 9}" width="9" height="9" rx="1.5" fill="${i < 5 ? t.accShape : t.fg}" fill-opacity="${i < 5 ? ramp[i] : 0.14}"/>`);
      d.T(lxp + 17, y, name, { f: 'sg500', size: 14 });
      const nw = measure(name, 'sg500', 14);
      d.T(lxp + 17 + nw + 8, y, pct, { f: 'mm400', size: 9.5, fill: t.mute, ls: 0.5 });
      lxp += 17 + nw + 8 + measure(pct, 'mm400', 9.5, 0.5) + 28;
    });
    y += 6;
  }
  d.h = Math.ceil(y + 4);
  return d;
}

await write('activity', activity, '04 Activity', `${data.total} contributions in the last year, current streak ${current} days, longest streak ${longest} days, ${data.repos} public repositories. Top languages: ${Object.entries(data.langs).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k]) => k).join(', ')}.`);
