/**
 * 【題目】
 * 一排房子「圍成一圈」，nums[i] 是第 i 間房子的錢。不能偷相鄰的兩間，
 * 而且第一間和最後一間也算相鄰。回傳在不觸發警報的情況下最多能偷多少錢。
 *
 * 【測資】
 * nums = [2, 3, 2]                → 3     （頭尾的 2 相鄰，不能同時偷）
 * nums = [1, 2, 3, 1]             → 4     （1 + 3）
 * nums = [1, 2, 3]                → 3
 * nums = [5]                      → 5     （只有一間）
 * nums = [2, 1, 1, 2]             → 3     （頭尾的 2 相鄰，不能拿到 4）
 *
 * 【思路】
 * 房子圍成一圈：第一間和最後一間不能同時搶。
 * 拆成兩個 198：搶 [0, n-2]（不含最後一間）、搶 [1, n-1]（不含第一間），取大的。
 * 把 198 寫成 robRange(start, end) 重複使用。
 *
 * 【標籤】#動態規劃 #一維dp
 */

const robRange = (nums, start, end) => {
  const map = new Map();
  map.set(start, nums[start]);
  map.set(start + 1, Math.max(nums[start], nums[start + 1]));

  for (let i = start + 2; i <= end; i++) {
    const robCurrent = nums[i] + map.get(i - 2);
    const doNotRobCurrent = map.get(i - 1);
    map.set(i, Math.max(robCurrent, doNotRobCurrent));
  }
  return map.get(end);
};
/**
 * @param {number[]} nums
 * @return {number}
 */
var rob = function (nums) {
  if (nums.length === 1) return nums[0];
  if (nums.length === 2) return Math.max(nums[0], nums[1]);
  const first = robRange(nums, 0, nums.length - 2);
  const final = robRange(nums, 1, nums.length - 1);
  return Math.max(first, final);
};


