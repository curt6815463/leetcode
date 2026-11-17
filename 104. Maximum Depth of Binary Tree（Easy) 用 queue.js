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

