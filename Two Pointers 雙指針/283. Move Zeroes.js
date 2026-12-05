/**
 * 【題目】
 * 把陣列中所有的 0 移到最後面，其他數字維持原本的相對順序。
 * 必須直接修改原陣列（in-place），不能複製一份新的。
 *
 * 【測資】
 * nums = [0, 1, 0, 3, 12]    → [1, 3, 12, 0, 0]
 * nums = [0]                 → [0]
 * nums = [1, 2, 3]           → [1, 2, 3]   （沒有 0）
 * nums = [0, 0, 1]           → [1, 0, 0]
 *
 * 【標籤】#easy #雙指針 #讀寫指針
 */

/**
 * @param {number[]} nums
 * @return {void} Do not return anything, modify nums in-place instead.
 */

var moveZeroes = function (nums) {
  let left = 0
  
  for (let i = 0; i < nums.length; i++) {
    if(nums[i] === 0) continue

    if(left !== i) {
      [nums[i], nums[left]] = [nums[left], nums[i]];
    }

    left++
  }
};
