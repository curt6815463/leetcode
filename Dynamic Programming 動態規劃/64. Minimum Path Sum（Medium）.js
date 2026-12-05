/**
 * 【題目】
 * 給一個 m x n 的網格 grid，每格是非負整數。從左上角走到右下角，每一步只能往右或往下，
 * 回傳路徑上所有數字加總的最小值。
 *
 * 【測資】
 * grid = [[1, 3, 1],
 *         [1, 5, 1],
 *         [4, 2, 1]]       → 7    （1→3→1→1→1）
 *
 * grid = [[1, 2, 3],
 *         [4, 5, 6]]       → 12   （1→2→3→6）
 *
 * grid = [[5]]             → 5    （起點就是終點）
 * grid = [[1, 2, 3]]       → 6    （只有一列）
 * grid = [[1], [2], [3]]   → 6    （只有一行）
 *
 * 【標籤】#動態規劃 #二維dp
 */

/**
 * @param {number[][]} grid
 * @return {number}
 */
var minPathSum = function (grid) {
  let row = grid.length;
  let col = grid[0].length;
  let dp = Array.from({ length: row }, () => new Array(col).fill(0));
  dp[0][0] = grid[0][0];

  for (let i = 0; i < row; i++) {
    for (let j = 0; j < col; j++) {
      if (i === 0 && j === 0) continue;
      const prevTop = i - 1 < 0 ? Infinity : dp[i - 1][j];
      const prevLeft = j - 1 < 0 ? Infinity : dp[i][j - 1];
      dp[i][j] = Math.min(prevTop, prevLeft) + grid[i][j];
    }
  }
  return dp[row - 1][col - 1];
};

console.log(
  minPathSum([
    [1, 3, 1],
    [1, 5, 1],
    [4, 2, 1],
  ]),
);
