/**
 * 【題目】
 * 求二元樹的最大深度，也就是從根節點走到最遠葉節點，路徑上的節點數。
 *
 * 【測資】
 * root = [3, 9, 20, null, null, 15, 7]    → 3
 * root = [1, null, 2]                     → 2
 * root = [1]                              → 1
 * root = []                               → 0
 * （樹以 level-order 陣列表示，null 代表沒有節點）
 *
 * 【思路】
 * 遞迴：一個節點的深度 = max(左子樹深度, 右子樹深度) + 1。
 * 葉子節點回傳 1；沒有的那一邊當 0。
 *
 * 【標籤】#二元樹 #遞迴 #後序遍歷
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

var maxDepth = function (root) {
  if (!root) return 0;
  const treverse = (node) => {
    if (!node.left && !node.right) {
      return 1;
    }

    let leftDepth = 0;
    let rightDepth = 0;
    if (node.left) {
      leftDepth = treverse(node.left);
    }
    if (node.right) {
      rightDepth = treverse(node.right);
    }
    return Math.max(leftDepth, rightDepth) + 1;
  };
  return treverse(root);
};
