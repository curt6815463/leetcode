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
 * 只用一個「找左邊界」的二分：回傳第一個 >= target 的位置。
 * first = 找 target 的左邊界；nums[first] 不是 target 就回 [-1, -1]。
 * last = 找 target + 1 的左邊界再減 1。
 * 同一個模板呼叫兩次就好。
 *
 * 【標籤】#二分搜尋 #找左邊界
 */

var binarySearchFirstBad = (nums, target) => {
  let left = 0;
  let right = nums.length - 1;
  while(right >= left) {
    const middle = Math.floor((right + left) / 2)
    if(nums[middle] < target) {
      left = middle + 1
    } else {
      right = middle - 1
    }
  }
  return left
};
var searchRange = function (nums, target) {
  const first = binarySearchFirstBad(nums, target)
  if(nums[first] !== target) return [-1, -1]

  const last = binarySearchFirstBad(nums, target + 1)
  return [first, last - 1]
};

console.log(searchRange([5, 8, 10], 8));
console.log(searchRange([5, 7, 7, 8, 8, 10], 8));
console.log(searchRange([5, 7, 7, 8, 8, 10], 6));
console.log(searchRange([], 6));
console.log(searchRange([8, 8, 8], 8));
console.log(searchRange([8, 8, 8, 8, 8], 8));
