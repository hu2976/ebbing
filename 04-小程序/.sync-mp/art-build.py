"""把 Grok 画的滋味卡压成 WebP，按 4 个分包写成 data URI 模块。
源图不在仓库里：_工作过程/design-demos/grok卡片/NNN.png + 名单.json
跑法：python3 04-小程序/.sync-mp/art-build.py
为什么是分包里的 JS 而不是图片文件：主包上限 2MB 装不下 177 张；
「主包页面引用分包里的图片」官方没保证，而跨分包异步 require JS（分包异步化）是有文档的。"""
import json, io, base64, os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(R, '..', '_工作过程', 'design-demos', 'grok卡片')
N = 4
names = json.load(open(os.path.join(SRC, '名单.json'), encoding='utf8'))
ks = sorted(names)
per = -(-len(ks) // N)
idx = {}
for p in range(N):
    part = ks[p * per:(p + 1) * per]
    out = {}
    for k in part:
        b = io.BytesIO()
        Image.open(os.path.join(SRC, k + '.png')).convert('RGB').resize((640, 480), Image.LANCZOS).save(b, 'WEBP', quality=70)
        out[names[k]] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
        idx[names[k]] = p
    d = os.path.join(R, f'art{p}')
    os.makedirs(d, exist_ok=True)
    js = '/* 由 .sync-mp/art-build.py 生成，不要手改 */\nmodule.exports = ' + json.dumps(out, ensure_ascii=False, indent=0) + ';\n'
    open(os.path.join(d, 'index.js'), 'w', encoding='utf8').write(js)
    print(f'art{p}', len(part), '张', len(js) // 1024, 'KB')
open(os.path.join(R, 'data', 'art-index.js'), 'w', encoding='utf8').write(
    '/* 由 .sync-mp/art-build.py 生成：食物名 → 在第几个分包 */\nmodule.exports = ' + json.dumps(idx, ensure_ascii=False) + ';\n')
assert len(idx) == len(ks), '有重名食物'

# 「这些天的滋味」那面墙用的小图。一屏最多六十张，等分包异步到、再一张张塞进去太慢，
# 所以另压一份 200×150 的放主包，同步就能拿到。
th = {}
for k in ks:
    b = io.BytesIO()
    Image.open(os.path.join(SRC, k + '.png')).convert('RGB').resize((200, 150), Image.LANCZOS).save(b, 'WEBP', quality=58)
    th[names[k]] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
js = '/* 由 .sync-mp/art-build.py 生成，不要手改。滋味卡小图，主包 */\nmodule.exports = ' + json.dumps(th, ensure_ascii=False, indent=0) + ';\n'
open(os.path.join(R, 'data', 'art-thumb.js'), 'w', encoding='utf8').write(js)
print('art-thumb', len(th), '张', len(js) // 1024, 'KB')

