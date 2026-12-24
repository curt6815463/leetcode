#!/usr/bin/env node
// 掃描 repo 裡所有解題檔，讀出【標籤】的 hashtag，產生刷題報告網頁。
//
//   node .claude/skills/organize-solutions/build-report.mjs <repo> --check          列出還沒有解法標籤的檔案（JSON）
//   node .claude/skills/organize-solutions/build-report.mjs <repo> --out report.html 產生報告 HTML
//
// 不會修改任何解題檔；補標籤是 Claude 讀過程式碼之後用 Edit 做的。
// 有 .lc/problems.json 和 .lc/submissions.json（node lc.js sync 產生）時，報告會加上帳號的提交資料。

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const repo = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--out') || '.';
const outIdx = args.indexOf('--out');
const out = outIdx >= 0 ? args[outIdx + 1] : null;
const check = args.includes('--check');

const DIFFS = ['easy', 'medium', 'hard'];
const ROUND_GAP = 30 * 86400; // 相隔超過 30 天的提交算新的一輪（例如 2018 年解過，今年重刷）

function walk(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) files.push(...walk(p));
    else if (name.endsWith('.js') && /^\d+/.test(name)) files.push(p);
  }
  return files;
}

function firstAdded(rel) {
  try {
    const log = execFileSync('git', ['log', '--diff-filter=A', '--follow', '--format=%as', '--', rel], { cwd: repo, encoding: 'utf8' });
    const dates = log.trim().split('\n').filter(Boolean);
    return dates.at(-1) || null;
  } catch {
    return null;
  }
}

function parse(path) {
  const rel = relative(repo, path);
  const file = rel.split('/').pop();
  const folder = rel.includes('/') ? dirname(rel) : '（未歸類）';
  const text = readFileSync(path, 'utf8');
  const head = text.match(/\/\*\*[\s\S]*?\*\//)?.[0] || '';
  const tagLine = head.split('\n').find((l) => l.includes('【標籤】'));
  const allTags = tagLine ? [...tagLine.matchAll(/#([^\s#]+)/g)].map((m) => m[1]) : [];

  const num = Number(file.match(/^(\d+)/)[1]);
  const diffName = file.match(/[（(](Easy|Medium|Hard)[）)]/i)?.[1]?.toLowerCase();
  const diffTag = allTags.find((t) => DIFFS.includes(t.toLowerCase()))?.toLowerCase();
  const tags = allTags.filter((t) => !DIFFS.includes(t.toLowerCase()));
  const title = file
    .replace(/\.js$/, '')
    .replace(/^\d+\.?\s*/, '')
    .replace(/[（(](Easy|Medium|Hard)[）)]?/i, '')
    .trim();

  return {
    rel, folder, num, title, tags,
    difficulty: diffTag || diffName || null,
    hasTagLine: Boolean(tagLine),
    added: firstAdded(rel),
  };
}

const files = walk(repo).map(parse).sort((a, b) => a.num - b.num || a.rel.localeCompare(b.rel));

if (check) {
  const vocab = {};
  for (const f of files) for (const t of f.tags) vocab[t] = (vocab[t] || 0) + 1;
  console.log(JSON.stringify({
    total: files.length,
    vocabulary: Object.fromEntries(Object.entries(vocab).sort((a, b) => b[1] - a[1])),
    untagged: files.filter((f) => f.tags.length === 0).map((f) => ({ file: f.rel, hasTagLine: f.hasTagLine, difficulty: f.difficulty })),
  }, null, 2));
  process.exit(0);
}

// 同一題的多個版本合併成一筆
const byNum = new Map();
for (const f of files) {
  const p = byNum.get(f.num) || { num: f.num, title: f.title, difficulty: null, folder: f.folder, tags: [], versions: [], added: f.added };
  p.difficulty ||= f.difficulty;
  for (const t of f.tags) if (!p.tags.includes(t)) p.tags.push(t);
  p.versions.push(f.rel);
  if (f.added && (!p.added || f.added < p.added)) p.added = f.added;
  if (f.title.length < p.title.length) p.title = f.title;
  byNum.set(f.num, p);
}
const problems = [...byNum.values()];
const account = addAccount(problems);

const tpl = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'report-template.html'), 'utf8');
const data = JSON.stringify({ generated: day(Date.now() / 1000), problems, account }).replace(/</g, '\\u003c');
const html = tpl.replace('/*__DATA__*/null', data);
if (!out) {
  console.error('需要 --out <path>');
  process.exit(1);
}
writeFileSync(out, html);
const untagged = problems.filter((p) => p.tags.length === 0).length;
console.log(`已產生 ${out}：${problems.length} 題、${files.length} 個檔案，${untagged} 題沒有解法標籤`);
console.log(account ? `帳號資料：${account.syncedAt} 同步，提交紀錄 ${account.totalSubmits} 筆` : '沒有帳號資料（先跑 node lc.js sync）');

// ---------- 帳號資料 ----------

function day(ts) {
  return new Date(ts * 1000).toLocaleDateString('sv-SE'); // 本地時區的 YYYY-MM-DD
}


// 一題的提交紀錄（舊到新）→ 最近一輪的統計
function summarizeRound(list) {
  let start = 0;
  for (let i = 1; i < list.length; i++) if (list[i].ts - list[i - 1].ts > ROUND_GAP) start = i;
  const round = list.slice(start);
  const acAt = round.findIndex((s) => s.status === 'Accepted');
  const earlier = list.slice(0, start).find((s) => s.status === 'Accepted');
  return {
    submits: round.length,
    tries: acAt === -1 ? null : acAt + 1, // 第幾次提交才 AC
    firstTry: acAt === 0,
    ac: acAt === -1 ? null : day(round[acAt].ts),
    start: day(round[0].ts),
    last: day(round.at(-1).ts),
    earlierAc: earlier ? day(earlier.ts) : null, // 更早的一輪也解過
  };
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

// 把帳號狀態和提交紀錄併進每一題，並整理出日曆和「帳號 vs 本地」清單
function addAccount(problems) {
  const cat = readJson(join(repo, '.lc', 'problems.json'));
  const subs = readJson(join(repo, '.lc', 'submissions.json'));
  if (!cat?.byId || !subs?.submissions) return null;

  const idBySlug = {};
  for (const [id, p] of Object.entries(cat.byId)) idBySlug[p.slug] = Number(id);
  const byId = new Map();
  for (const s of [...subs.submissions].sort((a, b) => a.ts - b.ts)) {
    const id = idBySlug[s.slug];
    if (id == null) continue;
    if (!byId.has(id)) byId.set(id, []);
    byId.get(id).push(s);
  }

  const local = new Set(problems.map((p) => p.num));
  for (const p of problems) {
    const list = byId.get(p.num);
    p.account = { status: cat.byId[p.num]?.status ?? null, ...(list ? summarizeRound(list) : { submits: 0 }) };
    if (p.account.start && (!p.added || p.account.start < p.added)) p.added = p.account.start;
  }

  // 近一年每天的提交數和 AC 題數
  const since = day(Date.now() / 1000 - 371 * 86400);
  const days = {};
  for (const s of subs.submissions) {
    const d = day(s.ts);
    if (d < since) continue;
    days[d] ||= { n: 0, ac: 0 };
    days[d].n++;
    if (s.status === 'Accepted') days[d].ac++;
  }

  const lastAc = (id) => {
    const ac = (byId.get(id) || []).filter((s) => s.status === 'Accepted').at(-1);
    return ac ? day(ac.ts) : null;
  };
  const remote = (status) =>
    Object.entries(cat.byId)
      .filter(([id, p]) => p.status === status && !local.has(Number(id)))
      .map(([id, p]) => ({ num: Number(id), title: p.title, difficulty: p.difficulty?.toLowerCase() || null, last: lastAc(Number(id)) }))
      .sort((a, b) => a.num - b.num);

  return {
    syncedAt: day(Date.parse(subs.syncedAt) / 1000),
    totalSubmits: subs.submissions.length,
    totalAc: Object.values(cat.byId).filter((p) => p.status === 'ac').length,
    days,
    acNoLocal: remote('ac'),
    notacNoLocal: remote('notac'),
  };
}
