"""按网页测评使用的编译方式，独立编译每一道题。"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from run import EXERCISES, judge, sources

for i,(module,name) in sorted(EXERCISES.items()):
    data=sources(i)
    assert name in data['header'] and name in data['template']
    result=judge(i)
    assert result['ok'], (i,result['log'])
    print(i,module,name,'OK',flush=True)
for i in (1,4,8,12,18,32,33,40,46):
    assert not judge(i,sources(i)['template'])['ok'], i
print('46 项参考实现与 9 项未完成模板的反向检查通过。')
