/**
 * 【題目】
 * 找出乘積最大的連續子陣列（至少包含一個數字），回傳該乘積。
 *
 * 【測資】
 * nums = [2, 3, -2, 4]    → 6   （[2, 3]）
 * nums = [-2, 0, -1]      → 0
 * nums = [-2, 3, -4]      → 24  （負負得正，整段都取）
 * nums = [3, -1, 4]       → 4
 * nums = [-2]             → -2
 *
 * 【標籤】#medium #一次遍歷 #Kadane
 */

/**
 * @param {number[]} nums
 * @return {number}
 */
var maxProduct = function (nums) {
  let maxHeigestProduct = 1;
  let minLowestProduct = 1;
  let maxProduct = -Infinity;

  for (let j = 0; j < nums.length; j++) {
    const newProduct1 = nums[j] * maxHeigestProduct;
    const newProduct2 = nums[j] * minLowestProduct;
    
    maxHeigestProduct = newProduct1 > newProduct2 ? newProduct1 : newProduct2;
    minLowestProduct = newProduct1 < newProduct2 ? newProduct1 : newProduct2;
    maxHeigestProduct =
    maxHeigestProduct > nums[j] ? maxHeigestProduct : nums[j];
    minLowestProduct = minLowestProduct < nums[j] ? minLowestProduct : nums[j];
    if (maxHeigestProduct > maxProduct) maxProduct = maxHeigestProduct;
  }
  return maxProduct;
};
// console.log(maxProduct([2, 3, -2, 4]));
console.log(maxProduct([3, -1, 4]));
