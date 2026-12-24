/**
 * 【題目】
 * 給一棵二元樹的根節點 root，回傳它的最小深度：從根走到「最近的葉子」的路徑上有幾個節點。
 * 葉子是沒有子節點的節點。空樹回傳 0。
 *
 * 【測資】
 * root = [3,9,20,null,null,15,7]             → 2   （3→9）
 * root = [2,null,3,null,4,null,5,null,6]     → 5   （整棵樹只有一條路徑，唯一的葉子是 6）
 * root = []                                  → 0
 * root = [1]                                 → 1   （根本身就是葉子）
 * root = [1,2]                               → 2   （1 有左子節點，不是葉子）
 * （樹以 level-order 陣列表示，null 代表沒有節點）
 *
 * 【思路】
 * BFS 逐層走，遇到第一個葉子（沒有左右子節點）就回傳目前深度。
 * BFS 一層一層往下，第一個碰到的葉子一定是最淺的。
 * 注意：只有一邊有子節點的不是葉子，不能當答案（遞迴寫法容易錯在這）。
 *
 * 【標籤】#二元樹 #BFS #逐層走訪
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
 * @return {number}
 */
var minDepth = function (root) {
  if (!root) return 0;
  let queue = [root];
  let depth = 1;

  while (queue.length > 0) {
    const nextLevel = [];
    for (node of queue) {
      if (!node.left && !node.right) {
        return depth;
      }
      if (node.left) {
        nextLevel.push(node.left);
      }
      if (node.right) {
        nextLevel.push(node.right);
      }
    }
    queue = [...nextLevel];
    depth++;
  }
};

var minDepth = function (root) {
  if (!root) return 0;
  let queue = [root];
  let depth = 1;

  while (queue.length > 0) {
    let currentLenght = queue.length;
    for (let i = 0; i < currentLenght; i++) {
      const current = queue.shift();
      if (!current.left && !current.right) return depth;
      if (current.left) queue.push(current.left);
      if (current.right) queue.push(current.right);
    }
    depth++
  }
};
