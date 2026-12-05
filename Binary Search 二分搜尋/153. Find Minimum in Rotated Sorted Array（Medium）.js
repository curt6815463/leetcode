/**
 * 【題目】
 * 一個由小到大排序、元素不重複的陣列被「旋轉」過（後段搬到前面），找出其中的最小值。
 * 要求時間複雜度 O(log n)。
 *
 * 【測資】
 * nums = [3, 4, 5, 1, 2]          → 1
 * nums = [4, 5, 6, 7, 0, 1, 2]    → 0
 * nums = [11, 13, 15, 17]         → 11  （沒有旋轉）
 * nums = [2, 1]                   → 1
 *
 * 【標籤】#二分搜尋 #找左邊界 #旋轉陣列
 */

/**
 * @param {number[]} nums
 * @return {number}
 */
var findMin = function (nums) {
  let left = 0;
  let right = nums.length - 1;
  while (right >= left) {
    const middle = Math.floor((right + left) / 2);
    if (nums[middle] >= nums[0]) {
      left = middle + 1;
    } else {
      right = middle - 1;
    }
  }
  return left < nums.length ? nums[left] : nums[0];
};

console.log(findMin([4, 5, 6, 7, 0, 1, 2]));
console.log(findMin([3, 4, 5, 1, 2]));
console.log(findMin([11, 13, 15, 17]));
console.log(findMin([1, 2, 3, 4]));
console.log(findMin([4, 1, 2, 3]));
console.log(findMin([3, 4, 1, 2]));
console.log(findMin([2, 3, 4, 1]));
console.log(findMin([4, 5, 6, 7, 0, 1, 2]));
