#!/usr/bin/env node
// 個人用 LeetCode CLI（leetcode.com + JavaScript）
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPractice, dueProblems, INTERVALS, MAX_LEVEL } from './lib/practice.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const BASE = 'https://leetcode.com';
const DEFAULT_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// 本機狀態（題目清單快取、上次送出時間），不 commit
const STATE_DIR = join(ROOT, '.lc');
const CATALOG_FILE = join(STATE_DIR, 'problems.json');
const SUBMISSIONS_FILE = join(STATE_DIR, 'submissions.json');
const LAST_RUN_FILE = join(STATE_DIR, 'last-run');

const LEVELS = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };

// ---------- 設定 ----------

// 讀取 .env（只放進 process.env，不印出任何值）
function loadEnv() {
  const file = join(ROOT, '.env');
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m || line.trimStart().startsWith('#')) continue;
    const value = m[2].replace(/^(['"])(.*)\1$/, '$2');
    if (process.env[m[1]] === undefined) process.env[m[1]] = value;
  }
}

function getAuth() {
  const session = process.env.LEETCODE_SESSION;
  const csrf = process.env.LEETCODE_CSRFTOKEN;
  if (!session || !csrf) {
    fail('缺少 LEETCODE_SESSION 或 LEETCODE_CSRFTOKEN。請複製 .env.example 為 .env 並填入。');
  }
  return {
    session,
    csrf,
    cfClearance: process.env.LEETCODE_CFCLEARANCE || '',
    userAgent: process.env.LEETCODE_USER_AGENT || DEFAULT_UA,
  };
}

// ---------- HTTP ----------

class LcError extends Error {}

function fail(msg) {
  throw new LcError(msg);
}

function headers(auth) {
  const cookies = [`LEETCODE_SESSION=${auth.session}`, `csrftoken=${auth.csrf}`];
  if (auth.cfClearance) cookies.push(`cf_clearance=${auth.cfClearance}`);
  return {
    Cookie: cookies.join('; '),
    'x-csrftoken': auth.csrf,
    Origin: BASE,
    Referer: `${BASE}/`,
    'x-requested-with': 'XMLHttpRequest',
    'User-Agent': auth.userAgent,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
}

// 發送請求；錯誤訊息只含 method、路徑與狀態碼，不含 headers / Cookie
async function request(auth, method, path, body) {
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: headers(auth),
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (e) {
    fail(`${method} ${path} 連線失敗：${e.cause?.code || e.message}`);
  }

  const text = await res.text();
  if (res.status === 403) {
    const cf = /cloudflare|just a moment|cf-chl/i.test(text);
    const detail = cf ? '（回應是 Cloudflare 驗證頁）' : text.startsWith('<') ? '' : `（回應：${text.slice(0, 200)}）`;
    fail(
      `${method} ${path} 回應 403${detail}：Cookie 可能已過期，或被 Cloudflare 擋下。\n` +
        '請重新從瀏覽器取得 Cookie（必要時一併填 LEETCODE_CFCLEARANCE 和相同的 LEETCODE_USER_AGENT）。'
    );
  }
  if (res.status === 429) {
    fail(`${method} ${path} 回應 429：請求太頻繁，請稍後再手動重試。`);
  }

  if (!res.ok) {
    fail(`${method} ${path} 回應 ${res.status}${text.startsWith('<') ? '' : `：${text.slice(0, 300)}`}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    fail(`${method} ${path} 回應不是 JSON（可能是 Cloudflare 驗證頁）。`);
  }
}

async function graphql(auth, query, variables = {}) {
  const json = await request(auth, 'POST', '/graphql', { query, variables });
  if (json.errors?.length) fail(`GraphQL 錯誤：${json.errors.map((e) => e.message).join('; ')}`);
  return json.data;
}

// ---------- 題目清單（題號 ↔ slug） ----------

let catalog = null;
let catalogRefreshed = false;

// 從 /api/problems/all/ 建立題號對照表，快取在 .lc/problems.json
async function loadCatalog(auth, refresh = false) {
  if (catalog && !refresh) return catalog;
  if (!refresh && existsSync(CATALOG_FILE)) {
    catalog = JSON.parse(readFileSync(CATALOG_FILE, 'utf8'));
    return catalog;
  }
  const data = await request(auth, 'GET', '/api/problems/all/');
  const byId = {};
  for (const p of data.stat_status_pairs || []) {
    byId[p.stat.frontend_question_id] = {
      slug: p.stat.question__title_slug,
      title: p.stat.question__title,
      difficulty: LEVELS[p.difficulty.level],
      status: p.status, // 'ac' | 'notac' | null（帳號上的狀態，抓的當下）
    };
  }
  catalog = { fetchedAt: new Date().toISOString(), user: data.user_name || null, byId };
  catalogRefreshed = true;
  mkdirSync(STATE_DIR, { recursive: true });
  writeFileSync(CATALOG_FILE, JSON.stringify(catalog));
  return catalog;
}

// 依題號或 slug 查題目；快取裡沒有就重抓一次（可能是新題）
async function lookupProblem(auth, arg) {
  const find = (c) => {
    if (/^\d+$/.test(arg)) {
      const p = c.byId[Number(arg)];
      return p && { id: Number(arg), ...p };
    }
    const hit = Object.entries(c.byId).find(([, p]) => p.slug === arg);
    return hit && { id: Number(hit[0]), ...hit[1] };
  };
  let found = find(await loadCatalog(auth));
  if (!found && !catalogRefreshed) found = find(await loadCatalog(auth, true));
  if (!found) fail(`找不到題目「${arg}」：請給題號，或題目網址 /problems/ 後面那段 slug。`);
  return found;
}

// ---------- 解題檔 ----------

const CODE_BEGIN = '// @lc code=begin';
const CODE_END = '// @lc code=end';

// repo 裡所有解題檔：檔名以數字開頭的 .js，略過 . 開頭的資料夾
function listSolutionFiles(dir = ROOT) {
  const files = [];
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) files.push(...listSolutionFiles(p));
    else if (/^\d+.*\.js$/.test(name)) files.push(p);
  }
  return files;
}

const fileNumber = (file) => Number(basename(file).match(/^(\d+)/)?.[1]);
const byNewest = (a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs;

// 同一題的所有版本，最近修改的排最前面
function filesForId(id) {
  return listSolutionFiles()
    .filter((f) => fileNumber(f) === id)
    .sort(byNewest);
}

// 檔頭的 @lc id=56 slug=merge-intervals
function readLcHeader(text) {
  const m = text.match(/@lc\s+id=(\d+)\s+slug=([\w-]+)/);
  return m ? { id: Number(m[1]), slug: m[2] } : null;
}

// 第一個 /** */ 註解區塊（【題目】【測資】【標籤】）
function headerBlock(text) {
  return text.match(/^\s*\/\*\*[\s\S]*?\*\//)?.[0] || '';
}

// 把指令參數（題號、slug、檔案路徑，或省略）轉成 { file, id, slug }
async function resolveTarget(auth, arg) {
  let file;
  if (!arg) {
    const files = listSolutionFiles().sort(byNewest);
    if (!files.length) fail('repo 裡沒有解題檔。');
    file = files[0];
    console.log(`未指定題目，使用最近修改的檔案：${relative(file)}`);
  } else if (/[/\\]|\.js$/.test(arg)) {
    file = [resolve(arg), resolve(ROOT, arg)].find((p) => existsSync(p));
    if (!file) fail(`找不到檔案：${arg}`);
  } else {
    const info = await lookupProblem(auth, arg);
    const files = filesForId(info.id);
    if (!files.length) fail(`repo 裡沒有第 ${info.id} 題的檔案，請先開題：node lc.js pick ${info.id}`);
    if (files.length > 1) {
      console.log(`第 ${info.id} 題有 ${files.length} 個版本，使用最近修改的：${relative(files[0])}`);
      console.log(files.slice(1).map((f) => `  其他版本：${relative(f)}`).join('\n'));
      console.log('  要指定版本請直接給檔案路徑。');
    }
    return { file: files[0], id: info.id, slug: info.slug };
  }

  const header = readLcHeader(readFileSync(file, 'utf8'));
  if (header) return { file, ...header };
  const num = fileNumber(file);
  if (!num) fail(`無法從檔名判斷題號：${relative(file)}`);
  const info = await lookupProblem(auth, String(num));
  return { file, id: info.id, slug: info.slug };
}

// 取出要送出的程式碼：有標記就取標記中間；舊檔沒有標記就取檔頭註解之後的全部內容
function extractCode(file) {
  const text = readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);
  const begin = lines.findIndex((l) => l.trim() === CODE_BEGIN);
  const end = lines.findIndex((l) => l.trim() === CODE_END);
  let code;
  if (begin !== -1 || end !== -1) {
    if (begin === -1 || end === -1 || end < begin) {
      fail(`${relative(file)} 的 ${CODE_BEGIN} / ${CODE_END} 標記不完整`);
    }
    code = lines.slice(begin + 1, end).join('\n');
  } else {
    const head = headerBlock(text);
    code = head.includes('【題目】') ? text.slice(head.length) : text;
    console.log('（這個檔案沒有 @lc 標記，送出檔頭註解之後的全部內容，包括本機測試用的程式碼）');
  }
  if (!code.trim()) fail(`${relative(file)} 沒有程式碼`);
  return { text, code };
}

// ---------- 【測資】解析 ----------

// 測資裡的值轉成 LeetCode 的輸入格式（JSON）；單引號字串、結尾逗號都接受
function normalizeValue(value) {
  let s = value.trim();
  if (!s) return null;
  if (!s.includes('"')) s = s.replace(/'/g, '"');
  s = s.replace(/,\s*([\]}])/g, '$1');
  try {
    return JSON.stringify(JSON.parse(s));
  } catch {
    return null;
  }
}

function sameAnswer(a, b) {
  const na = normalizeValue(a);
  const nb = normalizeValue(b);
  if (na !== null && nb !== null) return na === nb;
  return a.replace(/\s/g, '') === b.replace(/\s/g, '');
}

// 讀出【測資】區塊的每一組：{ input: 'nums = [1,2], k = 3', expected: '[1]' }
// 一組可以跨多行（例如二維網格），以 → 結束；全形括號開頭的行是註解
function parseHeaderCases(text) {
  const lines = headerBlock(text)
    .split('\n')
    .map((l) => l.replace(/^\s*\/?\*+\s?/, ''));
  const start = lines.findIndex((l) => l.includes('【測資】'));
  if (start === -1) return [];
  const cases = [];
  let buf = null;
  for (const raw of lines.slice(start + 1)) {
    if (raw.includes('【')) break;
    const line = raw.trim();
    if (!line) {
      buf = null;
      continue;
    }
    if (line.startsWith('（')) continue;
    if (buf === null && !/^[A-Za-z_]\w*\s*=/.test(line)) continue;
    buf = buf === null ? line : `${buf} ${line}`;
    const arrow = buf.indexOf('→');
    if (arrow !== -1) {
      const expected = buf.slice(arrow + 1).split('（')[0].trim();
      cases.push({ input: buf.slice(0, arrow).trim(), expected: expected === '?' ? null : expected });
      buf = null;
    }
  }
  return cases;
}

// 'nums = [1,2], k = 3' → "[1,2]\n3"（依 LeetCode 參數順序）；格式不對回傳 null
function toDataInput(input, params) {
  const starts = [];
  let pos = 0;
  for (const p of params) {
    const re = new RegExp(`(?:^|[\\s,])${p.name}\\s*=\\s*`, 'g');
    re.lastIndex = pos;
    const m = re.exec(input);
    if (!m) return null;
    starts.push({ from: m.index, value: m.index + m[0].length });
    pos = m.index + m[0].length;
  }
  const values = [];
  for (let i = 0; i < starts.length; i++) {
    const end = i + 1 < starts.length ? starts[i + 1].from : input.length;
    const v = normalizeValue(input.slice(starts[i].value, end).trim().replace(/,$/, ''));
    if (v === null) return null;
    values.push(v);
  }
  return values.join('\n');
}

const caseKey = (dataInput) =>
  dataInput
    .split('\n')
    .map((l) => normalizeValue(l) ?? l.trim())
    .join('\n');

// 官方範例 + 檔頭【測資】；檔頭和範例重複的只送一次
function collectCases(q, text) {
  const cases = (q.exampleTestcaseList || []).map((input, i) => ({ label: `範例 ${i + 1}`, input }));
  const meta = parseMeta(q);
  const header = parseHeaderCases(text);
  if (!header.length) return cases;
  if (!meta?.params || meta.classname) {
    console.log('（這題是 class 題，只送官方範例，檔頭【測資】不會送出）');
    return cases;
  }
  const keys = cases.map((c) => caseKey(c.input));
  header.forEach((h, i) => {
    const input = toDataInput(h.input, meta.params);
    if (input === null) {
      console.log(`（檔頭第 ${i + 1} 組測資格式無法解析，略過：${h.input}）`);
      return;
    }
    const dup = keys.indexOf(caseKey(input));
    if (dup !== -1) {
      cases[dup].headerExpected = h.expected;
      cases[dup].headerInput = h.input;
      return;
    }
    keys.push(caseKey(input));
    cases.push({ label: `檔頭 ${i + 1}`, input, headerExpected: h.expected, headerInput: h.input });
  });
  return cases;
}

// ---------- 題目內容 ----------

const QUESTION_QUERY = `query question($titleSlug: String!) {
  question(titleSlug: $titleSlug) {
    questionId questionFrontendId title titleSlug content difficulty status isPaidOnly
    exampleTestcaseList metaData codeSnippets { langSlug code }
  }
}`;

async function fetchQuestion(auth, slug) {
  const { question } = await graphql(auth, QUESTION_QUERY, { titleSlug: slug });
  if (!question) fail(`找不到題目「${slug}」，請確認 slug（網址 /problems/ 後面那段）。`);
  return question;
}

function parseMeta(q) {
  try {
    return JSON.parse(q.metaData);
  } catch {
    return null;
  }
}

function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&');
}

// 把題目 HTML 轉成適合放在註解裡的純文字
function htmlToText(html) {
  const text = html
    .replace(/<sup>(.*?)<\/sup>/g, '^$1')
    .replace(/<sub>(.*?)<\/sub>/g, '_$1')
    .replace(/<code>(.*?)<\/code>/g, '`$1`')
    .replace(/<li>/g, '- ')
    .replace(/<\/(p|li|ul|ol|pre|div)>|<br\s*\/?>/g, '\n')
    .replace(/<img[^>]*src="([^"]+)"[^>]*>/g, '[圖片] $1\n')
    .replace(/<[^>]+>/g, '');
  return decodeEntities(text)
    .split('\n')
    .map((l) => l.replace(/\t/g, '  ').replace(/\s+$/, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\n\n(\s*- )/g, '\n$1') // 清單項目之間不留空行
    .trim();
}

// 官方範例：[{ input: 'nums = [2,7,11,15], target = 9', output: '[0,1]' }]
function officialExamples(q) {
  const meta = parseMeta(q);
  const outputs = [...htmlToText(q.content || '').matchAll(/^\s*Output:?\s*(.+)$/gm)].map((m) =>
    m[1].replace(/`/g, '').trim()
  );
  const examples = q.exampleTestcaseList || [];
  return examples.map((tc, i) => {
    const values = tc.split('\n');
    const input =
      meta?.params && !meta.classname && meta.params.length === values.length
        ? meta.params.map((p, j) => `${p.name} = ${values[j]}`).join(', ')
        : values.join(', ');
    return { input, output: outputs.length === examples.length ? outputs[i] : null };
  });
}

// 不靠 Claude 時 pick 產生的檔案：英文原題 + 官方範例
function renderProblemFile(q, code) {
  const comment = (s) =>
    s
      .split('\n')
      .map((l) => (l ? ` * ${l.replace(/\*\//g, '* /')}` : ' *'))
      .join('\n');
  const examples = officialExamples(q);
  const width = Math.max(...examples.map((e) => e.input.length));
  const cases = examples.map((e) => `${e.input.padEnd(width)}  → ${e.output ?? '?'}`).join('\n');
  return `/**
 * @lc id=${q.questionFrontendId} slug=${q.titleSlug}
 *
 * 【題目】
${comment(htmlToText(q.content))}
 *
 * 【測資】
${comment(cases)}
 *
 * 【標籤】#${q.difficulty.toLowerCase()}
 */

${CODE_BEGIN}
${code}
${CODE_END}
`;
}

// ---------- 判題 ----------

const MIN_INTERVAL_MS = 10_000;
const POLL_TIMEOUT_MS = 60_000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 兩次 test / submit 至少間隔 10 秒；不足就等待
async function throttle() {
  let last = 0;
  try {
    last = Number(readFileSync(LAST_RUN_FILE, 'utf8')) || 0;
  } catch {}
  const wait = last + MIN_INTERVAL_MS - Date.now();
  if (wait > 0) {
    console.log(`距離上次送出不到 10 秒，等待 ${Math.ceil(wait / 1000)} 秒…`);
    await sleep(wait);
  }
  mkdirSync(STATE_DIR, { recursive: true });
  writeFileSync(LAST_RUN_FILE, String(Date.now()));
}

// 每秒查一次結果，直到 state === SUCCESS；最多 60 秒
async function pollResult(auth, id, timeoutHint = '') {
  const deadline = Date.now() + POLL_TIMEOUT_MS;
  while (Date.now() < deadline) {
    await sleep(1000);
    const r = await request(auth, 'GET', `/submissions/detail/${id}/check/`);
    if (process.env.LC_DEBUG) console.error(JSON.stringify(r, null, 2));
    if (r.state === 'SUCCESS') return r;
    process.stdout.write('.');
  }
  fail(`等待判題逾時（60 秒），id：${id}${timeoutHint}`);
}

// 用 interpret_solution 跑一批測資（不算正式提交）
async function interpret(auth, target, q, code, cases) {
  await throttle();
  const res = await request(auth, 'POST', `/problems/${target.slug}/interpret_solution/`, {
    lang: 'javascript',
    question_id: q.questionId,
    typed_code: code,
    data_input: cases.map((c) => c.input).join('\n'),
  });
  if (!res.interpret_id) fail(`沒有拿到 interpret_id：${JSON.stringify(res).slice(0, 300)}`);
  process.stdout.write('判題中');
  return pollResult(auth, res.interpret_id);
}

const indent = (s, pad = '    ') => String(s).split('\n').map((l) => pad + l).join('\n');

// 編譯錯誤、執行錯誤、超時等非答案錯誤；有處理就回傳 true
function printErrorResult(r) {
  if (r.status_code === 20 || r.compile_error) {
    console.log(`✗ ${r.status_msg || 'Compile Error'}`);
    console.log(indent(r.full_compile_error || r.compile_error || ''));
    return true;
  }
  if (r.status_code === 15 || r.runtime_error) {
    console.log(`✗ ${r.status_msg || 'Runtime Error'}`);
    console.log(indent(r.full_runtime_error || r.runtime_error || ''));
    if (r.last_testcase) console.log(`  輸入：\n${indent(r.last_testcase)}`);
    return true;
  }
  if (r.run_success === false || [12, 13, 14, 16].includes(r.status_code)) {
    console.log(`✗ ${r.status_msg || `狀態碼 ${r.status_code}`}`);
    if (r.last_testcase) console.log(`  輸入：\n${indent(r.last_testcase)}`);
    return true;
  }
  return false;
}

function printTestResult(r, cases) {
  console.log();
  const stdout = r.std_output_list || [];
  const showStdout = (i) => {
    if (stdout[i]?.trim()) console.log(`  stdout：\n${indent(stdout[i].trimEnd())}`);
  };
  if (printErrorResult(r)) {
    stdout.forEach((_, i) => showStdout(i));
    process.exitCode = 1;
    return;
  }

  const answers = r.code_answer || [];
  const expected = r.expected_code_answer || [];
  const compare = r.compare_result || '';
  let passed = 0;
  cases.forEach((c, i) => {
    const ok = compare[i] === '1';
    if (ok) passed++;
    console.log(`${ok ? '✓' : '✗'} ${c.label}`);
    if (!ok) {
      console.log(`  輸入：\n${indent(c.input)}`);
      console.log(`  預期：${expected[i] ?? '(無)'}`);
      console.log(`  實際：${answers[i] ?? '(無)'}`);
    }
    showStdout(i);
  });
  console.log();
  const total = cases.length;
  const runtime = r.status_runtime ? `，${r.status_runtime}` : '';
  // 注意：答錯時 status_msg 仍是 "Accepted"，要看 correct_answer
  if (r.correct_answer === true) {
    console.log(`全部通過 ${passed}/${total}${runtime}`);
  } else {
    console.log(`答錯：通過 ${passed}/${total}`);
    process.exitCode = 1;
  }
}

// 核對檔頭【測資】寫的預期答案和 LeetCode 官方解算出來的是否一致；回傳不一致的數量
function checkHeaderExpected(r, cases) {
  const expected = r.expected_code_answer || [];
  const checked = cases.filter((c) => c.headerExpected != null);
  if (!checked.length) return 0;
  if (!expected.length) {
    console.log('\n拿不到 LeetCode 的預期答案，無法核對檔頭測資。');
    return 0;
  }
  const wrong = [];
  cases.forEach((c, i) => {
    if (c.headerExpected == null || expected[i] == null) return;
    if (!sameAnswer(c.headerExpected, expected[i])) wrong.push({ c, official: expected[i] });
  });
  if (!wrong.length) {
    console.log(`\n檔頭測資的預期答案都和 LeetCode 一致（${checked.length} 組）`);
    return 0;
  }
  console.log(`\n⚠ 檔頭有 ${wrong.length} 組預期答案和 LeetCode 不一樣：`);
  for (const { c, official } of wrong) {
    console.log(`  ${c.headerInput}`);
    console.log(`    檔頭寫：${c.headerExpected}`);
    console.log(`    LeetCode：${official}`);
  }
  console.log('  （題目允許任意順序時，只是順序不同可以忽略）');
  return wrong.length;
}

function printSubmitResult(r) {
  console.log();
  const count =
    r.total_testcases != null ? `（通過 ${r.total_correct ?? 0}/${r.total_testcases} 筆測資）` : '';
  if (printErrorResult(r)) {
    if (count) console.log(count);
    process.exitCode = 1;
    return;
  }
  if (r.status_code === 10 && r.total_correct === r.total_testcases) {
    const pct = (p) => (p != null ? `，勝過 ${Number(p).toFixed(1)}%` : '');
    console.log(`✓ Accepted ${count}`);
    console.log(`  執行時間：${r.status_runtime}${pct(r.runtime_percentile)}`);
    console.log(`  記憶體：${r.status_memory}${pct(r.memory_percentile)}`);
    return;
  }
  console.log(`✗ ${r.status_msg || `狀態碼 ${r.status_code}`} ${count}`);
  const input = r.last_testcase || r.input_formatted || r.input;
  if (input) console.log(`  輸入：\n${indent(input)}`);
  if (r.expected_output != null) console.log(`  預期：${r.expected_output}`);
  if (r.code_output != null) console.log(`  實際：${r.code_output}`);
  if (r.std_output?.trim()) console.log(`  stdout：\n${indent(r.std_output.trimEnd())}`);
  process.exitCode = 1;
}

// ---------- 指令 ----------

async function whoami() {
  const auth = getAuth();
  const data = await graphql(auth, 'query { userStatus { isSignedIn username isPremium } }');
  const s = data.userStatus;
  if (!s?.isSignedIn) fail('未登入：Cookie 無效或已過期，請重新從瀏覽器取得。');
  console.log(`已登入：${s.username}${s.isPremium ? '（Premium）' : ''}`);
}

// 在根目錄開新題目（英文原題 + 官方範例）；寫過的題目要加 --again 才會開新版本
async function pick(arg, ...flags) {
  if (!arg) fail('用法：node lc.js pick <題號|slug> [--again | --review]');
  const auth = getAuth();
  const info = await lookupProblem(auth, arg);
  const existing = filesForId(info.id);
  if (flags.includes('--review')) return pickReview(auth, info, existing);
  if (existing.length && !flags.includes('--again')) {
    console.log(`第 ${info.id} 題已經寫過，不建新檔：`);
    console.log(existing.map((f) => `  ${relative(f)}`).join('\n'));
    console.log(`要再寫一個新版本：node lc.js pick ${info.id} --again`);
    return;
  }

  const q = await fetchQuestion(auth, info.slug);
  if (q.content == null) {
    fail(q.isPaidOnly ? `「${q.title}」是付費題目，需要 Premium 帳號。` : `無法取得「${q.title}」的題目內容。`);
  }
  const snippet = q.codeSnippets?.find((s) => s.langSlug === 'javascript');
  if (!snippet) fail(`「${q.title}」沒有 JavaScript 版本。`);

  const stem = `${q.questionFrontendId}. ${q.title.replace(/[/\\]/g, '-')}（${q.difficulty}）`;
  const taken = new Set(existing.map((f) => basename(f)));
  let name = `${stem}.js`;
  for (let n = 2; taken.has(name) || existsSync(join(ROOT, name)); n++) name = `${stem}-${n}.js`;

  const file = join(ROOT, name);
  writeFileSync(file, renderProblemFile(q, snippet.code), { flag: 'wx' }); // wx：檔案存在就失敗
  const status = { ac: '（帳號上已解過）', notac: '（帳號上試過未通過）' }[q.status] || '';
  console.log(`已建立：${relative(file)}`);
  console.log(`${q.questionFrontendId}. ${q.title} [${q.difficulty}]${status}`);
}

// 複習版：在根目錄建 -r1、-r2…，只帶舊檔的【題目】【測資】（標籤只留難度），程式碼是 LeetCode 的空樣板
async function pickReview(auth, info, existing) {
  if (!existing.length) fail(`第 ${info.id} 題還沒寫過，沒有東西可以複習。開新題：node lc.js pick ${info.id}`);
  const q = await fetchQuestion(auth, info.slug);
  const snippet = q.codeSnippets?.find((s) => s.langSlug === 'javascript');
  if (!snippet) fail(`「${q.title}」沒有 JavaScript 版本。`);

  const source = existing.find((f) => headerBlock(readFileSync(f, 'utf8')).includes('【題目】'));
  const content = source
    ? `${reviewHeader(headerBlock(readFileSync(source, 'utf8')), q)}\n\n${CODE_BEGIN}\n${snippet.code}\n${CODE_END}\n`
    : renderProblemFile(q, snippet.code);

  const round = Math.max(0, ...existing.map((f) => Number(basename(f).match(/-r(\d+)\.js$/)?.[1] || 0))) + 1;
  const name = `${q.questionFrontendId}. ${q.title.replace(/[/\\]/g, '-')}（${q.difficulty}）-r${round}.js`;
  const file = join(ROOT, name);
  writeFileSync(file, content, { flag: 'wx' });
  console.log(`已建立：${relative(file)}`);
  console.log(source ? `題目和測資取自 ${relative(source)}，沒有帶舊的解法。` : '舊檔沒有【題目】，改用英文原題。');
}

// 舊檔頭 → 複習版檔頭：補 @lc 行、【標籤】只留難度、拿掉【思路】（那是答案）
function reviewHeader(head, q) {
  const diff = ` * 【標籤】#${q.difficulty.toLowerCase()}`;
  let lines = head.trim().split('\n');
  const idea = lines.findIndex((l) => l.includes('【思路】'));
  if (idea !== -1) {
    const end = lines.findIndex((l, i) => i > idea && (l.includes('【') || l.includes('*/')));
    lines.splice(idea, end - idea); // 連同後面的空行一起拿掉，前一段後面的空行留著當分隔
  }
  if (lines.some((l) => l.includes('【標籤】'))) {
    lines = lines.map((l) => (l.includes('【標籤】') ? diff : l));
  } else {
    lines.splice(lines.length - 1, 0, ' *', diff);
  }
  if (!readLcHeader(head)) lines.splice(1, 0, ` * @lc id=${q.questionFrontendId} slug=${q.titleSlug}`, ' *');
  return lines.join('\n');
}

// 今天該複習的題目（排程規則在 lib/practice.mjs）；先做一次增量同步
async function review(...flags) {
  const json = flags.includes('--json');
  if (!flags.includes('--no-sync')) {
    try {
      const r = await syncAccount(getAuth(), { quiet: true });
      if (!json && r.fresh) console.log(`（已同步 ${r.fresh} 筆新提交）`);
    } catch (e) {
      if (!(e instanceof LcError)) throw e;
      if (!json) console.log(`（同步失敗，用上次的資料：${e.message.split('\n')[0]}）`);
    }
  }
  const { problems, account } = loadPractice(ROOT);
  const due = dueProblems(problems);
  if (json) {
    const pick = ({ num, title, difficulty, folder, newest, review, statusTags }) => ({ num, title, difficulty, folder, newest, review, statusTags });
    console.log(JSON.stringify(due.map(pick), null, 2));
    return;
  }
  if (!account) console.log('（沒有帳號資料，只依本地檔案排程；先跑 node lc.js sync 會準很多）');

  const soon = problems.filter((p) => p.review.overdue < 0 && p.review.overdue >= -7).length;
  if (!due.length) {
    console.log(`今天沒有到期的題目。接下來 7 天有 ${soon} 題到期。`);
    return;
  }
  const shown = flags.includes('--all') ? due : due.slice(0, 3);
  console.log(`今天該複習 ${due.length} 題${shown.length < due.length ? `，先做這 ${shown.length} 題` : ''}：\n`);
  for (const p of shown) {
    const r = p.review;
    const late = r.overdue === 0 ? '今天到期' : `逾期 ${r.overdue} 天`;
    console.log(`  ${p.num}. ${p.title}  ${p.difficulty ? p.difficulty[0].toUpperCase() + p.difficulty.slice(1) : ''}  ${p.folder}`);
    console.log(`       上次 ${r.last} · 熟練度 ${r.level}/${MAX_LEVEL} · ${late}${r.reason ? ` · ${r.reason}` : ''}`);
  }
  console.log(`\n開始複習：在 Claude Code 說「/review ${shown[0].num}」，或 node lc.js pick ${shown[0].num} --review`);
  if (shown.length < due.length) console.log('看全部：node lc.js review --all');
  console.log(`（熟練度 0～${MAX_LEVEL} 的複習間隔是 ${INTERVALS.join('、')} 天）`);
}

// 輸出題目資料（JSON），給 new-problem skill 用；刻意不抓 topic tags 和 hints，避免洩漏解法
async function fetchCmd(arg) {
  if (!arg) fail('用法：node lc.js fetch <題號|slug>');
  const auth = getAuth();
  const info = await lookupProblem(auth, arg);
  const q = await fetchQuestion(auth, info.slug);
  const meta = parseMeta(q);
  const out = {
    id: Number(q.questionFrontendId),
    slug: q.titleSlug,
    title: q.title,
    difficulty: q.difficulty,
    url: `${BASE}/problems/${q.titleSlug}/`,
    paidOnly: q.isPaidOnly,
    accountStatus: q.status, // 'ac' | 'notac' | null
    existingFiles: filesForId(info.id).map(relative),
    content: q.content == null ? null : htmlToText(q.content),
    params: meta?.params?.map((p) => ({ name: p.name, type: p.type })) ?? null,
    classname: meta?.classname ?? null,
    examples: q.content == null ? [] : officialExamples(q),
    snippet: q.codeSnippets?.find((s) => s.langSlug === 'javascript')?.code ?? null,
  };
  console.log(JSON.stringify(out, null, 2));
}

// 送官方範例 + 檔頭測資，看程式對不對（不算正式提交）
async function test(arg) {
  const auth = getAuth();
  const target = await resolveTarget(auth, arg);
  const { text, code } = extractCode(target.file);
  const q = await fetchQuestion(auth, target.slug);
  const cases = collectCases(q, text);
  if (!cases.length) fail('這題沒有可以送出的測資。');

  console.log(`測試 ${relative(target.file)}（${cases.length} 組測資）`);
  const result = await interpret(auth, target, q, code, cases);
  printTestResult(result, cases);
  checkHeaderExpected(result, cases);
}

// 只核對檔頭【測資】的預期答案（開題後用，不管程式寫了沒）
async function verify(arg) {
  const auth = getAuth();
  const target = await resolveTarget(auth, arg);
  const { text, code } = extractCode(target.file);
  const q = await fetchQuestion(auth, target.slug);
  const cases = collectCases(q, text);
  if (!cases.some((c) => c.headerExpected != null)) fail('檔頭【測資】沒有可以核對的預期答案。');

  console.log(`核對 ${relative(target.file)} 的檔頭測資`);
  const result = await interpret(auth, target, q, code, cases);
  console.log();
  if (checkHeaderExpected(result, cases)) process.exitCode = 1;
}

// 正式提交：任何失敗都不自動重送，避免重複提交
async function submit(arg) {
  const auth = getAuth();
  const target = await resolveTarget(auth, arg);
  const { code } = extractCode(target.file);
  const q = await fetchQuestion(auth, target.slug);
  const slug = target.slug;

  await throttle();
  console.log(`提交 ${relative(target.file)}`);
  let res;
  try {
    res = await request(auth, 'POST', `/problems/${slug}/submit/`, {
      lang: 'javascript',
      questionSlug: slug,
      question_id: q.questionId,
      typed_code: code,
    });
  } catch (e) {
    if (e instanceof LcError) {
      e.message += `\n提交可能已送達，請先到 https://leetcode.com/problems/${slug}/submissions/ 確認，不要直接重送。`;
    }
    throw e;
  }
  const id = res.submission_id;
  if (!id) fail(`沒有拿到 submission_id：${JSON.stringify(res).slice(0, 300)}`);
  const url = `https://leetcode.com/submissions/detail/${id}/`;
  process.stdout.write(`submission id：${id}\n判題中`);
  const result = await pollResult(auth, id, `\n結果請到 ${url} 查看，不要重送。`);
  printSubmitResult(result);
  console.log(`  ${url}`);
}

const SUBMISSION_LIST_QUERY = `query submissionList($offset: Int!, $limit: Int!) {
  submissionList(offset: $offset, limit: $limit) {
    hasNext
    submissions { id statusDisplay lang timestamp titleSlug runtime memory }
  }
}`;
const SUBMISSION_PAGE = 20;

// 把帳號的解題狀態和提交紀錄存到 .lc/（給刷題報告用）
// 預設只抓上次之後的新提交；--full 全部重抓。中途失敗不寫檔，下次重跑即可
async function sync(...flags) {
  const r = await syncAccount(getAuth(), { full: flags.includes('--full') });
  console.log(`已同步：帳號已解 ${r.ac} 題、試過未通過 ${r.notac} 題，提交紀錄共 ${r.total} 筆（新增 ${r.fresh}）`);
}

async function syncAccount(auth, { full = false, quiet = false } = {}) {
  const cat = await loadCatalog(auth, true);
  if (!cat.user) fail('未登入：Cookie 無效或已過期，請重新從瀏覽器取得。');

  let old = [];
  if (!full && existsSync(SUBMISSIONS_FILE)) {
    old = JSON.parse(readFileSync(SUBMISSIONS_FILE, 'utf8')).submissions || [];
  }
  const known = new Set(old.map((s) => s.id));
  const fresh = [];
  for (let offset = 0; ; offset += SUBMISSION_PAGE) {
    if (offset) await sleep(1500);
    const { submissionList: page } = await graphql(auth, SUBMISSION_LIST_QUERY, { offset, limit: SUBMISSION_PAGE });
    if (!page) fail('拿不到提交紀錄（submissionList 是空的）。');
    let reachedKnown = false;
    for (const s of page.submissions) {
      if (known.has(s.id)) {
        reachedKnown = true;
        break;
      }
      fresh.push({
        id: s.id,
        slug: s.titleSlug,
        status: s.statusDisplay,
        lang: s.lang,
        ts: Number(s.timestamp),
        runtime: s.runtime,
        memory: s.memory,
      });
    }
    if (!quiet) process.stdout.write(`\r讀取提交紀錄：新增 ${fresh.length} 筆`);
    if (reachedKnown || !page.hasNext) break;
  }
  if (!quiet) console.log();

  const submissions = [...fresh, ...old];
  writeFileSync(SUBMISSIONS_FILE, JSON.stringify({ syncedAt: new Date().toISOString(), submissions }));
  return {
    ac: Object.values(cat.byId).filter((p) => p.status === 'ac').length,
    notac: Object.values(cat.byId).filter((p) => p.status === 'notac').length,
    total: submissions.length,
    fresh: fresh.length,
  };
}

async function progress() {
  const auth = getAuth();
  const data = await request(auth, 'GET', '/api/problems/all/');
  if (!data.user_name) fail('未登入：Cookie 無效或已過期，請重新從瀏覽器取得。');
  const pairs = data.stat_status_pairs || [];

  const totals = { 1: 0, 2: 0, 3: 0 };
  for (const p of pairs) totals[p.difficulty.level]++;
  const solved = { 1: data.ac_easy, 2: data.ac_medium, 3: data.ac_hard };

  console.log(`已解 ${data.num_solved} / ${data.num_total ?? pairs.length}`);
  for (const lv of [1, 2, 3]) {
    console.log(`  ${LEVELS[lv].padEnd(6)} ${String(solved[lv]).padStart(4)} / ${totals[lv]}`);
  }

  const list = (status) =>
    pairs
      .filter((p) => p.status === status)
      .sort((a, b) => a.stat.frontend_question_id - b.stat.frontend_question_id)
      .map(
        (p) =>
          `  ${String(p.stat.frontend_question_id).padStart(4)}. ${p.stat.question__title} ` +
          `[${LEVELS[p.difficulty.level]}]  ${p.stat.question__title_slug}`
      );

  const tried = list('notac');
  console.log(`\n試過未通過（${tried.length}）`);
  console.log(tried.length ? tried.join('\n') : '  （無）');
  const ac = list('ac');
  console.log(`\n已解（${ac.length}）`);
  console.log(ac.length ? ac.join('\n') : '  （無）');
}

function relative(file) {
  return file.startsWith(ROOT + '/') ? file.slice(ROOT.length + 1) : file;
}

const COMMANDS = { whoami, pick, fetch: fetchCmd, test, verify, submit, sync, review, progress };

function usage() {
  console.log(`用法：node lc.js <指令>

  whoami                    確認 Cookie 有效，顯示使用者名稱
  pick <題目> [--again]     在根目錄開新題目（英文原題 + 官方範例）
  pick <題目> --review      建複習版（-r1）：沿用舊檔的題目和測資，程式碼是空樣板
  fetch <題目>              輸出題目資料 JSON（給 /new-problem 用）
  test [題目]               送官方範例 + 檔頭【測資】遠端執行（不算正式提交）
  verify [題目]             只核對檔頭【測資】的預期答案對不對
  submit [題目]             正式提交並顯示結果
  sync [--full]             同步帳號的解題狀態和提交紀錄到 .lc/（給刷題報告用）
  review [--all] [--json]   今天該複習的題目（會先同步帳號）
  progress                  顯示各難度已解題數，以及已解、試過未過的題目

<題目> 可以是題號（56）、slug（merge-intervals）或檔案路徑。
test / verify / submit 省略題目時，使用最近修改的解題檔。
設定 LC_DEBUG=1 可印出判題 API 的原始回應。`);
}

async function main() {
  loadEnv();
  const [cmd, ...args] = process.argv.slice(2);
  if (!cmd || !COMMANDS[cmd]) {
    usage();
    process.exitCode = cmd ? 1 : 0;
    return;
  }
  try {
    await COMMANDS[cmd](...args);
  } catch (e) {
    if (e instanceof LcError) {
      console.error(`錯誤：${e.message}`);
      process.exitCode = 1;
    } else {
      throw e;
    }
  }
}

main();
