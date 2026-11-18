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
