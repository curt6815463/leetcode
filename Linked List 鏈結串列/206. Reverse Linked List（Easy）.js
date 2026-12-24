/**
 * 【題目】
 * 給一個 singly linked list 的頭節點 head，把整條 list 反轉，回傳反轉後的新頭節點。
 * 原題的 follow-up：iterative 和 recursive 兩種寫法都做得出來嗎？
 *
 * 【測資】
 * head = [1,2,3,4,5]    → [5,4,3,2,1]
 * head = [1,2]          → [2,1]
 * head = []             → []
 * head = [1]            → [1]
 * head = [3,3,1]        → [1,3,3]   （值重複也照節點順序反轉）
 * （linked list 以陣列表示，由 head 依序往後）
 *
 * 【思路】
 * 三個指標 prev、current、next 一路往前，把每個節點的 next 改指回前一個。
 * 每一步：先存 next = current.next → current.next = prev → prev、current 各往前一格。
 * 走完時 prev 就是新的頭。
 * 注意：檔案第一個版本最後回傳 current（已經是 null），應該回傳 prev。
 *
 * 【標籤】#鏈結串列 #反轉鏈結串列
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

//prev
var reverseList = function (head) {
  if(!head) return null
  let prev = null
  let current = head

  while(current) {
    const next = current.next
    current.next = prev

    prev = current
    current = next
  }
  return current
};

// next
var reverseList = function (head) {
  if (!head) return null;
  let current = head;
  let next = head.next;
  current.next = null;

  while (next) {
    const after = next.next
    next.next = current

    current = next
    next = after
  }
  return current
};
