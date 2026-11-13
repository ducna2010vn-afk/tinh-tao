"""Chuyển các lô viết tay (out/*.json, dạng gọn) thành app/data/cases.json.
Dạng gọn:
  rẽ nhánh: {"id","in","fb","s":[[kênh, người gửi, lời, [[nhãn, g, fb, x?, to?], ...4]], ...]}
     kênh: "call" (cuộc gọi), "video", hoặc tên ứng dụng (Zalo, Messenger, Facebook, SMS, Telegram) = tin nhắn
     g: 1 đúng, 0 sai (x = số tiền mất), -1 trung tính (x = câu người chơi nhắn đi, to = bước kế, mặc định bước sau)
  tin nhắn: {"id","c","f","fw"?,"x"?,"p":["chữ", ["dấu hiệu","vì sao"], ["~nhiễu","vì sao"]],"fb"}
  trắc nghiệm: {"id","q","o":[đúng, sai, sai, sai],"fb"}
Chung: "ch" chương (bỏ trống thì theo thủ đoạn), "d" độ khó 1-3.
"""
import json, glob, re, sys
items = {x['id']: x for x in json.load(open('items.json'))}
CH = {
 'Giả danh cơ quan nhà nước': 1, 'Chạy việc, chạy án, xin cho': 1, 'Bói toán, tâm linh, giải hạn': 1,
 'Giả ngân hàng, nhà mạng, dịch vụ': 2, 'Chiếm tài khoản qua OTP, link giả': 2, 'Cho vay online thu phí trước': 2, 'Vay bằng danh tính nạn nhân': 2,
 'Bán hàng online không giao': 3, 'Giả người mua, lừa người bán': 3, 'Bill chuyển khoản giả': 3, 'Trúng thưởng, quà tặng, từ thiện giả': 3,
 'Thuê, mượn tài sản rồi cầm bán': 3, 'Bán đất, tài sản không có thật': 3,
 'Giả hoặc hack nick người thân, bạn bè': 4, 'Vay mượn không trả, hụi họ': 4, 'Dùng lén điện thoại, tài khoản của người quen': 4, 'Trộm, nhặt máy hoặc thẻ rồi chiếm tài khoản': 4,
 'Lừa tình': 5, 'Tài khoản, vật phẩm game': 5,
 'Việc nhẹ lương cao, làm nhiệm vụ': 6, 'Đầu tư sàn ảo, đa cấp': 6, 'Góp vốn giả': 6, 'Gian lận cờ bạc': 6, 'Sân cờ bạc, cá độ': 6, 'Lừa lần hai: hứa lấy lại tiền': 6,
}
ADULT = ['18-59', '60+']
TEEN_UP = ['13-17', '18-59', '60+']
AUD = {c: ADULT for c in ['Lừa tình', 'Gian lận cờ bạc', 'Sân cờ bạc, cá độ', 'Bói toán, tâm linh, giải hạn', 'Chạy việc, chạy án, xin cho', 'Cho vay online thu phí trước',
       'Vay bằng danh tính nạn nhân', 'Vay mượn không trả, hụi họ', 'Góp vốn giả', 'Đầu tư sàn ảo, đa cấp', 'Bán đất, tài sản không có thật', 'Lừa lần hai: hứa lấy lại tiền']}
for c in ['Việc nhẹ lương cao, làm nhiệm vụ', 'Giả danh cơ quan nhà nước', 'Giả ngân hàng, nhà mạng, dịch vụ', 'Thuê, mượn tài sản rồi cầm bán', 'Bill chuyển khoản giả']: AUD[c] = TEEN_UP
wc = lambda t: len(t.split())
BRANDS = re.compile(r'\b(Shopee|Lazada|Tiki|Vietcombank|Techcombank|BIDV|Agribank|VietinBank|MB Bank|Momo|MoMo|ZaloPay|Viettel|Vinaphone|Mobifone|Grab|Be |Gojek|Free Fire|Liên Quân|PUBG|Binance|Tiktok Shop)\b')
errs = []
def err(i, m): errs.append(f'{i}: {m}')

def base(c, kind):
    src = items.get(c['id'])
    if not src: err(c['id'], 'không có trong kho'); src = {'cat': '?', 'ids': [c['id']]}
    cat = src['cat']
    o = {'id': 'kb-' + c['id'].replace('/', '-'), 'kind': kind, 'chapter': c.get('ch') or CH.get(cat, 1), 'cat': cat, 'diff': c.get('d', 2), 'scam': True,
         'src': ', '.join('#' + i for i in src['ids'])}
    if cat in AUD: o['aud'] = AUD[cat]
    return o

def branch(c):
    o = base(c, 'branch')
    o.update(intro=c['in'], avatar='/avatars/nguoi-trong.png', feedback=c['fb'])
    steps = []
    first = c['s'][0]
    if first[0] in ('call', 'video'): o['caller'] = {'name': first[1], 'num': ''}
    for k, (ch, who, say, cs) in enumerate(c['s']):
        st = {'sender': who, 'say': say}
        if ch == 'video': st['via'] = 'video'
        elif ch != 'call': st.update(via='msg', channel=ch)
        if len(cs) != 4: err(c['id'], f'bước {k}: {len(cs)} lựa chọn')
        out = []
        for ch_ in cs:
            t, g, fb = ch_[0], ch_[1], ch_[2]
            x = ch_[3] if len(ch_) > 3 else None
            ob = {'t': t, 'good': {1: True, 0: False, -1: None}[g], 'fb': fb}
            if g == 0 and x: ob['loss'] = x
            if g == -1:
                ob['to'] = ch_[4] if len(ch_) > 4 else k + 1
                if x: ob['say'] = x
            if wc(t) > 8: err(c['id'], f'nhãn dài: {t}')
            out.append(ob)
        # Nhãn đúng dài nhất một mình thì người chơi đoán bằng mắt: kéo dài một nhãn sai cho bằng (thêm "luôn", "cho nhanh").
        for x in out:
            L = [wc(y['t']) for y in out]
            if x['good'] is True and L.count(max(L)) == 1 and wc(x['t']) == max(L):
                bad = max((y for y in out if y['good'] is not True), key=lambda y: wc(y['t']))
                d = wc(x['t']) - wc(bad['t'])
                suf = {1: ' luôn', 2: ' cho nhanh', 3: ' luôn cho nhanh'}.get(d)
                if suf and not bad['t'].endswith(('luôn', 'nhanh')): bad['t'] = bad['t'].rstrip('.') + suf
        L = [wc(x['t']) for x in out]; mx = max(L)
        for x, l in zip(out, L):
            if x['good'] is True and l == mx and L.count(mx) == 1: err(c['id'], f'đúng dài nhất: {x["t"]}')
        st['choices'] = out
        steps.append(st)
    o['steps'] = steps
    # đi hết nhánh: không vòng, tối đa 4 lựa chọn, có kết tốt và xấu
    ends = set()
    def walk(i, depth, seen):
        if i >= len(steps) or i in seen: err(c['id'], f'bước {i} lỗi/vòng'); return
        for x in steps[i]['choices']:
            if x['good'] is None: walk(x['to'], depth + 1, seen + [i])
            else:
                if depth + 1 > 4: err(c['id'], 'nhánh quá 4')
                ends.add(x['good'])
    walk(0, 0, [])
    if ends != {True, False}: err(c['id'], 'thiếu kết tốt/xấu')
    return o

def msg(c):
    o = base(c, 'hotspot')
    text, cues, decoys = '', [], []
    for p in c['p']:
        if isinstance(p, str): text += p; continue
        s, why = p
        lst = cues
        if s.startswith('~'): s, lst = s[1:], decoys
        lst.append({'start': len(text), 'end': len(text) + len(s), 'why': why}); text += s
    o.update(channel=c['c'], sender=c['f'], message=text, cues=cues, decoys=decoys, feedback=c['fb'])
    if c.get('fw'): o['senderWhy'] = c['fw']
    if c.get('x'): o['ctx'] = c['x']
    if not cues and not c.get('fw'): err(c['id'], 'không có dấu hiệu')
    if c.get('safe'): o['scam'] = False
    return o

def choice(c):
    o = base(c, 'choice')
    o.update(prompt=c['q'], options=c['o'], answer=0, feedback=c['fb'])
    if len(c['o']) not in (3, 4): err(c['id'], 'số phương án')
    L = [wc(x) for x in c['o']]
    if L[0] == max(L) and L.count(max(L)) == 1: err(c['id'], f'đáp án dài nhất {L}')
    return o

out = []
for f in sorted(glob.glob('out/*.json')):
    for c in json.load(open(f)):
        o = branch(c) if 's' in c else msg(c) if 'p' in c else choice(c)
        blob = json.dumps(o, ensure_ascii=False)
        if '—' in blob or '–' in blob: err(c['id'], 'gạch ngang dài')
        if BRANDS.search(blob): err(c['id'], 'tên thương hiệu thật: ' + BRANDS.search(blob).group(0))
        out.append(o)
ids = [o['id'] for o in out]
dup = {i for i in ids if ids.count(i) > 1}
if dup: errs.append(f'trùng id {dup}')
done = {c for o in out for c in re.findall(r'#([\d/]+)', o['src'])}
missing = [i for i, x in items.items() if not set(x['ids']) & done]
print('\n'.join(errs) or 'không lỗi')
print(f'{len(out)} mục; còn thiếu {len(missing)}/{len(items)} kịch bản')
if not errs or '-f' in sys.argv:
    json.dump(out, open('/Users/nguyenanhduc/Downloads/Thi KHKT 2026/tinh-tao/app/data/cases.json', 'w'), ensure_ascii=False, indent=1)
