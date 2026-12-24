/**
 * 【題目】
 * 判斷一棵二元樹是否左右對稱（以根節點為中心線，左右兩邊互為鏡像）。
 *
 * 【測資】
 * root = [1, 2, 2, 3, 4, 4, 3]          → true
 * root = [1, 2, 2, null, 3, null, 3]    → false
 * root = [1]                            → true
 * root = [1, 2, 3]                      → false
 * （樹以 level-order 陣列表示，null 代表沒有節點）
 *
 * 【思路】
 * 左子樹和右子樹「鏡像」比較，用兩個 queue 同步走。
 * 關鍵是推入順序相反：左邊推 left、right，右邊推 right、left。
 * 每次各取一個：都 null 跳過，val 不同就 false。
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
