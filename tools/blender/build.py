#!/usr/bin/env python3
"""
Renders Space Company's art. Run it with a Python that has bpy (see README.md):

    python build.py                    everything that hasn't been rendered yet
    python build.py h_hall lampPost    just these, again
    python build.py --page hartley     one page of the atlas, again
    python build.py --list             what there is

Raw renders go to tools/blender/out (not in git). pack.py then packs them into assets/art.
"""
import sys, os, time, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); OUT = os.environ.get('SC_OUT', os.path.join(HERE, 'out'))
JOBS = int(os.environ.get('SC_JOBS', os.cpu_count() or 4))

def catalogue():
    import kit, importlib
    for m in ('hartley', 'cast', 'machines', 'worlds', 'rooms', 'icons', 'ground'):
        if os.path.exists(os.path.join(HERE, m + '.py')): importlib.import_module(m)
    return kit.ASSETS

def main():
    a = sys.argv[1:]; os.makedirs(OUT, exist_ok=True)
    if a and a[0] == '--worker':
        import kit; A = catalogue()
        for line in sys.stdin:
            n = line.strip(); t = time.time()
            try: kit.build(n, OUT); print(f'@ok {n} {time.time() - t:.1f}s', flush=True)
            except Exception as e:
                import traceback; print(f'@fail {n} ' + traceback.format_exc().replace('\n', ' | '), flush=True)
        return
    A = catalogue()
    if '--list' in a: return print('\n'.join(f"{v['page']:10} {k}" for k, v in A.items()))
    if '--page' in a: names = [k for k, v in A.items() if v['page'] in a[a.index('--page') + 1:]]
    elif a: names = a
    else: names = [k for k in A if not os.path.exists(os.path.join(OUT, k + '.json'))]
    names = [n for n in names if n in A or print('no such asset:', n)]
    names.sort(key=lambda n: (1 if os.environ.get('SC_SMALL') else -1) * A[n]['opts'].get('cost', A[n]['opts'].get('frames', 1)))
    env = dict(os.environ, SC_THREADS='1'); ps = [subprocess.Popen([sys.executable, os.path.abspath(__file__), '--worker'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, env=env, bufsize=1) for _ in range(min(JOBS, len(names)))]
    import threading; todo = list(names); lock = threading.Lock(); bad = []; done = [0]
    def feed(p):
        while True:
            with lock:
                if not todo: break
                n = todo.pop(0)
            p.stdin.write(n + '\n'); p.stdin.flush()
            for line in p.stdout:
                if line.startswith('@'):
                    with lock: done[0] += 1; print(f'[{done[0]}/{len(names)}]', line[1:].strip(), flush=True)
                    if line.startswith('@fail'): bad.append(n)
                    break
            else: bad.append(n); print('worker died on', n, flush=True); return
        p.stdin.close(); p.wait()
    ts = [threading.Thread(target=feed, args=(p,)) for p in ps]; [t.start() for t in ts]; [t.join() for t in ts]
    if bad: print('FAILED:', *bad); sys.exit(1)
if __name__ == '__main__': main()
