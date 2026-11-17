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
