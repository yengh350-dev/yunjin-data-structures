#include "linked_list.h"
#include <limits.h>
#include <stdlib.h>

int init_cover(ChapterMenu *menu, const int order[], int n) {
    for (int i = 0; i < n; ++i) {
        int id = order[i];
        menu->nodes[id] = (Chapter){
            id, &menu->nodes[order[(i+n-1)%n]], &menu->nodes[order[(i+1)%n]]
        };
    }
    menu->current = n ? &menu->nodes[order[0]] : NULL;
    return n ? order[0] : -1;
}

int move_cover(ChapterMenu *menu, RingOp direction) {
    Chapter *p = menu->current;
    if (!p) return -1;
    menu->current = direction == LEFT ? p->prev : p->next;
    return menu->current->id;
}

int bag_add(BagNode *head, int itemId, int quantity) {
    if (!head || itemId < 0 || quantity <= 0) return 0;
    BagNode *p = head;
    while (p->next) {
        p = p->next;
        if (p->itemId == itemId) {
            if (p->quantity > INT_MAX - quantity) return 0;
            p->quantity += quantity;
            return 1;
        }
    }
    BagNode *node = malloc(sizeof *node);
    if (!node) return 0;
    *node = (BagNode){itemId, quantity, NULL};
    p->next = node;
    return 1;
}

int bag_consume(BagNode *head, int itemId, int quantity) {
    if (!head || itemId < 0 || quantity <= 0) return 0;
    BagNode *prev = head;
    while (prev->next && prev->next->itemId != itemId) prev = prev->next;
    BagNode *p = prev->next;
    if (!p || p->quantity < quantity) return 0;
    if ((p->quantity -= quantity) == 0) {
        prev->next = p->next;
        free(p);
    }
    return 1;
}

/* tail 始终指向下一处需要填入下标的位置。同刻先取动作链。 */
int merge_cues(Cue pool[], int action, int sound) {
    int head, *tail = &head;
    while (action != -1 && sound != -1) {
        int *src = pool[action].tick <= pool[sound].tick ? &action : &sound;
        int i = *src;
        *src = pool[i].next;
        *tail = i;
        tail = &pool[i].next;
    }
    *tail = action == -1 ? sound : action;
    return head;
}

int choose(Ring *r, RingOp op) {
    int i = r->current;
    if (op == LEFT) i = r->prev[i];
    else if (op == RIGHT) i = r->next[i];
    else if (op == EXCLUDE && r->count > 1) {
        r->removed[r->top++] = i;
        r->next[r->prev[i]] = r->next[i];
        r->prev[r->next[i]] = r->prev[i];
        r->count--;
        i = r->next[i];
    } else if (op == RESTORE && r->top) {
        // 被摘项仍存着原邻居。逆序恢复时，两位邻居都已回到环上。
        i = r->removed[--r->top];
        r->next[r->prev[i]] = i;
        r->prev[r->next[i]] = i;
        r->count++;
    }
    return r->current = i;
}

int common_page(const Page pool[], int a, int b) {
    // 换链一次，两个指针都走过两段独有前缀，长度差自然抵消。
    int x = a, y = b;
    while (x != y) {
        x = x == -1 ? b : pool[x].prev;
        y = y == -1 ? a : pool[y].prev;
    }
    return x;
}
