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
 * @return {boolean}
 */
var isSymmetric = function (root) {
  if(!root) return root
  const leftRoot = root.left;
  const rightRoot = root.right;
  return isSameTree(leftRoot, invertTree(rightRoot))
};

var invertTree = (p) => {
  if (!p) return p;
  let queue = [p];
  while (queue.length > 0) {
    const node = queue.shift();
    [node.left, node.right] = [node.right, node.left];
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  return p
};

var isSameTree = (x, y) => {
  let queueX = [x];
  let queueY = [y];

  while (queueX.length > 0) {
    const nodeX = queueX.shift();
    const nodeY = queueY.shift();

    if (!nodeX && !nodeY) continue;

    if (nodeX?.val !== nodeY?.val) {
      return false;
    }

    queueX.push(nodeX.left);
    queueX.push(nodeX.right);
    queueY.push(nodeY.left);
    queueY.push(nodeY.right);
  }
  return true;
};
