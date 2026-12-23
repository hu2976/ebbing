# 退潮 · 微信小程序

本人端 58 屏、照护者端 22 屏，都在**一个页面**里换内容（`pages/index`）。
不联网：没有云函数、没有服务器、没有大模型。

## 跑起来

微信开发者工具导入**仓库根目录**（`project.config.json` 在那儿，`miniprogramRoot` 指向本目录）。

```
node .sync-mp/chk.mjs      # 静态自检：每块有渲染分支、无死链、临床词、滋味卡写作规则
node .sync-mp/smoke.mjs    # 假装成微信，把每一屏和交互入口真跑一遍（加 --care 跑照护者端）
node data/practice.js      # 练习内容自检
```

改完任何东西，这三条都要过。它们查不出安卓真机上的显示问题，那个只能扫码看。

## 文件

| 文件 | 说明 |
|---|---|
| `pages/index/index.{js,wxml,wxss}` | 手写。跳转、各种块的渲染、罐子、练习、返回键 |
| `data/screens.js` | 每一屏放什么。**生成物**，源是作者本机的原型，由 `gen.mjs` 抽出来 |
| `data/runtime-screens.js` | 手写的屏，会盖掉 `screens.js` 里同名的 |
| `data/daily.js` | 每日轮换的内容，含 177 张滋味卡的文字 |
| `data/practice.js` | 八节练习的逐段文案、时长、出处 |
| `data/mytaste.js` | 「我写的滋味」的门槛规则 |
| `data/log.js` `data/jar.js` | 记词的存取；罐子里珠子的物理和样子 |
| `data/care.js` | 照护者端 |
| `art0`–`art3/` | 滋味卡插画，分包。由 `.sync-mp/art-build.py` 生成 |
| `font0` `font1/` `data/font-food.js` | 字体，分包。由 `.sync-mp/font-build.py` 生成 |

## 几件容易踩的事

- **`screens.js` 手改会丢。** 下次从原型重新生成就被盖掉。要改屏上的字，原型和 `screens.js` 两处一起改，或者写进 `runtime-screens.js`。
- **界面上加了新字，要重跑 `font-build.py`。** 字体只打包了用到的字，没打进去的字在手机上会变回系统字体。
- **插画和字体放在分包里**，因为主包上限 2MB。它们是异步加载的，刚打开的一瞬间可能还没到，代码里到了会自动重画。
- **罐子里的珠子不用画布。** 安卓真机上画布贴图不可靠，现在每颗珠子是一个带渐变的普通方块，位置定时更新。
- **安卓的中文字体只有常规和粗体两档**，样式里不要写别的字重。
- **`shot.mjs` 和 `gen.mjs` 只在作者本机能用**：前者要 macOS 和本机 Chrome，后者的源不在仓库里。
