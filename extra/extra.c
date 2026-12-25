#include "extra.h"
#include <stdlib.h>
#include <string.h>

int list_insert(Link **head, size_t pos, int value) {
    if (!head) return 0;
    while (pos--) {
        if (!*head) return 0;
        head = &(*head)->next;
    }
    Link *node = malloc(sizeof *node);
    if (!node) return 0;
    *node = (Link){value, *head};
    *head = node;
    return 1;
}

int list_erase(Link **head, size_t pos, int *out) {
    if (!head || !out) return 0;
    while (pos--) {
        if (!*head) return 0;
        head = &(*head)->next;
    }
    Link *node = *head;
    if (!node) return 0;
    *out = node->value;
    *head = node->next;
    free(node);
    return 1;
}

Link *list_reverse(Link *head) {
    Link *prev = NULL;
    while (head) {
        Link *next = head->next;
        head->next = prev;
        prev = head;
        head = next;
    }
    return prev;
}

Link *cycle_entry(Link *head) {
    Link *slow = head, *fast = head;
    while (fast && fast->next) {
        fast = fast->next->next;
        slow = slow->next;
        if (slow != fast) continue;
        while (head != slow) {
            head = head->next;
            slow = slow->next;
        }
        return head;
    }
    return NULL;
}

Link *list_merge(Link *a, Link *b) {
    Link **tail, *head;
    tail = &head;
    while (a && b) {
        Link **take = a->value <= b->value ? &a : &b;
        *tail = *take;
        *take = (*take)->next;
        tail = &(*tail)->next;
    }
    *tail = a ? a : b;
    return head;
}

static TreeNode **find_slot(TreeNode **root, int value) {
    while (*root && (*root)->value != value)
        root = value < (*root)->value ? &(*root)->left : &(*root)->right;
    return root;
}

int bst_insert(TreeNode **root, int value) {
    if (!root) return 0;
    TreeNode **slot = find_slot(root, value);
    if (*slot) return 0;
    *slot = malloc(sizeof **slot);
    if (!*slot) return 0;
    **slot = (TreeNode){value, NULL, NULL};
    return 1;
}

int bst_erase(TreeNode **root, int value) {
    if (!root) return 0;
    TreeNode **slot = find_slot(root, value);
    if (!*slot) return 0;
    if ((*slot)->left && (*slot)->right) {
        TreeNode *old = *slot;
        slot = &old->right;
        while ((*slot)->left) slot = &(*slot)->left;
        old->value = (*slot)->value;
    }
    TreeNode *node = *slot;
    *slot = node->left ? node->left : node->right;
    free(node);
    return 1;
}

void mirror_tree(TreeNode *root) {
    if (!root) return;
    TreeNode *tmp = root->left;
    root->left = root->right;
    root->right = tmp;
    mirror_tree(root->left);
    mirror_tree(root->right);
}

bool mirror_pair(const TreeNode *a, const TreeNode *b) {
    if (!a || !b) return a == b;
    return a->value == b->value && mirror_pair(a->left, b->right)
        && mirror_pair(a->right, b->left);
}

size_t tree_walk(const TreeNode *root, int order, int out[], size_t cap) {
    if (!root || !cap || !out || order < 0 || order > 3) return 0;
    size_t n = 0;
    if (order == 3) {
        const TreeNode *q[256] = {root};
        for (size_t i = 0, tail = 1; i < tail && n < cap; ++i) {
            out[n++] = q[i]->value;
            if (q[i]->left) q[tail++] = q[i]->left;
            if (q[i]->right) q[tail++] = q[i]->right;
        }
        return n;
    }
    if (order == 0) out[n++] = root->value;
    n += tree_walk(root->left, order, out+n, cap-n);
    if (order == 1 && n < cap) out[n++] = root->value;
    n += tree_walk(root->right, order, out+n, cap-n);
    if (order == 2 && n < cap) out[n++] = root->value;
    return n;
}

int tree_height(const TreeNode *root, bool *balanced) {
    if (!root) { *balanced = true; return 0; }
    bool a, b;
    int l = tree_height(root->left, &a), r = tree_height(root->right, &b);
    *balanced = a && b && abs(l-r) <= 1;
    return 1 + (l > r ? l : r);
}

int reverse_number(int32_t n, int32_t *out) {
    if (!out) return 0;
    int64_t reversed = 0;
    while (n) {
        reversed = reversed * 10 + n % 10;
        n /= 10;
    }
    if (reversed < INT32_MIN || reversed > INT32_MAX) return 0;
    *out = (int32_t)reversed;
    return 1;
}

bool palindrome(int32_t n) {
    int32_t reversed;
    return n >= 0 && reverse_number(n, &reversed) && n == reversed;
}

int array_insert(int a[], size_t *size, size_t cap, size_t pos, int value) {
    if (!a || !size || *size >= cap || pos > *size) return 0;
    memmove(a+pos+1, a+pos, (*size-pos)*sizeof *a);
    a[pos] = value;
    ++*size;
    return 1;
}
