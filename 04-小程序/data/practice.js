/* 跟着做的练习：正念 / 放松 / 一口水。

   2026-12-22 重做。原来写着「十五分钟课程」，实际是一个装饰用的呼吸圆加四句话，
   播放键按了也没声音——她的原话是「内容很低质量」「线条跟糊弄一样」。
   现在每一节是真的按秒走：分几段、每段多少秒、此刻该做的那一句、吸还是呼，都由屏幕给。
   做完告诉她这一节在练什么，并写明出处。

   ⚠️ 铁规则（沿用原型里那条）：身体只说 鼻尖 / 手 / 肩 / 脸 / 胸口，不说腰腹腿——
      那是这个人群最容易被拉进去的地方。
   ⚠️ 这里的字都会上屏，过 chk.mjs 的临床词检查。
   ⚠️ 时长是各段 sec 之和，屏上显示的分钟数由它算出来，不另写——写两处就会对不上。

   cycle：[字, 秒, 圆的大小 1/0]，整节循环。没有 cycle 的节用每段自己的 cue，圆缓慢起伏。 */
const BREATH = [['吸', 4, 1], ['呼', 6, 0]];

const mind = [
  { title: '三分钟呼吸空间', cycle: BREATH, segs: [
    { name: '现在怎么样', sec: 60, lines: ['先不用改变什么。', '此刻脑子里有什么念头，看一眼。', '心里是什么感受，给它一个词。', '身体哪里绷着，知道就行。'] },
    { name: '回到呼吸', sec: 60, lines: ['把注意力收到鼻尖。', '吸气，是凉的；呼气，是温的。', '走神了，就再回到鼻尖。', '回来一次，就是练了一次。'] },
    { name: '放大到全身', sec: 60, lines: ['把注意力从鼻尖放开。', '肩膀、手、脸，一起知道。', '带着这口呼吸，回到这个房间。'] } ],
    why: '不是练放松，是练「发现自己走神了，再回来」这一下。很想吃的那阵上来时，用得上的就是这一下：先发现它来了，再决定跟不跟它走。',
    src: '出自正念认知疗法（MBCT）的「三分钟呼吸空间」· Segal、Williams、Teasdale' },
  { title: '在浪上面', cycle: BREATH, segs: [
    { name: '找到它', sec: 60, lines: ['那股想吃的劲儿，现在在身体哪儿。', '嘴里、喉咙、胸口，还是手上。', '它是紧的，还是空的。'] },
    { name: '跟着它', sec: 90, lines: ['不用赶它走，也不用照它说的做。', '它在变大，就看着它变大。', '每一口呼气，你都还在浪上面。', '它到顶了没有，知道就行。'] },
    { name: '等它退', sec: 30, lines: ['浪会自己退。', '退下去以后，你还在这儿。'] } ],
    why: '一阵冲动有自己的起落：升上来，到顶，退下去。照它说的做，它下次还会这样来；什么都不做、只是看着，它也会退。这一节练的是后面这条路。',
    src: '出自 Alan Marlatt 的「冲动冲浪」（urge surfing）' },
  { title: '五样东西', segs: [
    { name: '看', cue: '看', sec: 60, lines: ['看看这个房间。', '找五样叫得出名字的东西。', '一样一样，在心里念出它的名字。'] },
    { name: '听', cue: '听', sec: 50, lines: ['现在只听。', '最远的声音是什么。', '最近的呢。'] },
    { name: '摸', cue: '摸', sec: 40, lines: ['手边有什么，摸一下。', '凉的还是温的，光的还是糙的。'] } ],
    why: '脑子被一个念头占满的时候，眼睛、耳朵、手还空着。把注意力挪到它们上面，那个念头就没那么满了。不用相信它有用，照着做就行。',
    src: '着陆练习（grounding），认知行为取向里常用的做法' },
  { title: '手心朝上', segs: [
    { name: '放着', cue: '手', sec: 60, lines: ['两只手放在膝盖上，手心朝上。', '注意手心碰到空气的感觉。', '哪只手更暖一点。'] },
    { name: '翻过来', cue: '手', sec: 60, lines: ['慢慢把手翻过来。', '注意翻的那一下。', '再翻回去，来回几次。'] } ],
    why: '注意力放在手上最容易：手随时都在，又离想吃的那股劲儿最远。练熟了，在饭桌上、在超市里都能用，没人看得出来。',
    src: '身体觉察的简化做法，参考正念减压（MBSR）· Kabat-Zinn' },
];

const medit = [
  { title: '先紧再松', cycle: [['紧', 5, 0], ['松', 10, 1]], segs: [
    { name: '手', sec: 60, lines: ['两只手握拳，握紧。', '数到五，一下全松开。', '注意手指自己张开的过程。', '再来一次。'] },
    { name: '肩', sec: 60, lines: ['肩膀往耳朵那边耸起来。', '停住，数到五。', '一下放掉，让它自己落下去。', '再来一次。'] },
    { name: '脸', sec: 60, lines: ['眉头皱紧，眼睛闭紧。', '数到五，松开。', '牙关也松开，舌头放平。'] } ],
    why: '紧张的时候听到「放松」两个字没用，因为不知道松是什么感觉。先用力，再松开，身体自己会找到。这里只做手、肩、脸三处。',
    src: '渐进式肌肉放松 · Edmund Jacobson' },
  { title: '呼气长一点', cycle: BREATH, segs: [
    { name: '跟上', sec: 60, lines: ['跟着圆走。它大，就吸气。', '它小，就呼气。', '呼气比吸气长，这是唯一的要求。'] },
    { name: '慢下来', sec: 120, lines: ['不用吸得很深，平常的量就行。', '呼气的时候，肩膀跟着往下。', '数乱了没关系，跟着圆就行。', '再做几轮。'] } ],
    why: '呼气比吸气长的时候，心跳会慢一点。这是身体自带的刹车，做几轮自己就能感觉到。心慌、手抖、刚吃完很难受的时候可以用。',
    src: '辩证行为疗法（DBT）痛苦耐受技能里的「调节呼吸」· Marsha Linehan' },
  { title: '对自己说句话', segs: [
    { name: '这会儿是难的', cue: '停', sec: 40, lines: ['把一只手放在胸口。', '对自己说：这会儿是难的。'] },
    { name: '不是只有我', cue: '停', sec: 40, lines: ['这样的时候，很多人都有。', '此刻也有人和我一样。'] },
    { name: '对自己好一点', cue: '停', sec: 40, lines: ['如果是朋友这样，我会对 ta 说什么。', '把那句话，说给自己。'] } ],
    why: '吃完以后最伤人的常常不是那顿饭，是之后骂自己的那些话。骂得越狠，下一次越容易再来。这一节练的是换一种对自己说话的方式。',
    src: '自我关怀练习（self-compassion break）· Kristin Neff' },
];

/* 一口水是她自己的方法。干预本体是「想」不是「写」（见原型 sip 屏的批注，Esplen 1998），
   所以第三段是想一个地方，不出输入框。 */
const sip = [
  { title: '一口水', segs: [
    { name: '含着', cue: '含', sec: 40, lines: ['喝一口水，先别咽。', '凉的，还是温的。', '它在嘴里哪个位置。'] },
    { name: '咽下去', cue: '咽', sec: 30, lines: ['慢慢咽。', '跟着它，从喉咙往下走。', '走到哪儿就感觉不到了。'] },
    { name: '想个地方', cue: '想', sec: 50, lines: ['现在随便想一个地方。', '那儿有什么声音，什么光。', '待一会儿。想什么都算。'] } ],
    why: '嘴里有东西、又不是在吃，这一小会儿身体是安静的。接着去想一个地方，是把注意力从食物上挪开。想比写有用，所以这里不让你写。',
    src: '引导想象的做法，参考 Esplen 等 1998 年的研究' },
];

const POOL = { mind, medit, sip };
const KICK = { mind: '正念', medit: '放松', sip: '一口水' };

const total = (s) => s.segs.reduce((a, x) => a + x.sec, 0);
const mmss = (n) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
/* 分钟数写成话，用汉字（屏上别的地方都不出现阿拉伯数字的时长）：两分钟 / 两分半 / 三分钟 */
function mins(s) {
  const t = total(s), m = Math.floor(t / 60), r = t % 60;
  const cn = (n) => '零一两三四五'[n];
  return r >= 20 && r <= 40 ? cn(m) + '分半' : cn(r > 40 ? m + 1 : m) + '分钟';
}

/* 第 t 秒屏上该是什么样。纯函数，index.js 每秒调一次，shot.mjs 截图也用它。 */
function at(s, t) {
  const T = total(s);
  if (t >= T) return { done: true };
  let acc = 0, i = 0;
  while (t >= acc + s.segs[i].sec) { acc += s.segs[i].sec; i++; }
  const g = s.segs[i], dt = t - acc;
  const li = Math.min(g.lines.length - 1, Math.floor(dt / (g.sec / g.lines.length)));
  let cue = g.cue || '', big = Math.floor(t / 4) % 2 === 0, dur = 4;
  if (s.cycle) {
    const len = s.cycle.reduce((a, x) => a + x[1], 0);
    let p = t % len, k = 0;
    while (p >= s.cycle[k][1]) { p -= s.cycle[k][1]; k++; }
    cue = s.cycle[k][0]; big = !!s.cycle[k][2]; dur = s.cycle[k][1];
  }
  return { done: false, seg: i, segPct: Math.round(dt / g.sec * 100), say: g.lines[li],
    segName: g.name, cue, big, dur, left: mmss(T - t), deg: Math.round(t / T * 360) };
}

module.exports = { POOL, KICK, total, mins, at };

/* 自检：node data/practice.js */
if (require.main === module) {
  const assert = require('assert');
  for (const [k, pool] of Object.entries(POOL)) for (const s of pool) {
    const T = total(s);
    assert(T >= 90 && T <= 240, s.title + ' 时长 ' + T);
    assert(at(s, T).done && !at(s, T - 1).done);
    let last = -1;
    for (let t = 0; t < T; t++) { const a = at(s, t); assert(a.say && a.cue && a.seg >= last, s.title + '@' + t); last = a.seg; }
    assert(last === s.segs.length - 1);
    const txt = JSON.stringify(s);
    assert(!/腰|腹|肚|腿/.test(txt), s.title + ' 提到了腰腹腿');
  }
  assert.strictEqual(mins(mind[0]), '三分钟'); assert.strictEqual(mins(mind[2]), '两分半'); assert.strictEqual(mins(sip[0]), '两分钟');
  assert.strictEqual(at(mind[0], 0).cue, '吸'); assert.strictEqual(at(mind[0], 4).cue, '呼');
  console.log('practice ok');
}
