#include "queue.h"
#include <math.h>

int enqueue(TrailQueue *q, Position pos) {
    if (q->size == CAPACITY) return 0;
    q->data[q->rear] = pos;
    q->rear = (q->rear+1)%CAPACITY;
    ++q->size;
    return 1;
}

int dequeue(TrailQueue *q, Position *pos) {
    if (!q->size) return 0;
    *pos = q->data[q->front];
    q->front = (q->front+1)%CAPACITY;
    --q->size;
    return 1;
}

int save_trail(const Trail *q, Point out[TRAIL_CAP]) {
    for (int i = 0; i < q->size; ++i) out[i] = q->p[(q->head+i)%TRAIL_CAP];
    return q->size;
}

static double distance(Point a, Point b) {
    return hypot(a.x-b.x, a.y-b.y);
}

int follow(Trail *q, Point hero, double gap, Point targets[TRAIL_CAP]) {
    int tail = (q->head+q->size-1)%TRAIL_CAP;
    double extra = distance(q->p[tail], hero);
    if (!extra) return 0;
    q->p[(tail+1)%TRAIL_CAP] = hero;
    q->length += extra;
    q->size++;
    int n = 0;
    while (q->size > 1) {
        int next = (q->head+1)%TRAIL_CAP;
        double rest = q->length - distance(q->p[q->head], q->p[next]);
        if (q->size == 2) rest = 0;
        if (rest < gap) break;
        q->length = rest;
        q->head = next;
        q->size--;
        targets[n++] = q->p[next];
    }
    return n;
}

int next_actor(ActionQueue *q, int enemy_hp) {
    if (enemy_hp <= 0) q->size = 0;
    if (!q->size) return -1;
    int id = q->actor[q->head];
    q->head = (q->head+1)%TURN_CAP;
    q->size--;
    return id;
}

static int earlier(Event a, Event b) {
    return a.tick == b.tick ? a.seq < b.seq : a.tick < b.tick;
}

int pop_due(EventHeap *heap, int now) {
    Event *a = heap->data;
    if (!heap->size || a[0].tick > now) return -1;
    int seq = a[0].seq;
    Event last = a[--heap->size];
    int i = 0;
    while (2*i+1 < heap->size) {
        int k = 2*i+1;
        if (k+1 < heap->size && earlier(a[k+1], a[k])) ++k;
        if (!earlier(a[k], last)) break;
        a[i] = a[k];
        i = k;
    }
    if (heap->size) a[i] = last;
    return seq;
}
