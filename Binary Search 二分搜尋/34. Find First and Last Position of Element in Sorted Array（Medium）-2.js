var binarySearchFirstBad = (nums, target) => {
  let left = 0;
  let right = nums.length - 1;
  while(right >= left) {
    const middle = Math.floor((right + left) / 2)
    if(nums[middle] < target) {
      left = middle + 1
    } else {
      right = middle - 1
    }
  }
  return left
};
var searchRange = function (nums, target) {
  const first = binarySearchFirstBad(nums, target)
  if(nums[first] !== target) return [-1, -1]

  const last = binarySearchFirstBad(nums, target + 1)
  return [first, last - 1]
};

console.log(searchRange([5, 8, 10], 8));
console.log(searchRange([5, 7, 7, 8, 8, 10], 8));
console.log(searchRange([5, 7, 7, 8, 8, 10], 6));
console.log(searchRange([], 6));
console.log(searchRange([8, 8, 8], 8));
console.log(searchRange([8, 8, 8, 8, 8], 8));
