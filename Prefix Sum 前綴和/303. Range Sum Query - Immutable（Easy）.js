/**
 * 【題目】
 * 實作 NumArray class：建構時給一個整數陣列 nums（之後不會再被修改），
 * sumRange(left, right) 回傳 nums[left] 到 nums[right]（兩端都包含）的總和。
 * sumRange 會被呼叫很多次（最多 10^4 次）。
 *
 * 【測資】
 * nums = [-2, 0, 3, -5, 2, -1]
 *   sumRange(0, 2)             → 1    （-2 + 0 + 3）
 *   sumRange(2, 5)             → -1   （3 + -5 + 2 + -1）
 *   sumRange(0, 5)             → -3   （整個陣列）
 *   sumRange(3, 3)             → -5   （left = right，只有一個元素）
 *   sumRange(5, 5)             → -1   （最後一個元素）
 *
 * nums = [7]
 *   sumRange(0, 0)             → 7
 *
 * 【思路】
 * 建構時先算前綴和：prefix[i] = nums[0] + … + nums[i]。
 * 查詢 [left, right] 的和 = prefix[right] - prefix[left - 1]（left 是 0 時直接 prefix[right]）。
 * 每次查詢 O(1)。
 *
 * 【標籤】#前綴和
 */

/**
 * @param {number[]} nums
 */
var NumArray = function (nums) {
  this.prefix = [nums[0]]
  for(let i = 1; i <nums.length; i++){
    this.prefix[i] = nums[i] + this.prefix[i - 1];
  }
};

/**
 * @param {number} left
 * @param {number} right
 * @return {number}
 */
NumArray.prototype.sumRange = function (left, right) {
  if(left === 0) return this.prefix[right]
  return this.prefix[right] - this.prefix[left - 1]
};

/**
 * Your NumArray object will be instantiated and called as such:
 * var obj = new NumArray(nums)
 * var param_1 = obj.sumRange(left,right)
 */
