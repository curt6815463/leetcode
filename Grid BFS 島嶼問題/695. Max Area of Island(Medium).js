/**
 * 【題目】
 * 給一個由 1（陸地）和 0（水）組成的二維網格，回傳最大那座島嶼的面積（格子數）。
 * 上下左右相連的陸地算同一座島；沒有島嶼則回傳 0。
 *
 * 【測資】
 * grid = [
 *   [0, 0, 1, 0],
 *   [1, 1, 1, 0],
 *   [0, 0, 0, 1],
 * ]                               → 4
 *
 * grid = [[1, 1], [1, 1]]         → 4
 * grid = [[1, 0], [0, 1]]         → 1   （斜對角不相連）
 * grid = [[0, 0, 0]]              → 0
 *
 * 【思路】
 * 跟 200 一樣掃網格，遇到 1 就 BFS 淹掉整座島。
 * 差別是 BFS 時數每次從 queue 取出的格子，就是這座島的面積，更新 maxArea。
 * 四個方向寫成 dirs 陣列，比 200 一個一個寫簡潔。
 *
 * 【標籤】#網格BFS #BFS #原地標記
 */

/**
 * @param {number[][]} grid
 * @return {number}
 */
var maxAreaOfIsland = function (grid) {
  const rowLength = grid.length;
  const colLength = grid[0].length;
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  let maxArea = 0;

  for (let row = 0; row < rowLength; row++) {
    for (let col = 0; col < colLength; col++) {
      if (grid[row][col] !== 1) continue;

      let queue = [[row, col]];
      grid[row][col] = null;
      let area = 0;
      while (queue.length > 0) {
        const [row, col] = queue.shift();
        for (const dir of dirs) {
          const [deltaRow, deltaCol] = dir;
          if (
            row + deltaRow >= 0 &&
            row + deltaRow < rowLength &&
            col + deltaCol >= 0 &&
            col + deltaCol < colLength &&
            grid[row + deltaRow][col + deltaCol] === 1
          ) {
            queue.push([row + deltaRow, col + deltaCol]);
            grid[row + deltaRow][col + deltaCol] = null;
          }
        }
        area++;
      }
      if (area > maxArea) maxArea = area;
    }
  }
  return maxArea;
};
