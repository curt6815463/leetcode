const binarySearch = function (nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (right >= left) {
    const middle = Math.floor((left + right) / 2);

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

const binarySearchFirstBad = function (nums, left, right, condition) {
  while (right >= left) {
    const middle = Math.floor((left + right) / 2);

    if (condition(nums[middle])) {
      left = middle + 1;
    } else {
      right = middle - 1;
    }
  }
  return left
};

var searchRange = function (nums, target) {
  const position = binarySearch(nums, target);
  if (position === -1) return [-1, -1];
  let result = [position, position];
  const firstPosition = binarySearchFirstBad(
    nums,
    0,
    position,
    (num) => num < target,
  );

  const lastPosition =
    binarySearchFirstBad(
      nums,
      position + 1,
      nums.length - 1,
      (num) => num <= target,
    ) - 1
  if (firstPosition !== -1) result[0] = firstPosition;
  if (lastPosition !== -1) result[1] = lastPosition;
  return result;
};

console.log(searchRange([5, 8, 10], 8));
console.log(searchRange([5, 7, 7, 8, 8, 10], 8));
console.log(searchRange([5, 7, 7, 8, 8, 10], 6));
console.log(searchRange([], 6));
console.log(searchRange([8, 8, 8], 8));
console.log(searchRange([8, 8, 8, 8, 8], 8));
