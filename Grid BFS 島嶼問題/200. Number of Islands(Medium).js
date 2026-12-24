/**
 * 【題目】
 * 給一個由 "1"（陸地）和 "0"（水）組成的二維網格，算出島嶼的數量。
 * 上下左右相連的陸地算同一座島，斜對角不算相連。
 *
 * 【測資】
 * grid = [
 *   ["1", "1", "0", "0", "0"],
 *   ["1", "1", "0", "0", "0"],
 *   ["0", "0", "1", "0", "0"],
 *   ["0", "0", "0", "1", "1"],
 * ]                                         → 3
 *
 * grid = [["1", "0", "1"], ["1", "1", "1"]]  → 1
 * grid = [["1", "0"], ["0", "1"]]            → 2   （斜對角不相連）
 * grid = [["0", "0"], ["0", "0"]]            → 0
 *
 * 【思路】
 * 掃整張網格，遇到 '1' 就是一座新島嶼，島嶼數 +1。
 * 從這格開始 BFS，往上下左右擴散，把相連的 '1' 都標成 null（標記走過），整座島就被「淹掉」了。
 * 之後再遇到的 '1' 一定是另一座島。
 * 注意：推進 queue 時就要標記，不然同一格會被推好幾次。
 *
 * 【標籤】#網格BFS #BFS #原地標記
 */

/**
 * @param {character[][]} grid
 * @return {number}
 */
var numIslands = function (grid) {
  let isLandCounts = 0
  for (let row = 0; row < grid.length; row++) {
    for (let column = 0; column < grid[row].length; column++) {
      if (grid[row][column] === null) continue;

      if (grid[row][column] === "1") {
        let queue = [{ row, column }];
        while (queue.length > 0) {
          let { row, column } = queue.shift();

          // top
          if (row - 1 >= 0 && grid[row - 1][column] === "1") {
            queue.push({ row: row - 1, column });
            grid[row - 1][column] = null;
          }

          // right
          if (column + 1 < grid[row].length && grid[row][column + 1] === "1") {
            queue.push({ row, column: column + 1 });
            grid[row][column + 1] = null;
          }

          // bottom
          if (row + 1 < grid.length && grid[row + 1][column] === "1") {
            queue.push({ row: row + 1, column });
            grid[row + 1][column] = null;
          }

          //left
          if (column - 1 >= 0 && grid[row][column - 1] === "1") {
            queue.push({ row, column: column - 1 });
            grid[row][column - 1] = null;
          }
        }
        isLandCounts++;
      }
    }
  }
  return isLandCounts++;
};

const result = numIslands([
  ["1", "0", "1"],
  ["1", "1", "1"],
]);
console.log(result);
