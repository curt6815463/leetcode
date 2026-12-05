#!/usr/bin/env node
// 掃描 repo 裡所有解題檔，讀出【標籤】的 hashtag，產生刷題報告網頁。
//
//   node .claude/skills/organize-solutions/build-report.mjs <repo> --check          列出還沒有解法標籤的檔案（JSON）
//   node .claude/skills/organize-solutions/build-report.mjs <repo> --out report.html 產生報告 HTML
//
// 不會修改任何解題檔；補標籤是 Claude 讀過程式碼之後用 Edit 做的。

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

const tpl = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'report-template.html'), 'utf8');
const data = JSON.stringify({ generated: new Date().toISOString().slice(0, 10), problems }).replace(/</g, '\\u003c');
const html = tpl.replace('/*__DATA__*/null', data);
if (!out) {
  console.error('需要 --out <path>');
  process.exit(1);
}
writeFileSync(out, html);
const untagged = problems.filter((p) => p.tags.length === 0).length;
console.log(`已產生 ${out}：${problems.length} 題、${files.length} 個檔案，${untagged} 題沒有解法標籤`);
