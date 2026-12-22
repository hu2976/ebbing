/* 滋味卡插画。177 张位图（Grok 画的，深底）放在 art0–art3 四个分包里，
   每个分包一个模块：{ 食物名: WebP data URI }。主包只留一张「谁在哪个包」的索引。

   of(food) 是同步的：已经拿到就返回 data URI，没拿到返回 '' 并去异步加载那个分包，
   加载完调一次 hook（页面把它设成重画）。加载失败就一直是 ''——那一屏只是没有图，字都在。

   旧的 SVG 版（代码画的 55 张，深底版 + 米白纸版）在 git 历史里：8a027b2 之前的 data/art.js。 */
const IDX = require('./art-index.js');
/* 路径必须是字面量，分包异步化靠静态分析认它们 */
const LOAD = [
  () => require.async('../art0/index.js'),
  () => require.async('../art1/index.js'),
  () => require.async('../art2/index.js'),
  () => require.async('../art3/index.js'),
];
const cache = {};
const pending = {};
const api = {
  hook: null,
  of(food) {
    if (cache[food]) return cache[food];
    const p = IDX[food];
    if (p === undefined) return '';
    if (typeof require.async !== 'function') {          // node 里跑 shot.mjs / chk.mjs：同步读
      try { Object.assign(cache, require('../art' + p + '/index.js')); } catch (e) { /* 没生成就没图 */ }
      return cache[food] || '';
    }
    if (!pending[p]) {
      pending[p] = LOAD[p]().then((m) => { Object.assign(cache, m); if (api.hook) api.hook(); })
        .catch((e) => { console.warn('[art] 分包 ' + p + ' 没加载到', e && e.errMsg); });
    }
    return '';
  },
};
api.paper = api.of;   // 牌面现在和首页用同一张深底图
module.exports = api;
