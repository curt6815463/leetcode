/**
 * 【題目】
 * 給一個整數陣列 nums，回傳最長「嚴格遞增」subsequence 的長度。
 * subsequence 可以刪掉部分元素，但剩下元素的相對順序不能變（不需要相鄰）。
 *
 * 【測資】
 * nums = [10, 9, 2, 5, 3, 7, 101, 18]       → 4   （例如 2,3,7,101）
 * nums = [0, 1, 0, 3, 2, 3]                 → 4   （0,1,2,3）
 * nums = [7, 7, 7, 7, 7, 7, 7]              → 1   （相等不算遞增）
 * nums = [4, 10, 4, 3, 8, 9]                → 3   （4,8,9）
 * nums = [1, 3, 6, 7, 9, 4, 10, 5, 6]       → 6   （1,3,6,7,9,10）
 *
 * 【思路】
 * dp 版 O(n²)：dp[i] = 以 nums[i] 結尾的最長遞增子序列長度。
 * 對每個 i，看前面所有 j：nums[j] < nums[i] 就 dp[i] = max(dp[i], dp[j] + 1)。答案是 max(dp)。
 * 二分版 O(n log n)：tails[k] = 長度 k+1 的遞增子序列最小的結尾。
 * 每個數在 tails 裡二分找「第一個 >= 它」的位置取代；比全部都大就接在尾巴。tails 的長度就是答案。
 *
 * 【標籤】#medium #動態規劃 #一維dp #二分搜尋 #找左邊界
 */

/**
 * @param {number[]} nums
 * @return {number}
 */
// use dp
var lengthOfLIS = function (nums) {
  let dp = new Array(nums.length).fill(1);
  for (let i = 1; i < nums.length; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[i] > nums[j] && dp[j] + 1 > dp[i]) {
        dp[i] = dp[j] + 1;
      }
    }
  }
  return Math.max(...dp);
};
// 0,1,2
const binarySearch = (nums, target) => {
  if (!nums) return;
  let left = 0;
  let right = nums.length - 1;
  while (right >= left) {
    const middle = Math.floor((left + right) / 2);
    if (nums[middle] === target) return middle;
    if (nums[middle] > target) {
      right = middle - 1;
    } else {
      left = middle + 1;
    }
  }
  return left;
};
// use binary search
var lengthOfLIS = function (nums) {
  let tails = [nums[0]];
  for (let i = 1; i < nums.length; i++) {
    const index = binarySearch(tails, nums[i]);
    tails[index] = nums[i]
  }
  return tails.length;
};
