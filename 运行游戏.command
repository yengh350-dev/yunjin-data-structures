#!/bin/zsh
cd -- "${0:A:h}" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v python3 >/dev/null; then
    print '未找到 Python 3，改用离线模式。'
    open web/index.html
    exit
fi
python3 -B -u run.py "$@"
result=$?
if (( result != 0 && result != 130 )) && [[ -t 0 ]]; then read -r '?按回车退出'; fi
exit $result
