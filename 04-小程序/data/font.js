/* 界面字体。两个字重各在一个分包里（font0 常规、font1 粗），异步拿到以后用 wx.loadFontFace 装成全局字体「TC」。
   没装上之前、或者装不上的机器，wxss 里的字体栈会回退到系统黑体——字都在，只是不是这款字。
   为什么自带字体：系统黑体她嫌「太刻板」，要她终端里那款（Maple Mono NF CN）的感觉；
   而小程序不会自己去下网络字体，只能随包带。授权是 SIL OFL 1.1，允许随软件分发。 */
const PARTS = [
  ['400', () => require.async('../font0/index.js')],
  ['700', () => require.async('../font1/index.js')],
];
/* 食物名的书法字「FD」（龙藏体）。只有两百来个字，不到 200KB，直接放主包里，一打开就装，
   首页那两个大字不用等分包。 */
const FOOD = require('./font-food.js');
let started = false;
function load() {
  if (started || typeof require.async !== 'function' || !wx.loadFontFace) return;
  started = true;
  wx.loadFontFace({ global: true, family: 'FD', scopes: ['webview'],
    source: 'url("data:font/ttf;base64,' + FOOD + '")',
    fail: (e) => console.warn('[font] 食物名字体没装上', e && e.errMsg) });
  PARTS.forEach(([weight, get]) => {
    get().then((b64) => wx.loadFontFace({
      global: true, family: 'TC', scopes: ['webview'],
      source: 'url("data:font/ttf;base64,' + b64 + '")', desc: { weight },
      fail: (e) => console.warn('[font] ' + weight + ' 没装上', e && e.errMsg),
    })).catch((e) => console.warn('[font] 分包没到', e && e.errMsg));
  });
}
module.exports = { load };
