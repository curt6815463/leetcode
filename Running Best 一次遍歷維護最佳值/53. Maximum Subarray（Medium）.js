/**
 * @param {number[]} nums
 * @return {number}
 */
var maxSubArray = function (nums) {
  let maxSub = nums[0]
  let leftPartSum = nums[0]
  for (let j = 1; j < nums.length; j++) {

    if (leftPartSum < 0 && nums[j] > leftPartSum) {
      leftPartSum = nums[j];
      if (leftPartSum > maxSub) maxSub = leftPartSum;
      continue
    }

    if (leftPartSum + nums[j] > 0) {
      leftPartSum = leftPartSum + nums[j];
      if(leftPartSum > maxSub) maxSub = leftPartSum;
    } else {
      leftPartSum = -Infinity;
    }
  }
  return maxSub;
};

console.log(maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));
