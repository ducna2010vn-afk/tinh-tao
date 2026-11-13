import json, re
d = json.load(open('raw.json'))
seen = {}; items = []
for a in d['A']:
    k = a.get('Tóm tắt')
    if k in seen: seen[k]['ids'].append(a['id']); continue
    a['ids'] = [a['id']]; a['rank'] = 'A'; seen[k] = a; items.append(a)
for b in d['B']:
    k = b['sum']
    if k in seen: seen[k]['ids'].append(b['id']); continue
    b['ids'] = [b['id']]; b['rank'] = 'B'; seen[k] = b; items.append(b)
order = {'G4':0,'G1':1,'G2':2,'G3':3,'G8':4}
items.sort(key=lambda x: (x['rank'], order[x['g']], x['cat']))
json.dump(items, open('items.json','w'), ensure_ascii=False)
def line(x):
    if x['rank']=='A':
        dien = x.get('Diễn biến','').replace('**',''); db = x.get('Đòn bẩy','').replace('**','')
        return f"{x['id']} | {x['g']} | {x['cat']} | {x['meta']}\n  TT: {x.get('Tóm tắt','')}\n  DB: {dien}\n  Cớ: {x.get('Cớ','')}\n  DH: {x.get('Dấu hiệu','')}\n  QĐ: {x.get('Điểm quyết định','')}\n  ĐB: {db}"
    return f"{x['id']} | {x['g']} | {x['cat']} | {x['meta']} | {x['sum']}"
batches = []; cur = []; size = 0
for x in items:
    cur.append(line(x)); size += 1
    lim = 20 if x['rank']=='A' else 40
    if size >= lim: batches.append(cur); cur=[]; size=0
if cur: batches.append(cur)
for i,b in enumerate(batches): open(f'b{i:02d}.txt','w').write('\n'.join(b)+'\n')
print(len(items), len(batches))
from collections import Counter
print(Counter((x['rank'],x['g']) for x in items))
