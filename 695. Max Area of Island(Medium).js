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
