"""云津行纪。本机练习服务，只编译本人信任的代码，不能当作隔离沙箱。"""
import argparse
import json
import mimetypes
import os
from pathlib import Path
import re
import secrets
import shutil
import signal
import subprocess
import tempfile
import threading
import webbrowser
import zlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path(__file__).resolve().parent
WEB = ROOT/'web'
MODULES = ('linked_list','queue','tree','stack','search','sort','graph','extra')
EXERCISES = {}
for module in MODULES:
    tests = (ROOT/module/f'test_{module}.c').read_text(encoding='utf-8')
    for number, name in re.findall(r'\{\s*(\d+)\s*,\s*"(\w+)"\s*,\s*"',tests):
        EXERCISES[int(number)] = (module, name)
assert sorted(EXERCISES) == list(range(1,47))
LOCK = threading.Lock()
CC = shutil.which('clang') or shutil.which('cc')


def sources(i):
    module, name = EXERCISES[i]
    def read(path):
        return (ROOT/path).read_text(encoding='utf-8')
    return dict(module=module, name=name, template=read(f'study/{module}.c'),
                reference=read(f'{module}/{module}.c'), header=read(f'{module}/{module}.h'))


def run_limited(cmd, folder, seconds):
    with tempfile.TemporaryFile() as log:
        p = subprocess.Popen(cmd, cwd=folder, stdout=log, stderr=subprocess.STDOUT,
                             stdin=subprocess.DEVNULL, start_new_session=True)
        try:
            rc = p.wait(timeout=seconds)
        except subprocess.TimeoutExpired:
            try:
                os.killpg(p.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
            p.wait()
            return -1, '运行超时，请检查循环、递归和输入条件。'
        log.seek(0)
        return rc, log.read(24000).decode('utf-8','replace')


def judge(i, code=None):
    if not CC:
        return dict(ok=False, log='找不到 C 编译器。请安装 Apple 命令行工具。')
    if i is not None and code is None:
        code = sources(i)['reference']
    modules = [EXERCISES[i][0]] if i else MODULES
    with tempfile.TemporaryDirectory(prefix='yunjin-') as d:
        cmd = [CC,'-std=c11','-O0','-Wall','-Wextra','-Wno-unused-parameter',
               '-I',str(ROOT),'check.c']
        if 'stack' in modules:
            cmd += ['-finstrument-functions','-DSTAIR_TRACE']
        if i:
            mod = modules[0]
            cmd += ['-DONLY='+mod, '-I', str(ROOT/mod)]
            src = Path(d)/(mod+'.c')
            src.write_text(code,encoding='utf-8')
            cmd.append(str(src))
        else:
            cmd += [f'{m}/{m}.c' for m in modules]
        cmd += [f'{m}/test_{m}.c' for m in modules] + ['-lm','-o',d+'/check']
        rc, log = run_limited(cmd, ROOT, 35)
        if rc:
            return dict(ok=False,log='编译失败\n'+log.replace(d+'/',''))
        rc, result = run_limited([d+'/check']+([str(i)] if i else []),d,3 if i else 10)
        expect = '通过 1 / 1' if i else '通过 46 / 46'
        ok = not rc and result.strip().endswith(expect)
        return dict(ok=ok,log=(log.replace(d+'/','')+result+('\n进程异常退出。' if rc < -1 else '')))


def serve(port, launch=True):
    token = secrets.token_urlsafe(24)
    files = {'/'+f.relative_to(WEB).as_posix():f for f in WEB.rglob('*')
             if f.is_file() and not f.is_symlink() and f.suffix in {'.html','.js','.css','.png'}}
    files['/'] = WEB/'index.html'

    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass

        def reply(self, body, mime='application/json', status=200):
            if not isinstance(body,bytes):
                body = json.dumps(body,ensure_ascii=False).encode()
            self.send_response(status)
            self.send_header('Content-Type', mime)
            self.send_header('Cache-Control','no-store')
            self.send_header('Content-Length',str(len(body)))
            self.send_header('X-Content-Type-Options','nosniff')
            self.send_header('X-Frame-Options','DENY')
            self.send_header('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'")
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            if self.headers.get('Host') != host:
                return self.reply({},status=403)
            item = re.fullmatch(r'/source/([1-9]|[1-3][0-9]|4[0-6])',self.path)
            if item:
                return self.reply(dict(sources(int(item[1])),token=token))
            path = files.get(self.path)
            if not path:
                return self.reply({},status=404)
            self.reply(path.read_bytes(),mimetypes.guess_type(path.name)[0])

        def do_POST(self):
            if (self.path != '/check' or self.headers.get('Host') != host
                    or self.headers.get('Origin') != 'http://'+host
                    or self.headers.get('X-Yunjin') != token
                    or self.headers.get_content_type() != 'application/json'):
                return self.reply({},status=403)
            try:
                n = int(self.headers.get('Content-Length','0'))
                if not 0 < n <= 512*1024:
                    raise ValueError
                data = json.loads(self.rfile.read(n))
                if not isinstance(data,dict):
                    raise ValueError
                i = data.get('id')
                code = data.get('code')
                if type(i) is not int or i not in EXERCISES or not isinstance(code,str) or '\0' in code:
                    raise ValueError
                if not LOCK.acquire(False):
                    return self.reply(dict(ok=False,log='另一个测试正在执行，请稍后重试。'))
                try:
                    result = judge(i,code)
                finally:
                    LOCK.release()
            except (ValueError,UnicodeError):
                return self.reply(dict(ok=False,log='请求格式或代码长度异常。'),status=400)
            self.reply(result)

    with ThreadingHTTPServer(('127.0.0.1',port),Handler) as server:
        host = '127.0.0.1:'+str(server.server_port)
        print('云津行纪　http://'+host+'/',flush=True)
        print('请保留此窗口，按 Ctrl+C 停止。C 工坊直接在本机运行代码，仅测试可信内容。')
        if launch:
            webbrowser.open('http://'+host+'/')
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=18000+zlib.crc32(str(ROOT).encode())%20000)
    parser.add_argument('--headless',action='store_true')
    parser.add_argument('--test', choices=['all']+list(map(str,range(1,47))))
    args=parser.parse_args()
    if args.test:
        result=judge(None if args.test=='all' else int(args.test))
        print(result['log'])
        raise SystemExit(0 if result['ok'] else 1)
    try:
        serve(args.port,not args.headless)
    except OSError as exc:
        raise SystemExit(f'启动失败 {exc}。如有上次打开的窗口，请先关闭，或指定 --port 选项。')
