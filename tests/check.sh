#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
dir=$(mktemp -d)
trap 'rm -f "$dir/bounds" "$dir/suite"; rmdir "$dir"' EXIT
flags="-std=c11 -O1 -Wall -Wextra -Werror -pedantic -fsanitize=address,undefined -fno-omit-frame-pointer"
modules="linked_list/linked_list.c graph/graph.c stack/stack.c sort/sort.c search/search.c queue/queue.c tree/tree.c extra/extra.c"
clang $flags tests/boundaries.c $modules -lm -o "$dir/bounds"
"$dir/bounds"
clang $flags check.c */test_*.c $modules -lm -o "$dir/suite"
"$dir/suite"
