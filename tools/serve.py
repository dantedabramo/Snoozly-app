#!/usr/bin/env python3
"""Live preview of the site, with no dependencies.

    python3 tools/serve.py            # http://localhost:8000
    python3 tools/serve.py 4000       # another port

- Serves the site the way GitHub Pages does (folders open their index.html).
- Change anything in i18n/ or tools/ and the pages are rebuilt.
- Every open tab reloads when a page, script or image changes. A CSS change is swapped in
  without a reload, so you keep your scroll position.
- It listens on your local network too, so you can open the address it prints on your phone
  (same Wi-Fi) and see real mobile Safari.
"""
import http.server, os, socket, subprocess, sys, threading, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
SKIP = {'.git', 'node_modules', '__pycache__'}
BUILD_INPUTS = ('i18n', 'tools')

CLIENT = b"""<script>(function(){
  var es=new EventSource('/__live');
  es.onmessage=function(e){
    if(e.data==='css'){
      document.querySelectorAll('link[rel=stylesheet]').forEach(function(l){
        if(l.href.indexOf(location.origin)!==0)return;
        var u=new URL(l.href);u.searchParams.set('v',Date.now());
        var n=l.cloneNode();n.href=u.href;n.onload=function(){l.remove()};l.after(n);
      });
    }else{sessionStorage.setItem('snz-live-y',scrollY);location.reload()}
  };
  var y=sessionStorage.getItem('snz-live-y');
  if(y!==null){sessionStorage.removeItem('snz-live-y');
    addEventListener('load',function(){setTimeout(function(){
      if(window.SNZ&&SNZ.scrollTo)SNZ.scrollTo(+y,{immediate:true});else scrollTo(0,+y)},60)})}
})();</script>"""

clients, lock = [], threading.Lock()


def broadcast(kind):
    with lock:
        for q in list(clients):
            q.append(kind)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def log_message(self, fmt, *args):
        if args and str(args[1])[0] in '45':
            sys.stderr.write('  %s %s\n' % (args[1], self.path))

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_GET(self):
        if self.path == '/__live':
            return self.live()
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            if not self.path.split('?')[0].endswith('/'):
                return super().do_GET()  # the base class redirects to the slash URL
            path = os.path.join(path, 'index.html')
        if path.endswith('.html') and os.path.isfile(path):
            with open(path, 'rb') as f:
                body = f.read()
            body = body.replace(b'</body>', CLIENT + b'</body>', 1)
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        return super().do_GET()

    def live(self):
        self.send_response(200)
        self.send_header('Content-Type', 'text/event-stream')
        self.end_headers()
        q = []
        with lock:
            clients.append(q)
        try:
            while True:
                if q:
                    self.wfile.write(('data: %s\n\n' % q.pop(0)).encode())
                else:
                    self.wfile.write(b': ping\n\n')
                    time.sleep(.3)
                self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError, OSError):
            pass
        finally:
            with lock:
                clients.remove(q)


def snapshot():
    seen = {}
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in SKIP]
        for f in files:
            p = os.path.join(base, f)
            try:
                seen[p] = os.stat(p).st_mtime
            except OSError:
                pass
    return seen


def build():
    t = time.time()
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'build.py')], cwd=ROOT,
                       capture_output=True, text=True)
    if r.returncode:
        print('  build failed:\n' + (r.stderr or r.stdout))
        return False
    print('  rebuilt in %.1fs' % (time.time() - t))
    return True


def watch():
    old = snapshot()
    while True:
        time.sleep(.4)
        new = snapshot()
        changed = {p for p in new.keys() | old.keys() if new.get(p) != old.get(p)}
        old = new
        if not changed:
            continue
        rel = sorted(os.path.relpath(p, ROOT) for p in changed)
        if any(r.split(os.sep)[0] in BUILD_INPUTS for r in rel):
            print('  changed: ' + ', '.join(r for r in rel if r.split(os.sep)[0] in BUILD_INPUTS))
            build()
            old = snapshot()  # the build's own output shouldn't trigger a second round
            broadcast('reload')
        elif all(r.endswith('.css') for r in rel):
            broadcast('css')
        else:
            broadcast('reload')


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('10.255.255.255', 1))
        return s.getsockname()[0]
    except OSError:
        return None
    finally:
        s.close()


if __name__ == '__main__':
    build()
    threading.Thread(target=watch, daemon=True).start()
    server = http.server.ThreadingHTTPServer(('0.0.0.0', PORT), Handler)
    server.daemon_threads = True
    ip = lan_ip()
    print('\n  Snoozly preview\n  On this Mac:   http://localhost:%d/' % PORT)
    if ip:
        print('  On your phone: http://%s:%d/   (same Wi-Fi)' % (ip, PORT))
    print('  Languages:     /fr/ /de/ /es/ /it/ /ja/ /zh-hans/\n  Ctrl+C to stop\n')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
