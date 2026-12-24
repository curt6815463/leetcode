/**
 * 【題目】
 * 在由小到大排序（可能有重複）的陣列中，找出 target 第一次和最後一次出現的索引。
 * 找不到回傳 [-1, -1]。要求時間複雜度 O(log n)。
 *
 * 【測資】
 * nums = [5, 7, 7, 8, 8, 10], target = 8    → [3, 4]
 * nums = [5, 7, 7, 8, 8, 10], target = 6    → [-1, -1]
 * nums = [], target = 0                     → [-1, -1]
 * nums = [8, 8, 8], target = 8              → [0, 2]
 * nums = [5, 8, 10], target = 8             → [1, 1]
 *
 * 【思路】
 * 先用一般二分找到任何一個 target 的位置 position。
 * 再在 [0, position] 找左邊界（條件 num < target 就往右），
 * 在 [position+1, n-1] 找右邊界（條件 num <= target 就往右，結果減 1）。
 * （-2 版本更簡潔：同一個找左邊界函式，找 target 和 target+1。）
 *
 * 【標籤】#二分搜尋 #找左邊界 #精確查找
 */

const binarySearch = function (nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (right >= left) {
    const middle = Math.floor((left + right) / 2);

    if (nums[middle] === target) {
      return middle;
    }

    if (nums[middle] > target) {
      right = middle - 1;
    }

    if (nums[middle] < target) {
      left = middle + 1;
    }
  }
  return -1;
};

const binarySearchFirstBad = function (nums, left, right, condition) {
  while (right >= left) {
    const middle = Math.floor((left + right) / 2);

    if (condition(nums[middle])) {
      left = middle + 1;
    } else {
      right = middle - 1;
    }
  }
  return left
};

var searchRange = function (nums, target) {
  const position = binarySearch(nums, target);
  if (position === -1) return [-1, -1];
  let result = [position, position];
  const firstPosition = binarySearchFirstBad(
    nums,
    0,
    position,
    (num) => num < target,
  );

  const lastPosition =
    binarySearchFirstBad(
      nums,
      position + 1,
      nums.length - 1,
      (num) => num <= target,
    ) - 1
  if (firstPosition !== -1) result[0] = firstPosition;
  if (lastPosition !== -1) result[1] = lastPosition;
  return result;
};

console.log(searchRange([5, 8, 10], 8));
console.log(searchRange([5, 7, 7, 8, 8, 10], 8));
console.log(searchRange([5, 7, 7, 8, 8, 10], 6));
console.log(searchRange([], 6));
console.log(searchRange([8, 8, 8], 8));
console.log(searchRange([8, 8, 8, 8, 8], 8));
