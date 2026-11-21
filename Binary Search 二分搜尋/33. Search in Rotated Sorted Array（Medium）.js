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
