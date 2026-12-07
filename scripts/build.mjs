// Renders every static section of the profile README into assets/ (light) and assets/dark/.
// Content is sourced from the master career profile. Run: npm run build
import { Doc, W, write, sectionHead, kpiBand, measure, r, MONTHS } from './lib.mjs';

const NOW = new Date();

// =================================================================== hero
async function hero(t) {
  const H = 396;
  const d = new Doc(t, W, H);

  // status row
  d.add(`<circle class="ring" cx="4" cy="22" r="3.5" fill="${t.accShape}"/><circle cx="4" cy="22" r="3.5" fill="${t.accShape}"/>`);
  d.T(18, 26, 'KARACHI, PK  ·  UTC+05:00', { f: 'mm400', size: 11, fill: t.mute, ls: 1.2 });
  d.T(W, 26, 'FULL-STACK  /  AI  /  SECOPS  /  IT', { f: 'mm400', size: 11, fill: t.mute, ls: 1.2, anchor: 'end' });
  d.hline(0, W, 48.5);
  d.cross(0.5, 48.5); d.cross(W - 0.5, 48.5);

  // name + caret
  const NAME = 'Arham Mustafa';
  d.T(-4, 146, NAME, { f: 'sg700', size: 84, ls: -3.4 });
  const nw = measure(NAME, 'sg700', 84, -3.4);
  d.add(`<rect class="blink" x="${r(nw + 6)}" y="86" width="13" height="60" fill="${t.accShape}"/>`);

  // positioning line
  d.para(0, 196, 'Full-stack and AI engineer. I build multi-tenant SaaS, internal tools and LLM agents, then run them in production.', {
    f: 'sg400', size: 21, fill: t.sub, maxW: 592, lh: 31, ls: -0.2,
  });

  // spec sheet (right)
  const sx = 648;
  d.vline(sx - 28.5, 72, 260);
  const spec = [
    ['NOW', 'IT Officer, Teakwood Global'],
    ['BEFORE', 'Full-stack dev, EWA'],
    ['STUDY', 'BS Computer Science, SMIU'],
    ['FOCUS', 'Agents, RAG, internal tools'],
  ];
  spec.forEach(([k, v], i) => {
    const y = 96 + i * 44;
    d.T(sx, y, k, { f: 'mm400', size: 9.5, fill: t.mute, ls: 1.2 });
    d.T(sx, y + 19, v, { f: 'sg500', size: 14.5, fill: t.fg, ls: -0.1 });
  });

  kpiBand(d, 284, [
    { value: '$4K', suffix: '+', label: 'SAVED A YEAR BY|REPLACING FRESHDESK' },
    { value: '300', suffix: '+', label: 'EMPLOYEES ON THE|SYSTEMS I ADMINISTER' },
    { value: '4', suffix: '', label: 'INTERNAL APPS|SHIPPED IN ONE MONTH' },
    { value: '50', suffix: '+', label: 'CUSTOM PATCHES ON|FRAPPE HELPDESK' },
  ]);
  d.cross(0.5, 284.5); d.cross(W - 0.5, 284.5);
  return d;
}

// =================================================================== buttons
function button(label, primary) {
  return async (t) => {
    const size = 11, ls = 1.4, padX = 18, H = 40;
    const tw = measure(label, 'mm500', size, ls);
    const Wb = Math.ceil(padX + tw + 12 + 9 + padX);
    const d = new Doc(t, Wb, H);
    if (primary) d.add(`<rect width="${Wb}" height="${H}" rx="4" fill="${t.primary}"/>`);
    else d.box(0, 0, Wb, H, { rx: 4, fillOp: 0, strokeOp: t.lineOp * 2.4 });
    const fg = primary ? t.onPrimary : t.fg;
    d.T(padX, 24.5, label, { f: 'mm500', size, fill: fg, ls });
    const ax = padX + tw + 10, ay = 15;
    d.add(`<path d="M${r(ax)} ${ay + 9}L${r(ax + 9)} ${ay}M${r(ax + 2)} ${ay}H${r(ax + 9)}V${ay + 7}" stroke="${primary ? t.primaryArrow : t.acc}" stroke-width="1.5" stroke-linecap="square"/>`);
    return d;
  };
}

// =================================================================== 01 profile
async function profile(t) {
  const d = new Doc(t, W, 440);
  let y = sectionHead(d, { num: '01', label: 'PROFILE', meta: 'FOUR DOMAINS, ONE STACK', title: 'I build the software a business runs on.' });
  y += d.para(0, y + 4, 'IT Officer at Teakwood Global, where I run Microsoft 365 and Entra ID for 300+ people across three regions and build the tools they work in. Before that, two years as a full-stack developer at EWA shipping multi-tenant SaaS. Computer Science at SMIU, graduating 2028.', {
    f: 'sg400', size: 17, fill: t.sub, maxW: 760, lh: 28,
  });
  y += 40;
  const caps = [
    ['FULL-STACK', 'Next.js, TypeScript and PostgreSQL. Multi-tenant SaaS with RBAC, queued background jobs and S3-style storage.'],
    ['AI ENGINEERING', 'LangGraph supervisors and tool-calling agents. RAG over pgvector and ChromaDB, served through FastAPI.'],
    ['SECURITY OPS', 'Wazuh SIEM homelab. Alert triage, log correlation and MITRE ATT&CK mapping, written up end to end.'],
    ['IT SYSTEMS', 'Microsoft 365, Entra ID, SharePoint and Graph for 300+ users, plus a 20 to 30 ticket daily queue.'],
  ];
  const gap = 28, cw = (W - gap * 3) / 4;
  let maxH = 0;
  caps.forEach(([k, v], i) => {
    const x = i * (cw + gap);
    d.hline(x, x + cw, y + 0.5);
    d.add(`<rect x="${r(x)}" y="${y - 0.5}" width="16" height="2" fill="${t.accShape}"/>`);
    d.T(x, y + 30, `0${i + 1}`, { f: 'mm400', size: 10, fill: t.acc, ls: 1 });
    d.T(x + 28, y + 30, k, { f: 'mm500', size: 10, fill: t.fg, ls: 1.1 });
    maxH = Math.max(maxH, d.para(x, y + 58, v, { f: 'sg400', size: 14.5, fill: t.sub, maxW: cw, lh: 23 }));
  });
  d.h = Math.ceil(y + 58 + maxH);
  return d;
}

// =================================================================== 02 work
const FEATURED = [
  {
    name: 'MarkitBox', tag: 'SOLO  ·  EWA',
    desc: 'Omnichannel customer-ops platform. WhatsApp, Instagram, Messenger and Gmail in one inbox, with CRM funnels, rule automations and deterministic RAG over pgvector.',
    stack: 'NEXT.JS 16 / PGVECTOR / INNGEST / REDIS / R2',
  },
  {
    name: 'Teakwood IT Helpdesk', tag: 'LIVE  ·  TEAKWOOD',
    desc: 'Replaced Freshdesk and saves $4,000+ a year. Frappe Helpdesk reshaped for a single organization, with 50+ custom patches and Microsoft 365-only sign-in.',
    stack: 'FRAPPE V15 / PYTHON / MARIADB / REDIS / VUE 3',
  },
  {
    name: 'Obsidian', tag: 'SOLO  ·  EWA',
    desc: 'Multi-tenant SaaS for automated Binance Futures trading. Every user runs isolated under their own API keys, with a live WebSocket dashboard and crypto billing.',
    stack: 'PYTHON 3.12 / ASYNCIO / FASTAPI / NEXT.JS 16',
  },
  {
    name: 'Multi-agent support backend', tag: 'PERSONAL',
    desc: 'A LangGraph supervisor routes menu, complaint and info questions to specialist agents, each with tool calling, ChromaDB retrieval and SQLite memory.',
    stack: 'LANGGRAPH / LANGCHAIN / CHROMADB / FASTAPI',
  },
];
const ALSO = [
  ['Expense Hub', 'Claims and approvals across regions, each with its own currency', 'TEAKWOOD'],
  ['Proposal Builder', 'Two proposal tools merged into one app on Docker, Caddy and AWS', 'TEAKWOOD'],
  ['Storage Dashboard', 'SharePoint usage from Microsoft Graph, daily snapshots and alerts', 'TEAKWOOD'],
  ['BookMyVenue', 'Multi-role venue booking with complex workflows, bookmyvenue.pk', 'TEAM  ·  EWA'],
  ['ValueAdvisor', 'Business valuation platform, valueadvisor.ai', 'TEAM  ·  EWA'],
  ['SOC Homelab', 'Wazuh on Windows and Linux endpoints, ATT&CK-mapped triage', 'PERSONAL'],
  ['Binary RE', 'Recovered a hidden password from a stripped C binary with REA', 'PERSONAL'],
];

async function work(t) {
  const d = new Doc(t, W, 1000);
  let y = sectionHead(d, { num: '02', label: 'SELECTED WORK', meta: '11 BUILDS  ·  7 SOLO', title: 'Selected work' });
  y += 4;
  const gap = 16, cw = (W - gap) / 2, pad = 26, inner = cw - pad * 2;
  const descLines = FEATURED.map((p) => d.wrap(p.desc, 'sg400', 14.5, inner).length);
  const maxLines = Math.max(...descLines);
  const ch = 96 + maxLines * 23 + 62;
  FEATURED.forEach((p, i) => {
    const x = (i % 2) * (cw + gap);
    const cy = y + Math.floor(i / 2) * (ch + gap);
    d.box(x, cy, cw, ch, { rx: 8 });
    d.add(`<circle cx="${r(x + pad + 3)}" cy="${cy + 29}" r="3" fill="${t.accShape}"/>`);
    d.T(x + pad + 14, cy + 33, p.tag, { f: 'mm400', size: 10, fill: t.acc, ls: 1.1 });
    d.T(x + cw - pad, cy + 33, `0${i + 1}`, { f: 'mm400', size: 10, fill: t.mute, ls: 1, anchor: 'end' });
    d.T(x + pad - 1, cy + 74, p.name, { f: 'sg600', size: 22, ls: -0.5 });
    d.para(x + pad, cy + 104, p.desc, { f: 'sg400', size: 14.5, fill: t.sub, maxW: inner, lh: 23 });
    d.hline(x + pad, x + cw - pad, cy + ch - 46.5, { op: t.lineOp * 0.8 });
    d.T(x + pad, cy + ch - 21, p.stack, { f: 'mm400', size: 9.5, fill: t.mute, ls: 0.6 });
  });
  y += ch * 2 + gap + 56;

  d.T(0, y, 'ALSO SHIPPED', { f: 'mm500', size: 10, fill: t.fg, ls: 1.2 });
  y += 18;
  const rowH = 46;
  ALSO.forEach(([n, desc, ctx], i) => {
    const ry = y + i * rowH;
    d.hline(0, W, ry + 0.5);
    d.T(0, ry + 29, n, { f: 'sg500', size: 15, ls: -0.1 });
    d.T(196, ry + 29, desc, { f: 'sg400', size: 14.5, fill: t.sub });
    d.T(W, ry + 28, ctx, { f: 'mm400', size: 9.5, fill: t.mute, ls: 1, anchor: 'end' });
  });
  y += ALSO.length * rowH;
  d.hline(0, W, y + 0.5);
  d.h = Math.ceil(y + 2);
  return d;
}

// =================================================================== 03 system design
async function system(t) {
  const d = new Doc(t, W, 600);
  let y = sectionHead(d, { num: '03', label: 'SYSTEM DESIGN', meta: 'MARKITBOX  ·  MESSAGE PATH', title: 'How a message moves through MarkitBox' });
  y += d.para(0, y + 4, 'Every channel lands in one tenant-scoped workspace. Work is queued, locked and fanned out to automations, retrieval and the sales pipeline.', {
    f: 'sg400', size: 17, fill: t.sub, maxW: 720, lh: 28,
  });
  y += 44;

  // lane labels
  const cols = { ch: [0, 150], app: [206, 182], q: [444, 196], out: [688, 192] };
  const labels = [['CHANNELS', cols.ch[0]], ['APP', cols.app[0]], ['QUEUE', cols.q[0]], ['WORKERS', cols.out[0]]];
  labels.forEach(([l, x]) => d.T(x, y, l, { f: 'mm400', size: 9.5, fill: t.mute, ls: 1.2 }));
  y += 22;

  const top = y, span = 4 * 44 + 3 * 14; // 218
  const midY = top + span / 2;
  const paths = [];

  // channels
  ['WhatsApp', 'Instagram DM', 'Messenger', 'Gmail'].forEach((c, i) => {
    const cy = top + i * 58;
    d.box(cols.ch[0], cy, cols.ch[1], 44, { rx: 6 });
    d.add(`<circle cx="${cols.ch[0] + 18}" cy="${cy + 22}" r="2.5" fill="${t.fg}" fill-opacity=".35"/>`);
    d.T(cols.ch[0] + 30, cy + 27, c, { f: 'sg500', size: 14 });
    const x1 = cols.ch[0] + cols.ch[1], y1 = cy + 22, x2 = cols.app[0], y2 = midY;
    paths.push({ d: `M${x1} ${y1}C${x1 + 34} ${y1} ${x2 - 34} ${y2} ${x2} ${y2}`, dur: 2.6, begin: i * 0.65 });
  });

  const node = (x, w, yy, h, title, sub, accent) => {
    d.box(x, yy, w, h, accent ? { rx: 6, stroke: t.accShape, strokeOp: 0.85, fill: t.accShape, fillOp: 0.06 } : { rx: 6 });
    d.T(x + 18, yy + h / 2 - 2, title, { f: 'sg600', size: 15, ls: -0.2 });
    d.T(x + 18, yy + h / 2 + 18, sub, { f: 'mm400', size: 9, fill: accent ? t.acc : t.mute, ls: 0.9 });
  };
  node(cols.app[0], cols.app[1], midY - 50, 100, 'Unified inbox', 'NEXT.JS 16  ·  RSC');
  node(cols.q[0], cols.q[1], midY - 50, 100, 'Job queue', 'INNGEST  ·  REDIS LOCKS', true);
  paths.push({ d: `M${cols.app[0] + cols.app[1]} ${midY}H${cols.q[0]}`, dur: 1.3, begin: 0.3 });
  paths.push({ d: `M${cols.app[0] + cols.app[1]} ${midY}H${cols.q[0]}`, dur: 1.3, begin: 0.95 });

  const outs = [['Rule automations', 'EVENT-DRIVEN'], ['Knowledge retrieval', 'RAG  ·  PGVECTOR'], ['Sales funnels', 'CRM PIPELINES']];
  const oh = 62, og = (span - oh * 3) / 2;
  outs.forEach(([a, b], i) => {
    const oy = top + i * (oh + og);
    node(cols.out[0], cols.out[1], oy, oh, a, b);
    const x1 = cols.q[0] + cols.q[1], x2 = cols.out[0], y2 = oy + oh / 2;
    paths.push({ d: `M${x1} ${midY}C${x1 + 32} ${midY} ${x2 - 32} ${y2} ${x2} ${y2}`, dur: 1.8, begin: 0.4 + i * 0.6 });
  });

  // connectors + packets
  paths.forEach((p, i) => {
    d.add(`<path id="p${i}" d="${p.d}" stroke="${t.fg}" stroke-opacity="${t.lineOp * 2.2}" stroke-width="1"/>`);
  });
  paths.forEach((p, i) => {
    d.add(`<g class="pkt" opacity="0"><set attributeName="opacity" to="1" begin="0s" fill="freeze"/><circle r="6" fill="${t.accShape}" fill-opacity=".18"><animateMotion dur="${p.dur}s" begin="-${p.begin}s" repeatCount="indefinite"><mpath href="#p${i}"/></animateMotion></circle>` +
      `<circle r="2.6" fill="${t.accShape}"><animateMotion dur="${p.dur}s" begin="-${p.begin}s" repeatCount="indefinite"><mpath href="#p${i}"/></animateMotion></circle></g>`);
  });

  // state layer
  const busY = top + span + 40;
  d.hline(cols.app[0], W, busY + 0.5, { dash: '2 4', op: t.lineOp * 2.4 });
  [[cols.app[0] + cols.app[1] / 2, midY + 50], [cols.q[0] + cols.q[1] / 2, midY + 50], [cols.out[0] + cols.out[1] / 2, top + span]].forEach(([x, y0]) => {
    d.vline(x + 0.5, y0, busY, { dash: '2 4', op: t.lineOp * 2.4 });
    d.add(`<circle cx="${r(x + 0.5)}" cy="${busY + 0.5}" r="2.5" fill="${t.fg}" fill-opacity=".45"/>`);
  });
  const sy = busY + 28;
  d.T(0, sy + 34, 'STATE + AUTH', { f: 'mm400', size: 9.5, fill: t.mute, ls: 1.2 });
  node(cols.app[0], cols.app[1], sy, 62, 'Better Auth', 'TENANTS  ·  SUPERADMIN');
  node(cols.q[0], cols.q[1], sy, 62, 'PostgreSQL', 'PGVECTOR  ·  DRIZZLE');
  node(cols.out[0], cols.out[1], sy, 62, 'Cloudflare R2', 'PRESIGNED URLS');
  d.h = sy + 62 + 2;
  return d;
}

// =================================================================== 05 trajectory
const ym = (y, m) => y * 12 + (m - 1);
async function timeline(t) {
  const d = new Doc(t, W, 600);
  let y = sectionHead(d, { num: '05', label: 'TRAJECTORY', meta: 'JUN 2023 → NOW', title: 'Trajectory' });
  y += 12;
  const now = ym(NOW.getFullYear(), NOW.getMonth() + 1);
  const start = ym(2023, 1), end = ym(2028, 7);
  const LX = 128; // lane label column
  const X = (m) => LX + ((m - start) / (end - start)) * (W - LX);

  // year axis
  for (let yr = 2023; yr <= 2028; yr++) {
    const x = X(ym(yr, 1));
    d.T(x, y, String(yr), { f: 'mm400', size: 10, fill: t.mute, ls: 1 });
  }
  y += 14;
  const laneTop = y;
  const lanes = [
    { label: 'WORK', items: [
      { a: ym(2023, 6), b: ym(2024, 2), title: 'WordPress Developer', meta: 'EWA  ·  JUN 23 – FEB 24' },
      { a: ym(2024, 10), b: ym(2026, 10), title: 'Full Stack Developer', meta: 'EWA  ·  OCT 24 – OCT 26' },
      { a: ym(2026, 10), b: now, title: 'IT Officer, Teakwood Global', meta: 'OCT 26 – PRESENT', live: true },
    ] },
    { label: 'EDUCATION', items: [
      { a: ym(2024, 2), b: ym(2028, 2), title: 'BS Computer Science, SMIU', meta: 'FEB 24 – FEB 28  ·  CGPA 3.4', until: now },
    ] },
    { label: 'COMMUNITY', items: [
      { a: ym(2024, 9), b: ym(2026, 8), title: 'Core Team, GDG On Campus SMIU', meta: 'SEP 24 – AUG 26  ·  300+ STUDENTS' },
    ] },
  ];
  const LH = 92;
  // vertical year gridlines
  for (let yr = 2023; yr <= 2028; yr++) d.vline(X(ym(yr, 1)) + 0.5, laneTop, laneTop + lanes.length * LH, { op: t.lineOp * 0.6 });

  lanes.forEach((lane, li) => {
    const ly = laneTop + li * LH;
    d.hline(0, W, ly + 0.5);
    d.T(0, ly + 50, lane.label, { f: 'mm500', size: 10, fill: t.fg, ls: 1.2 });
    lane.items.forEach((it) => {
      const x1 = X(it.a), x2 = X(it.b), by = ly + 44;
      if (it.until != null) {
        const xm = X(it.until);
        d.add(`<rect x="${r(x1)}" y="${by}" width="${r(xm - x1)}" height="4" fill="${t.fg}" fill-opacity=".55"/>`);
        d.hline(xm, x2, by + 2, { dash: '3 3', op: 0.45, stroke: t.fg, w: 1.5 });
        d.add(`<rect x="${r(x2 - 1)}" y="${by - 4}" width="1.5" height="12" fill="${t.fg}" fill-opacity=".45"/>`);
      } else {
        d.add(`<rect x="${r(x1)}" y="${by}" width="${r(Math.max(4, x2 - x1))}" height="4" fill="${it.live ? t.accShape : t.fg}" fill-opacity="${it.live ? 1 : 0.55}"/>`);
      }
      if (it.live) {
        d.add(`<circle class="ring" cx="${r(x2)}" cy="${by + 2}" r="4" fill="${t.accShape}"/><circle cx="${r(x2)}" cy="${by + 2}" r="4" fill="${t.accShape}"/>`);
      }
      d.T(x1, by - 14, it.title, { f: 'sg600', size: 14.5, fill: it.live ? t.fg : t.fg, ls: -0.15 });
      d.T(x1, by + 28, it.meta, { f: 'mm400', size: 9, fill: it.live ? t.acc : t.mute, ls: 0.9 });
    });
  });
  const bottom = laneTop + lanes.length * LH;
  d.hline(0, W, bottom + 0.5);
  // now marker
  const xn = X(now);
  d.vline(xn + 0.5, laneTop, bottom + 8, { stroke: t.accShape, op: 0.7, dash: '2 3' });
  d.add(`<rect x="${r(xn - 22)}" y="${bottom + 8}" width="45" height="18" rx="3" fill="${t.accShape}" fill-opacity=".12"/>`);
  d.T(xn + 0.5, bottom + 21, 'NOW', { f: 'mm500', size: 9, fill: t.acc, ls: 1.2, anchor: 'middle' });
  d.h = bottom + 30;
  return d;
}

// =================================================================== 06 toolchain
const STACK = [
  ['LANGUAGES', ['*TypeScript', '*Python', 'JavaScript', 'SQL', 'Java', 'C', 'C++', 'Bash', 'PowerShell']],
  ['FRONTEND', ['*Next.js', 'React', '*Tailwind CSS', 'shadcn/ui', 'Vue 3', 'Flutter', 'WordPress']],
  ['BACKEND', ['Node.js', 'Express', '*FastAPI', 'Pydantic', 'WebSockets', 'Frappe', 'REST']],
  ['DATA', ['*PostgreSQL', '*Drizzle ORM', 'pgvector', 'Redis', 'MariaDB', 'MySQL', 'MongoDB', 'SQLite']],
  ['AI', ['*LangGraph', 'LangChain', 'RAG', 'Tool calling', 'ChromaDB', 'LiteLLM', 'Ollama', 'Google ADK']],
  ['INFRA', ['*Docker', 'AWS', 'Caddy', 'Vercel', 'Cloudflare R2', 'Inngest', 'Better Auth', 'GitHub CI']],
  ['SECURITY', ['*Wazuh', 'Nmap', 'Wireshark', 'Burp Suite', 'Kali Linux', 'MITRE ATT&CK']],
  ['IT ADMIN', ['*Microsoft 365', '*Entra ID', 'SharePoint', 'Microsoft Graph', 'Windows', 'Ubuntu']],
];
const CREDS = [
  ['CCNA: Introduction to Networks', 'CISCO'],
  ['Foundations of Cybersecurity', 'GOOGLE'],
  ['Introduction to Cybersecurity', 'CISCO'],
  ['IT Automation with Python', 'GOOGLE'],
  ['Building AI Agents with Google ADK', 'DATACAMP'],
  ['Google AI Essentials', 'GOOGLE'],
  ['Networking Basics', 'CISCO'],
  ['Introduction to Git and GitHub', 'GOOGLE'],
];

async function stack(t) {
  const d = new Doc(t, W, 1000);
  let y = sectionHead(d, { num: '06', label: 'TOOLCHAIN', meta: '', title: 'Toolchain' });
  // legend in meta slot
  const ly = y - 92 + 0;
  d.add(`<circle cx="${W - measure('DAILY DRIVER', 'mm400', 11, 1.2) - 12}" cy="${ly - 4 + 0}" r="3" fill="${t.accShape}"/>`);
  d.T(W, ly, 'DAILY DRIVER', { f: 'mm400', size: 11, fill: t.mute, ls: 1.2, anchor: 'end' });

  const LX = 128, chipH = 30, gx = 8, gy = 8, size = 13.5;
  STACK.forEach(([label, items]) => {
    d.hline(0, W, y + 0.5);
    let x = LX, cy = y + 14;
    items.forEach((raw) => {
      const core = raw.startsWith('*');
      const name = core ? raw.slice(1) : raw;
      const tw = measure(name, 'sg500', size);
      const cw = Math.ceil(tw + 24 + (core ? 14 : 0));
      if (x + cw > W) { x = LX; cy += chipH + gy; }
      d.box(x, cy, cw, chipH, { rx: 4, fillOp: core ? t.panelOp * 2 : 0, strokeOp: t.lineOp * (core ? 2 : 1.3) });
      if (core) d.add(`<circle cx="${x + 13}" cy="${cy + chipH / 2}" r="2.6" fill="${t.accShape}"/>`);
      d.T(x + 12 + (core ? 14 : 0), cy + 19.5, name, { f: 'sg500', size, fill: core ? t.fg : t.sub });
      x += cw + gx;
    });
    d.T(0, y + 33, label, { f: 'mm500', size: 10, fill: t.fg, ls: 1.2 });
    y = cy + chipH + 14;
  });
  d.hline(0, W, y + 0.5);

  // credentials
  y += 56;
  d.T(0, y, 'CREDENTIALS', { f: 'mm500', size: 10, fill: t.fg, ls: 1.2 });
  d.T(W, y, '+4 MORE ON LINKEDIN', { f: 'mm400', size: 10, fill: t.mute, ls: 1, anchor: 'end' });
  y += 18;
  const colW = (W - 32) / 2, rowH = 44;
  CREDS.forEach(([name, iss], i) => {
    const x = (i % 2) * (colW + 32), ry = y + Math.floor(i / 2) * rowH;
    d.hline(x, x + colW, ry + 0.5);
    d.T(x, ry + 28, name, { f: 'sg500', size: 14.5, ls: -0.1 });
    d.T(x + colW, ry + 27.5, iss, { f: 'mm400', size: 9.5, fill: t.acc, ls: 1, anchor: 'end' });
  });
  y += Math.ceil(CREDS.length / 2) * rowH;
  d.hline(0, colW, y + 0.5); d.hline(colW + 32, W, y + 0.5);
  d.h = y + 2;
  return d;
}

// =================================================================== footer
async function footer(t) {
  const H = 260;
  const d = new Doc(t, W, H);
  const top = 64;
  d.hline(0, W, top + 0.5);
  d.add(`<rect x="0" y="${top - 0.5}" width="32" height="2" fill="${t.accShape}"/>`);
  d.cross(W - 0.5, top + 0.5);
  d.T(0, top + 34, 'CURRENTLY', { f: 'mm500', size: 10, fill: t.acc, ls: 1.2 });
  d.para(0, top + 68, 'Running IT at Teakwood Global, finishing a CS degree at SMIU, and building multi-agent systems on the side.', {
    f: 'sg500', size: 22, fill: t.fg, maxW: 540, lh: 32, ls: -0.4,
  });
  const rx = W;
  [['EMAIL', 'arhamcodes@outlook.com'], ['LINKEDIN', 'in/arhamcodes'], ['LOCAL TIME', 'Karachi, UTC+05:00']].forEach(([k, v], i) => {
    const yy = top + 34 + i * 44;
    d.T(rx, yy, k, { f: 'mm400', size: 9.5, fill: t.mute, ls: 1.2, anchor: 'end' });
    d.T(rx, yy + 19, v, { f: 'sg500', size: 14.5, fill: t.fg, anchor: 'end' });
  });
  d.hline(0, W, H - 42.5);
  d.T(0, H - 16, `© ${NOW.getFullYear()} ARHAM MUSTAFA`, { f: 'mm400', size: 9.5, fill: t.mute, ls: 1 });
  d.T(W, H - 16, 'SET IN SCHIBSTED GROTESK + MARTIAN MONO  ·  GENERATED FROM /SCRIPTS', { f: 'mm400', size: 9.5, fill: t.mute, ls: 1, anchor: 'end' });
  return d;
}

// =================================================================== run
await write('hero', hero, 'Arham Mustafa, full-stack and AI engineer', 'Arham Mustafa. Full-stack and AI engineer in Karachi. IT Officer at Teakwood Global. Saved $4,000+ a year by replacing Freshdesk, administers systems for 300+ employees, shipped 4 internal apps in one month, 50+ custom Frappe Helpdesk patches.');
await write('btn-email', button('EMAIL', true), 'Email', 'Email Arham');
await write('btn-linkedin', button('LINKEDIN', false), 'LinkedIn', 'Arham on LinkedIn');
await write('profile', profile, '01 Profile', 'IT Officer at Teakwood Global, two years as a full-stack developer at EWA, Computer Science at SMIU. Domains: full-stack, AI engineering, security operations, IT systems.');
await write('work', work, '02 Selected work', 'MarkitBox, Teakwood IT Helpdesk, Obsidian, multi-agent support backend, plus Expense Hub, Proposal Builder, Storage Dashboard, BookMyVenue, ValueAdvisor, SOC homelab and binary reverse engineering.');
await write('system', system, '03 System design: MarkitBox message path', 'Channels (WhatsApp, Instagram, Messenger, Gmail) flow into a Next.js 16 unified inbox, through an Inngest job queue with Redis locks, out to rule automations, pgvector RAG retrieval and CRM funnels. State: Better Auth, PostgreSQL with pgvector, Cloudflare R2.');
await write('timeline', timeline, '05 Trajectory', 'WordPress Developer at EWA 2023-2024, Full Stack Developer at EWA 2024-2026, IT Officer at Teakwood Global since Oct 2026. BS Computer Science at SMIU 2024-2028. GDG On Campus SMIU core team 2024-2026.');
await write('stack', stack, '06 Toolchain', 'Languages, frontend, backend, data, AI, infrastructure, security and IT administration tools, plus certifications from Cisco, Google and DataCamp.');
await write('footer', footer, 'Currently', 'Running IT at Teakwood Global, finishing a CS degree at SMIU, building multi-agent systems. Email arhamcodes@outlook.com.');
