// 刷題資料：掃描 repo 的解題檔、讀出標籤，合併 .lc/ 的帳號資料（node lc.js sync 產生），並排出複習時間。
// lc.js（review、pick --review）和刷題報告（build-report.mjs）共用。不會修改任何檔案。

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

const DIFFS = ['easy', 'medium', 'hard'];
const DAY = 86400;
const ROUND_GAP = 30 * DAY; // 統計「第幾次才 AC」時，相隔超過 30 天的提交算新的一輪
const SCHEDULE_GAP = 120 * DAY; // 排複習時，相隔超過 120 天才算重新開始（要大於最長間隔 60 天）

// 熟練度 0～5 對應的複習間隔（天）
export const INTERVALS = [1, 3, 7, 14, 30, 60];
export const MAX_LEVEL = INTERVALS.length - 1;

// 本地時區的 YYYY-MM-DD
export function day(ts) {
  return new Date(ts * 1000).toLocaleDateString('sv-SE');
}

const toTs = (date) => new Date(`${date}T00:00:00`).getTime() / 1000;
const addDays = (date, n) => day(toTs(date) + n * DAY + 3600 * 12); // +12 小時避開日光節約時間
const daysBetween = (a, b) => Math.round((toTs(b) - toTs(a)) / DAY);

// ---------- 解題檔 ----------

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

function firstAdded(repo, rel) {
  try {
    const log = execFileSync('git', ['log', '--diff-filter=A', '--follow', '--format=%as', '--', rel], {
      cwd: repo,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return log.trim().split('\n').filter(Boolean).at(-1) || null;
  } catch {
    return null;
  }
}

// 檔頭的【題目】【測資】【思路】…各段文字（去掉行首的 *）
export function headerSections(head) {
  const out = {};
  let cur = null;
  for (const raw of head.split('\n').slice(1, -1)) {
    const line = raw.replace(/^\s*\*\s?/, '');
    const m = line.match(/^【(.+?)】(.*)$/);
    if (m) {
      cur = m[1];
      out[cur] = m[2].trim() ? [m[2].trim()] : [];
    } else if (cur && !line.startsWith('@lc')) out[cur].push(line);
  }
  for (const k of Object.keys(out)) out[k] = out[k].join('\n').trim();
  return out;
}

// 檔頭之後的解法程式碼：有 @lc code 標記就取中間；去掉開頭的 @param 註解
function solutionCode(text, head) {
  const rest = text.slice(text.indexOf(head) + head.length);
  const m = rest.match(/\/\/ @lc code=begin\n([\s\S]*?)\/\/ @lc code=end/);
  let code = (m ? m[1] : rest).trim();
  // 去掉開頭的樣板註解（Definition for … node、@param / @return）
  let prev;
  do {
    prev = code;
    code = code.replace(/^\/\*\*?(?:(?!\*\/)[\s\S])*?(?:@param|@return|Definition for)(?:(?!\*\/)[\s\S])*\*\/\s*/, '');
  } while (code !== prev);
  return tidyCode(code);
}

// 網頁上顯示用：拿掉頂層的 console.* 測試呼叫，和整段註解掉的舊程式碼（檔案本身不動）
function tidyCode(code) {
  const lines = code.split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (/^console\.\w+\(/.test(lines[i])) {
      let depth = 0;
      for (; i < lines.length; i++) {
        for (const ch of lines[i]) depth += ch === '(' ? 1 : ch === ')' ? -1 : 0;
        if (depth <= 0) break;
      }
      continue;
    }
    if (/^\s*\/\/ ?/.test(lines[i])) {
      let j = i;
      while (j < lines.length && /^\s*\/\//.test(lines[j])) j++;
      const block = lines.slice(i, j);
      const codeLike = block.filter((l) => /[;{}]|=>|\bvar\b|\blet\b|\bconst\b|\breturn\b/.test(l)).length;
      if (block.length >= 4 && codeLike / block.length > 0.5) {
        i = j - 1;
        continue;
      }
    }
    out.push(lines[i]);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function parseFile(repo, path) {
  const rel = relative(repo, path);
  const file = rel.split('/').pop();
  const folder = rel.includes('/') ? dirname(rel) : '（未歸類）';
  const text = readFileSync(path, 'utf8');
  const head = text.match(/\/\*\*[\s\S]*?\*\//)?.[0] || '';
  const sec = headerSections(head);
  const tagLine = head.split('\n').find((l) => l.includes('【標籤】'));
  const allTags = tagLine ? [...tagLine.matchAll(/#([^\s#]+)/g)].map((m) => m[1]) : [];

  const num = Number(file.match(/^(\d+)/)[1]);
  const diffName = file.match(/[（(](Easy|Medium|Hard)[）)]/i)?.[1]?.toLowerCase();
  const diffTag = allTags.find((t) => DIFFS.includes(t.toLowerCase()))?.toLowerCase();
  const tags = allTags.filter((t) => !DIFFS.includes(t.toLowerCase()));
  const title = file
    .replace(/\.js$/, '')
    .replace(/^\d+\.?\s*/, '')
    .replace(/-r\d+$/, '')
    .replace(/[（(](Easy|Medium|Hard)[）)]?/i, '')
    .trim();

  return {
    rel,
    folder,
    num,
    title,
    tags,
    difficulty: diffTag || diffName || null,
    hasTagLine: Boolean(tagLine),
    problem: sec['題目'] || '',
    tests: sec['測資'] || '',
    idea: sec['思路'] || '',
    code: solutionCode(text, head),
    // 檔案建立日和 git 加入日取較早的（commit 常比實際寫的時候晚幾天；mv 不會改建立時間）
    added: [firstAdded(repo, rel), day(statSync(path).birthtimeMs / 1000)].filter(Boolean).sort()[0],
  };
}

export function scanFiles(repo) {
  return walk(repo)
    .map((p) => parseFile(repo, p))
    .sort((a, b) => a.num - b.num || a.rel.localeCompare(b.rel));
}

const reviewNo = (f) => Number(f.rel.match(/-r(\d+)\.js$/)?.[1] || 0);
// 最新的版本：複習版號大的優先，其次是加入 git 的日期（改標籤會動到修改時間，所以不用它）
const isNewer = (a, b) => (reviewNo(a) - reviewNo(b) || (a.added || '').localeCompare(b.added || '')) > 0;

// 同一題的多個版本合併成一筆
function groupProblems(files) {
  const byNum = new Map();
  for (const f of files) {
    const p = byNum.get(f.num) || {
      num: f.num, title: f.title, difficulty: null, folder: f.folder, tags: [], versions: [], added: f.added, newest: f,
    };
    p.difficulty ||= f.difficulty;
    for (const t of f.tags) if (!p.tags.includes(t)) p.tags.push(t);
    p.versions.push(f.rel);
    if (f.added && (!p.added || f.added < p.added)) p.added = f.added;
    if (f.title.length < p.title.length) p.title = f.title;
    if (isNewer(f, p.newest)) p.newest = f;
    // 歸類過的版本決定資料夾（根目錄的 -r1 還沒歸類時，仍顯示原本的資料夾）
    if (p.folder === '（未歸類）' && f.folder !== '（未歸類）') p.folder = f.folder;
    byNum.set(f.num, p);
  }
  return [...byNum.values()];
}

// ---------- 帳號資料 ----------

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

// 提交紀錄（舊到新）從最後一段「相隔超過 gap」之後開始的部分
function latestRound(list, gap) {
  let start = 0;
  for (let i = 1; i < list.length; i++) if (list[i].ts - list[i - 1].ts > gap) start = i;
  return { round: list.slice(start), earlier: list.slice(0, start) };
}

// 最近一輪的統計：提交幾次、第幾次 AC
function summarizeRound(list) {
  const { round, earlier } = latestRound(list, ROUND_GAP);
  const acAt = round.findIndex((s) => s.status === 'Accepted');
  const earlierAc = earlier.find((s) => s.status === 'Accepted');
  return {
    submits: round.length,
    tries: acAt === -1 ? null : acAt + 1,
    firstTry: acAt === 0,
    ac: acAt === -1 ? null : day(round[acAt].ts),
    start: day(round[0].ts),
    last: day(round.at(-1).ts),
    earlierAc: earlierAc ? day(earlierAc.ts) : null,
  };
}

// ---------- 複習排程（Leitner） ----------

// 每天的提交算一次練習，依當天結果調整熟練度：
//   當天第一次提交就 AC  → +1（最高 5）
//   錯 1～2 次後 AC      → 不變
//   錯 3 次以上才 AC     → -1
//   當天沒有 AC          → 歸 0
// 下次複習日 = 最後練習日 + INTERVALS[熟練度]。
// 最新版本的檔案標了 #看解答 → 熟練度最高 0；#要再刷 → 最高 1。
function schedule(p, list, today) {
  const status = p.newest.tags;
  let level = 0;
  let last = null;
  let lastResult = null;

  const recent = list ? latestRound(list, SCHEDULE_GAP).round : [];
  const days = new Map();
  for (const s of recent) {
    const d = day(s.ts);
    if (!days.has(d)) days.set(d, []);
    days.get(d).push(s);
  }
  for (const [d, subs] of days) {
    const acAt = subs.findIndex((s) => s.status === 'Accepted');
    if (acAt === -1) level = 0;
    else if (acAt === 0) level = Math.min(level + 1, MAX_LEVEL);
    else if (acAt >= 3) level = Math.max(level - 1, 0);
    last = d;
    lastResult = acAt === -1 ? 'fail' : acAt === 0 ? 'clean' : `ac${acAt + 1}`;
  }

  // 完全沒提交過，或最新的複習版（-r1）還沒提交：當作還沒驗證，從 0 開始
  // （一般檔案不比日期：git 加入日期是 commit 的時間，常常比實際寫的時候晚好幾天）
  let reason = null;
  const pendingReview = reviewNo(p.newest) > 0 && last && p.newest.added > last;
  if (!last || pendingReview) {
    level = 0;
    last = p.newest.added || p.added || today;
    reason = '寫了還沒提交';
  } else if (lastResult === 'fail') {
    reason = '上次沒過';
  }

  if (status.includes('看解答') && level > 0) {
    level = 0;
    reason = '#看解答';
  } else if (status.includes('要再刷') && level > 1) {
    level = 1;
    reason = '#要再刷';
  }

  const due = addDays(last, INTERVALS[level]);
  return { level, last, due, overdue: daysBetween(due, today), reason };
}

// ---------- 全部合起來 ----------

// 回傳 { files, problems, account }；沒有同步過帳號資料時 account 是 null，複習排程只靠本地檔案
export function loadPractice(repo) {
  const today = day(Date.now() / 1000);
  const files = scanFiles(repo);
  const problems = groupProblems(files);

  const cat = readJson(join(repo, '.lc', 'problems.json'));
  const subs = readJson(join(repo, '.lc', 'submissions.json'));
  const hasAccount = Boolean(cat?.byId && subs?.submissions);

  const byId = new Map();
  if (hasAccount) {
    const idBySlug = {};
    for (const [id, p] of Object.entries(cat.byId)) idBySlug[p.slug] = Number(id);
    for (const s of [...subs.submissions].sort((a, b) => a.ts - b.ts)) {
      const id = idBySlug[s.slug];
      if (id == null) continue;
      if (!byId.has(id)) byId.set(id, []);
      byId.get(id).push(s);
    }
  }

  for (const p of problems) {
    const list = byId.get(p.num);
    if (hasAccount) {
      p.account = { status: cat.byId[p.num]?.status ?? null, ...(list ? summarizeRound(list) : { submits: 0 }) };
      if (p.account.start && (!p.added || p.account.start < p.added)) p.added = p.account.start;
    }
    p.review = schedule(p, list, today);
    // 開始刷這題的時間（複習地圖排先後用）：這一輪第一次提交的時間；沒提交過就用檔案加入日的中午
    const first = list ? latestRound(list, SCHEDULE_GAP).round[0] : null;
    p.startTs = first ? first.ts : p.added ? toTs(p.added) + DAY / 2 : null;
    if (hasAccount) p.slug = cat.byId[p.num]?.slug ?? null;
    p.statusTags = p.newest.tags.filter((t) => ['要再刷', '看解答'].includes(t));
    // 快速複習用：題目、測資取有寫的版本（最新的優先），每個版本各自的思路和程式碼（最新的在前）
    const vs = files.filter((f) => f.num === p.num).sort((a, b) => (isNewer(a, b) ? -1 : isNewer(b, a) ? 1 : 0));
    p.problem = vs.find((f) => f.problem)?.problem || '';
    p.tests = vs.find((f) => f.tests)?.tests || '';
    p.sources = vs.map((f) => ({ rel: f.rel, idea: f.idea, code: f.code }));
    p.newest = p.newest.rel;
  }

  if (!hasAccount) return { today, files, problems, account: null };

  // 近一年每天的提交數和 AC 數
  const since = day(Date.now() / 1000 - 371 * DAY);
  const days = {};
  for (const s of subs.submissions) {
    const d = day(s.ts);
    if (d < since) continue;
    days[d] ||= { n: 0, ac: 0 };
    days[d].n++;
    if (s.status === 'Accepted') days[d].ac++;
  }

  const local = new Set(problems.map((p) => p.num));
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
    today,
    files,
    problems,
    account: {
      syncedAt: day(Date.parse(subs.syncedAt) / 1000),
      totalSubmits: subs.submissions.length,
      totalAc: Object.values(cat.byId).filter((p) => p.status === 'ac').length,
      days,
      acNoLocal: remote('ac'),
      notacNoLocal: remote('notac'),
    },
  };
}

// 今天到期的題目，依「逾期天數 ÷ 該熟練度的間隔」排序：
// 同樣逾期 10 天，熟練度 0（間隔 1 天）比熟練度 3（間隔 14 天）急得多
export function priority(p) {
  return (p.review.overdue + 1) / INTERVALS[p.review.level];
}

export function dueProblems(problems) {
  return problems
    .filter((p) => p.review.overdue >= 0)
    .sort((a, b) => priority(b) - priority(a) || a.review.level - b.review.level || a.num - b.num);
}
