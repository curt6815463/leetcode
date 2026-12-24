/**
 * 【題目】
 * 把二元樹一層一層由上到下、由左到右走過，回傳每一層的節點值（每層一個陣列）。
 *
 * 【測資】
 * root = [3, 9, 20, null, null, 15, 7]    → [[3], [9, 20], [15, 7]]
 * root = [1]                              → [[1]]
 * root = []                               → []
 * root = [1, 2, null, 3]                  → [[1], [2], [3]]
 * （樹以 level-order 陣列表示，null 代表沒有節點）
 *
 * 【思路】
 * BFS 逐層走訪。
 * 每一輪先記下 queue 目前的長度（就是這一層的節點數），只處理這麼多個。
 * 這一層的值放進 result[depth]，子節點推進 queue，處理完 depth++。
 *
 * 【標籤】#medium #二元樹 #BFS #逐層走訪
 */

/**
 * Definition for a binary tree node.
 * function TreeNode(val, left, right) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.left = (left===undefined ? null : left)
 *     this.right = (right===undefined ? null : right)
 * }
 */
/**
 * @param {TreeNode} root
 * @return {number[][]}
 */
var levelOrder = function (root) {
  if (!root) return [];
  let queue = [root];
  let depth = 0;
  let result = [];
  while (queue.length > 0) {
    const currentLevelLength = queue.length;
    for (let i = 0; i < currentLevelLength; i++) {
      const node = queue.shift();
      if (!node) continue;

      if (!result[depth]) result[depth] = [];
      result[depth].push(node.val);
      queue.push(node.left);
      queue.push(node.right);
    }
    depth++;
  }
  return result;
};

