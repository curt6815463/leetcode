/**
 * 【題目】
 * 給一個單向 linked list 的 head，判斷它從頭讀到尾、從尾讀到頭是不是一樣（palindrome），回傳 true / false。
 * 進階：能不能做到時間 O(n)、空間 O(1)？
 *
 * 【測資】
 * head = [1, 2, 2, 1]       → true
 * head = [1, 2]             → false
 * head = [1]                → true    （只有一個節點，正反都一樣）
 * head = [1, 2, 3, 2, 1]    → true    （奇數長度，中間的 3 不用配對）
 * head = [1, 2, 3, 1]       → false   （頭尾相同，但 2 和 3 不同）
 *
 * 【思路】
 * O(1) 空間的做法，跟 143 同一套：
 * 1. 快慢指針找中點。
 * 2. 把後半段反轉。
 * 3. 前半段和反轉後的後半段一個一個比，不同就 false。
 *
 * 【標籤】#鏈結串列 #快慢指針 #反轉鏈結串列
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
 * @return {boolean}
 */
// 1,2,2,1
// 1,2,1
var getMiddle = (node) => {
  if (!node) return null;
  if (!node.next) return node;
  let dummy = new ListNode(0, node);
  let fast = dummy;
  let slow = dummy;
  while (fast?.next) {
    fast = fast.next.next;
    slow = slow.next;
  }
  return slow
};
// 1,2
// dummy,1,2,3,4,5
var reverse = (node) => {
  if(!node) return null;
  if(!node.next) return node;
  let prev = node
  let current = node.next
  prev.next = null
  while(current) {
    const after = current.next
    current.next = prev
    prev = current
    current = after
  }
  return prev
}
// 1,2,2,1
// 1,2,3,2,1
var isPalindrome = function (head) {
  const middle = getMiddle(head)
  let first = head
  let second = reverse(middle.next)
  while(second) {
    if(first.val !== second.val) {
      return false
    }
    first = first.next
    second = second.next
  }
  return true
};
