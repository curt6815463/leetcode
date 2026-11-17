/**
 * Definition for a binary tree node.
 * function TreeNode(val, left, right) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.left = (left===undefined ? null : left)
 *     this.right = (right===undefined ? null : right)
 * }
 */
/**
 * @param {TreeNode} p
 * @param {TreeNode} q
 * @return {boolean}
 */
var isSameTree = function (p, q) {
  let queueP = [p]
  let queueQ = [q];

  while(queueP.length > 0) {
    let p = queueP.shift();
    let q = queueQ.shift();

    if(!p && !q) continue

    if(!p && q) return false;
    if (p && !q) return false;

    if(p.val !== q.val) return false;

    queueP.push(p.left);
    queueP.push(p.right);
    
    queueQ.push(q.left);
    queueQ.push(q.right);
  }
  return true
};
