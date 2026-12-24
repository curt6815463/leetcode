/**
 * 【題目】
 * 一個 m x n 的網格，機器人從左上角出發，每一步只能往右或往下走一格。
 * 回傳走到右下角總共有幾條不同的路徑。
 *
 * 【測資】
 * m = 3, n = 7    → 28
 * m = 3, n = 2    → 3     （右↓↓、↓右↓、↓↓右）
 * m = 3, n = 3    → 6
 * m = 1, n = 5    → 1     （只有一列，只能一路往右）
 * m = 1, n = 1    → 1     （起點就是終點）
 *
 * 【思路】
 * 二維 dp：dp[row][col] = 走到這格的路徑數。
 * 只能從左邊或上面來，所以 dp[row][col] = 左 + 上（超出邊界當 0）。
 * dp[0][0] = 1，答案在右下角。
 *
 * 【標籤】#動態規劃 #二維dp
 */

/**
 * @param {number} m
 * @param {number} n
 * @return {number}
 */
var uniquePaths = function (m, n) {
  let dp = Array.from({ length: n }, () => new Array(m).fill(0));
  dp[0][0] = 1
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < m; col++) {
      if(row === 0 && col === 0) continue

      let prevLeft = col - 1 < 0 ? 0 : dp[row][col - 1];
      let prevTop = row - 1 < 0 ? 0 : dp[row - 1][col];
      dp[row][col] = prevLeft + prevTop
    }
  }
  return dp[n - 1][m - 1];
};
console.log('uniquePaths(3,2)', uniquePaths(3,2))
