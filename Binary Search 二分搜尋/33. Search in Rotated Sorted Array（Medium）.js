/**
 * 【題目】
 * 一個由小到大排序、元素不重複的陣列被旋轉過，在裡面找 target。
 * 找到回傳索引，找不到回傳 -1。要求時間複雜度 O(log n)。
 *
 * 【測資】
 * nums = [4, 5, 6, 7, 0, 1, 2], target = 0    → 4
 * nums = [4, 5, 6, 7, 0, 1, 2], target = 3    → -1
 * nums = [1], target = 0                      → -1
 * nums = [1, 3], target = 3                   → 1   （沒有旋轉）
 * nums = [3, 1], target = 1                   → 1
 *
 * 【思路】
 * 拆成兩次二分搜尋。
 * 1. 先找最小值的位置（同 153）：nums[middle] >= nums[0] 代表還在左半段，left 往右；最後 left 就是轉折點。
 * 2. 拿 target 跟 nums[0] 比：比較大就在左半段 [0, min-1] 找，比較小就在右半段 [min, n-1] 找，用一般二分搜尋。
 * 等於 nums[0] 直接回傳 0。
 *
 * 【標籤】#二分搜尋 #找左邊界 #精確查找 #旋轉陣列
 */

/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number}
 */

var binarySearchMin = (nums) => {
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
  return left
};

var binarySearch = (nums, left, right, target) => {
  while (right >= left) {
    const middle = Math.floor((right + left) / 2);
    if (nums[middle] === target) {
      return middle;
    }
    if (nums[middle] > target) {
      right = middle - 1;
    }
    if (nums[middle] < target) {
      left = middle + 1;
    }
  }
  return -1;
};

var search = function (nums, target) {
  const minPosition = binarySearchMin(nums);
  if (target > nums[0]) {
    return binarySearch(nums, 0, minPosition - 1, target);
  }
  if (target < nums[0]) {
    return binarySearch(nums, minPosition, nums.length - 1, target);
  }
  
  return 0
};

console.log('search([4,5,6,7,0,1,2], 6)', search([4,5,6,7,0,1,2], 6))
console.log("search([1,3,5], 3)", search([1, 3, 5], 3));
