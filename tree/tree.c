#include "tree.h"

static bool mirror(const TreeNode *a, const TreeNode *b) {
    if (!a || !b) return a == b;
    return a->value == b->value && mirror(a->left, b->right)
        && mirror(a->right, b->left);
}

bool is_symmetric(TreeNode *root) {
    return !root || mirror(root->left, root->right);
}

int next_goals(const Goal tree[], int root, int out[]) {
    const Goal *g = &tree[root];
    if (g->kind == DONE) return 0;
    if (g->kind == TODO) { out[0] = root; return 1; }
    int n = 0;
    for (int i = 0; i < g->count; ++i) {
        n += next_goals(tree, g->child[i], out+n);
        if (g->kind == IN_ORDER && n) break;
    }
    return n;
}

int prerequisites(const int parent[], const int learned[], int target, int out[]) {
    int n = 0;
    for (int i = parent[target]; i != -1; i = parent[i])
        if (!learned[i]) out[n++] = i;
    for (int i = 0; i < n/2; ++i) {
        int tmp = out[i];
        out[i] = out[n-1-i];
        out[n-1-i] = tmp;
    }
    return n;
}

static int count_wins(const Turn tree[], int i) {
    if (i == -1) return 0;
    if (tree[i].won) return 1;
    int sum = 0;
    for (int k = 0; k < MOVES; ++k) sum += count_wins(tree, tree[i].child[k]);
    return sum;
}

int victories(const Turn tree[], int out[MOVES]) {
    int total = 0;
    for (int i = 0; i < MOVES; ++i) {
        out[i] = count_wins(tree, tree[0].child[i]);
        total += out[i];
    }
    return total;
}
