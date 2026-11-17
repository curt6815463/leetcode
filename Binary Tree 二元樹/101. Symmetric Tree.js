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
  let queueX = [root.left]
  let queueY = [root.right]

  while(queueX.length > 0) {
    const nodeX = queueX.shift()
    const nodeY = queueY.shift();

    if(!nodeX && !nodeY) continue
    if(nodeX?.val !== nodeY?.val) return false

    queueX.push(nodeX.left);
    queueX.push(nodeX.right);
    queueY.push(nodeY.right);
    queueY.push(nodeY.left);
  }
  return true
};
