/**
 * 【題目】
 * 給一個 m x n 的整數矩陣 matrix 和一個 target，判斷 target 是否在矩陣中，回傳 true / false。
 * 矩陣保證：每一列由左到右遞增，且每一列的第一個數都比上一列的最後一個數大。
 * 要求時間複雜度 O(log(m * n))。
 *
 * 【測資】
 * matrix = [[1, 3, 5, 7],
 *           [10, 11, 16, 20],
 *           [23, 30, 34, 60]], target = 3     → true
 * 同上 matrix, target = 13                     → false
 * 同上 matrix, target = 60                     → true   （矩陣最後一個數）
 * 同上 matrix, target = 0                      → false  （比所有數都小）
 * matrix = [[1]], target = 1                   → true
 *
 * 【思路】
 * 兩次二分搜尋。
 * 1. 先對每列的第一個數二分，找出 target 可能在哪一列（結束時 left - 1 就是最後一個 <= target 的列）。
 * 2. 再在那一列裡做一般二分。
 * （也可以把整個矩陣當成長度 m*n 的一維陣列，一次二分。）
 *
 * 【標籤】#medium #二分搜尋 #找左邊界 #精確查找
 */

/**
 * @param {number[][]} matrix
 * @param {number} target
 * @return {boolean}
 */
var searchMatrix = function (matrix, target) {
  let left = 0;
  let right = matrix.length - 1;

  while (right >= left) {
    const middle = Math.floor((right + left) / 2);
    if (matrix[middle][0] === target) {
      return true;
    }

    if (matrix[middle][0] > target) {
      right = middle - 1;
    } else {
      left = middle + 1;
    }
  }
  let m = left - 1;
  if (m < 0) return false;

  left = 0;
  right = matrix[m].length - 1;

  while (right >= left) {
    const middle = Math.floor((right + left) / 2);
    if (matrix[m][middle] === target) return true;

    if (matrix[m][middle] > target) {
      right = middle - 1;
    } else {
      left = middle + 1;
    }
  }
  return false;
};
