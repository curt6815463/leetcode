/**
 * 【題目】
 * 給一個單向 linked list 的 head：L0 → L1 → … → Ln-1 → Ln，
 * 把它重新排成 L0 → Ln → L1 → Ln-1 → L2 → Ln-2 → …（頭尾交錯）。
 * 不能改節點的值，只能改節點的連接方式；直接 in-place 修改，不用回傳。
 *
 * 【測資】
 * head = [1, 2, 3, 4]       → [1, 4, 2, 3]
 * head = [1, 2, 3, 4, 5]    → [1, 5, 2, 4, 3]   （奇數長度，中間的 3 落在最後）
 * head = [1]                → [1]
 * head = [1, 2]             → [1, 2]            （頭接尾，順序剛好不變）
 * head = [1, 2, 3]          → [1, 3, 2]
 *
 * 【思路】
 * 三個做過的題目組合起來：
 * 1. 快慢指針找中點（876）。
 * 2. 把後半段反轉（206），並把前半段的尾巴斷開。
 * 3. 前半段、反轉後的後半段交錯合併（類似 21 的拉拉鍊，輪流接）。
 *
 * 【標籤】#鏈結串列 #快慢指針 #反轉鏈結串列 #dummy節點
 */

/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} head
 * @return {void} Do not return anything, modify head in-place instead.
 */

var getMiddle = (node) => {
  const dummy = new ListNode(0, node);
  let fast = dummy;
  let slow = dummy;
  while (fast?.next) {
    fast = fast.next.next;
    slow = slow.next;
  }
  return slow;
};

var reverse = (node) => {
  let prev = node;
  let current = node.next;
  prev.next = null;
  while (current) {
    const after = current.next;
    current.next = prev;
    prev = current;
    current = after;
  }
  return prev;
};

// 1,2,3,4
// 1,2,3
var merge = (nodeA, nodeB) => {
  let turn = "B";
  let current = nodeA;
  nodeA = nodeA.next
  while (nodeA || nodeB) {
    if (!nodeA) {
      current.next = nodeB;
      break;
    }
    if (!nodeB) {
      current.next = nodeA;
      break;
    }
    if (turn === "B") {
      current.next = nodeB;
      current = nodeB;
      nodeB = nodeB.next;
      turn = "A";
    } else {
      current.next = nodeA;
      current = nodeA;
      nodeA = nodeA.next;
      turn = "B";
    }
  }
  return nodeA;
};

var reorderList = function (head) {
  if (!head.next) return head;
  const middle = getMiddle(head)
  const second = reverse(middle.next)
  middle.next = null

  return merge(head, second)
};
