/**
 * 【題目】
 * 一排房子，nums[i] 是第 i 間房子裡的錢。不能搶相鄰的兩間（會觸發警報），
 * 回傳今晚最多能搶到多少錢。
 *
 * 【測資】
 * nums = [1, 2, 3, 1]       → 4    （搶第 1、3 間：1 + 3）
 * nums = [2, 7, 9, 3, 1]    → 12   （搶第 1、3、5 間：2 + 9 + 1）
 * nums = [5]                → 5
 * nums = [1, 2]             → 2    （兩間相鄰只能選一間）
 * nums = [2, 1, 1, 2]       → 4    （搶第 1、4 間：2 + 2）
 *
 * 【思路】
 * dp[i] = 前 i 間房子能搶到的最多錢。
 * 第 i 間只有兩種選擇：搶（dp[i-2] + nums[i]）或不搶（dp[i-1]），取大的。
 * dp[0] = nums[0]，dp[1] = max(nums[0], nums[1])。
 * 只用到前兩個值，可以壓成兩個變數（檔案第二個版本）。
 *
 * 【標籤】#動態規劃 #一維dp #滾動變數
 */

/**
 * @param {number[]} nums
 * @return {number}
 */
var rob = function (nums) {
  if (nums.length === 1) {
    return nums[0]
  }
  // 這可以刪
  if (nums.length === 2) {
    return Math.max(nums[0], nums[1])
  }

  let map = new Map()
  map.set(0, nums[0]);
  map.set(1, Math.max(nums[0], nums[1]));
  for(let i = 2; i < nums.length; i++){
    let robI = map.get(i - 2) + nums[i]
    let doNotRobI = map.get(i - 1)
    map.set(i, Math.max(robI, doNotRobI))
  }
  return map.get(nums.length - 1)
};

var rob = function (nums) {
  if (nums.length === 1) {
    return nums[0];
  }

  let prevPrevBest = nums[0];
  let prevBest = Math.max(nums[0], nums[1]);
  for (let i = 2; i < nums.length; i++) {
    let temp = prevBest
    const robI = prevPrevBest + nums[i];
    const doNotRobI = prevBest;

    prevBest = Math.max(robI, doNotRobI);
    prevPrevBest = temp
  }
  return prevBest;
};

console.log("rob([])", rob([2, 7, 9, 3, 1]));
