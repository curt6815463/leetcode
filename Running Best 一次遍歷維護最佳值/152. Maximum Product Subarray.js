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
 * 【思路】
 * Kadane 的乘法版：同時維護「以這格結尾的最大乘積」和「最小乘積」。
 * 因為負數 × 最小（很負）會變最大，所以兩個都要記。
 * 每一格：新的最大 = max(num, num×舊最大, num×舊最小)，最小同理取 min。
 * 每一步用最大值更新答案。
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
