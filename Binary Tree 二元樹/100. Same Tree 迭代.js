/**
 * 【題目】
 * 給兩棵二元樹 p 和 q，判斷它們是否完全相同（結構一樣，且每個對應節點的值也一樣）。
 *
 * 【測資】
 * p = [1, 2, 3], q = [1, 2, 3]       → true
 * p = [1, 2],    q = [1, null, 2]    → false  （結構不同）
 * p = [1, 2, 1], q = [1, 1, 2]       → false  （值不同）
 * p = [],        q = []              → true
 * （樹以 level-order 陣列表示，null 代表沒有節點）
 *
 * 【思路】
 * 兩棵樹各用一個 queue，同步 BFS。
 * 每次各 shift 一個：都是 null 就跳過；只有一個 null 或 val 不同 → false。
 * 否則把左右子節點（含 null）分別推進各自的 queue。
 * 走完都沒出錯 → true。
 *
 * 【標籤】#easy #二元樹 #BFS #雙樹同步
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
