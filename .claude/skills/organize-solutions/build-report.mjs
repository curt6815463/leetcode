#!/usr/bin/env node
// 掃描 repo 裡所有解題檔，讀出【標籤】的 hashtag，產生刷題報告網頁。
//
//   node .claude/skills/organize-solutions/build-report.mjs <repo> --check          列出還沒有解法標籤的檔案（JSON）
//   node .claude/skills/organize-solutions/build-report.mjs <repo> --out report.html 產生報告 HTML
//
// 不會修改任何解題檔；補標籤是 Claude 讀過程式碼之後用 Edit 做的。
// 資料的整理（標籤、帳號提交紀錄、複習排程）在 repo 的 lib/practice.mjs，lc.js review 也用它。
// 有 .lc/problems.json 和 .lc/submissions.json（node lc.js sync 產生）時，報告會加上帳號的提交資料。

import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const repo = resolve(args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--out') || '.');
const outIdx = args.indexOf('--out');
const out = outIdx >= 0 ? args[outIdx + 1] : null;
const check = args.includes('--check');

const { loadPractice, dueProblems } = await import(pathToFileURL(join(repo, 'lib', 'practice.mjs')).href);
const { today, files, problems, account } = loadPractice(repo);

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

if (!out) {
  console.error('需要 --out <path>');
  process.exit(1);
}

const due = dueProblems(problems).map((p) => p.num);
const tpl = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'report-template.html'), 'utf8');
const data = JSON.stringify({ generated: today, problems, account, due }).replace(/</g, '\\u003c');
writeFileSync(out, tpl.replace('/*__DATA__*/null', data));

const untagged = problems.filter((p) => p.tags.length === 0).length;
console.log(`已產生 ${out}：${problems.length} 題、${files.length} 個檔案，${untagged} 題沒有解法標籤，${due.length} 題到期該複習`);
console.log(account ? `帳號資料：${account.syncedAt} 同步，提交紀錄 ${account.totalSubmits} 筆` : '沒有帳號資料（先跑 node lc.js sync）');
