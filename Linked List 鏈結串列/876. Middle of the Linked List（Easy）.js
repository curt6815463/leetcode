/**
 * 【題目】
 * 給一個 singly linked list 的 head（至少有一個節點），回傳「中間節點」，也就是從該節點開始到尾端的整條 list。
 * 如果有兩個中間節點（長度為偶數），回傳第二個。
 *
 * 【測資】
 * head = [1, 2, 3, 4, 5]      → [3, 4, 5]
 * head = [1, 2, 3, 4, 5, 6]   → [4, 5, 6]   （兩個中間節點 3、4，取第二個）
 * head = [1]                  → [1]
 * head = [1, 2]               → [2]
 * head = [1, 2, 3, 4]         → [3, 4]
 *
 * 【思路】
 * 快慢指針：slow 一次一步，fast 一次兩步。
 * fast 走到底時 slow 剛好在中間。
 * 偶數長度要回傳第二個中點，所以 while (fast?.next) 從 head 出發。
 *
 * 【標籤】#鏈結串列 #快慢指針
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
 * @return {ListNode}
 */
var middleNode = function (head) {
  if (!head) return null;
  if (!head.next) return head;
  if (!head.next.next) return head.next;
  let slow = head;
  let fast = head;
  while(fast?.next) {
    slow = slow.next
    fast = fast?.next?.next
  }
  return slow
};
