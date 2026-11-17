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
