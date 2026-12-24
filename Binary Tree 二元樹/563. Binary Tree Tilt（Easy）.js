/**
 * 【題目】
 * 給一棵二元樹的根節點 root。每個節點的 tilt =｜左子樹所有節點值的總和 − 右子樹所有節點值的總和｜，
 * 沒有子樹的那一邊總和算 0。回傳整棵樹所有節點 tilt 的總和。節點值可能是負數，空樹回傳 0。
 *
 * 【測資】
 * root = [1,2,3]                  → 1    （只有根的 tilt 不是 0：|2 − 3| = 1）
 * root = [4,2,9,3,5,null,7]       → 15   （2 的 tilt 是 2、9 是 7、4 是 |10 − 16| = 6）
 * root = []                       → 0
 * root = [1]                      → 0
 * root = [1,-2,3]                 → 5    （|−2 − 3| = 5）
 * （樹以 level-order 陣列表示，null 代表沒有節點）
 *
 * 【思路】
 * 後序遍歷：遞迴回傳「這棵子樹所有節點的總和」。
 * 拿到左右子樹的總和後，|左 - 右| 就是這個節點的 tilt，加進全域的 tiltSum。
 * 回傳 左 + 右 + 自己的值給上一層。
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
 * @return {number}
 */
var findTilt = function (root) {
  let tiltSum = 0;
  const recursive = (node) => {
    if (!node) return 0;
    if (!node.left && !node.right) return node.val;

    let leftNodeSum = recursive(node.left);
    let rightNodeSum = recursive(node.right);

    tiltSum = tiltSum + Math.abs(leftNodeSum - rightNodeSum);
    return leftNodeSum + rightNodeSum + node.val;
  };
  recursive(root);
  return tiltSum
};
