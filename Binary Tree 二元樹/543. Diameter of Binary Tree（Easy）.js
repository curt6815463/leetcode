/**
 * 【題目】
 * 給一棵二元樹的根節點 root，回傳它的直徑：樹中任意兩個節點之間最長路徑的「邊數」。
 * 這條路徑不一定要經過根節點。樹至少有一個節點。
 *
 * 【測資】
 * root = [1,2,3,4,5]                  → 3   （4→2→1→3，共 3 條邊）
 * root = [1,2]                        → 1
 * root = [1]                          → 0   （只有一個節點，沒有邊）
 * root = [1,2,null,3,4,5,null,null,6] → 4   （5→3→2→4→6，最長路徑沒經過根）
 * root = [1,2,null,3,null,4]          → 3   （整棵樹是一條直線 1→2→3→4）
 * （樹以 level-order 陣列表示，null 代表沒有節點）
 *
 * 【思路】
 * 直徑 = 某個節點的「左子樹深度 + 右子樹深度」的最大值（不一定經過根）。
 * 遞迴回傳深度，順便在每個節點用 左 + 右 更新全域的 maxDiameter。
 * 跟 104 同一個遞迴，多一行更新答案。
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
var diameterOfBinaryTree = function (root) {
  let maxDiameter = 0;
  const recursive = (node) => {
    if (!node) return 0;
    if (!node.left && !node.right) return 1;

    let leftDepth = recursive(node.left);
    let rightDepth = recursive(node.right);
    if (leftDepth + rightDepth > maxDiameter) {
      maxDiameter = leftDepth + rightDepth;
    }

    return Math.max(leftDepth, rightDepth) + 1;
  };
  recursive(root);
  return maxDiameter
};
