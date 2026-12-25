#include "graph.h"

int connect_passages(Cave *g, int n, const Edge edges[], int m) {
    unsigned char seen[JUNCTIONS][JUNCTIONS] = {{0}};
    *g = (Cave){.n=n};
    int count = 0;
    for (int i = 0; i < m; ++i) {
        int u = edges[i].u, v = edges[i].v;
        if (u == v || seen[u][v]) continue;
        seen[u][v] = seen[v][u] = 1;
        g->adj[u][g->degree[u]++] = v;
        g->adj[v][g->degree[v]++] = u;
        ++count;
    }
    return count;
}

int can_detour(const Cave *g, int start, int goal, int u, int v) {
    int queue[JUNCTIONS] = {start}, seen[JUNCTIONS] = {0};
    seen[start] = 1;
    for (int i = 0, n = 1; i < n; ++i) {
        int x = queue[i];
        if (x == goal) return 1;
        for (int j = 0; j < g->degree[x]; ++j) {
            int y = g->adj[x][j];
            if ((x == u && y == v) || (x == v && y == u) || seen[y]) continue;
            seen[y] = 1;
            queue[n++] = y;
        }
    }
    return 0;
}

int guide_path(const Cave *g, int from, int to, int path[JUNCTIONS], uint64_t *ways) {
    int queue[JUNCTIONS] = {from}, depth[JUNCTIONS] = {0}, prev[JUNCTIONS];
    uint64_t count[JUNCTIONS] = {0};
    depth[from] = 1;  // 按顶点计长度，零表示尚未抵达。
    count[from] = 1;
    for (int i = 0, n = 1; i < n; ++i) {
        int x = queue[i];
        for (int j = 0; j < g->degree[x]; ++j) {
            int y = g->adj[x][j];
            if (!depth[y]) {
                depth[y] = depth[x]+1;
                prev[y] = x;
                queue[n++] = y;
            }
            if (depth[y] == depth[x]+1) count[y] += count[x];
        }
    }
    *ways = count[to];
    for (int k = depth[to]-1, x = to; k >= 0; --k) {
        path[k] = x;
        if (k) x = prev[x];
    }
    return depth[to];
}

int critical_edges(const Cave *g, int start, int goal, Edge out[]) {
    if (start == goal || !can_detour(g,start,goal,-1,-1)) return 0;
    int n = 0;
    for (int u = 0; u < g->n; ++u) {
        for (int j = 0; j < g->degree[u]; ++j) {
            int v = g->adj[u][j];
            if (u >= v || can_detour(g,start,goal,u,v)) continue;
            int k = n++;
            while (k && out[k-1].u == u && out[k-1].v > v) {
                out[k] = out[k-1];
                --k;
            }
            out[k] = (Edge){u,v};
        }
    }
    return n;
}

static int pickup(int at, int a, int b) {
    return (a == -1 || at == a) | ((b == -1 || at == b) << 1);
}

int loot_route(const Cave *g, int start, int goal, int a, int b) {
    // 同一地点至多出队四次，每种开箱状态一次。
    typedef struct { int at, mask, steps; } State;
    int seen[JUNCTIONS][4] = {{0}}, mask = pickup(start,a,b);
    State queue[4*JUNCTIONS] = {{start,mask,0}};
    seen[start][mask] = 1;
    for (int i = 0, n = 1; i < n; ++i) {
        State s = queue[i];
        if (s.at == goal && s.mask == 3) return s.steps;
        for (int j = 0; j < g->degree[s.at]; ++j) {
            int v = g->adj[s.at][j], m = s.mask | pickup(v,a,b);
            if (seen[v][m]) continue;
            seen[v][m] = 1;
            queue[n++] = (State){v,m,s.steps+1};
        }
    }
    return -1;
}
