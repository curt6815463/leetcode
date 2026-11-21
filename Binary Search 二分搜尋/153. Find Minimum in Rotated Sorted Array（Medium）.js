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
