#!/usr/bin/env python3
"""Builds index.html (the iPhone home-screen app) from src/.
   python3 build.py              -> index.html
   python3 build.py --artifact X -> X, the same app as a page body for a Claude artifact"""
import sys, pathlib
root = pathlib.Path(__file__).resolve().parent
css = (root / 'src/style.css').read_text()
js = '\n'.join((root / 'src' / f).read_text() for f in ('moves.js', 'guide.js', 'wear.js', 'wearw.js', 'looks.js', 'food.js', 'app.js'))
plan_js = 'const DEFAULT_PLAN = ' + (root / 'src/plan.json').read_text() + ';\n'  # phone build only; the Claude app keeps its plan in its own storage
body = '<div id="app" class="app" aria-live="off"><p class="empty">Loading Kasrat…</p></div>\n'

if '--artifact' in sys.argv:
    out = pathlib.Path(sys.argv[sys.argv.index('--artifact') + 1])
    out.write_text('<title>Kasrat</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n'
                   f'<style>\n{css}</style>\n{body}<script>\n{js}</script>\n')
    print('wrote', out)
    sys.exit()

head = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Kasrat</title>
<meta name="description" content="Workout log with animated exercise demos">
<meta name="theme-color" content="#F6F1E7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0D0F1C" media="(prefers-color-scheme: dark)">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Kasrat">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" type="image/png" href="icons/favicon-48.png">
<link rel="preload" href="fonts/teko-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>:root{padding-top:env(safe-area-inset-top,0px)}</style>
'''
html = (head + f'<style>\n{css}</style>\n</head>\n<body>\n{body}<script>\n{plan_js}{js}</script>\n'
        "<script>if ('serviceWorker' in navigator && !window.claude) navigator.serviceWorker.register('sw.js').catch(function () {});</script>\n"
        '</body>\n</html>\n')
(root / 'index.html').write_text(html)
print('wrote index.html', len(html), 'bytes')
