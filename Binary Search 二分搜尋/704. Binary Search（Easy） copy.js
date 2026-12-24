/**
 * 【題目】
 * 在由小到大排序、元素不重複的陣列中找 target。
 * 找到回傳索引，找不到回傳 -1。要求時間複雜度 O(log n)。
 *
 * 【測資】
 * nums = [-1, 0, 3, 5, 9, 12], target = 9    → 4
 * nums = [-1, 0, 3, 5, 9, 12], target = 2    → -1
 * nums = [5], target = 5                     → 0
 * nums = [5], target = -5                    → -1
 *
 * 【思路】
 * 標準模板：left = 0、right = n - 1，while (right >= left)。
 * middle 剛好是 target 就回傳；target 比較大 left = middle + 1，比較小 right = middle - 1。
 * 迴圈結束還沒找到回 -1。
 *
 * 【標籤】#二分搜尋 #精確查找
 */

/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number}
 */
var search = function (nums, target) {
  let left = 0;
  let right = nums.length - 1

  while(right >= left) {
    const middle = Math.floor((right + left) / 2)
    if(nums[middle] === target) return middle

    if (target > nums[middle]) {
      left = middle + 1;
    }
    if (target < nums[middle]) {
      right = middle - 1;
    }
  }
  return -1
};

const a0 = search([0, 1, 2, 3, 4], -1);
const a1 = search([0, 1, 2, 3, 4], 0);
const a2 = search([0, 1, 2, 3, 4], 1.5);
const a3 = search([0, 1, 2, 3, 4], 2);
const a4 = search([0, 1, 2, 3, 4], 3);
const a5 = search([0, 1, 2, 3, 4], 4);
const a6 = search([0, 1, 2, 3, 4], 5);
console.log(a1, a2, a3, a4, a5);
console.log(a0);
console.log(a6);

const b0 = search([0, 1, 2, 3], -1);
const b1 = search([0, 1, 2, 3], 0);
const b2 = search([0, 1, 2, 3], 1);
const b3 = search([0, 1, 2, 3], 2);
const b4 = search([0, 1, 2, 3], 3);
const b5 = search([0, 1, 2, 3], 4);
console.log(b1, b2, b3, b4, b5);
console.log(b0);

