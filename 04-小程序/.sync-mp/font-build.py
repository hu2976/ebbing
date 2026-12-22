"""把界面字体裁成只含小程序用到的字，写成两个分包里的 base64 模块。
字体：Maple Mono NF CN（Light 当常规、Bold 当粗体），SIL OFL 1.1，https://github.com/subframe7536/maple-font
      源文件在本机 ~/Library/Fonts/，不进仓库。她的终端用的就是它，她点名要这个感觉。
跑法：python3 04-小程序/.sync-mp/font-build.py   （界面文案加了新字之后要重跑，否则新字会回退成系统字）"""
import glob, os, subprocess, base64, tempfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.expanduser('~/Library/Fonts/MapleMono-NF-CN-%s.ttf')
fs = [f for f in glob.glob(R + '/data/*.js') + glob.glob(R + '/pages/index/*.wxml') + [R + '/pages/index/index.js']
      if '.bak' not in f and not os.path.basename(f).startswith('art')]
chars = set()
for f in fs: chars |= set(open(f, encoding='utf8').read())
chars = {c for c in chars if ord(c) >= 0x20}
chars |= set('0123456789零一二三四五六七八九十月日年分秒钟点今天昨明早晚上下午夜:·。，、；：？！「」『』（）—…→›▶')
tf = tempfile.mkdtemp()
open(tf + '/c.txt', 'w', encoding='utf8').write(''.join(sorted(chars)))
for i, w in enumerate(['Light', 'Bold']):
    out = tf + f'/{w}.ttf'
    subprocess.run(['python3', '-m', 'fontTools.subset', SRC % w, '--text-file=' + tf + '/c.txt', '--output-file=' + out,
                    '--layout-features=', '--no-hinting', '--desubroutinize', '--name-IDs=1,2', '--notdef-outline'], check=True)
    b = base64.b64encode(open(out, 'rb').read()).decode()
    d = f'{R}/font{i}'; os.makedirs(d, exist_ok=True)
    open(d + '/index.js', 'w').write('/* 由 .sync-mp/font-build.py 生成，不要手改。Maple Mono NF CN %s 的子集，SIL OFL 1.1 */\nmodule.exports = "%s";\n' % (w, b))
    print(f'font{i}', w, len(chars), '字', len(b) // 1024, 'KB')

# ── 食物名用的书法字：龙藏体（Long Cang，OFL 1.1，github.com/google/fonts/ofl/longcang）──
# 她从三款里挑的（12/22）。只裁食物名用到的字，很小，直接放主包。源文件在 _工作过程/fonts/，不进仓库。
import re
daily = open(R + '/data/daily.js', encoding='utf8').read()
foods = set(''.join(re.findall(r"food: '([^']+)'", daily)))
open(tf + '/f.txt', 'w', encoding='utf8').write(''.join(sorted(foods)))
out = tf + '/food.ttf'
subprocess.run(['python3', '-m', 'fontTools.subset', R + '/../_工作过程/fonts/LongCang-Regular.ttf', '--text-file=' + tf + '/f.txt',
                '--output-file=' + out, '--layout-features=', '--no-hinting', '--desubroutinize', '--name-IDs=1,2'], check=True)
b = base64.b64encode(open(out, 'rb').read()).decode()
open(R + '/data/font-food.js', 'w').write('/* 由 .sync-mp/font-build.py 生成，不要手改。Long Cang 的子集（只含食物名的字），SIL OFL 1.1 */\nmodule.exports = "%s";\n' % b)
print('font-food', len(foods), '字', len(b) // 1024, 'KB')
