#!/usr/bin/env node
// 個人用 LeetCode CLI（leetcode.com + JavaScript）
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const BASE = 'https://leetcode.com';
const DEFAULT_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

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

// ---------- 題目 ----------

const PROBLEMS_DIR = join(ROOT, 'problems');
const CODE_BEGIN = '// @lc code=begin';
const CODE_END = '// @lc code=end';

const QUESTION_QUERY = `query question($titleSlug: String!) {
  question(titleSlug: $titleSlug) {
    questionId questionFrontendId title titleSlug content difficulty status isPaidOnly
    exampleTestcaseList codeSnippets { langSlug code }
  }
}`;

async function fetchQuestion(auth, slug) {
  const { question } = await graphql(auth, QUESTION_QUERY, { titleSlug: slug });
  if (!question) fail(`找不到題目「${slug}」，請確認 slug（網址 /problems/ 後面那段）。`);
  return question;
}

// 在 problems/ 找 <題號>-<slug>.js
function findProblemFile(slug) {
  if (!existsSync(PROBLEMS_DIR)) return null;
  const name = readdirSync(PROBLEMS_DIR).find((f) => f.endsWith(`-${slug}.js`) && /^\d+-/.test(f));
  return name ? join(PROBLEMS_DIR, name) : null;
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

function renderProblemFile(q, code) {
  const desc = htmlToText(q.content)
    .split('\n')
    .map((l) => (l ? ` * ${l.replace(/\*\//g, '* /')}` : ' *'))
    .join('\n');
  return `/*
 * ${q.questionFrontendId}. ${q.title}
 * https://leetcode.com/problems/${q.titleSlug}/
 * 難度：${q.difficulty}
 *
${desc}
 */

${CODE_BEGIN}
${code}
${CODE_END}
`;
}

// ---------- 判題 ----------

const LAST_RUN_FILE = join(ROOT, '.lc-last-run');
const MIN_INTERVAL_MS = 10_000;
const POLL_TIMEOUT_MS = 60_000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 讀解答檔，只取標記中間的程式碼
function readSolution(slug) {
  const file = findProblemFile(slug);
  if (!file) fail(`找不到 problems/*-${slug}.js，請先執行 node lc.js pick ${slug}`);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  const begin = lines.findIndex((l) => l.trim() === CODE_BEGIN);
  const end = lines.findIndex((l) => l.trim() === CODE_END);
  if (begin === -1 || end === -1 || end < begin) {
    fail(`${relative(file)} 缺少 ${CODE_BEGIN} / ${CODE_END} 標記`);
  }
  const code = lines.slice(begin + 1, end).join('\n');
  if (!code.trim()) fail(`${relative(file)} 標記中間沒有程式碼`);
  return { file, code };
}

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

function printTestResult(r, testcases) {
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
  testcases.forEach((input, i) => {
    const ok = compare[i] === '1';
    if (ok) passed++;
    console.log(`${ok ? '✓' : '✗'} 測資 ${i + 1}`);
    if (!ok) {
      console.log(`  輸入：\n${indent(input)}`);
      console.log(`  預期：${expected[i] ?? '(無)'}`);
      console.log(`  實際：${answers[i] ?? '(無)'}`);
    }
    showStdout(i);
  });
  console.log();
  const total = testcases.length;
  const runtime = r.status_runtime ? `，${r.status_runtime}` : '';
  // 注意：答錯時 status_msg 仍是 "Accepted"，要看 correct_answer
  if (r.correct_answer === true) {
    console.log(`全部通過 ${passed}/${total}${runtime}`);
  } else {
    console.log(`答錯：通過 ${passed}/${total}`);
    process.exitCode = 1;
  }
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

async function pick(slug) {
  if (!slug) fail('用法：node lc.js pick <slug>');
  const existing = findProblemFile(slug);
  if (existing) {
    console.log(`檔案已存在，不覆蓋：${relative(existing)}`);
    return;
  }

  const auth = getAuth();
  const q = await fetchQuestion(auth, slug);
  if (q.content == null) {
    fail(q.isPaidOnly ? `「${q.title}」是付費題目，需要 Premium 帳號。` : `無法取得「${q.title}」的題目內容。`);
  }
  const snippet = q.codeSnippets?.find((s) => s.langSlug === 'javascript');
  if (!snippet) fail(`「${q.title}」沒有 JavaScript 版本。`);

  mkdirSync(PROBLEMS_DIR, { recursive: true });
  const file = join(PROBLEMS_DIR, `${q.questionFrontendId}-${q.titleSlug}.js`);
  try {
    writeFileSync(file, renderProblemFile(q, snippet.code), { flag: 'wx' }); // wx：檔案存在就失敗
  } catch (e) {
    if (e.code === 'EEXIST') return console.log(`檔案已存在，不覆蓋：${relative(file)}`);
    throw e;
  }
  const status = { ac: '（已解過）', notac: '（試過未通過）' }[q.status] || '';
  console.log(`已建立：${relative(file)}`);
  console.log(`${q.questionFrontendId}. ${q.title} [${q.difficulty}]${status}`);
}

async function test(slug) {
  if (!slug) fail('用法：node lc.js test <slug>');
  const { file, code } = readSolution(slug);
  const auth = getAuth();
  const q = await fetchQuestion(auth, slug);
  const testcases = q.exampleTestcaseList || [];
  if (!testcases.length) fail('這題沒有範例測資。');

  await throttle();
  console.log(`測試 ${relative(file)}（${testcases.length} 筆範例測資）`);
  const res = await request(auth, 'POST', `/problems/${slug}/interpret_solution/`, {
    lang: 'javascript',
    question_id: q.questionId,
    typed_code: code,
    data_input: testcases.join('\n'),
  });
  if (!res.interpret_id) fail(`沒有拿到 interpret_id：${JSON.stringify(res).slice(0, 300)}`);
  process.stdout.write('判題中');
  const result = await pollResult(auth, res.interpret_id);
  printTestResult(result, testcases);
}

// 正式提交：任何失敗都不自動重送，避免重複提交
async function submit(slug) {
  if (!slug) fail('用法：node lc.js submit <slug>');
  const { file, code } = readSolution(slug);
  const auth = getAuth();
  const q = await fetchQuestion(auth, slug);

  await throttle();
  console.log(`提交 ${relative(file)}`);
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

const LEVELS = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };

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

const COMMANDS = { whoami, pick, test, submit, progress };

function usage() {
  console.log(`用法：node lc.js <指令>

  whoami          確認 Cookie 有效，顯示使用者名稱
  pick <slug>     抓題目，產生 problems/<題號>-<slug>.js
  test <slug>     用範例測資遠端執行（不算正式提交）
  submit <slug>   正式提交並顯示結果
  progress        顯示各難度已解題數，以及已解、試過未過的題目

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
