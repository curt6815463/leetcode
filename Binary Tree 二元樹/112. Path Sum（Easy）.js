/**
 * 【題目】
 * 給一棵二元樹的根節點 root 和整數 targetSum，判斷是否存在一條「從根走到葉子」的路徑，
 * 路徑上所有節點值的總和剛好等於 targetSum。葉子是沒有子節點的節點。節點值可能是負數。
 *
 * 【測資】
 * root = [5,4,8,11,null,13,4,7,2,null,null,null,1], targetSum = 22   → true   （5→4→11→2）
 * root = [1,2,3], targetSum = 5                                     → false  （兩條路徑和是 3 和 4）
 * root = [], targetSum = 0                                          → false  （空樹沒有任何路徑）
 * root = [1,2], targetSum = 1                                       → false  （1 不是葉子，路徑必須走到葉子）
 * root = [-2,null,-3], targetSum = -5                               → true   （-2→-3）
 * （樹以 level-order 陣列表示，null 代表沒有節點）
 *
 * 【思路】
 * 用 stack 做 DFS，每個節點帶著「從根到這裡的累積和」。
 * 推子節點時把 val 換成 父的累積和 + 子的 val（用 {...node, val} 複製一份）。
 * 走到葉子時檢查累積和是否等於 targetSum。
 *
 * 【標籤】#二元樹 #DFS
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
 * @param {number} targetSum
 * @return {boolean}
 */
var hasPathSum = function (root, targetSum) {
  if (!root) return false;
  let queue = [root];
  while (queue.length > 0) {
    const current = queue.pop();
    if (!current.left && !current.right) {
      if (current.val === targetSum) {
        return true;
      } else {
        continue;
      }
    }

    if (current.left) {
      queue.push({ ...current.left, val: current.val + current.left.val });
    }
    if (current.right) {
      queue.push({ ...current.right, val: current.val + current.right.val });
    }
  }
  return false
};
