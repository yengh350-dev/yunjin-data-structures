#include "sort.h"
#include <stdlib.h>

void shuffle(int arr[], int n) {
    for (int end = n-1; end > 0; --end) {
        int i = rand() % (end+1);
        int tmp = arr[end];
        arr[end] = arr[i];
        arr[i] = tmp;
    }
}

int compact_slots(QuickBar *bar) {
    int dst = 0;
    for (int i = 0; i < bar->size; ++i)
        if (bar->slots[i] != -1) bar->slots[dst++] = bar->slots[i];
    for (int i = dst; i < bar->size; ++i) bar->slots[i] = -1;
    return bar->size = dst;
}

int draw_order(const int y[], int n, int order[]) {
    for (int i = 0; i < n; ++i) {
        int j = i;
        while (j > 0 && y[order[j-1]] > y[i]) {
            order[j] = order[j-1];
            --j;
        }
        order[j] = i;
    }
    return n;
}

// 完全相同的键优先取左半段，保持输入顺序。
static int left_first(Plan a, Plan b) {
    if (a.rounds != b.rounds) return a.rounds < b.rounds;
    if (a.hp != b.hp) return a.hp > b.hp;
    return a.mp >= b.mp;
}

int rank_plans(Plan a[], int n, Plan scratch[]) {
    if (n < 2) return n;
    int mid = n/2;
    rank_plans(a, mid, scratch);
    rank_plans(a+mid, n-mid, scratch+mid);
    int i = 0, j = mid;
    for (int k = 0; k < n; ++k)
        scratch[k] = j == n || (i < mid && left_first(a[i], a[j])) ? a[i++] : a[j++];
    for (int k = 0; k < n; ++k) a[k] = scratch[k];
    return n;
}
