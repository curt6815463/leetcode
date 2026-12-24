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
 * 二分搜尋：每次看中間的數，target 比較大就往右半找，比較小就往左半找。
 * 這個版本用 curStart、curEnd 維護範圍，每輪重算 middle；範圍空了就回 -1。
 * （copy 版是之後整理成 left / right 模板的寫法。）
 *
 * 【標籤】#二分搜尋 #精確查找
 */

/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number}
 */

var search = function (nums, target) {
  let curStart = 0,
    curEnd = nums.length - 1;
  let middle = Math.floor((curStart + curEnd) / 2);
  while (middle <= curEnd && middle >= curStart) {
    if (target === nums[middle]) return middle;

    if (target > nums[middle]) {
      curStart = middle + 1;
    } else {
      curEnd = middle - 1;
    }
    middle = Math.floor((curStart + curEnd) / 2);
  }
  return -1;
};
const a0 = search([0, 1, 2, 3, 4], -1);
const a1 = search([0, 1, 2, 3, 4], 0);
const a2 = search([0, 1, 2, 3, 4], 1.5);
const a3 = search([0, 1, 2, 3, 4], 2);
const a4 = search([0, 1, 2, 3, 4], 3);
const a5 = search([0, 1, 2, 3, 4], 4);
const a6 = search([0, 1, 2, 3, 4], 5);
console.log(a1,a2,a3,a4,a5)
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
