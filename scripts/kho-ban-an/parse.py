import re, json, sys
src = open('/Users/nguyenanhduc/Downloads/Kich-ban-theo-loai-game.md', encoding='utf-8').read().split('\n')
A, B = [], []
g = sec = None
cur = None
for ln in src:
    m = re.match(r'^## (\d)\. (G\d)', ln)
    if m: g = m.group(2); continue
    m = re.match(r'^### \d\.([AB]) · (.+?) \(\d+\)', ln)
    if m: sec = (m.group(1), m.group(2)); continue
    if g in ('G5','G6','G7'): continue
    m = re.match(r'^\*\*#([\d/]+)\*\* · (.+)$', ln)
    if m and sec and sec[0]=='A':
        cur = {'id': m.group(1), 'g': g, 'cat': sec[1], 'meta': m.group(2)}; A.append(cur); continue
    m = re.match(r'^- \*(.+?):\* (.+)$', ln)
    if m and cur: cur[m.group(1)] = m.group(2); continue
    if sec and sec[0]=='B' and ln.startswith('| ') and not ln.startswith('| Mã') :
        c = [x.strip() for x in ln.strip('|').split('|')]
        if len(c) >= 4 and c[0][0].isdigit(): B.append({'id': c[0], 'g': g, 'cat': c[1], 'meta': c[2], 'sum': c[3]})
json.dump({'A': A, 'B': B}, open('raw.json','w'), ensure_ascii=False, indent=0)
ua = {a.get('Tóm tắt') for a in A}; ub = {b['sum'] for b in B}
print(len(A), len(ua), len(B), len(ub))
from collections import Counter
print(Counter(a['g'] for a in A)); print(Counter(b['g'] for b in B))
print(sorted(Counter(a['cat'] for a in A).items(), key=lambda x:-x[1]))
