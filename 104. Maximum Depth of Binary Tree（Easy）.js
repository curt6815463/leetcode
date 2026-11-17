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
