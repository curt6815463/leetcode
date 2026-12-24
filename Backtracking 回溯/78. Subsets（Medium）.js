/**
 * @lc id=78 slug=subsets
 *
 * 【題目】
 * 給一個元素都不重複的整數陣列 nums，回傳它所有可能的子集合（power set，包含空集合）。
 * 結果不能有重複的子集合；子集合之間、子集合內的順序都不限。
 *
 * 【測資】
 * nums = [1, 2, 3]    → [[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]
 * nums = [0]          → [[],[0]]   （空集合也要算）
 * nums = [-1, 5]      → [[],[-1],[5],[-1,5]]
 * nums = [3, 1]       → [[],[3],[1],[1,3]]   （輸入沒有排序）
 *
 * 【思路】
 * 每個數字都有「選 / 不選」兩條路，畫成一棵決策樹。
 * 用 stack 模擬 DFS：狀態是 { index, path }。
 * 每次 pop 出來，index 到底就把 path 收進答案；否則 push「選 nums[index]」和「不選」兩個分支。
 * 最後收集到 2^n 個子集。
 *
 * 【標籤】#medium #回溯 #選或不選 #DFS
 */

// @lc code=begin
/**
 * @param {number[]} nums
 * @return {number[][]}
 */
var subsets = function (nums) {
  const result = [];
  const stack = [{ index: 0, path: [] }];
  while (stack.length > 0) {
    const { index, path } = stack.pop();

    if (index === nums.length) {
      result.push(path);
      continue;
    }

    stack.push({ index: index + 1, path: [...path, nums[index]] });
    stack.push({ index: index + 1, path: [...path] });
  }
  return result;
};
// @lc code=end

var subsets = function (nums) {
  let result = [];
  let index = 0;

  const treverse = (path, index) => {
    if (index >= nums.length) {
      result.push(path);
      return;
    }
    const num = nums[index];
    let path1 = [...path, num];
    let path2 = [...path];
    index++;
    treverse(path1, index);
    treverse(path2, index);
  };
  treverse([], 0);
  return result;
};
