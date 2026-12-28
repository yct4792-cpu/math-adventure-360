#!/usr/bin/env python3
"""Build: math-adventure-360.html (one downloadable file) and app/ (installable copy)."""
import os, re, json, base64, hashlib, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__))
def read(p): return open(os.path.join(here, p), encoding='utf-8').read()
js = '\n'.join(read('src/' + f) for f in ['core.js', 'art.js', 'gen.js', 'viz.js', 'lessons.js', 'app.js'])
assert '</script' not in js.lower()
css = read('src/styles.css')
app = os.path.join(here, 'app'); os.makedirs(app, exist_ok=True)
subprocess.run([sys.executable, '-I', os.path.join(here, 'tools/make_icons.py'), app], check=True)
uri = lambda f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(app, f), 'rb').read()).decode()

def page(head):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Math Adventure 360 · 数学冒险 360</title>
<meta name="claude:search" content="Math Adventure 360 (数学冒险 360) is a bilingual English and Chinese maths learning game for children aged 6 to 12. Lessons, 3D shape models, drag-and-drop manipulatives, practice missions, mini games and a parent dashboard, in a bright phone-friendly layout.">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#2563eb">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="数学冒险">
{head}
<style>
{css}
</style>
</head>
<body>
<header id="top"></header>
<main id="view"></main>
<nav id="nav" aria-label="Main"></nav>
<noscript>Please turn on JavaScript to play Math Adventure 360.</noscript>
<script>
{js}
</script>
'''

single = page(f'<link rel="icon" href="{uri("icon-192.png")}">\n<link rel="apple-touch-icon" href="{uri("apple-touch-icon.png")}">') + '</body>\n</html>\n'
open(os.path.join(here, 'math-adventure-360.html'), 'w', encoding='utf-8').write(single)

index = page('<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">') + '''<script>
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|anthropic/i.test(location.hostname)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
</script>
</body>
</html>
'''
open(os.path.join(app, 'index.html'), 'w', encoding='utf-8').write(index)
json.dump({"name": "Math Adventure 360 · 数学冒险 360", "short_name": "数学冒险", "lang": "en", "start_url": "./", "scope": "./", "display": "standalone",
    "background_color": "#ffffff", "theme_color": "#2563eb", "icons": [
        {"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "icon-mask-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]},
    open(os.path.join(app, 'manifest.webmanifest'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
ver = hashlib.sha1(index.encode()).hexdigest()[:8]
core = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-mask-512.png', 'apple-touch-icon.png']
open(os.path.join(app, 'sw.js'), 'w', encoding='utf-8').write(f'''// offline cache for this app's own files only
const C = 'math-adventure-{ver}';
const CORE = {json.dumps(core)};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('math-adventure-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', e => {{
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request, {{ignoreSearch: true}}).then(hit => {{
    const net = fetch(e.request).then(r => {{ if (r && r.ok) c.put(e.request, r.clone()); return r; }}).catch(() => hit);
    return hit || net;
  }})));
}});
''')
print('built', len(single), 'bytes')
