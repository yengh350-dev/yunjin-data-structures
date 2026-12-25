#ifndef YUNJIN_EXTRA_H
#define YUNJIN_EXTRA_H
#include "../tree/tree.h"
#include <stdint.h>

typedef struct Link {
    int value;
    struct Link *next;
} Link;

/* 33 单链表，head 指向首指针。允许在 [0,长度] 插入。失败不改变原链并返回 0。 */
int list_insert(Link **head, size_t pos, int value);
/* 34 删除指定下标的结点，成功时把旧值写入 out，失败返回 0 且不写入。 */
int list_erase(Link **head, size_t pos, int *out);
/* 35 原地反转无环链表，不分配内存。 */
Link *list_reverse(Link *head);
/* 36 用快慢指针返回环入口，无环返回 NULL。 */
Link *cycle_entry(Link *head);
/* 37 合并两条互不相交的升序无环链，复用原结点，同值优先左链。 */
Link *list_merge(Link *a, Link *b);
/* 38 二叉搜索树插入。拒绝重复，成功返回 1，用 malloc 分配。 */
int bst_insert(TreeNode **root, int value);
/* 39 二叉搜索树删除并释放对应结点或其后继，未找到返回 0。 */
int bst_erase(TreeNode **root, int value);
/* 40 就地镜像普通二叉树。 */
void mirror_tree(TreeNode *root);
/* 41 判断两棵树是否互为镜像，不修改树。 */
bool mirror_pair(const TreeNode *a, const TreeNode *b);
/* 42 输出树的遍历值，order = 0 前序、1 中序、2 后序、3 层序。
   至多 256 个结点。返回写入数，容量不足返回完整序列的前 cap 项。 */
size_t tree_walk(const TreeNode *root, int order, int out[], size_t cap);
/* 43 空树高度 0，返回树高，同时判断每个结点两侧高度差是否都不超过 1。 */
int tree_height(const TreeNode *root, bool *balanced);
/* 44 十进制整数反转，保留正负号。越界或 out 为空返回 0，不改输出。 */
int reverse_number(int32_t n, int32_t *out);
/* 45 非负十进制回文数返回 true，负数一律 false。 */
bool palindrome(int32_t n);
/* 46 顺序表插入，size 表示已用长度。容量、下标或参数不合法时保持原状。 */
int array_insert(int a[], size_t *size, size_t cap, size_t pos, int value);
#endif
