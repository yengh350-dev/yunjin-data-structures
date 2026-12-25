#include "linked_list.h"
#include <stdlib.h>
#include <limits.h>

/* 链表。学生在此实现接口，可添加 static 辅助函数。-2 表示尚未完成。 */

/* 01 封面选章，建立双向循环链表 */
int init_cover(ChapterMenu *menu, const int order[], int n) {
    return -2;
}

/* 01 封面选章，响应左右方向键 */
int move_cover(ChapterMenu *menu, RingOp direction) {
    return -2;
}

/* 02 初得宝物。带头结点的单链表，先查找，再决定合并还是尾插。 */
int bag_add(BagNode *head, int itemId, int quantity) {
    if (head == NULL) {

    }
    return -1;
}

/* 03 行囊用药。消耗指定数量，用完时删除并释放结点。 */
int bag_consume(BagNode *head, int itemId, int quantity) {
    return -2;
}

/* 09 日蚀时的声与画 */
int merge_cues(Cue pool[], int action, int sound) {
    return -2;
}

/* 12 五行符鬼轮选 */
int choose(Ring *r, RingOp op) {
    return -2;
}

/* 31 桥头辞乡，回望来路 */
int common_page(const Page pool[], int a, int b) {
    return -2;
}
