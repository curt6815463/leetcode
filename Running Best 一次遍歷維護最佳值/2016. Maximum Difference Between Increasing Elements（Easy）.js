/**
 * 【題目】
 * 找出 nums[j] - nums[i] 的最大值，條件是 i < j 且 nums[i] < nums[j]。
 * 沒有符合條件的組合則回傳 -1。
 *
 * 【測資】
 * nums = [7, 1, 5, 4]     → 4   （5 - 1）
 * nums = [9, 4, 3, 2]     → -1  （一路遞減）
 * nums = [1, 5, 2, 10]    → 9   （10 - 1）
 * nums = [3, 3]           → -1  （相等不算）
 *
 * 【思路】
 * 幾乎就是 121：維護左邊的最小值 lowest。
 * 每個 j 算 nums[j] - lowest，比 max 大而且 > 0 才更新（要嚴格遞增）。
 * 沒有任何正的差回 -1。
 *
 * 【標籤】#一次遍歷 #前方最佳值
 */

/**
 * @param {number[]} nums
 * @return {number}
 */
var maximumDifference = function (nums) {
  let max = -1;
  let lowest = nums[0];

  for (let j = 1; j < nums.length; j++) {
    if (nums[j] - lowest > max && nums[j] - lowest > 0) max = nums[j] - lowest;
    if (nums[j] < lowest) lowest = nums[j];
  }
  return max;
};
