#!/bin/zsh
cd -- "${0:A:h}" || exit 1
arg="$1"
if [[ -z "$arg" ]]; then read -r 'arg?请输入 01 至 46，或按回车测试全部  '; fi
arg="${arg:-all}"
python3 -B run.py --test "${arg#0}"
result=$?
if [[ -t 0 && $# == 0 ]]; then read -r '?按回车退出'; fi
exit $result
