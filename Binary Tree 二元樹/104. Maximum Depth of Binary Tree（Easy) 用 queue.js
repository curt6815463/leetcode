/**
 * 【題目】
 * 求二元樹的最大深度，也就是從根節點走到最遠葉節點，路徑上的節點數。
 *
 * 【測資】
 * root = [3, 9, 20, null, null, 15, 7]    → 3
 * root = [1, null, 2]                     → 2
 * root = [1]                              → 1
 * root = []                               → 0
 * （樹以 level-order 陣列表示，null 代表沒有節點）
 *
 * 【思路】
 * BFS 逐層走訪，走了幾層深度就是多少。
 * 每一層把下一層的節點收進新陣列 nextLevel，用它取代 queue，depth++。
 * （檔案裡也有用 head 指標取代 shift 的寫法，避免 shift 的 O(n)。）
 *
 * 【標籤】#二元樹 #BFS #逐層走訪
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

var maxDepth = function (root) {
  if (!root) return 0;
  let queue = [root];
  let depth = 0;
  while (queue.length > 0) {
    
    let innerQueue = [...queue]
    for(let i = 0; i < queue.length; i++){
      const node = innerQueue.shift();
      if (node.left) {
        innerQueue.push(node.left);
      }
      if (node.right) {
        innerQueue.push(node.right);
      }
    }
    queue = innerQueue
    depth++;
  }
  return depth;
};


// ai answer
var maxDepth = function (root) {
  if (!root) return 0;

  const queue = [root];
  let head = 0; // 指向「下一個要處理的節點」，取代 shift
  let depth = 0;

  while (head < queue.length) {
    const size = queue.length - head; // 這一層還有幾個沒處理

    for (let i = 0; i < size; i++) {
      const node = queue[head++]; // 讀出來，指標往後移
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }

    depth++;
  }

  return depth;
};

var maxDepth = function (root) {
  if (!root) return 0;

  let queue = [root];
  let depth = 0;

  while (queue.length > 0) {
    const nextLevel = [];

    for (const node of queue) {
      if (node.left) nextLevel.push(node.left);
      if (node.right) nextLevel.push(node.right);
    }

    queue = nextLevel;
    depth++;
  }

  return depth;
};

