/**
 * 【題目】
 * 給一個 singly linked list 的 head 和整數 n，刪除「倒數第 n 個」節點，回傳刪除後的 head。
 * n 保證合法（1 <= n <= list 長度）。
 *
 * 【測資】
 * head = [1, 2, 3, 4, 5], n = 2   → [1, 2, 3, 5]
 * head = [1], n = 1               → []            （刪完變空 list）
 * head = [1, 2], n = 1            → [1]
 * head = [1, 2], n = 2            → [2]           （刪掉的是頭節點）
 * head = [1, 2, 3], n = 1         → [1, 2]        （刪掉的是尾節點）
 *
 * 【思路】
 * 快慢指針，兩個都從 dummy 出發。
 * fast 先走 n 步，之後兩個一起走到 fast.next 為 null，slow 就停在「要刪的節點的前一個」。
 * slow.next = slow.next.next 刪掉它，回傳 dummy.next。
 * dummy 的用處：要刪的是 head 時（n = 長度）也不用特別處理。
 *
 * 【標籤】#鏈結串列 #快慢指針 #dummy節點
 */

/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */

function ListNode(val, next) {
  this.val = val;
  this.next = next || null;
}

/**
 * @param {ListNode} head
 * @param {number} n
 * @return {ListNode}
 */
var removeNthFromEnd = function (head, n) {
  let dummy = new ListNode(0, head)
  let slow = dummy;
  let fast = dummy;
  for (let i = 0; i < n; i++) {
    fast = fast.next;
  }

  while (fast.next) {
    slow = slow.next;
    fast = fast.next;
  }
  const after = slow?.next?.next
  slow.next = after
  return dummy.next
};



// 1 -> 2 -> 3 -> 4 -> 5
const a = new ListNode(
  1,
  new ListNode(2, new ListNode(3, new ListNode(4, new ListNode(5)))),
);
console.dir(removeNthFromEnd(a, 5), { depth: null}); // 1 → 2 → 3 → 5
