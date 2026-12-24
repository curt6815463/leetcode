# LeetCode 刷題 repo

每天刷題的紀錄。用 JavaScript 解題，`lc.js` 把程式碼送到 leetcode.com 測試、提交；Claude Code 的 skill 負責開題、講解結果、歸類和刷題報告。

- 執行環境：Node.js 20+，零依賴
- 只支援 leetcode.com 和 JavaScript

## 每天的流程

| 步驟 | 在 Claude Code 說 | 或自己打指令／按鍵 |
|---|---|---|
| 開題 | `/new-problem 128` | `node lc.js pick 128`（英文原題，不改寫） |
| 寫程式 | — | 在編輯器寫 |
| 測試 | 「測一下」 | VS Code「LC: 測試目前檔案」或 `node lc.js test 128` |
| 提交 | 「交」 | VS Code「LC: 提交目前檔案」或 `node lc.js submit 128` |
| 歸類 | 「歸類」／`/organize-solutions` | — |
| 複習 | 「今天該複習什麼」／`/review 739` | `node lc.js review`、`node lc.js pick 739 --review` |
| commit | 「commit」 | — |

- `/new-problem`：用 `lc.js fetch` 抓官方題目，改寫成繁中【題目】，挑邊界【測資】，再用 `lc.js verify` 讓 LeetCode 核對預期答案。不洩漏解法。
- 「測一下」「交」：Claude 跑 `lc.js`，只說錯在哪組測資、你的輸出是什麼，不說怎麼改。說「給提示」才分級給提示。
- `/review`：列出今天到期的題目，建一份只有題目和測資的複習版（`-r1`），不帶舊解法。提交後熟練度自動更新。
- `/organize-solutions`：讀你的程式碼，搬進主題資料夾、補解法標籤，跑 `lc.js sync` 同步帳號資料，再更新刷題報告（提交日曆、每題提交次數、帳號和 repo 對照）。

## 設定

```sh
cp .env.example .env
```

用瀏覽器登入 leetcode.com，從 DevTools → Application → Cookies → `https://leetcode.com` 複製以下欄位到 `.env`：

| `.env` | Cookie | |
|---|---|---|
| `LEETCODE_SESSION` | `LEETCODE_SESSION` | 必填 |
| `LEETCODE_CSRFTOKEN` | `csrftoken` | 必填 |
| `LEETCODE_CFCLEARANCE` | `cf_clearance` | 選填，被 Cloudflare 擋下時才需要 |
| `LEETCODE_USER_AGENT` | Console 執行 `navigator.userAgent` | 選填，有填 `cf_clearance` 時必須一起填 |

`.env` 已列在 `.gitignore`，不要 commit。Cookie 約兩週過期，登出也會失效；出現 403 時重新複製即可。

### VS Code 快捷鍵（選用）

`.vscode/tasks.json` 已經有「LC: 測試目前檔案」「LC: 提交目前檔案」「LC: 核對檔頭測資」「LC: 開新題目（英文原題）」，可以從 Command Palette →「Tasks: Run Task」執行。執行前會自動存檔。

想綁快捷鍵的話，打開 Command Palette →「Preferences: Open Keyboard Shortcuts (JSON)」加上：

```json
{ "key": "ctrl+alt+t", "command": "workbench.action.tasks.runTask", "args": "LC: 測試目前檔案" },
{ "key": "ctrl+alt+s", "command": "workbench.action.tasks.runTask", "args": "LC: 提交目前檔案" }
```

## 指令

```sh
node lc.js whoami                 # 確認 Cookie 有效
node lc.js pick <題目> [--again]  # 在根目錄開新題目（英文原題 + 官方範例）
node lc.js fetch <題目>           # 輸出題目資料 JSON（給 /new-problem 用）
node lc.js test [題目]            # 送官方範例 + 檔頭【測資】遠端執行，不算正式提交
node lc.js verify [題目]          # 只核對檔頭【測資】的預期答案對不對
node lc.js submit [題目]          # 正式提交
node lc.js sync [--full]          # 同步帳號的解題狀態和提交紀錄到 .lc/（給刷題報告用）
node lc.js review [--all]         # 今天該複習的題目（會先同步）
node lc.js pick <題目> --review   # 建複習版 -r1：沿用舊檔的題目和測資，程式碼是空樣板
node lc.js progress               # 各難度解題數、已解與試過未過的題目
```

`<題目>` 可以是：

- 題號：`56`
- slug：`merge-intervals`（題目網址 `/problems/` 後面那段）
- 檔案路徑：`"Stack 堆疊/394. Decode String(recursive).js"`

給題號時會在整個 repo 找同題號的檔案。有多個版本時用最近修改的那個，並列出其他版本；要指定版本就給路徑。省略題目時，用最近修改的解題檔。

## 解題檔

檔名：`題號. 英文題目名稱（難度）.js`，開題時放根目錄，歸類後搬進主題資料夾。

```js
/**
 * @lc id=56 slug=merge-intervals
 *
 * 【題目】
 * 給一個區間陣列 intervals，把所有重疊的區間合併後回傳。輸入不保證有排序。
 *
 * 【測資】
 * intervals = [[1,3],[2,6],[8,10],[15,18]]    → [[1,6],[8,10],[15,18]]
 * intervals = [[1,4],[4,5]]                    → [[1,5]]   （端點相接也算重疊）
 * intervals = [[1,1]]                          → [[1,1]]
 *
 * 【標籤】#medium #排序
 */

// @lc code=begin
/**
 * @param {number[][]} intervals
 * @return {number[][]}
 */
var merge = function(intervals) {

};
// @lc code=end

// 標記外面可以寫本機測試，不會送出
```

- `@lc id=… slug=…`：`lc.js` 靠它知道是哪一題。沒有這行時改用檔名開頭的題號。
- `test` / `submit` 只送 `@lc code=begin` 和 `@lc code=end` 之間的程式碼。**舊檔沒有標記也能送**：會送出檔頭註解之後的全部內容，包括檔尾的 `console.log`（輸出會顯示在 stdout）。
- 【測資】每組寫成 `參數 = 值 → 答案`，多個參數用逗號隔開，值用 JSON 格式（字串用雙引號）。`test` 會把它們跟官方範例一起送出，並核對你寫的答案和 LeetCode 官方解算出來的是否一致。可以跨多行（例如二維網格），最後一行要有 `→`；全形括號 `（）` 裡是註解。class 題（例如 LRU Cache）只送官方範例。
- 【標籤】：`#easy` / `#medium` / `#hard` 是難度，其他是歸類時補的解法標籤；`#要再刷` 這類狀態標籤自己加。

## 複習排程

每題有熟練度 0～5，對應的複習間隔是 1、3、7、14、30、60 天。熟練度依 LeetCode 的提交紀錄計算，每天的提交算一次練習：

| 當天結果 | 熟練度 |
|---|---|
| 第一次提交就 AC | +1（最高 5） |
| 錯 1～2 次後 AC | 不變 |
| 錯 3 次以上才 AC | −1 |
| 沒有 AC | 歸 0 |

- 下次複習日 = 最後練習日 + 間隔。到期的題目依「逾期天數 ÷ 間隔」排序，熟練度低的會排前面。
- 最新版本的檔頭有 `#看解答`：熟練度最多 0；有 `#要再刷`：最多 1。重刷之後把標籤拿掉就會恢復。
- 寫了沒提交的題目（包括還沒交的 `-r1`）從 0 開始算，所以**複習一定要提交才會算數**。
- 相隔 120 天以上的提交視為重新開始（例如幾年前解過、最近重刷）。
- 規則在 `lib/practice.mjs`，刷題報告和 `lc.js review` 共用。

## 行為說明

- 兩次 `test` / `verify` / `submit` 至少間隔 10 秒，不足會自動等待（時間記在 `.lc/last-run`）
- 題號和 slug 的對照表快取在 `.lc/problems.json`；遇到快取裡沒有的新題目會自動重抓
- `sync` 預設只抓上次之後的新提交；中途失敗不會寫檔，重跑即可。`--full` 會全部重抓
- `.lc/` 已列在 `.gitignore`
- 判題結果最多等 60 秒，逾時會印出 submission id
- `submit` 失敗時不會自動重送；送出時出錯請先到網站確認是否已提交
- 遇到 403 或 429 不會自動重試
- 設定 `LC_DEBUG=1` 可印出判題 API 的原始回應，例如 `LC_DEBUG=1 node lc.js test 56`

## API 備註

使用的是 LeetCode 非官方 API，可能隨時變動。已知行為：

- `test` 答錯時 `status_msg` 仍是 `"Accepted"`，是否答對要看 `correct_answer`
- JavaScript 的語法錯誤會回報為 Runtime Error，不是 Compile Error
- `interpret_solution` 偶爾會被 Cloudflare 擋下（403），可以補上 `cf_clearance` 和 User-Agent
- 用空的 function 跑 `interpret_solution` 也拿得到官方預期答案，`verify` 就是靠這個
