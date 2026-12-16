/**
 * 【題目】
 * 找出總和最大的連續子陣列（至少包含一個數字），回傳該總和。
 *
 * 【測資】
 * nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]    → 6   （[4, -1, 2, 1]）
 * nums = [1]                                → 1
 * nums = [5, 4, -1, 7, 8]                   → 23  （整段都取）
 * nums = [-3, -1, -2]                       → -1  （全部是負數）
 *
 * 【標籤】#一次遍歷 #Kadane
 */

/**
 * @param {number[]} nums
 * @return {number}
 */

var maxSubArray = (nums) => {
  let left = 0;
  let max = -Infinity;

  for (let num of nums) {
    left = left + num;
    if (left > max) max = left;
    if (left < 0) left = 0;
  }
};

var maxSubArray = function (nums) {
  let maxSub = nums[0];
  let leftPartSum = nums[0];
  for (let j = 1; j < nums.length; j++) {
    if (leftPartSum < 0) {
      leftPartSum = nums[j];
      if (leftPartSum > maxSub) maxSub = leftPartSum;
      continue;
    }

    if (leftPartSum + nums[j] > 0) {
      leftPartSum = leftPartSum + nums[j];
      if (leftPartSum > maxSub) maxSub = leftPartSum;
    } else {
      leftPartSum = -Infinity;
    }
  }
  return maxSub;
};

console.log(maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));
