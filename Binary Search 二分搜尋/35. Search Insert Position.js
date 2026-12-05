/**
 * 【題目】
 * 在由小到大排序、元素不重複的陣列中找 target。
 * 找到回傳索引；找不到則回傳「它應該被插入的位置」。要求時間複雜度 O(log n)。
 *
 * 【測資】
 * nums = [1, 3, 5, 6], target = 5    → 2
 * nums = [1, 3, 5, 6], target = 2    → 1
 * nums = [1, 3, 5, 6], target = 7    → 4   （插在最後面）
 * nums = [1, 3, 5, 6], target = 0    → 0   （插在最前面）
 *
 * 【標籤】#easy #二分搜尋 #找左邊界
 */

/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number}
 */

var searchInsert = function (nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (right >= left) {
    const middle = Math.floor((left + right) / 2);
    if (nums[middle] === target) return middle;

    if (target > nums[middle]) {
      left = middle + 1;
    }
    if (target < nums[middle]) {
      right = middle - 1;
    }
  }
  return left;
};
console.log("searchInsert([1, 3, 5, 6])", searchInsert([1, 3, 5, 6,7], 6.5));
