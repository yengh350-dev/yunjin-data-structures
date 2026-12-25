#include "extra.h"
#include "../test.h"
#include <stdlib.h>
#include <string.h>

static int insertion(void) {
    Link *p = NULL;
    EXPECT(!list_insert(&p,1,7) && !p);
    EXPECT(list_insert(&p,0,3) && list_insert(&p,0,1) && list_insert(&p,1,2));
    EXPECT(p->value==1 && p->next->value==2 && p->next->next->value==3);
    EXPECT(!list_insert(&p,4,5));
    while (p) { Link *old=p; p=p->next; free(old); }
    return 1;
}
static int deletion(void) {
    int v=-1;
    Link *a=malloc(sizeof *a), *b=malloc(sizeof *b);
    EXPECT(a && b);
    *a=(Link){1,b}; *b=(Link){3,NULL};
    EXPECT(!list_erase(&a,2,&v) && v==-1 && a->next==b);
    EXPECT(list_erase(&a,1,&v) && v==3 && !a->next);
    EXPECT(list_erase(&a,0,&v) && v==1 && !a);
    EXPECT(!list_erase(&a,0,&v));
    return 1;
}
static int reverse(void) {
    Link a[3]={{1,a+1},{2,a+2},{3,NULL}};
    EXPECT(!list_reverse(NULL) && list_reverse(a)==a+2);
    EXPECT(a[2].next==a+1 && a[1].next==a && !a->next);
    EXPECT(list_reverse(a+2)==a && a->next==a+1 && !a[2].next);
    return 1;
}
static int cycle(void) {
    Link a[4]={{1,a+1},{1,a+2},{4,a+3},{7,NULL}};
    EXPECT(!cycle_entry(a) && !cycle_entry(NULL));
    for(int i=0;i<4;i++){a[3].next=a+i;EXPECT(cycle_entry(a)==a+i);}
    EXPECT(cycle_entry(a+3)==a+3);
    return 1;
}
static int merge(void) {
    Link a[2]={{1,a+1},{4,NULL}},b[2]={{1,b+1},{3,NULL}};
    EXPECT(list_merge(a,NULL)==a && !list_merge(NULL,NULL));
    EXPECT(list_merge(a,b)==a && a->next==b && b->next==b+1 && b[1].next==a+1 && !a[1].next);
    return 1;
}
static int insert_tree(void) {
    TreeNode *r=NULL;
    EXPECT(bst_insert(&r,5) && bst_insert(&r,1) && bst_insert(&r,7));
    EXPECT(!bst_insert(&r,1) && r->left->value==1 && r->right->value==7);
    free(r->left); free(r->right); free(r);
    return 1;
}
static int erase_tree(void) {
    TreeNode *a[5];
    for(int i=0;i<5;i++){a[i]=calloc(1,sizeof **a);EXPECT(a[i]);a[i]->value=i;}
    TreeNode *r=a[1]; r->left=a[0]; r->right=a[4]; a[4]->left=a[2]; a[2]->right=a[3];
    EXPECT(!bst_erase(&r,9) && bst_erase(&r,1) && r && r->value!=1);
    int left[]={0,2,3,4};
    for(int i=0;i<4;i++)EXPECT(bst_erase(&r,left[i]));
    EXPECT(!r && !bst_erase(&r,0));
    return 1;
}
static int mirror(void) {
    TreeNode a[4]={{0,a+1,a+2},{1,a+3,NULL},{2,NULL,NULL},{3,NULL,NULL}};
    mirror_tree(NULL);mirror_tree(a);
    EXPECT(a->left==a+2 && a->right==a+1 && a[1].right==a+3 && !a[1].left);
    mirror_tree(a);EXPECT(a->left==a+1 && a[1].left==a+3);
    return 1;
}
static int pair(void) {
    TreeNode a[2]={{3,a+1,NULL},{5,NULL,NULL}},b[2]={{3,NULL,b+1},{5,NULL,NULL}};
    EXPECT(mirror_pair(a,b) && mirror_pair(NULL,NULL) && !mirror_pair(a,NULL));
    b[1].value=6;EXPECT(!mirror_pair(a,b));
    b[1].value=5;b->left=b+1;EXPECT(!mirror_pair(a,b));
    return 1;
}
static int walk(void) {
    TreeNode a[4]={{3,a+1,a+2},{2,a+3,NULL},{4,NULL,NULL},{1,NULL,NULL}};
    int expect[4][4]={{3,2,1,4},{1,2,3,4},{1,2,4,3},{3,2,4,1}};
    for(int k=0;k<4;k++)for(int n=0;n<=4;n++){
        int v[5]={0};
        EXPECT(tree_walk(a,k,v,n)==(size_t)n && !memcmp(v,expect[k],n*sizeof(int)) && v[n]==0);
    }
    return 1;
}
static int height(void) {
    TreeNode a[4]={{1,a+1,NULL},{2,a+2,NULL},{3,NULL,NULL},{4,NULL,NULL}};
    bool b=false;
    EXPECT(tree_height(NULL,&b)==0 && b);
    EXPECT(tree_height(a,&b)==3 && !b);
    a->right=a+3;EXPECT(tree_height(a,&b)==3 && b);
    return 1;
}
static int digits(void) {
    int32_t v=7;
    EXPECT(!reverse_number(INT32_MIN,&v) && !reverse_number(INT32_MAX,&v) && v==7);
    EXPECT(reverse_number(-120,&v) && v==-21 && reverse_number(0,&v) && v==0);
    EXPECT(reverse_number(1463847412,&v) && v==2147483641 && !reverse_number(9,NULL));
    return 1;
}
static int pal(void) {
    EXPECT(palindrome(0) && palindrome(101) && palindrome(1221) && palindrome(2147447412));
    EXPECT(!palindrome(-121) && !palindrome(10) && !palindrome(INT32_MAX));
    return 1;
}
static int array(void) {
    int a[5]={2,4,0,0,99}; size_t n=2;
    EXPECT(!array_insert(a,&n,4,3,1) && n==2);
    EXPECT(array_insert(a,&n,4,0,1) && array_insert(a,&n,4,2,3));
    EXPECT(n==4 && !array_insert(a,&n,4,4,5) && a[4]==99);
    for(int i=0;i<4;i++)EXPECT(a[i]==i+1);
    return 1;
}
static const Test cases[] = {
 {33,"list_insert","insert",insertion}, {34,"list_erase","erase",deletion},
 {35,"list_reverse","reverse",reverse}, {36,"cycle_entry","cycle",cycle},
 {37,"list_merge","merge",merge}, {38,"bst_insert","bst_add",insert_tree},
 {39,"bst_erase","bst_delete",erase_tree}, {40,"mirror_tree","mirror_all",mirror},
 {41,"mirror_pair","pair",pair}, {42,"tree_walk","walk",walk},
 {43,"tree_height","height",height}, {44,"reverse_number","digits",digits},
 {45,"palindrome","pal",pal}, {46,"array_insert","array",array}
};
const Suite extra_suite={"extra",cases,sizeof cases/sizeof cases[0]};
