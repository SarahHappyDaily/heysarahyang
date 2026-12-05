# heysarahyang v6 设计方案与交接

写给接手的模型（Opus 5.5 或其他）。读完这一份就能继续做，不需要翻聊天记录。
最后更新：2026-11-15。

## 0. 先读这三样

1. `AI_OS/OPERATING_MANUAL.md` 和 `AI_OS/MEMORY/STATE.md`（工作区总规矩）。
2. `resume builder/job-search/career_facts.md`（事实库和禁用清单）。网站上每一句话、每一个数字只能来自这里，或来自 `Downloads/career-pack-promise-2026-11-10.zip` 里的 `CAREER_DOSSIER_public-safe.md`。
3. 本文件。

预览：`.claude/launch.json` 里的 `heysarahyang`（端口 8797），打开 `http://localhost:8797/v6/`。
不要改 `heysarahyang/` 下的 `index.html`（v1）、`v2/` 到 `v5/`，它们是留给 Sarah 对比的旧版。

## 1. 这个网站要达到什么

读者看完觉得：这个人是供应链专家，也精通 AI，是 OpenAI、Anthropic 这类公司想招的顶尖 AI PM。
形式：一个可以逛的墨线 3D 小世界，像游戏，不像简历，也不像 PPT。

Sarah 的硬性要求（都是她的原话大意，按出现顺序）：

- 易读、简洁、好操作，一眼知道点哪里。审美高级又温暖。参考 zarazhang.com，但不要蓝色。
- 纸白 + 墨线 + 祖母绿。署名 Sarah Yang。只做英文。只做职业和专业内容，不开个人生活区域。
- 她是成都人（长春只是吉林大学那四年）。
- 写公司名和 LinkedIn 已公开的数字。Yamibuy 的 10×、+28%、+13% 可以放。
- 用真实作品展示能力，不只给最后的数字。缺的素材先占位，以后替换。
- 主题只分两个：supply chain 和 AI。不要 floor / systems / agents 三层分法。
- 点房子就进，不要多一步。进站是屏幕中间约 4/5 的窗口，点旁边就退出。
- 要非常丝滑，非常多可交互的东西。不能像 PPT 拼接，不能卡在一页进退两难。
- 首屏不要"按读者分的路线按钮"，那像被检阅。导览可以有，但不能直白。
- 逻辑要严谨，storyline 要清晰，体现她逻辑严密、会讲故事。
- 以后会不断加新项目和文章，结构要能长。

## 2. 六轮反馈教会的事（别重蹈）

| 版本 | 做了什么 | 她为什么不满意 |
|---|---|---|
| v3 | 一条墨线画六个入口，点进去是章节页 | 不出错但不有趣，visualization 不够 |
| v4 | 一座 3D 墨线岛，右侧滑出说明面板，首屏三个按读者分的按钮 | 面板是项目说明书；按钮像被检阅 |
| v5 | 三层浮岛，进站全屏一幕一幕翻 | 像 PPT，容易卡住，只能点特定按钮退出；不要三层分法 |
| v6 | 两座主题岛，点建筑开中间窗口，活的拼块 | 当前版本。她说"顺了，继续加互动" |

规律（我的判断）：她每次说"不够惊艳"，具体不满都落在**交互是否像游戏一样直接**上，画风她一直是认可的。所以优先级是：一次点击到位 > 随时能退 > 东西会动、能玩 > 再谈新花样。任何需要"下一步"按钮的线性流程都会被否。

## 3. 现在的世界

三座岛，坐标 x 向东，z 向南（朝观众），y 向上：

- **Home**（海面，西南角）：Say hello、The road so far、The Press（文章）。小人从这里出发。
- **Supply Chain**（海面，中间）：一条闭合环路，订单 01–08 八站。北排从西到东是 01 Plan & buy、02 Warehouse、03 Promise、04 Routing；南排从东到西是 05 Robotic pick、06 Transportation、07 Last mile、08 Returns。
- **AI**（浮在上方，高 34）：Agent Works、Strategy Studio、六个个人作品（WorkFX、Strategy Agent、Research desk、Learning town、Small things、This map）、The Lookout（灯塔）。

Home 到 Supply Chain 坐纸船；Supply Chain 到 AI 踩七块悬空石阶。

会动的东西：环路上三辆卡车、一个一直在跳的祖母绿包裹（"那张订单"）、机器人仓平台上的小车、Agent Works 的机械臂和旗子、摩天轮、灯塔光束、烟囱的烟、纸飞机、海浪。

已有的交互：

- 点建筑或它头上的标签：立刻开窗口，小人在后台跑过去。
- 点窗口外、Esc、×：关闭。← →：换到相邻站。数字键 1–8：跳到订单第几站。
- 点地面：小人走过去（跨岛会自动坐船或爬石阶）。方向键 / WASD：自由走。
- 点绿色包裹：镜头跟着这张订单绕链一圈，点任意处停。
- 点小人：挥手，用气泡说一句提示。点小船：坐船去对岸。点树：弹一下。
- This map 一站里点 "Turn the paper off"：窗口让开，整个世界只剩线框，顶部按钮点一下恢复。
- 鼠标移到建筑上：描成祖母绿，屋顶掀起来。包裹经过哪一站，那一站屋顶跳一下。
- 滚轮缩放，拖动平移，Shift 拖动或右键拖动旋转。右下角有全景、旋转、缩放按钮。
- 远景时显示岛的名字，点岛拉近。右上角 Index 是纯文字目录，Writing 直达 The Press。
- 首屏只有名字、一句话和 "Let me show you around"（小人带 7 站）。

## 4. 代码结构

全部是原生 JS，没有任何库，没有构建步骤。脚本按这个顺序加载，共用全局 `SW`。

| 文件 | 管什么 |
|---|---|
| `index.html` | 页面骨架和全部 CSS |
| `engine.js` | 自写的墨线 3D 渲染：相机、投影、实体（box / gable / wedge / awning / cyl / prism）、贴在面上的线（decal）、地面文字 |
| `world.js` | 岛、路网、站点建筑、会动的小东西、小人和船、地面和海的绘制 |
| `content.js` | 每站的文字和影像位；`SW.ALL`（站点顺序）、`SW.CHAIN`（订单八站）、`SW.TOUR`、`SW.WRITING` |
| `scenes.js` | `V`：所有会动的小画面；`CUSTOM`：每站用哪些拼块；窗口的开关逻辑 |
| `app.js` | 相机跟随、小人行走和寻路、点击和键盘、标签、路由 |
| `media/` | 5 张真实施工照片（`fc-1` 到 `fc-5`） |
| `tools/shot.cjs` | 无头浏览器截图脚本 |

### 渲染要点（engine.js）

- 画法是画家算法：每个实体按"底面中心到相机的深度"从远到近画，面用纸色填充挡住后面的线。排序错了就给那个实体加 `bias`（例：Agent Works 的大平台 `bias:-60` 让它先画），不要改通用排序。
- `solid(verts, faces, opts)` 自动算法线和明暗；背光的四边形面自动加竖向排线。
- 高度：每个实体有 `gy`（所在地面高度）。`SW.translate(s, dx, dz, dy)` 平移时会同步 `dim.y0`，之后加的 decal 才不会掉到海面上。
- `s.roof` 的实体在站点 hover 时会上抬（`drawSolid` 里的 `dy`）。
- `SW.xray = true` 时不填面，只画线。

### 加一个新站点

1. `world.js`：在对应岛的路上加一个节点到 `N`，把它写进 `ROADS` 里那条路的 `ids`。
2. `world.js`：`station({id, name, short, x, z, top, r, door, off}, () => { add(box(...)); ... })`。`off` 是整体平移，建筑坐标可以先在原点附近摆好。
3. `content.js`：`SW.content[id] = {kicker, title, where, lede, rows, media}`，把 id 加进 `SW.ALL`。
4. `scenes.js`：想要专属画面就在 `CUSTOM[id]` 里返回拼块数组；不写就用通用拼块（数字台账 + 影像位）。
5. Index 和标签自动生成。岛上标着 "next" 的虚线空地（`W.lots`）可以用掉或挪走。

### 加一个拼块或新画面

拼块是 `{k: 小标题, h: 一句话, p: 补充, viz: V.xxx, cls: 'wide' | 'bleed' | 'ask' | 'quote'}`。
画面是 `V.name = el => { el.innerHTML = ...; return {start(){}, stop(){}} }`。窗口打开时对所有可见拼块调 `start`，关闭或换站时调 `stop`。用 canvas 的画面在 `start` 里调 `fit(cv)` 重新量尺寸。
CSS 动画靠拼块上的 `.on` 类触发，带 `style="--i:n"` 的元素会依次出现。

### 加一篇文章

`content.js` 里 `SW.WRITING.push({title, date, where, url, line})`，新的放前面。列表为空时显示占位说明。

### 换成真实影像

`content.js` 里 `media` 数组中 `src:null` 的是占位框，写明了以后放什么。把文件放进 `media/`，填上 `src` 即可。视频位目前是 `V.film` 画的占位框，要换成 `<video>` 时改 `V.film`。

## 5. 内容规矩（不能破）

- 不编造数字、故事、引言。标了 "illustration" 的画面是示意，文案里必须保留这句说明。
- 不放内部项目的数字、同事名字、内部截图和内部影片。
- Strategy Studio 一站来自 public-safe 版，不写公司名、不带数字、只说"尚未上线"。
- 不写求职口吻，不批评公司。AI 做了什么直说。
- 邮箱按钮默认关（`SW.CONTACT.email` 为空）。
- 不经 Sarah 同意不部署。
- 测试带声音的东西要静音（本站没有声音，保持这样）。

## 6. 怎么验证

预览面板很窄，截图看不清，用无头浏览器：

```bash
cd "/Volumes/MacOS SamSung/workspace/heysarahyang/v6/tools" && V=v6 node shot.cjs /tmp/out 1440 900 '[{"wait":8000,"name":"title"},{"eval":"location.hash=\"#/robotic\"","wait":4000,"name":"robotic"}]'
```

步骤可以用 `wait`、`eval`、`click:[x,y]`、`move:[x,y]`、`key`、`name`（截图）。脚本结尾会打印页面报错，没有就打印 `no errors`。手机版把尺寸换成 `390 844`。
调试用的全局：`SW.app.S`（状态）、`SW.app.fig`（小人）、`SW.app.view`、`SW.world`、`SW.cam`、`SW.step(ms)`（手动推进时间）。

每次改完至少看：首屏、点开一站、点外面关闭、← → 换站、一块放大、Agent Works（深色）、手机窗口，以及 `document.documentElement.scrollWidth` 等于视口宽度。

## 7. 已知问题

1. 屋顶上抬时会穿过屋顶上的招牌和小方块（Plan & buy 的板子、WorkFX 的方块）。
2. 竖屏全景时岛名标签互相压住。
3. 没在真机上测过触摸（双指缩放、点窗口外关闭），没测过 Safari。
4. 这几站没有专属画面，只有通用拼块：Plan & buy、Transportation、Last mile、Returns、WorkFX、Strategy Agent、Research desk。
5. `index.html` 里还留着 v5 的 `.beat` 系列样式，已经没用，可以删。
6. 没有 OG 分享图，没有无 JS 的内容回退（现在只有一行 noscript）。

## 8. 接下来做什么（按优先级）

每一项都写了"做到什么算完成"。做之前先问 Sarah 最关键的几个问题（她的全局规矩），做完用第 6 节的方法验证。

### P0　让建筑内部直接在地图上打开

这是 Sarah 最想要的"像游戏"。目标：点建筑后，镜头推近，屋顶掀开飞走，近侧墙变成只有线，能看到里面的东西在动；里面的东西可以直接点。窗口退居其次，或者只在点了内部某样东西时才出现。

- 做法：给站点加 `interior` 数组（实体和小动画）。打开时 `st.open` 从 0 到 1；`drawSolid` 对 `roof` 实体按 `open` 上移并淡出，对朝向相机的墙只描线不填色；`interior` 里的实体只在 `open > 0` 时画。
- 先做三站：Warehouse（货架、拣货路径、打包台）、Robotic pick（网格、小车、拣货口，对应真实照片）、Agent Works（五个工位围成一圈，一份文稿在中间传）。
- 内部的每样东西是一个热点：悬停描绿并出现一句话，点击展开对应的拼块。
- 完成标准：从全景点一下仓库，1 秒内看到屋顶掀开和里面在动；不出现任何"下一步"按钮；点空白处合上屋顶回到地图。

### P1　补齐七站的专属画面

每站至少一个能玩的画面，沿用 `V` 的写法，数字只用事实库里的：

- Plan & buy：补货水位线，需求上去就自动下采购单（示意）。
- Transportation：一个包裹、几家承运商报价，选一家（示意，承运商用 A / B / C）。
- Last mile：地图上一个点，当天达的范围圈。
- Returns：订单路线倒着走一遍。
- WorkFX、Strategy Agent、Research desk：等 Sarah 给截图或录屏；在那之前做流程小动画（Organize → Plan → Execute → Measure；写手和检查者分开）。

### P2　真实素材

- 向 Sarah 要：仓库上线照片和平面图、WMS 截图、Agent 系统的录屏、WorkFX 截图、头像、文章列表、邮箱。
- 5 张施工照片上线前逐张让她确认。
- pitch 影片只能放她确认过的公开剪辑。

### P3　手机和浏览器

- 真机测触摸；竖屏下窗口改成从底部升起的面板，向下拖关闭。
- Safari 和 Firefox 各过一遍。
- 窗口打开时世界降到每秒 30 帧，省电。

### P4　上线前

- 删掉无用样式，补 OG 图和 favicon。
- 给不能运行 JS 的访客和搜索引擎一份纯文字版（可以由 `content.js` 生成）。
- 文案请 Sarah 逐句过一遍。
- 部署方式听她的，不要自己部署。

### 可以考虑但没定的想法

- 小人到站后说一句这一站的话（现在只在被点时说提示）。
- 订单包裹经过时，每站头上冒出这一站改变了什么的那个数字。
- 夜间模式：灯塔光束扫过的地方亮起来。
- 访客走过的路线在离开时画成一张小票。

## 9. 需要 Sarah 决定的事（还没答复）

1. Strategy Studio 和标着 Nordstrom 的站点在同一个世界里，等于有关联。保持、弱化，还是拆开？
2. The Press 的第一批文章。
3. 英文文案是 Claude 按事实库写的草稿，需要她过一遍。
4. 施工照片能不能公开。
