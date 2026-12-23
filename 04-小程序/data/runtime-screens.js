/* 运行时挂进 SCREENS 的那些屏，集中在这里挂一次。

   ⚠️ 为什么需要这个文件：有几组屏的内容不在原型里，是代码生成的——
   七张反应卡（data/react7.js）、gate 的七种建议、two 的两支（data/advice.js）。
   `index.js` 的 onLoad 会挂它们，而 gen.mjs / chk.mjs / shot.mjs
   三个工具各自 require 原始数据，看不到这些屏。
   （ia.mjs 是第四个，2026-08-29 随非提交物一起移出参赛仓库，在 _工作过程/ 里）
   前两轮的做法是**在每个工具里各抄一遍挂载代码**——加一组屏就要改好几个地方，
   而且每次都漏掉一两个，于是"死链"和"孤岛"报个不停。
   现在挂载只写在这里，五处都调它。

   patient(SCREENS) 患者端；caregiver 那一侧的七张卡由 care.js 自己挂。 */
const R7 = require('./react7.js');
const ADV = require('./advice.js');
const MY = require('./mytaste.js');

const T = (k, ...a) => [k, ...a];

function patient(SCREENS) {
 if (SCREENS['g-A']) return SCREENS; // 挂过就不再挂

 /* 「我写的滋味」两屏。放在这里而不是原型里：原型是 26 屏文案的唯一源，
     门槛最高；这两屏是新增功能屏，内容由 mytaste.js 决定，不是文案。 */

 /* 写：五个角度。
     ⚠️ 不写「请填写」「必填」——五栏全空也能走，那天仍旧显示系统那句。
     引导词不催她："想到哪个写哪个" 而不是 "把它们填完"。 */
 SCREENS['taste-write'] = { back: 'taste-card', body: () => {
 const b = [T('h', '它是什么样的。')];
 b.push(T('aspects'));
 b.push(T('s', '想到哪个写哪个。都想不起来也没关系，这一张就还是原来那段。'));
 return b;
 } };

 /* 看别人写的。
     ⚠️ 两条硬规则由 index.js 的入口判断保证：
        · 先写后看——没写过自己的，这屏的入口不出现
        · 不并排——单独一屏，绝不和她自己那张放一起（并排就是比较） */
 SCREENS['taste-others'] = { back: 'taste-card', body: () => [
 T('h', '别人写的。'),
 T('others'),
 T('s', '没有回复，也看不到是谁。就是些句子。'),
 ] };

 /* 正念 / 放松 / 一口水：整屏换成跟着做的练习块，内容在 data/practice.js。
     原型里这三屏还是旧的「播放键 + 四句引导词」，这里覆盖掉。 */
 /* 「一起正念」那屏改成练习列表（2026-12-22 她定的）。原来是 17:00 / 20:30 / 22:30 三场「一起」，
     但第一版没有在场人数，「一起」只剩一张时间表。现在说的和做的对得上：有哪几节、各多久，点哪节做哪节。 */
 /* 2026-12-23 再改：她要「顶部一个框是每天的跟随练习，下面是一条路，曲线上几个点位，一天一节课」。
     所以这屏 = 今天那一节短练习（today）+ 八节课的路（path）。短练习的全表挪到 prac-all。 */
 SCREENS['group'] = { sid: 's-group', back: 'home', body: () => [
 T('h', '跟着做一节。'),
 T('today'),
 T('ti', '八节课 · 一天一节'),
 T('path', 'course'),
 T('q', '只想做一节短的', 'prac-all'),
 ] };
 SCREENS['prac-all'] = { back: 'group', body: () => [
 T('h', '短的练习。'),
 T('s', '每节两三分钟，屏幕带着走。点哪节做哪节。'),
 T('praclist'),
 ] };
 SCREENS['course'] = { back: 'group', body: () => [T('practice', 'course')] };
 SCREENS['mind'] = { sid: 's-mind', back: 'group', body: () => [T('practice', 'mind')] };
 SCREENS['medit'] = { sid: 's-medit', back: 'group', body: () => [T('practice', 'medit')] };
 SCREENS['sip'] = { sid: 's-sip', back: 'home', body: () => [T('practice', 'sip')] };

 /* gate 的七种组合，各一屏建议 */
 Object.keys(ADV.GATE).forEach((key) => {
 const a = ADV.GATE[key];
 SCREENS['g-' + key] = { back: 'gate', body: () => {
 const b = [T('h', a.h), T('p', a.p), T('box', a.box), T('s', a.s)];
 if (a.go) b.push(T('q', a.go[0], a.go[1]));
 /* 原来这里还统一加一条「下一餐怎么吃」→ empty。
         但这一屏本身讲的就是下一餐怎么吃，再给一个同名入口就是套娃。
         要回去看别的，返回键在。 */
 return b;
 } };
 });

 /* two 的两支。每支末尾直接放它对应的那两张卡——
     七张卡的总入口从 two 屏移走了（她说不要在那页进入）。 */
 [ADV.TWO.say, ADV.TWO.quiet].forEach((x) => {
 SCREENS[x.id] = { back: 'two', body: () => {
 const b = [T('h', x.h), T('p', x.p), T('box', x.box), T('s', x.s)];
 if (x.s2) b.push(T('s', x.s2));
 if (x.cards) {
 b.push(T('ti', x.cardLead));
 b.push(T('animals', ...x.cards.map((cid) => {
 const r = R7.REACT.find((y) => y.id === cid);
 return [r.nav, 'w-' + r.id, r.animal, r.ideal ? 1 : 0];
 })));
 }
 return b;
 } };
 });

 /* 陪伴的八节课：也挂到「为了一个我在意的人」这条路上。
     2026-12-23 她在手机上找不到入口——八节课原来只在独立的照护者端里（启动参数 role=care 才进得去），
     而正常打开小程序、选「为了一个我在意的人」的人走的是 worry 这一支，根本碰不到。
     和反应卡同一个道理：这是内容不是用户数据，这条路上只有照护者，本人那边的首页没有任何入口通到这里。 */
 const CARE = require('./care.js');
 SCREENS['care-path'] = { back: 'worry', body: CARE.SCREENS['care-path'].body };
 CARE.LESSONS.forEach((L, i) => { SCREENS['cl-' + i] = CARE.SCREENS['cl-' + i]; });
 const worryBody = SCREENS['worry'].body;
 SCREENS['worry'] = { ...SCREENS['worry'], body: () => {
 const b = worryBody(), at = b.findIndex((x) => x[0] === 'q');
 b.splice(at < 0 ? b.length : at, 0, T('q', '陪伴的八节课：具体怎么说、怎么做', 'care-path'));
 return b;
 } };

 /* 七张反应卡。worry 分支这条路上只有照护者，所以这一端也挂 */
 R7.mount(SCREENS, T, {
 prefix: 'w-', indexId: 'w-react', back: 'worry', redTo: 'sos',
 title: '你自己的反应，<br>也在起作用。',
 lead: '这七张不给人贴标签，只给反应命名。前五种有代价，后两种是理想的样子。',
 });
 return SCREENS;
}

module.exports = { patient };
