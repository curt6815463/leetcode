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
 * 拆成兩個做過的題目：
 * 把右子樹翻轉（226 Invert Binary Tree），再檢查它跟左子樹是否一模一樣（100 Same Tree）。
 * 兩個都用 queue 迭代寫。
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
