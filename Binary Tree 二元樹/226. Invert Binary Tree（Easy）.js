/**
 * 【題目】
 * 把二元樹左右翻轉（每個節點的左右子樹互換），回傳根節點。
 *
 * 【測資】
 * root = [4, 2, 7, 1, 3, 6, 9]    → [4, 7, 2, 9, 6, 3, 1]
 * root = [2, 1, 3]                → [2, 3, 1]
 * root = [1]                      → [1]
 * root = []                       → []
 * （樹以 level-order 陣列表示，null 代表沒有節點）
 *
 * 【思路】
 * 遞迴走每個節點，把它的 left、right 交換，再往左右子樹遞迴。
 * 前序、後序都可以，只要每個節點都換到。
 *
 * 【標籤】#二元樹 #遞迴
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
 * @return {TreeNode}
 */
var invertTree = function (root) {
  const treverse = (node) => {
    if (node === null) return;
    [node.left, node.right] = [node.right, node.left];
    treverse(node.left);
    treverse(node.right);
  };
  treverse(root);
  return root;
};
