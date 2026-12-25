/* 参考实现补充检查。独立于课堂原题的测试分组。 */
#include "../extra/extra.h"
#include "../graph/graph.h"
#include "../queue/queue.h"
#include "../search/search.h"
#include "../sort/sort.h"
#include <assert.h>
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static void lists(void) {
    Link *head = NULL;
    for (int n = 0; n <= 100; ++n) {
        for (int pos = 0; pos <= n; ++pos) {
            assert(list_insert(&head,pos,-1));
            Link *p = head;
            for (int k = 0; k <= n; ++k, p=p->next)
                assert(p && p->value == (k==pos ? -1 : k-(k>pos)));
            assert(!p && !cycle_entry(head));
            int x;
            assert(list_erase(&head,pos,&x) && x == -1);
        }
        assert(list_insert(&head,n,n));
    }
    head = list_reverse(head);
    for (int i = 100; i >= 0; --i) {
        int x;
        assert(list_erase(&head,0,&x) && x == i);
    }
    assert(!head);
}

static void trees(void) {
    TreeNode *root = NULL;
    int present[101] = {0}, out[256];
    srand(42);
    for (int i = 0; i < 5000; ++i) {
        int x = rand() % 101, insert = rand() % 2;
        int changed = insert ? bst_insert(&root,x) : bst_erase(&root,x);
        assert(changed == (present[x] != insert));
        present[x] = insert;
        size_t n = tree_walk(root,1,out,256), k = 0;
        for (int j = 0; j < 101; ++j) if (present[j]) {
            assert(k < n && out[k] == j);
            ++k;
        }
        assert(k == n);
        mirror_tree(root);
        assert(tree_walk(root,1,out,256) == n);
        for (size_t j = 1; j < n; ++j) assert(out[j-1] > out[j]);
        mirror_tree(root);
    }
    while (root) assert(bst_erase(&root,root->value));
}

static void extremes(void) {
    Cave g = {0};
    Edge line[31];
    for (int i=0; i<31; ++i) line[i]=(Edge){i,i+1};
    assert(connect_passages(&g,32,line,31)==31);
    assert(loot_route(&g,15,15,0,31)==62);
    assert(loot_route(&g,0,0,31,31)==62);
    assert(critical_edges(&g,0,31,line)==31);
    Trail q = {.size=1};
    Point out[TRAIL_CAP];
    assert(follow(&q,(Point){3,4},0,out)==1 && q.size==1 && q.length==0);
    Clues c = {0};
    for (int i=0; i<17; ++i) c.key[i]=-1;
    assert(note_clue(&c,INT_MAX)==INT_MAX%17);
    Plan a[256], scratch[256];
    for (int i=0;i<256;++i) a[i]=(Plan){i,0,INT_MIN,INT_MAX};
    assert(rank_plans(a,256,scratch)==256);
    for (int i=0;i<256;++i) assert(a[i].id==i);
    assert(at_time(NULL,0,INT_MAX)==-1);
}

int main(void) {
    lists();
    trees();
    extremes();
    puts("链表位置枚举、搜索树随机操作、图与整数边界检查通过。");
    return 0;
}
