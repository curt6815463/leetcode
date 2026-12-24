/**
 * 【題目】
 * 給一個 singly linked list 的 head，判斷這條 linked list 裡面有沒有環（cycle），有就回傳 true，沒有回傳 false。
 * 有環代表順著 next 一直走，會再次走到之前走過的節點。
 * 測資中的 pos 只是用來描述尾端節點的 next 連回哪個索引（-1 代表沒有環），不會傳進函式。
 *
 * 【測資】
 * head = [3, 2, 0, -4], pos = 1     → true   （尾端連回索引 1 的節點）
 * head = [1, 2], pos = 0            → true   （尾端連回頭節點）
 * head = [1], pos = -1              → false
 * head = [], pos = -1               → false  （空 list）
 * head = [1], pos = 0               → true   （節點的 next 指向自己）
 * head = [1, 2, 3, 4, 5], pos = -1  → false
 *
 * 【思路】
 * 快慢指針（Floyd）：slow 一次走一步，fast 一次兩步。
 * 有環的話 fast 一定會在環裡追上 slow（slow === fast）；沒環 fast 會先走到 null。
 * O(1) 空間。另一個寫法是用 Set 記走過的節點。
 *
 * 【標籤】#鏈結串列 #快慢指針 #Set
 */

/**
 * Definition for singly-linked list.
 * function ListNode(val) {
 *     this.val = val;
 *     this.next = null;
 * }
 */

/**
 * @param {ListNode} head
 * @return {boolean}
 */
var hasCycle = function (head) {
  if(!head) return false
  if(!head.next) return false
  let slow = head
  let fast = head.next
  while(slow && fast) {
    if(slow === fast) return true
    slow = slow.next
    fast = fast.next ? fast.next.next : null
  }
  return false
};

var hasCycle = function (head) {
  const seen = new Set();
  let current = head;
  while (current) {
    if (seen.has(current)) return true; // 這個節點之前走過 → 有環
    seen.add(current); // 記下來
    current = current.next; // 往前走
  }
  return false; // 走到 null，代表沒有環
};
