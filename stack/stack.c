#include "stack.h"
#include <string.h>

int stair_ways(int n) {
    return n < 2 ? 1 : stair_ways(n-1) + stair_ways(n-2);
}

int stair_ways_fast(int n) {
    int older = 1, last = 1;
    for (int i = 2; i <= n; ++i) {
        int sum = older + last;
        older = last;
        last = sum;
    }
    return last;
}

int journal(Book *book, BookOp op, int id) {
    if (op == SAVE) {
        if (book->np == BOOK_CAP) {
            memmove(book->past, book->past+1, (BOOK_CAP-1)*sizeof(int));
            book->np--;
        }
        book->past[book->np++] = id;
        book->nf = 0;
    } else if (op == BACK && book->np > 1) {
        book->future[book->nf++] = book->past[--book->np];
    } else if (op == REDO && book->nf && book->np < BOOK_CAP) {
        book->past[book->np++] = book->future[--book->nf];
    }
    return book->np ? book->past[book->np-1] : -1;
}

int plan_move(Combo *combo, int move) {
    if (!move) {
        if (!combo->size) return 0;
        combo->mp = combo->data[--combo->size].before;
        return 1;
    }
    if (combo->size >= COMBO_CAP || (move == 2 && combo->mp < 7)
        || move < 1 || move > 3) return 0;
    combo->data[combo->size++] = (MoveRecord){move, combo->mp};
    if (move == 2) combo->mp -= 7;
    if (move == 3) combo->mp = combo->mp > 23 ? 35 : combo->mp + 12;
    return 1;
}

int next_hit(const int hits[], int n, int out[]) {
    // 栈里只放还没等到更大值的下标。相等时保留两个下标。
    int pending[256], top = 0;
    for (int i = 0; i < n; ++i) {
        while (top && hits[pending[top-1]] < hits[i]) {
            int j = pending[--top];
            out[j] = i - j;
        }
        out[i] = 0;
        pending[top++] = i;
    }
    return n;
}
