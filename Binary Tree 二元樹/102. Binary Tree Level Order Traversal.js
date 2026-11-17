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

