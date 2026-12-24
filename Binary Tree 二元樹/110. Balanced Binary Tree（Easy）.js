/**
 * 【題目】
 * 給一棵二元樹的根節點 root，判斷它是不是 height-balanced：
 * 樹中「每一個」節點的左右子樹高度差都不超過 1。空樹算平衡。
 *
 * 【測資】
 * root = [3,9,20,null,null,15,7]                → true
 * root = [1,2,2,3,3,null,null,4,4]              → false  （左子樹高 3、右子樹高 1）
 * root = []                                     → true
 * root = [1,null,2,null,3]                      → false  （根的左子樹高 0、右子樹高 2）
 * root = [1,2,2,3,null,null,3,4,null,null,4]    → false  （根的左右都高 3，但兩個 2 各自的左右高度差 2）
 * （樹以 level-order 陣列表示，null 代表沒有節點）
 *
 * 【思路】
 * 後序遍歷，算高度的同時檢查平衡。
 * 遞迴回傳子樹高度；左右高度差 > 1 就回傳 -1 當作「已經不平衡」的訊號。
 * 子樹回傳 -1 就一路往上傳 -1。
 * 最後根回傳 -1 → false。一次遍歷 O(n)。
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
 * @return {boolean}
 */
var isBalanced = function (root) {
  const recursive = (node) => {
    if (!node) return 0;
    if (!node.left && !node.right) return 1;

    const leftDepth = recursive(node.left);
    const rightDepth = recursive(node.right);
    if(leftDepth === -1 || rightDepth === -1) {
      return -1
    }
    if (Math.abs(leftDepth - rightDepth) > 1) {
      return -1;
    }
    return Math.max(leftDepth, rightDepth) + 1;
  };

  return recursive(root) === -1 ? false : true;
};
