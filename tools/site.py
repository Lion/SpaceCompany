#!/usr/bin/env python3
"""
Lays one commit of the game out as the live site:   python3 tools/site.py files|page <commit> <site folder>

Each version's files go in a folder of their own (v/<version>/), and only the page and version.json sit at the
top. A site takes a minute or so to change over, a file at a time, and with everything in one place a browser
could get a new list of sprites with an old sheet, cut up all wrong, and keep it for hours. So publish twice:
"files" first (nobody is sent to them yet), and once they're being served, "page".
The version before is kept, for anyone still playing it.
"""
import io, json, pathlib, re, shutil, subprocess, sys, tarfile

step, commit, site = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3])
root = pathlib.Path(__file__).resolve().parent.parent
git = lambda *a: subprocess.run(['git', '-C', str(root), *a], check=True, capture_output=True).stdout
assert (site / 'CNAME').exists(), 'that is not the site'
show = lambda f: git('show', f'{commit}:{f}').decode()
v = json.loads(show('version.json'))['version']; home = site / 'v' / v

if step == 'files':
    shutil.rmtree(home, ignore_errors=True); home.mkdir(parents=True)
    tarfile.open(fileobj=io.BytesIO(git('archive', commit, 'js', 'css', 'assets'))).extractall(home, filter='data')
elif step == 'page':
    assert (home / 'js/core.js').exists(), 'publish the files first'
    was = (site / 'version.json').read_text() if (site / 'version.json').exists() else '{}'
    before = json.loads(was).get('version')
    page = show('index.html')
    page = re.sub(r'((?:src|href)=")((?:js|css|assets)/)', rf'\1v/{v}/\2', page)
    page = page.replace(' data-version=', f' data-home="v/{v}/" data-version=', 1)
    (site / 'index.html').write_text(page); (site / 'version.json').write_text(show('version.json'))
    for f in ('LICENCE.txt', 'SpaceCompanyFavicon.png'): (site / f).write_bytes(git('show', f'{commit}:{f}'))
    for d in (site / 'v').iterdir():
        if d.name not in (v, before): shutil.rmtree(d)
    if before and (site / 'v' / before).exists():        # (from when everything was at the top)
        for d in ('js', 'css', 'assets'): shutil.rmtree(site / d, ignore_errors=True)
else: sys.exit(__doc__)
print(v)
