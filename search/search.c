#include "search.h"

int at_time(const int seconds[], int n, int t) {
    // 找首个大于 t 的位置，允许落在右边界 n。
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi-lo)/2;
        if (seconds[mid] <= t) lo = mid+1;
        else hi = mid;
    }
    return lo-1;
}

int audit_lots(const int lots[], int n, int first[], int *missing) {
    int repeat = -1;
    for (int k = 1; k <= n; ++k) first[k] = -1;
    for (int i = 0; i < n; ++i) {
        int k = lots[i];
        if (first[k] == -1) first[k] = i;
        else repeat = k;
    }
    for (int k = 1; k <= n; ++k)
        if (first[k] == -1) { *missing = k; break; }
    return repeat;
}

int note_clue(Clues *book, int id) {
    for (int i = 0; i < CLUE_CAP; ++i) {
        int at = (id % CLUE_CAP + i) % CLUE_CAP;
        if (book->key[at] == id) return at;
        if (book->key[at] == -1) {
            book->key[at] = id;
            book->size++;
            return at;
        }
    }
    return -1;
}
