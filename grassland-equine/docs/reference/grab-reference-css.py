# -*- coding: utf-8 -*-
"""抓取参考站外部样式表，定位栅格与扑克牌布局的真实规则。"""
import re, sys, io, os, urllib.request, gzip

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', line_buffering=True)
HERE = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(HERE, 'site_raw.html'), encoding='utf-8', errors='replace').read()

urls = sorted(set(re.findall(r'href="([^"]+\.css[^"]*)"', s)))
print('外部样式表:', len(urls))
css = ''
for u in urls:
    if u.startswith('//'):
        u = 'https:' + u
    elif u.startswith('/'):
        u = 'https://landonorris.com' + u
    try:
        req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
        data = urllib.request.urlopen(req, timeout=30).read()
        try:
            data = gzip.decompress(data)
        except Exception:
            pass
        css += data.decode('utf-8', 'replace') + '\n'
        print('  ok %-70s %d bytes' % (u[:68], len(data)))
    except Exception as e:
        print('  !! %s -> %s' % (u[:60], e))

open(os.path.join(HERE, 'site_all.css'), 'w', encoding='utf-8').write(css)
print('\n合计 CSS:', len(css), '字符')

# 定位 helmet-grid 相关规则
print('\n=== helmet-grid 相关规则 ===')
for m in re.finditer(r'([^{}]{1,160})\{([^{}]{1,400})\}', css):
    sel = m.group(1).strip()
    body = m.group(2).strip()
    if 'helmet-grid' in sel and body:
        print('  %s' % sel[-110:])
        print('     %s' % body[:220].replace('\n', ' '))
        print()
