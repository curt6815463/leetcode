# LeetCode CLI

個人用的 LeetCode 命令列工具：在本機寫 JavaScript 解答，提交到 leetcode.com，並查看解題進度。

- 執行環境：Node.js 20+，零依賴
- 只支援 leetcode.com 和 JavaScript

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

## 指令

```sh
node lc.js whoami           # 確認 Cookie 有效
node lc.js pick <slug>      # 抓題目，產生 problems/<題號>-<slug>.js
node lc.js test <slug>      # 用範例測資遠端執行，不算正式提交
node lc.js submit <slug>    # 正式提交
node lc.js progress         # 各難度解題數、已解與試過未過的題目
```

`<slug>` 是題目網址 `/problems/` 後面那段，例如 `two-sum`。

## 解答檔

```js
/*
 * 1. Two Sum
 * https://leetcode.com/problems/two-sum/
 * 難度：Easy
 * ...題目描述
 */

// @lc code=begin
var twoSum = function(nums, target) {};
// @lc code=end
```

- `test` / `submit` 只送出兩個標記之間的程式碼，標記外可以自由寫筆記或本機測試
- `pick` 不會覆蓋已存在的檔案

## 行為說明

- 兩次 `test` / `submit` 至少間隔 10 秒，不足會自動等待（時間記在 `.lc-last-run`）
- 判題結果最多等 60 秒，逾時會印出 submission id
- `submit` 失敗時不會自動重送；送出時出錯請先到網站確認是否已提交
- 遇到 403 或 429 不會自動重試
- 設定 `LC_DEBUG=1` 可印出判題 API 的原始回應，例如 `LC_DEBUG=1 node lc.js test two-sum`

## API 備註

使用的是 LeetCode 非官方 API，可能隨時變動。已知行為：

- `test` 答錯時 `status_msg` 仍是 `"Accepted"`，是否答對要看 `correct_answer`
- JavaScript 的語法錯誤會回報為 Runtime Error，不是 Compile Error
- `interpret_solution` 偶爾會被 Cloudflare 擋下（403），可以補上 `cf_clearance` 和 User-Agent
