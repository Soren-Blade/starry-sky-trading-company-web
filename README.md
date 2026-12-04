# starry-sky-trading-company-web

星辰商行前端。Vue 3 单页应用，Vite 6 构建，部署在 Vercel。

> 项目总览、前后端数据流、本地开发与部署步骤见[根目录 README](../README.md)；后端接口清单见 [server README](../starry-sky-trading-company-server/README.md)。

> **当前版本 `4.41.0`**（2026-12-04 发布）：**主页第八轮：首屏右栏从「目录」改成「星图」，星野补上退场与接缝** ——
> 上一版把首屏主体从商品换成了四个入口的列表，形式对了但气质不对（读起来像后台菜单）。这一版把同一组入口
> 画成**与品牌同源的星图**：品牌徽标在圆心，四条辐线放射到「商品分类 / 实用工具 / 会员权益 / 关于星辰」四个星点，
> 外圈两圈刻度环 + 一道虚线光环，星点 7s 错峰呼吸、刻度环 240s 反向慢转。用**放射**而不是连接线 ——
> 四个入口之间没有先后，折线会读成一条动线。用户另一条意见「星云和下面内容不搭、滑下去像两个页面」的根因是
> **天空有边界**：`.hero-sky` 到首屏底边为止，那条边就是看得见的地平线。三层治理：天空自身在下三分之一开始淡出、
> 星云亮度 17%→13%、`.hero::after` 用页面底色收掉最后 14vh。
> 实测 7 档（320–1920）：1440 页高 2793、星图 480、hero 844；390 页面高 3227、星图 256；`overflowX` 全 0；
> 四个节点游客态直达 `/categories`、`/tool`、`/member/benefits`、`/about`；暗色与浅色均通过。
> 设计决策（三案、取舍、被推翻的旧判断）见 §9.9.7。

> **上一版 `4.40.0`**（2026-12-04 发布）：**主页第七轮：首屏右栏不再放商品，改成一份四行站点索引（目录）** ——
> 用户的原话是「为什么要围绕商品进行设计？依旧是商品卡片，只不过换成轮播形式」，所以这一版换掉的不是
> 卡片的样子，而是**首屏的主体**：右栏不再有图、没有轮播、没有底色块与圆角，只有四行文字 ——
> `01 商品分类 / 02 实用工具 / 03 会员权益 / 04 关于星辰`，每行是编号 + 名称 + 一行说明 + 箭头，
> 行与行之间只隔发丝线，行内用**虚线引线**把条目连到箭头（目录最省字的一种排版）。
> 首屏因此回答的是「这里是什么、从哪开始」，商品陈列交给下面的「热门商品」；
> 第三项指向 `/member/benefits` 而非 `/member` —— 后者要求登录，游客点进去会被弹回首页，
> 而权益详解页刻意对游客开放。星野四层与滚动视差沿用 4.39。
> 实测 7 档（320–1920）：1440 页高 2793、hero 844、标题 73.08、目录块 484×392；768 单列时目录满宽 720；
> 390 首屏 788 内「导语 → CTA → 目录 → 承诺」全部可见；`overflowX` 全 0；四个出口 `/categories`、`/tool`、
> `/member/benefits`、`/about` 实测直达。
> 


> **上一版 `4.39.0`**（2026-12-04 发布）：**主页第六轮：首屏右栏改成通顶「橱窗」、星野加到四层带滚动视差** ——
> 右栏去掉卡片的四条边：从导航栏底边一直落到折线、右缘出血、只切右上角，商品图铺满整块（无内边距/圆角/阴影），
> 商品名与三段式价格压在下缘双层薄纱上，换页器是右缘竖排刻度 `01/02/03`（当前项拉一条强调色竖线），
> 出口 `看全部商品 ›` 与刻度同一条基线；图上自带的文字用 `mask-image`（底部 17% 全透）让它化进夜底。
> 星野三层 → 四层（120/200/300/150px 格子，52/78/96/140s），新增 9s 第二层错峰闪烁与「上密下疏」遮罩，
> 滚动时 JS 只写一个 CSS 变量（0.14 系数）。实测 1440 页高 2793、390 页高 3163、`overflowX` 全 0。

> **上一版 `4.38.0`**（2026-12-03 发布）：**主页第五轮：首屏右栏换成「轨道陈列」、星野修掉闪烁与流星、桌面区块头收成两行** ——
> 首屏右栏整块重做（旧展台删干净）：商品立在两条极淡椭圆环中心，换页器是环下三个等宽数字节点
> （`01/02/03`，当前项落成实心强调色），节点与 `看全部商品 ›` 共用一条发丝线；主图整块可点直达详情，
> 换页用交叉淡入（无横向位移），7s 自动轮播与四条停止条件沿用。**星野两处故障感修掉**：漂移位移改成
> 平铺格子的整数倍（120×120 / 300×300）——原来垂直 −90px 对 120px 格子，每 52s 一轮结束就跳 30px，
> 看起来就是「突然一闪」；**流星整层删除**——用户说的「亮线滑下来」就是它；闪烁与辉光的幅度压到噪声级。
> 桌面 **区块头从三行居中收成两行栅格**（标题 + 右侧出口，说明单行省略），高度 **100 → 54px**，
> 与手机端同一条规则。实测 7 档（320–1920）：1440 页高 **2885 → 2793**、390 页高 3163、`overflowX` 全 0；
> 节点切换 / 主图直达 `/product/7` / `看全部商品` → `/hot` / 暗色全部实测通过。

> **上一版 `4.37.0`**（2026-12-03 发布）：**主页第四轮：首屏展台、星野真的动起来、首页不再有分类区、手机端首屏与区块头重排** ——
> 首屏右栏从「一大两小货架」换成**展台**：左 4/5 竖幅主图 + 右列三枚缩略图换页器，顶部 `Picked for you · 本期招牌`
> 与 `01 / 03` 计数，底部小圆点 + `看全部商品 ›`；**7s 自动轮播**，悬停 / 键盘聚焦 / 页面隐藏 /
> `prefers-reduced-motion` 任一成立就停，手选一张后重新计时。星野从「≈0.7px/s 的近静止」提到 **≈2.3px/s**
> （近层 120px 网格 52s、远层 300px 反向 96s），另加 7s 闪烁层、18s 辉光与两枚斜掠流星，仍然只动
> `transform` / `opacity`。**首页移除 `CategoriesSection`** —— 导航栏「商品分类」已是常驻入口，`立即购物` /
> `了解更多` 改滚 `#hot-products-section`，分类区不再把商品推到第二屏。手机端首屏**整套重排**（`.hero-content`
> `display: contents` + `order`）：标题 → 展台 → 导语 → CTA → 承诺，`min-height` 扣掉底部导航，一屏看完；
> 所有**区块头**在手机端改左对齐两行栅格（标题 + 右侧「查看全部」，说明一行省略），高度 **100 → 50px**；
> 商品标题在手机端收成**一行**（`-webkit-line-clamp: 1`），卡片高 275 → 245。
> 实测 7 档（320–1920）：1440 页高 **3277 → 2885**、390 页高 **3879 → 3163**，`overflowX` 全 0；
> 缩略图换页 / 双 CTA 滚动 / 展台直达详情 / `/categories` 索引全部实测通过。

> **上一版 `4.36.0`**（2026-12-02 发布）：**主页第三轮：首屏铺满一屏 + 招牌货架、分类卡左右结构、徽标进导航栏、背景星野** ——
> 首屏吃满一屏（`min-height: calc(100svh - var(--navbar-height))`），标题上限 84px；右栏货架取 `shopInfo`
> 前三件（01 跨两列 + 02/03 并排）；品牌徽标进顶栏（`<img src="/favicon.ico">`）；分类卡改左右结构
> （卡高 213 → 70），分类图标从数据根治（12 行 `icon_url` 迁到图标名 + 后台 `patterns` 校验）；
> 背景加两层纯 CSS 点阵星野。1440 页高 3080 → 3277、390 页高 3539 → 3879。


> **上一版 `4.35.0`**（2026-12-02 发布）：**主页第二轮：换上真徽标、找回首屏气场、分类图标去重、游客也能看到工具** ——
> 首屏重心回到「一眼看见是谁」：高度 62vh → 70vh（1440 下 630px），标题 `--fs-hero` 上限 48 → 60
> （1440 实测 52.56，1920 60），右侧换成一枚**真·品牌徽标盘**（`public/favicon.ico`，256×256，
> 外圈虚线轨道延续 logo 自身的行星光环），三条承诺从竖排 feature list 改成三栏齿孔；
> 手机上这块「去卡片化」成一条品牌落款（44px 徽标 + 店名 / 三栏承诺），首屏从 507 降到 441。
> 分类图标不再撞车：`iconSet.js` 新增 `shirt` / `sofa` 两枚图标与 `resolveCategoryIcon` /
> `assignCategoryIcons`——先按 slug、再按中文名、再按 emoji 解析，撞车时顺延到备用池保证整列唯一
> （数据里前三项 `icon_url` 都是 `💬`，纯 emoji 映射必然重复）。手机端分类改成「竖版小海报」瓦片：
> 两类两行、说明恢复两行截断、右上角 › 角标。首页商品取 **8 件**（4 列 × 2 行 / 2 列 × 4 行都排满）。
> 工具区对游客开放：新增 `GET /toolApi/public/tools`（无鉴权、按匿名视角脱敏），首页在没有身份或
> 个性化接口失败时降到公开目录，游客照样看得见工具目录，点进付费工具再激活。
> 实测 7 档视口（320–1920）：1440 页高 3447 → 3080，390 页高 4092 → 3539，全部无横向溢出、
> 卡片内部无文字溢出；暗色下徽标盘保持白底（深藏青 logo 在深底上只有 1.6:1）。

> **上一版 `4.33.0`**（2026-11-27 发布）：**共享 Apple ID 改为卡密激活 + 移动端提示回到顶部** ——
> 工具改成卡密制：没激活的访客看到的是激活面板（粘贴卡密 → 激活 → 直接在原页切成账号列表），
> 而不是空列表；页头按 `ToolPageShell` 的 `access-policy` 显示「需卡密激活 / 已激活」徽标。
> 服务端同步加了门禁：`/toolApi/getAppleIds` 对无权益账号返回 403 + `TOOL_CARD_REQUIRED`，
> 前端把这种「拒绝」与「加载失败」分开处理（前者换面板、后者才给重试）。商品侧新增
> 「共享 Apple ID 永久卡密」¥15（100 张卡密库存）。另修：移动端全局提示原来贴底、会被固定 Tab Bar
> 挡住一半，现在回到顶栏下方。

> **上一版 `4.32.0`**（2026-11-27 发布）：**共享 Apple ID 增加第三条线路** ——
> 后端把 `ios.wwkejishe.top` 页面上调用的小火箭共享账号接口（`ali.wangdu.site/apple/idlists`）
> 并进 `/toolApi/getAppleIds`，响应 `data` 新增 `wwkj`；前端 `lanes` 多一条「扩展线路」，
> 左栏切换、窄屏吸顶条、主区分区仍由同一份 `lanes` 派生，计数与区块自动跟上。
> 老后端（只有两路）也能跑：前端把缺失的 `wwkj` 当空线路处理。

> **上一版 `4.31.0`**（2026-11-27 发布）：**共享 Apple ID 页的确认弹窗与教程重排** ——
> 确认弹窗改成可扫读的一版：等宽 kicker + 大字标题 + 前置说明 + 01/02 两栏编号卡（顶部语义色边）+ 动作行，
> 桌面 720px 级、≤767px 单列并让主按钮独占一行；页脚说明连同词条一起删掉。
> 教程从三列卡片改回按顺序读的**手册式两栏**：左栏是带竖线的时间轴（01/02/03 + 正文 + 第 1 步红线提醒），
> 右栏示意图 `sticky` 常驻；问答改成左问右答。`step-caution` 从红字改成红底 + 左红边 + 图标，手机贴满宽度。
> 左轨顶部补回**风险常驻块**（确认之后仍可随时回看两条风险），线路链接改走 `jumpToLane()`：
> 教程视图下点左栏线路会先切回列表再滚到该线路并落焦，不必绕回「返回账号列表」。

> **上一版 `4.30.0`**（2026-11-27 发布）：**共享 Apple ID 页的「先确认、再取号」与教程** ——
> 两条风险提示（只登 App Store / 本站不收解锁费）从页内色块改成**进页面的确认弹窗**：未确认前
> 不渲染账号列表、`/toolApi/getAppleIds` 也不会发出（门禁卡在 slot 上）。桌面每次进入都问；
> ≤767px 确认一次记进 `localStorage`，之后不再挡。使用说明从 300px 栏里的折叠块改成**独立教程**：
> 桌面点「使用教程」把右侧目录整块换成教程视图（带返回），手机上是目录最上方的按钮 + 右侧抽屉；
> 教程正文（三步 + 示意图 + 常见问题 5 条）只有一份实现，两个容器共用。

> **上一版 `4.29.0`**（2026-11-27 发布）：**共享 Apple ID 页整页重做** ——
> 目录页改成一格一格「取号单」：账号用等宽字作标题、密码行内显隐、地区与相对时间并成一行，
> 每张卡只有一枚主按钮（原来 31 张卡 = 62 个同权重实心按钮）。数据源名 `FangQiangNan` 不再上屏，
> 更新时间从「精确到秒」改成「3 分钟前更新」（悬停看绝对时间）。左栏归位为「风险提示 + 线路切换 + 使用说明」，
> 计数不再在页头、统计行、卡片区各出现一次；线路 0 条时渲染成不可点的「暂无」，不再指向空区块。
> 移动端单独排：≤991px 左栏用 `display: contents` 摊进单列，风险提示在前、列表居中、使用说明后置，
> 线路切换变成吸顶条（滚到第 12 张卡也能换线路）。四态齐全：加载 `role="status"`、失败用 `InlineErrorNote`
> 就地重试、未登录给登录引导（不再发一个必然 401 的请求）、两条线路都空时给空态说明。
> `ToolPageShell` 新增 `backInline`，页头与返回入口同一行，窄屏退成文字链。
> 卡网格 280px → 240px：1440 宽下两列变三列。新增中英词条 14 个、删除 4 个。
>
> **上一版 `4.27.0`**（2026-11-27 发布）：**首页商品错误态 + 就地重试** ——
> 加载失败原来只渲染一行占满整行的红字（`products-note products-note--error`），既没有重心也没有出口。
> 现在是一块完整面板：警示图标 + 失败原因 + 「请检查网络连接后重新请求」提示 + **「重新请求」文字按钮**；
> 桌面端三段一条基线，≤767 竖排堆叠。按钮调 `shopStore.init()`（`error` 是分类与商品共用的字段，
> 只重取商品会让分类失败时永远点不好），请求期间切「正在重新请求…」并禁用。
> 错误文案加 `overflow-wrap: anywhere`，后端返回长英文/URL 不再撑破面板。
> 新增 `test/hotProductsErrorNote.test.js`（6 条，含 SSR 渲染断言）。
>
> **上一版 `4.26.0`**（2026-11-27 发布）：**手机顶栏三个状态缺陷** ——
> ① 明暗切换：窄屏规则被样式文件后面的基础尺寸盖掉，格子仍 28px、选中块只有 25.19px，
> 每往右一格偏 2.8px（浅色偏 3.8、自动偏 7.6）；改法是窄屏选择器各叠一层同类名提高特异度，
> 命中区从 `-10px` 收成 `-10px -1px`（竖向 45 达 44 下限，横向不再让相邻两格互相抢点击）。
> ② 汉堡展开后的 ×：两臂位移由手调值改为由间距 + 线高推出的 `calc(var(--space-unit) * 0.525)`，
> 交叉点与按钮中心重合；身份面板展开时箭头翻 180°，补上「再点一下能收起」的回读。
> ③ 搜索按钮看起来没复位：手机上 `:hover` / `:focus` 会黏在按钮上，
> 悬停底色改由 `@media (hover: hover) and (pointer: fine)` 门控，粗指针下反向重置，
> 只保留 `:focus-visible` 给键盘。
>
> **`4.25.2`**（2026-11-26 发布）：**手机日志两行化** ——
> 手机端每条记录从三行压到两行：动作 / 结果占第一行，时刻 · 类别 · 细节并进第二行并单行省略；
> 登录记录的「账号登录（username）」与动作、类别重复，手机端直接省掉。桌面五列台账与筛选不变。
>
> **`4.25.1`**（2026-11-26 发布）：**桌面日志台账间距修复** ——
> 台账的图标列改为与 32px 圆片同宽（4 个 space-unit），列间再留 1.5 个 space-unit；
> 时刻文字不再贴着左侧图标。除这一处间距外，4.25.0 的台账 / 筛选 / 分页行为不变。
>
> **`4.25.0`**（2026-11-26 发布）：**桌面日志台账 + 筛选** ——
> ≥768 时日志默认展开：每行一行台账「时刻 · 动作 · 类别胶囊 · 细节 · 结果」，时刻与结果固定列宽、
> 细节单行省略；顶部「筛选 · 类型 / 结果」两个下拉直连服务端 `category` / `outcome`，
> 变更即回第 1 页，有筛选时出现「清除筛选」。手机端仍为三行轨迹，筛选条在 ≤767 隐藏；
> 分页器、导出与日期组头沿用 4.24 的规则。
>
> **`4.24.1`**（2026-11-26 发布）：**展开日志回到轨迹行** ——
> 保留日期组头（`11月26日 · 周四` + 当天条数）与分页器，行样式改回折叠态那套
> 「字形 + 动作/结果 + 时刻·类别 + 细节」；不再用三列表格，320×568 也不会把一行拆成三列。
>
> **上一版 `4.24.0`**（2026-11-26 发布）：**日志展开态改分页表格** ——
> 服务端 `GET /userLogsApi/?format=json&limit=8&page=N` 按页取数（多取 1 条判断 `has_more`）；
> 页面底部只保留一个分页器「‹ 第 N 页 · 每页 8 条 ›」，第一页/末页按钮禁用；
> 切范围回到第 1 页，展开/收起保留范围；≤575 只留箭头（文案进 `aria-label`），320×568 不溢出。
>
> **上一版 `4.23.0`**（2026-11-26 发布）：**展开日志改成按日分组的明细表** ——
> 折叠态仍是最近 3 条轨迹；点「查看全部记录」后不再把 24 条时间线简单拉长，而是按日期分组：
> 组头 `11月26日 · 周四` + 当天条数，表内三列「时间 / 操作 / 结果」，动作列第二行放「类别 · 细节」；
> 时间等宽数字、结果保留圆点语义色；767 以下细节允许两行 clamp，320×568 仍完整可读。
>
> **上一版 `4.22.0`**（2026-11-26 发布）：**个人中心三条横条收敛** ——
> ① 邀请行从「图标 / 文案 / 按钮各占一行」改成一条横向组件：礼盒圆片 + 标题/单行说明 + 胶囊
> 「去邀请 ›」同排，说明超长省略（完整文案在 `/invite`）；
> ② 操作日志的「下载日志」与范围滑轨并成一条工具栏：滑轨 `flex: 1 1 auto` 吃剩余宽度（桌面限宽 22rem），
> 导出 `margin-left: auto` 靠右；390 与 320×568 都保持一行；
> ③ 会员计划从三行同权信息变成浅底状态条：徽章 + 「会员中心 / 套餐对比」一行、说明第二行，
> `--bg-soft` 底 + 1px `--divider` 描边 + `--radius-panel`。
>
> **上一版 `4.21.1`**（2026-11-26 发布）：**短屏浮层让出底部 Tab Bar** ——
> 320×568 实测：抽屉与身份面板的 `max-height` 原来只扣顶栏，面板底边落在 532px，而底栏从 488px 起，
> 最后 44px 被盖住，「没有你的语言？反馈语言问题」点不到。现在两处都再减
> `var(--bottom-nav-height)` 与 5 个 space-unit，抽屉底 468 / 底栏顶 488，整行可见可点；桌面不变。
>
> **上一版 `4.21.0`**：**动作盒真正等宽 + 语言换成单选下拉** ——
> ① 三个落点的尺寸来源终于对齐：`AppIcon` 渲染的是 `.app-icon`，不吃 `.ec-icon-btn .ic` 的 18px，
> 因此搜索那枚一直只有 **13.3px**、汉堡却是 20px。现在 `.navbar-action .app-icon:not(.navbar-identity-caret)`
> 明确给尺子（桌面 18 / 手机 20），箭头单独 9px；
> ② 身份按钮从 48.6×40 收回 **40×40**（定宽 + 内部 24px 头像 + 9px 箭头居中），三枚动作盒的
> `getBoundingClientRect()` 完全一致（实测 235.6 / 285.6 / 335.6，间距 10）；打开态用
> `--bg-soft` 底 + 头像内环换 `--accent` 补「点开了」的反馈；
> ③ **抽屉里的语言从分段控件改成单选下拉**：触发器 `[ 简体中文 ⌄ ]`（32 高、胶囊、展开时描边转
> 强调色、箭头旋转），面板 `role="listbox"` + `role="option"` + `aria-selected` + `check-circle` 勾；
> 分段把选项摊在行里，两门语言刚好，第三门就要挤，下拉只占一个触发器宽度；
> ④ 键盘与焦点：打开落在**当前项**，↑↓ 循环、Home/End 跳首尾、Esc 收起并把焦点还给触发器，
> 点面板外收起（两个形态都注册了外部 `pointerdown`）；
> ⑤ 面板底色 `--bg-elevated`（与卡片同用 `--ec-bg-surface` 时暗色下几乎同色，只靠边框分辨）。
>
> **上一版 `4.20.0`**：搜索 / 身份 / 汉堡共用 `.navbar-action`（36×36 视觉盒、胶囊圆角、`::after`
> 撑到 44 命中，手机 40×40），身份做成「24px 头像 + 下拉箭头」胶囊；抽屉改成 `发现` / `偏好`
> 两张卡，语言改成「左标签 + 右分段」，反馈脚注带 `?topic=language&from=<locale>`；
> 修抽屉在桌面泄漏与 `{language}` 被 i18n 插值吃掉的问题。
>
> **上一版 `4.18.0`**：手机顶栏收成**三个落点**（搜索 / 身份 / 菜单，消息入口进抽屉），
> 汉堡改两条杠拼 ×，抽屉重做为浮动卡片（发现 / 偏好两组），身份面板改成整宽卡片 + 3×2 网格。
>
> **上一版 `4.17.0`**：悬浮导航补光 + 模糊退回到**20px**（32px 把商品图糊成色块，认不出内容就不再是
> 模态玻璃）；新增冠光 `--glass-nav-sheen` 与品牌色外发光 `--glass-nav-glow`，背景四层、阴影四段。
>
> **上一版 `4.16.0`**：悬浮栏再透一档（底色 66% → 56%，新令牌 `--glass-nav-bg-float`），地板光不再取
> `--ec-bg-surface`（暗色下那是深色，会把下缘压成暗边），改用语义层高光膜 `--ec-highlight-soft`
> （亮色白 55% / 暗色 9%），玻璃更透后标签改用一级文字（亮/暗约 9.9:1 / 14:1）。
>
> **上一版 `4.15.0`**（2026-11-25 发布）：**悬浮导航背景换模态玻璃 + 手机顶栏头像收尺寸** ——
> 悬浮栏底色 84% → 66%、模糊 24 → 32px、加地板光图层；底部标签改二级文字；
> 手机顶栏头像 36px → 32px（`--navbar-avatar-size`），命中区仍 44×44。
>
> **上一版 `4.14.0`**（2026-11-25 发布）：**个人中心摘要卡与操作日志重做** ——
> 摘要卡改成「通行证」（品牌渐变封面 + 等级徽章 + 三格统计轨 + 邀请页脚），
> 操作日志从五列表格改成活动轨迹（类别字形 + 动作 + 结果圆点，范围选择换自研分段滑轨）。
>
> **上一版 `4.13.0`**（2026-11-25 发布）：**个人中心移动端渐进披露 + 底部空间收口** ——
> 账号信息默认四条主信息、操作日志手机端默认 3 条并可展开到 24 条；删掉 `.profile-page` 重复的
> `padding-bottom`，手机页脚 `margin-top` 收到约 16px；575 下账号行改两行一组。
>
> **上一版 `4.12.0`**：玻璃补上底色、打开搜索不再让顶栏退场、悬浮 Tab 换共享胶囊（详见 CHANGELOG 4.12.0）。
> **上一版 `4.11.0`**（2026-11-25 发布）：**玻璃补完 + 手机搜索抽屉 + 个人中心三修** ——
> ① 玻璃从四层补到六层：在底色 / 上缘 specular / 内缘高光 / 描边之外，加**品牌色 tint**（7% 常态、10% 滚动）
> 与**内缘 rim**，浮起阴影换 `--ec-shadow-lg` / `--ec-shadow-xl`（暗色自动跟随），模糊滚动态升到 32px；
> ② 手机端搜索从「全屏铺满、只能点 ×」改成**顶部下拉抽屉**：40×5 抓握条、下缘圆角、
> `max-height: min(82dvh, 720px)`，三个出口——下拉 >72px（或 >0.6px/ms）、「取消」、Esc；
> ③ 输入后出现圆形清空键；空输入给**最近搜索** chip（`localStorage['sstc.search.recent']`，上限 6 条，可清除）；
> ④ 个人中心：底部不再被悬浮 Tab Bar 压住（实测 padding-bottom 92px）、游客徽标回到标题右侧、
> 游客态补一句「登录后…会同步到这里」、UID 行眼睛 / 复制撑到 44px；
> ⑤ **不采用几何折射**：`backdrop-filter: url(#filter)` 在 Chrome 158 实测出现紫色渗边（见 CHANGELOG 4.11.0）；
> ⑥ 不支持 `backdrop-filter` 或开启「降低透明度」时仍回退实底，不做假玻璃。
>
> **上一版 `4.10.1`**（2026-11-25 发布）：**Liquid Glass 导航 + 手机端搜索精简** ——
> ① 顶栏与手机悬浮 Tab Bar 从「半透明 + 模糊」升级为四层 Liquid Glass：底色、上缘 specular、
> 内缘 `inset 0 1px 0` 高光、半透明描边，配合 `blur(24px) saturate(190%)`；
> ② 底栏再叠 `--shadow-float`，让悬浮 pill 与页面之间有真实距离；
> ③ 手机端搜索去掉 12 个快捷入口与底部键盘提示，只留搜索框、一行说明与结果，面板改为同源玻璃；
> ④ 4.10.1 补丁：面板底色 84% → 66%、模糊 24 → 28.8px、遮罩 tint 24% → 16%，背景不再是纯色；
> ⑤ 不支持 `backdrop-filter` 或开启「降低透明度」时仍回退实底，不做假玻璃。
>
> **上一版 `4.9.0`**（2026-11-25 发布）：**全站搜索：顶栏搜索框换成命令面板** ——
> ① 删掉 `SearchBar` 内嵌的展开式搜索框（含交互、状态与整段 CSS），顶栏只留一枚 `全站搜索` 图标按钮；
> ② 新增 `GlobalSearch`：`Ctrl / Cmd + K` 或点图标打开，页面 / 商品 / 工具同屏出结果，
> 自动聚焦、↑↓ 选择、Enter 打开、Esc 关闭，路由变化自动收起；空输入给 12 个站内快捷入口；
> ③ 商品 / 工具复用结果页接口各取前 5 条，工具需登录；结果底部给「在搜索结果页查看全部」；
> ④ 移动端 ≤767px 为全屏面板，处理顶部 / 底部安全区，结果行触控高度 ≥48px。
>
> **上一版 `4.8.0`**（2026-11-25 发布）：**移动端重排 + 导航玻璃 + 顶栏 / 底栏去重** ——
> ① 手机端按主流原生应用收紧节奏：摘要卡、账号信息、操作日志卡片间距 24 → 16，内边距收一档；
> ②「我的服务」从四张独立卡收成一张分组卡，桌面 4 列、≤991px 2×2、≤575px 2×2 且隐藏描述，用发丝分隔线分组；
> ③ 顶栏与底部悬浮 Tab Bar 改用苹果式 modal glass（半透明表面 + `backdrop-filter: blur(22px) saturate(180%)`），
> 不支持模糊或开启「降低透明度」时回退实底；顶栏滚动后底色加深；
> ④ 购物车 / 会员入口在 ≤767px 从顶栏移除，由底部 Tab Bar 承担；顶栏只留搜索、消息、头像与菜单。
>
> **上一版 `4.7.0`**（2026-11-24 发布）：**个人中心：手机号地区选择器 + 摘要卡按钮分层** ——
> ① 只读账号信息里的手机号显示 `+86 138 0000 0000`（大陆按 3-4-4 分组），存库仍是纯数字；
> ② 编辑弹层的前缀从固定 `+86` 改成可搜索的国家 / 地区选择器 `PhonePrefixPicker`：按中文名 / 英文名 /
> ISO / 区号过滤，支持键盘上下 + Enter + Esc，面板 teleport 到 body 并 fixed 定位，不被弹层裁切；
> 名称随界面语言切换；非大陆地区标注「即将支持」且不可选；
> ③ 摘要卡按钮按主次分层：签到保留主按钮（日历图标），「编辑资料」降为注册信息行文字链，
> 「会员中心 / 套餐对比」改为带箭头文字链，窄屏不再各占一行。
>
> **上一版 `4.6.0`**（2026-11-24 发布）：**个人中心：身份与会员合并成一张摘要卡** ——
> ① `profile-hero` 与 `profile-member` 合成 `.profile-summary` 单卡：身份 / 签到 / 编辑入口 → 会员计划与到期 →
> 成长值 / 积分 / 优惠券 → 积分到期提醒 → 邀请行；覆盖会员（有下一级 / 满级）、非会员、游客、加载骨架与失败重试；
> ② 生日日历改为 `teleport` + `fixed` 定位（视口内夹取、上下翻转、滚动重算），不再被编辑弹层的 `overflow` 裁切；
> ③ 手机号输入补 `+86` 地区前缀，提示与占位符走 i18n，值仍只存 11 位数字；
> ④ UUID 复制成功给出 toast「已复制」，按钮进入 1.5 秒成功态；失败仍提示具体原因。
>
> **上一版 `4.5.0`**（2026-11-24 发布）：**个人中心：可改邮箱 / 手机号 + 日志时间线** ——
> ① 「编辑资料」弹层新增邮箱与手机号，失焦与提交时校验格式（不做短信验证），
> 只提交改动过的字段、清空已有凭据会被拦下；服务端改绑后把 `*_verified` 置 false，冲突返回 409；
> ② 会员条里「暂无可用券 · 去领券」改回正文字体与 `--fs-label`，不再套用数字的等宽大字；
> ③ 只读区下方的「账号与安全 / 联系客服」按钮删除，入口并入说明文字做行内链接；
> ④ 操作日志从「只有下载」改成时间线：最近 6 条（时间 / 类别 / 动作 / 细节 / 结果），
> 切范围同时刷新列表与导出，带空态 / 骨架 / 失败重试。
>
> **上一版 `4.4.0`**（2026-11-24 发布）：**个人中心编辑改为按钮弹层 + 信息合并** ——
> ① 页面常驻的只有只读摘要：身份条上的「编辑资料」打开 `#profile-editor` 模态框，
> 昵称 / 性别 / 生日 / 头像 / 外链表单不再常驻占位；
> ② 弹层复用 `useModalA11y`（Escape / 焦点陷阱 / 焦点归还 / 滚动锁），关闭时按未保存状态确认，
> 保存成功后自动收起并刷新摘要；未保存确认只在弹层打开且有改动时拦截；
> ③ 邀请有礼并入会员卡最后一行（分隔线 + 说明 + 「去邀请」），不再单占一张全宽卡；
> ④ 游客不再渲染禁用表单，身份条直接给「去登录」；弹层字段昵称独占一行、性别生日并排，手机单列。
>
> **上一版 `4.3.0`**（2026-11-24 发布）：**个人中心二次重构** ——
> ① 去掉「账号信息 / 修改资料」左右双栏，资料区改为整页单栏：身份条 → 我的服务 → 修改资料 → 账号信息
> → 会员 → 邀请 → 操作日志，消除左右两份「我」的重复占位；
> ② 每日签到从页面下方的运营卡上移到身份条右侧（主按钮），「编辑资料」降为锚点次按钮；
> ③ 会员条数字与说明改为纵向排列并留间距，说明改回正文字体、数字继续等宽，1024px 下不再贴住「会员中心」；
> ④ 头像外链区：`avatar_url` 以 `/` 开头（`/userApi/avatar/...`）时显示「当前头像由上传设置」、
> 输入框留空，保存时跳过内部地址；⑤ 移动端 ≤575px 压缩：只读值去掉盒状底板、我的服务改 2×2 并隐藏描述；
> ⑥ 昵称字段级错误（服务端 `field: 'nickname'`）挂回字段下方，底部 banner 只留失败摘要。
>
> **上一版 `4.2.0`**（2026-11-24 发布）：**个人中心重排与「页面说错话」修正** ——
> ① 首屏改为「身份条 → 我的服务（订单 / 卡密 / 收藏 / 优惠券）→ 会员 / 签到 / 邀请 → 操作日志」，
> 把「我有什么」从顶栏下拉搬回个人中心；② 修中文页漏 `{points}` / `{date}`：
> `translate()` 缺词条时兜底不插值，新增 `interpolate()` 统一处理，缺参时保留占位符；
> ③ 成长值不再渲染假进度，改用 `next_level_name` / `growth_to_next` 显示「距 V8 还差 13,515」，
> 满级显示「已达最高等级」；非会员 `coupons` / `points` 键不存在时不再渲染成 0；④ 账号状态英文枚举
> 改页面顶部警示条（active 不展示）、游客可达本页并给「去登录」出口（登录后按 `?redirect=/user/profile` 回跳）；
> ⑤ 昵称失焦校验 + `aria-describedby`、未保存修改的 `beforeunload` / 路由离开拦截、导出文件名改为
> `account-events-*`。
>
> **上一版 `4.1.0`**（2026-11-21 发布）：**前后端国际化（i18n）+ 移动端悬浮底部导航与页面优化** ——
> ① 接入 `vue-i18n@11`（Composition API，`zh-CN` / `en-US`，`fallbackLocale zh-CN`）：语言检测顺序
> `?lang=` → `localStorage.sstc.locale` → `navigator.languages` → 中文，`?lang=en-US` 可直达英文；
> 导航栏与移动端抽屉内 `LanguageSwitch` 即时切换，不刷新页面，同步 `<html lang>`、路由标题与请求头
> `Accept-Language`；
> ② 文案与视图解耦：`src/constants/content.js` 经 `localizeNamespace()` 惰性代理读取 i18n，20 组站点文案、
> 65 条路由标题与商品/订单/购物车/工具/客服/法务/个人中心全部可翻译，英文缺失时回落中文；
> ③ 移动端新增 `BottomNav` 悬浮底部导航（首页/分类/工具/购物车/我的，64px + 安全区、图标 + 文字 +
> 顶部指示条 + `aria-current`、44px 触控区、购物车角标），App 补 skip-link、`#main-content`、底部安全区
> 留白与回到顶部避让；
> ④ 移动端布局收口：导航栏 Logo 改图标 + 短登录文案、分类区间距、关于页横向目录 chips、法务页单列目录、
> 购物车/订单/详情/收藏/客服/工具/个人中心窄屏排版与英文长文案（320/360/390/430 宽无横向溢出）。
>
> **上一版 `4.0.1`**（2026-11-01 发布）：**签到日历翻月选中修复 + Cloudflare 域名接入教程** ——
> ① `selectedDay` 原为 `list.find(is_today) || list[0]`，非本月没有「今天」就落到数组第一项 = 1 号，
> 于是翻到任何月份都会把 1 号高亮成「选中」、右栏一直在讲 1 号；现在只有「用户点过的日期」或
> 「本月的今天」才算选中，其余情况右栏显示月份概览与「点日历上的任意一天查看当天情况」；
> ② 新增守卫 `test/checkinMonthSwitch.test.js`（4 条）；
> ③ 补 `docs/guides/2026-11-01-Cloudflare域名接入Vercel教程.md`（分层排查、两条 TXT、`www` CNAME、
> apex 扁平化、灰云/橙云两套速度方案、Bot Fight Mode、旧 Host 改写清理、验收清单）。
>
> **上一版 `4.0.0`**（2026-11-01 发布）：**标签可见性、签到日历选中态与自定义域名** ——
> ① `.u-tag` 默认变体原为 `border: 1px solid transparent`，深色主题下与表格行底色同色、
> 盒子整体隐形（用户报成「padding 被挤压」），改用 `--ec-border-subtle` 描边后恢复
> 「浅底 + 描边 + 文字」三件套，全站默认标签一次性修好；
> ② 签到日历 `.is-selected` 被后声明的 `.is-replenishable` 覆盖掉（同权重），
> 漏签日点下去右栏日期变了、格子上毫无反馈 —— 越往前的月份越明显；新增
> `.checkin-cell.is-selected.is-replenishable` 组合兜底，显式 `border-style: solid`；
> ③ `xingchenshanghang.top` / `www.` 接入 Vercel，后端 `CORS_ORIGINS` 补两个来源
> （此前页面能打开但所有接口被浏览器拦掉），邮件链接与支付回跳同步指向新域名；
> ④ 新增守卫 `test/tagVisibility.test.js`、`test/checkinSelection.test.js`。
>
> **更早 `3.7.0`**（2026-11-01 发布）：**卡密商品付款即完成 + 卡密列表体验** ——
> ① 卡密商品付款成功后由服务端自动完成订单（`sstc.auto_complete_card_order`，混单不动），
> 详情页不再出现「确认完成」，购买前后各提示一句「卡密一经发出不支持退货退款」；
> ② 关于我们页容器从 960px 放宽到 1200px（与商品分类页一致），aside 与各段正文
> 用 `u-enter` + `--i` 逐项入场；
> ③ 我的资产「我的卡密」卡号旁新增一键复制（复制完整码），表格 5 列收敛为 4 列；
> ④ 卡密状态直接显示到期时间（「已激活 · 2027-05-20 到期」「已过期 · 于 … 过期」），
> 用过的卡在状态列第二行显示使用时间；
> ⑤ 卡密控制台表格 8 列 → 6 列、去掉 `th` 的 `min-width` 与过宽内边距 ——
> 右侧面板里不再常驻横向滚动条，「操作」列看得见、卡号不再折成三行；
> ⑥ `MaskedValue` 改为不换行（脱敏编码永远整体显示），`issued` 状态的卡也给「去激活」。
>
> **上一版 `3.6.0`**（2026-10-31 发布）：**卡密脱敏、按钮反馈与商品卡对齐** ——
> ① 订单详情的卡密默认脱敏显示 `TEST****CF87`，点眼睛图标才展开完整卡号，
> 但「复制卡密」**始终复制完整码**（只给脱敏值等于让买家拿着密码的星号去兑换）；
> 掩码段统一用 `--ec-code-mask` 令牌，所以五套主题下颜色都对，已撤销的卡就地提示
> 「已随退款撤销，不再可用」；
> ② 个人中心「修改资料」不再被挤下去（`.profile-layout` 是 grid，左右两块仍是相邻兄弟，
> 会被全局 `.page-panel + .page-panel` 的下边距推开）；
> ③ 商品详情「立即购买」与订单页「取消订单 / 确认完成」在请求期间显示 spinner 与
> 「正在下单…」「处理中…」，点一次就有反馈，不会连点；
> ④ 商品卡 CTA 吸底（`margin-block-start: auto`）、价格与「浏览·销量·库存」不换行 ——
> 内容长度不同的卡片不再高低错落，「微软 Surface Laptop 5」那张卡与邻居对齐了；
> ⑤ 新增「工具卡密」分类（视频下载卡密 / 通用激活卡密），卡密商品归到对应子分类；
> ⑥ 商品封面改用仓库内插画（`public/images/product-*.svg`），不再依赖外部图床。
>
> **上一版 `3.5.0`**（2026-10-31 发布）：**商品卡密与订单搜索** ——
> ① 订单详情新增「卡密」区块：卡密类商品在订单变成「已支付」时由服务端发卡，这里逐张展示
> （号码用等宽字体，避免 `0/O`、`1/l` 认错）并给「复制卡密」，底部说明「卡密已随本订单发放，随时可以回到这个页面查看」——
> 卡密是一次性交付物，用户最怕关掉页面就再也找不回来；
> ② 订单页页签右侧新增搜索框（复用 `SearchBar`，300ms 防抖），按**订单号或商品名**搜索，
> 走后端 `keyword` 参数而不是前端过滤（前端只能过滤当前这一页）；
> ③ 支付完成从网关回跳时（`/user/orders?out_trade_no=…&trade_status=TRADE_SUCCESS…`）识别
> `out_trade_no`、剥掉尝试序号拿到订单号、查一次支付状态并提示「支付成功，订单已更新为「已支付」」，
> 然后**立刻用 `router.replace` 抹掉 query**（刷新会重复提示、分享链接会带上别人的交易号）；
> ④ 商品卡结构统一：测试商品补齐封面与副标题后，`.products-cell` 与其它商品卡完全一致
> （此前没有 `main_image_url`，渲染成紫蓝渐变占位块，一眼就能看出「这张卡不一样」）。
>
> **上一版 `3.4.0`**（2026-10-31 发布）：**手续费明示、二维码可恢复、退款指引** ——
> 支付面板显示「商品金额 / 支付手续费（9%）/ 实付合计」并说明「收银台显示的金额即实付合计」（首屏或
> ¥0.01 这类手续费为 0 的单回落显示订单金额，不再闪 ¥0.00）；再次进入订单详情自动恢复上次的二维码与
> 「打开收银台」按钮（仅当该支付方式当前可用）；修「点微信支付却显示支付宝二维码」（切换方式清空本地
> 二维码并停表，只开一个通道时直接说明「当前仅支持支付宝支付。」）；已支付/已完成订单显示退款指引
> （联系客服提交售后工单），**不放会失败的自助退款按钮**。
>
> **上一版 `3.3.0`**（2026-10-30 发布）：**在线支付面板与订单五态** ——
> ① 新增 `PaymentPanel.vue`：点「立即支付」才申请支付单，桌面端二维码（白底烘进 PNG，暗色主题也能扫）、
> 移动端直接跳收银台，2.5 秒轮询 `/payApi/status`，后台标签页暂停、401 立即停表、卸载清定时器；
> ② 新增 `src/constants/order.js`（状态文案/徽标/动作判定唯一实例），`Orders.vue` 页签与徽标改五态并新增「去支付」，
> `OrderDetail.vue` 增加在线支付区与「已支付 / 已退款」时间线，底部按钮改由 `canCancel` / `canConfirmComplete` 判定；
> ③ `payment_notice` 改由服务端下发，条款里「会员开通后不支持自助退款」改成与退款实现一致的说法；
> ④ 新增守卫 `test/noStalePaymentCopy.test.js`（离线文案单一副本、禁用过期说法、按钮不得写死 `pending`、轮询不得套缓存）。
>
> **更早（`3.2.0`，2026-10-29）**：签到日历的**骨架屏、翻月节流与加载提速** ——
> ① 首屏 hero / 月历 / 右栏三处改骨架屏（`.checkin-skeleton-*` 复用 `.u-skeleton` 的闪烁动画），
> 不再先闪一下「0 天连续签到 / 已签 0 天」再跳成真实值；
> ② 翻月加 260ms 同步闸门（`MONTH_NAV_THROTTLE` + `monthNavAllowed()`），
> 两个翻页按钮同时按 `pointsStore.calendarLoading` 禁用 —— 一次点击一次请求，连点不会打出五次往返；
> ③ `points` store 按月缓存日历 15 秒（`CALENDAR_CACHE_TTL`），
> 新增 `prefetchCalendar()`（只写缓存、不动当前画面）与 `invalidateCalendarCache()`，
> 首屏拿到当月后静默预取相邻两月；
> ④ 半截响应（没有 `days` 数组）不再当成加载成功 —— 否则骨架屏退场、四栏全渲染成 0 与空网格；
> ⑤ `doReplenish` 只清缓存不再自己重拉（重拉交给页面，它知道用户翻到了哪个月）；
> ⑥ 右栏「本月账本」三列数字居中（`align-items: center`），三个数字宽度不同时不再偏左。
> > 上一版 `3.1.0`：签到日历的**版式与「下个月」** ——
> > ① `.checkin-cal-body` 改回 `justify-content: space-between`，但列宽改成
> > `minmax(0, 1.45fr) minmax(35u, 1fr)`：剩余空间由两栏按比例吃满，中间只留一个 24px 栅格间距
> > ② `.checkin-grid` 轨道从「每格定宽 64px」改成 `repeat(7, minmax(0, 1fr))`（1440 宽约 71px/格）
> > ③ **放开「下一个月」**：可翻任意未来月份，副标题加「· 未来月份，仅预览」，未来格子 `is-future` 灰显
> > ④ 修「是不是本月」的判断（原用 `calendar.month`，服务端会原样回传请求月份），改用 `todayMonthKey`
> > ⑤ `points` store 新增 `calendarLoading`，连点翻月时锁住按钮。
> > 再上一版 `3.0.1`：签到日历的**节日口径与版式修正** ——
> > ① 节日只在「正日子」写名字：国庆 10-01 写「国庆节」，连休其余天回落节气/农历，
> > 调休上班日（如 10-10）只标「班」不带节日名（服务端 `holidayName` 同步收紧）；
> > ② 选中某天时右栏副标题**同时**给出节日与节气（节日/节气在前、农历垫后）；
> > ③ 删掉侧栏重复的规则入口，只留下方 `ui-card checkin-rules`；
> > ④ `.checkin-cal-body` 改为 `auto + 320px + 居中 + 24px gap`，侧栏撑满行高、月历垂直居中。
> > 再上一版 `3.0.0`：签到页重构为「**签到日历**」——
> `/user/checkin` 不再只是「本月打勾表」，每格第二行显示副数据（优先级：法定节假日名 → 传统节日 →
> 节气 → 农历日），左上角加「休 / 班」角标；顶栏下拉入口同步改名「签到日历」并换成日历图标。
> 副数据由服务端下发（新建 `src/utils/calendarAux.js`，依赖 `chinese-days@1.5.9`），但**优先级留在前端**
> （`src/utils/checkinCalendar.js` 的 `resolveDaySubLabel()`），传统节日走 16 项白名单，避免「孔子诞辰」
> 这类黄历条目。新增 `‹ / 回到今天 / ›` 月切换（当前月禁用「下个月」）与「选中日详情」右栏；
> 补签由「点格子立即写库」改为「点格子选中 → 右栏确认」，漏签但补不了时只说明原因不给按钮。
> 右栏因此从三段变四段：选中日详情 / 每日积分档位 / 连签里程碑 / 本月账本。
> 窄屏（≤767px）隐藏第二行副数据、格高 72px → 52px。服务端同步 `3.0.0`（新增日历副数据层）。
> 上一版 `2.6.3`：签到页右栏补齐三段 ——
> 右栏 `.checkin-cal-side` 改为连续侧栏（① 当前档位 + 到下一档的进度条、② 连签里程碑、
> ③ 本月账本 + 可点的「签到规则与补签说明」），宽度固定 320px；
> **没有选择加高卡片**（高度由 7 × 64px 日历格决定，加高只会让留白更大）。
> 再上一版 `2.6.2`：签到页档位并入月历卡 + 日期筛选（只筛显示不改统计，被筛掉的格子留小圆点占位）。
> 完整清单见 [CHANGELOG.md](CHANGELOG.md)。版本号两仓库共用（当前前端为 `4.11.0`；服务端未随本次改动升级）。
>
> **`2.6.0`**（2026-10-28）：会员两张表的表头对齐、购物车券下拉只列可用券、永久会员文案、
> `.u-mm-benefit-next` 去 `margin-top`、跨端修复「完成订单不发成长值」（`sstc.complete_order` 迁移重建）。
>
> **`2.5.0`**（2026-10-28）：会员改为「**10 元开卡资格 + 成长值定级**」——
> 等级不再售卖（`/member/plans` 只剩一张永久开卡卡，`Member.vue` 去掉「续费」语义），
> 等级由购买商品与兑换卡密积累的成长值决定（v1–v8，阈值仍由服务端下发）；
> 工具页改为**全量目录**（`stores/tool.js` 按 `pagination.has_next` 聚合，搜索补派生标签与 `tool_slug`）；
> 服务端 `/toolApi/getTools` 加匿名 10 s 缓存。
>
> 更早的版本演进（`1.4.0` 会员中心、`1.5.0` 七个端点接线、`1.6.0` 补签与邀请中心）见
> [CHANGELOG.md](CHANGELOG.md)；下面保留当时的记录作为历史说明。
>
> **当前版本 `1.4.0`**（2026-10-15 发布）：会员中心重构为 **1 个枢纽 + 3 个子页**
> （`/member` 七区块 / `/member/benefits` 权益详解与 8×8 数值矩阵 / `/member/growth` 成长值 /
> `/user/checkin` 每日签到），权益由 6 项扩为 **8 项**且逐档数值全部由服务端下发
> （`benefits[].value`），积分明细并入 `/points` 的两个页签。完整清单见 [CHANGELOG.md](CHANGELOG.md)。
> 后端契约 v1.4（`member_levels` 新增 6 列 + `getOverview`/`getPlans`/`getGrowthHistory` 同步下发），版本号两仓库共用。
>
> **`1.5.0` 开发中**（2026-10-16，前端侧 M7）：把服务端这一版新落的七条端点接到界面上 ——
> `/member/benefits` 改用 `getBenefits`（文案与档位矩阵都来自服务端，取不到时逐字段回落到内置说明）；
> `/points` 由两个页签扩为**四个**（新增「商城」`getMallItems`/`redeem` 与「任务」`getTasks`/`claim`）；
> 购物车结算面板接 `getAvailable` 选券 + `previewUse` 试算，下单带 `coupon_code`/`use_points`；
> 订单详情复用同一份金额明细。
>
> **`1.6.0` 开发中**（2026-10-16，前端侧 M8）：最后三条 P2 接线 + 补签入口 ——
> `/user/checkin` 的日历可点选本月已过去的日子补签（`replenishCheckin`，补完重拉日历因为服务端会重算连续段）；
> 新增 `/invite` 邀请中心（邀请码 / 链接 / 计数 / 进度 / 榜单 / 记录分页），个人中心与积分中心各加一个入口；
> 注册弹窗支持选填邀请码（从 `/?invite=CODE` 进入时自动带入并大写）；
> 首页 Hero 面板新增「会员速览」（`getHeroPersona` 的 `benefits` 分块，游客与非会员整块不下发）。
> 至此 API.md 里写下的 **68 个端点全部有调用方**。

---

## 1. 技术栈

| 项 | 内容 |
| --- | --- |
| 框架 | Vue 3.5，全部使用 `<script setup>` 组合式 API |
| 构建 | Vite 6（`@vitejs/plugin-vue`） |
| 路由 | vue-router 4，`createWebHistory`（HTML5 history 模式） |
| 状态 | Pinia 2 |
| UI | **项目自有 UI 体系**：`src/assets/styles/ui-kit-*.css` 的 `u-*` 组件类 + `variables.css` 设计令牌，**不使用任何第三方组件库** |
| HTTP | axios 1.7，统一封装于 `src/api/request.js` |
| 日期 | dayjs（含 `utc`、`timezone` 插件） |
| 开发辅助 | `vite-plugin-vue-devtools` |

**使用** Vue 3 + Vite，但**不使用** TypeScript。已接入 ESLint 9（flat config，`eslint.config.cjs`）与
`node:test` 单元测试（不需要 jsdom / vitest）；**未使用** Prettier。

### 关于组件与自动引入

项目**不使用任何第三方组件库**，也没有配置 `unplugin-vue-components` / `unplugin-auto-import`。
模板里出现的全是自有组件（`src/components/*.vue`）与自有组件类
（`u-btn` / `u-card` / `u-table` / `u-tag` / `u-skeleton` …，定义在 `src/assets/styles/ui-kit-*.css`）。
因此：

- 每个用到的组件都必须在 `<script setup>` 里显式 `import`（局部注册）；
- `ref`、`computed`、`defineStore` 等也必须手工 import —— 没有任何「自动导入」的魔法。

> **历史注记**：`vite.config.js` 曾在 2026-10-12 之前注册
> `unplugin-vue-components` + `AntDesignVueResolver`（`importStyle: false`），
> 模板里因此可以直接写 `<a-table>` / `<a-button>` / `<a-tag>`。
> 该依赖已整体移除（见**工作区根**的 `docs/changes/2026-10-12-移除-ant-design-vue.md`；本仓库内没有 `docs/` 目录），
> 保留这段是为了让后来者知道「为什么模板里没有 `a-*`、也没有自动导入」。

---

## 2. 目录结构

```
starry-sky-trading-company-web/
├── .env.development              # 开发环境变量
├── .env.production               # 生产环境变量
├── index.html                    # SPA 入口 HTML
├── jsconfig.json                 # @ → ./src 路径别名（编辑器提示用）
├── vercel.json                   # Vercel 部署配置（SPA 回退）
├── vite.config.js                # 构建与开发服务器配置
├── package.json
├── public/
│   └── favicon.ico
├── scripts/
│   └── verify-dev.cjs            # 真实运行验证：dev server / 代理转发 / HMR 推送
├── README.md                     # ← 本文件
└── src/
    ├── main.js                   # 应用入口
    ├── App.vue                   # 根组件：Navbar + router-view + Footer + 回到顶部
    ├── api/
    │   ├── index.js              # 汇总所有接口模块并默认导出
    │   ├── request.js            # axios 实例：注入 token、解析响应、401 刷新重试
    │   └── ask/                  # 按后端路由分组的接口封装
    │       ├── user.js           # /user
    │       ├── userApi.js        # /userApi（用户信息、资料修改、头像上传）
    │       ├── shop.js           # /shop 与 /class（含商品详情）
    │       ├── toolApi.js        # /toolApi
    │       ├── kami.js           # /kamiApi
    │       ├── cart.js           # /cartApi
    │       ├── order.js          # /orderApi（含 1.5.0 M2 的 coupon_code / use_points）
    │       ├── favorite.js       # /favoriteApi
    │       ├── member.js         # /memberApi（含 1.5.0 M6 的 getBenefits）
    │       ├── points.js         # /pointsApi（含 1.5.0 M3 商城、M4 补签）
    │       ├── coupon.js         # /couponApi（含 1.5.0 M1 的 getAvailable / previewUse）
    │       ├── task.js           # /taskApi（1.5.0 M5：任务清单与领奖）
    │       ├── invite.js         # /inviteApi（1.6.0 M8：邀请概况与记录）
    │       ├── hero.js           # /heroApi（1.6.0 M8：首页人格位的会员速览）
    │       ├── mail.js           # /mailApi
    │       └── support.js        # /supportApi
    ├── assets/
    │   ├── ec/                   # EC 设计系统（tokens 四层 + 组件库，原样拷贝，勿手改）
    │   ├── styles/
    │   │   ├── variables.css     # 旧令牌名 → EC 语义令牌的对照表（不持有色值）
    │   │   └── global.css        # 重置、共享组件类（.u-btn/.ui-card/...）、共享动效
    │   └── README.md             # assets 目录说明与令牌清单
    ├── components/               # 区块、卡片与弹窗组件（见 §6）
    ├── constants/
    │   ├── index.js              # 常量出口（只 re-export content.js）
    │   └── content.js            # 全站文案：SITE / NAV_MENU / HERO / SECTIONS / PAGES / SUPPORT / FOOTER / 明暗切换
    ├── hooks/
    │   ├── useToken/index.js             # localStorage 读写 token（含「记住我」）
│   ├── useBootScreen/index.js        # 首屏遮罩的三个时间闸（延迟/最短/最长）
│   ├── useRouteLoading/index.js      # 路由是否在切换（顶部进度条）
    │   ├── useRefreshToken/index.js      # 刷新 token（再导出 @/api/request 的单飞实现）
    │   ├── useBodyScroll/useBodyScroll.js# 弹窗打开时锁定页面滚动（含引用计数）
    │   ├── useModalA11y/index.js         # 模态无障碍：Escape / 焦点陷阱 / 焦点归还 / 滚动锁定
    │   ├── useAvatarUpload/index.js      # 头像：选图 → canvas 缩到 256px → 编码 data URL
    │   ├── useProductActions/index.js    # 商品的看详情 / 加购 / 立即下单（含未登录拦截）
    │   ├── useOpenTool/index.js          # 打开外部工具（地址校验、弹窗拦截、复用已开窗口）
    │   ├── useClass/index.js             # 按 class 字段对工具分组（图标取 AppIcon 的名字）
    │   ├── useKamiDisplay/index.js       # 卡密展示：状态文案/配色、列定义、工具名、日期
    │   ├── useKamiActivation/index.js    # 卡密激活流程：校验、提交、结果状态机
    │   ├── useToast/index.js             # 提示框门面（notify.success/warning/error/info）
    │   └── useSimpleTimeFormatter/index.js # 时间格式化与时区转换
    ├── pages/                    # 路由目标页面（见 §4）
    ├── router/
    │   └── index.js              # 路由表 + 标题守卫 + 鉴权守卫
    ├── stores/                   # Pinia store（见 §5）
    │   ├── user.js
    │   ├── shop.js
    │   ├── tool.js
    │   ├── kami.js
    │   ├── cart.js               # 购物车（服务端为唯一事实来源）
    │   ├── favorite.js           # 收藏（登录走服务端、游客的工具有 localStorage 兜底）
    │   ├── member.js             # 会员概览 / 档位 / 成长值 / 权益公开页数据
    │   ├── points.js             # 积分账户 / 流水 / 签到 / 积分商城
    │   ├── coupon.js             # 我的优惠券
    │   ├── checkout.js           # 结算试算（1.5.0 M7）：券列表、积分、试算结果
    │   ├── task.js               # 任务中心（1.5.0 M7）：清单与领奖
    │   ├── invite.js             # 邀请中心（1.6.0 M8）：概况、记录、分页
    │   ├── hero.js               # 首页人格位（1.6.0 M8）：会员速览（可能整块缺席）
    │   ├── mail.js               # 站内信
    │   ├── support.js            # 客服工单
    │   └── theme.js              # 明暗主题：三档切换、写 data-theme、持久化
    └── utils/
        ├── index.js              # throttle / domUtils.smoothScroll / formatUtils
        ├── assetUrl.js           # 后端静态资源地址解析（/uploads/... → API 基地址）
        ├── avatarFile.js         # 头像纯函数：文件校验、等比缩放尺寸、data URL 体积
        ├── checkout.js           # 结算口径纯函数：积分校验、上限换算、明细行、券选项文案
        ├── taskDisplay.js        # 任务与商城的展示纯函数：周期文案、进度百分比、按钮四态
        ├── checkinDisplay.js     # 签到与补签的展示纯函数：可补签判定、格子标题、失败文案
        ├── rateLimit.js          # debounce / throttle / createClickGuard / guardAsync（防连点，2.2.0）
        ├── shortCache.js         # 8 秒短缓存 + 单飞，合并「同一接口被多个组件各请求一次」（2.4.0）
        └── clipboard.js          # 剪贴板写入（两级策略 + 失败提示）
```

---

## 3. 应用入口与初始化

`index.html` → `<script type="module" src="/src/main.js">` → `src/main.js`：

```js
import './assets/styles/variables.css'
import './assets/styles/global.css'
// 组件套件六分片（表单 / 导航 / 数据 / 反馈 / 会员与邮件 / 工具页），必须排在 global.css 之后
import './assets/styles/ui-kit-form.css'
import './assets/styles/ui-kit-nav.css'
import './assets/styles/ui-kit-data.css'
import './assets/styles/ui-kit-feedback.css'
import './assets/styles/ui-kit-member.css'
import './assets/styles/ui-kit-tool.css'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)

// 主题必须在首屏渲染之前同步落到 <html>：
// 放到组件的 onMounted 里会让用户先看到默认主题、再闪一下切换（FOUC）。
useThemeStore(pinia).init()

app.mount('#app')
```

`App.vue` 提供全局骨架：

- `<Navbar />` 固定顶栏（品牌 + 主导航 + **收成图标的搜索** + 明暗切换 + 账号入口 + **会员入口**（皇冠图标，有身份即显示；开通后角标显示等级名）+ 移动端抽屉）
- `<main class="main-content"><router-view /></main>` 路由出口；
  `padding-top: var(--navbar-height)` 在这里统一给出，**各页面不再自己写顶栏占位**
- `<Footer />` 页脚
- 右下角"回到顶部"悬浮按钮（滚动超过 300px 出现，用 `throttle` 节流）
- 顶部路由进度条 `<div class="route-progress">`（导航中显示，见 §5）
- **首屏启动遮罩** `<div class="boot-screen">`，挂在 `.app-container` **外面**（见 §5）

### `onMounted` 的启动顺序

```js
startBoot()                      // 启动计时开始（遮罩延迟出现）
try {
  await userStore.init()         // 身份：复用本地 token 或建游客
  await router.isReady()         // 首次路由就位（含首屏分包下载）
} finally {
  booting.value = false; finishBoot()   // 无论成败都必须放行
}
shopStore.init()                 // 商品数据**不阻塞**启动（有骨架屏）
if (userStore.isLoggedIn) { … }  // 购物车 / 收藏 / 会员概览 / 未读数是账号级数据，身份就绪后再取
```

`watch(() => userStore.userId)` 里做的事与登录对称：先 `reset()` 掉
`cart` / `favorite` / `member` / `mail` / `support`，再在已登录时重新拉一遍 ——
否则换号后页面上留着的是上一个人的角标、通知与会话回执号。

`userStore.init()` 必须**先于** `shopStore.init()`：商品接口要鉴权，两者赛跑会让
冷启动的商品请求先发出并 401，进而触发「登录态失效」回调把深链悄悄带回首页。

`shopStore.init()` 则**必须排在放行之后**：它有自己的骨架屏，让全屏遮罩等它
只会把「边看边加载」变成更久的白屏。

---

## 4. 路由表

`src/router/index.js`，history 模式，全部页面按需懒加载。

| 路径 | name | 组件 | 标题 | 需登录 |
| --- | --- | --- | --- | --- |
| `/` | — | *重定向到 `/home`* | — | — |
| `/home` | `Home` | `pages/Home.vue` | 首页 - 星辰商行 | |
| `/categories` | `Categories` | `pages/Categories.vue` | 商品分类 - 星辰商行 | |
| `/hot` | `Hot` | `pages/Hot.vue` | 热门推荐 - 星辰商行 | |
| `/product/:id` | `ProductDetail` | `pages/ProductDetail.vue` | 商品详情 - 星辰商行 | |
| `/category/:id` | `CategoryDetail` | `pages/CategoryDetail.vue` | 分类商品 - 星辰商行 | |
| `/cart` | `Cart` | `pages/Cart.vue` | 购物车 - 星辰商行 | |
| `/tool` | `Tool` | `pages/Tool.vue` | 工具分类 - 星辰商行 |
| `/search` | `SearchResults` | `pages/SearchResults.vue` | 搜索 - 星辰商行 | 关键词走 `?q=`，同时搜商品与工具 | |
| `/video/downloader` | `videoDownloader` | `pages/VideoTool.vue` | 视频工具 - 星辰商行 | 本地视频分析 + 首帧导出，不做在线直链解析，见下 |
| `/image/compressor` | `imageCompressor` | `pages/ImageCompressor.vue` | 图片压缩工具 - 星辰商行 | 骨架页（不要求登录） |
| `/dev/json-formatter` | `jsonFormatter` | `pages/JsonFormatter.vue` | JSON 格式化工具 - 星辰商行 | **唯一真实可用**（不要求登录） |
| `/text/kit` 等 31 条 | 见下 | `pages/tools/*.vue` | 各工具页标题 - 星辰商行 | 扩展工具页骨架，见「扩展工具页」 |
| `/about` | `About` | `pages/About.vue` | 关于我们 - 星辰商行 | |
| `/other/2fa` | `2fa` | `pages/2FA.vue` | 2FA - 星辰商行 | 真实可用（不要求登录） |
| `/other/appleId` | `appleId` | `pages/AppleId.vue` | 共享 Apple ID - 星辰商行 | 需要身份；**4.33.0 起需要卡密** |
| `/user/kami` | `kami` | `pages/Kami.vue` | 卡密管理 - 星辰商行 | ✅ |
| `/user/assets` | `Assets` | `pages/Assets.vue` | 我的资产 - 星辰商行 | ✅ **2.3.0 新增** |
| `/user/profile` | `Profile` | `pages/Profile.vue` | 个人中心 - 星辰商行 | ✅ |
| `/user/favorites` | `Favorites` | `pages/Favorites.vue` | 我的收藏 - 星辰商行 | ✅ |
| `/user/orders` | `Orders` | `pages/Orders.vue` | 订单管理 - 星辰商行 | ✅ |
| `/user/orders/:orderNo` | `OrderDetail` | `pages/OrderDetail.vue` | 订单详情 - 星辰商行 | ✅ |
| `/member` | `Member` | `pages/Member.vue` | 会员中心 - 星辰商行 | ✅ |
| `/member/plans` | `MemberPlans` | `pages/MemberPlans.vue` | 开通会员 - 星辰商行 | ✅ |
| `/member/benefits` | `MemberBenefits` | `pages/MemberBenefits.vue` | 会员权益详解 - 星辰商行 | **不要求登录**，见下 |
| `/member/growth` | `MemberGrowth` | `pages/MemberGrowth.vue` | 成长值 - 星辰商行 | ✅ |
| `/points` | `Points` | `pages/Points.vue` | 积分中心 - 星辰商行 | ✅ |
| `/user/checkin` | `UserCheckin` | `pages/UserCheckin.vue` | 每日签到 - 星辰商行 | ✅ |
| `/growth` | → `/member/growth` | — | 旧路由重定向 | |
| `/points/history` | → `/points` | — | 旧路由重定向（并进「流水」页签） | |
| `/checkin` | → `/user/checkin` | — | 旧路由重定向 | |
| `/coupons` | `Coupons` | `pages/Coupons.vue` | 我的优惠券 - 星辰商行 | ✅ |
| `/mail` | `Mail` | `pages/Mail.vue` | 消息中心 - 星辰商行 | ✅ |
| `/support` | `Support` | `pages/Support.vue` | 客服中心 - 星辰商行 | **游客可用**，见下 |
| `/terms` | `Terms` | `pages/Legal.vue` | 用户协议 - 星辰商行 | |
| `/privacy` | `Privacy` | `pages/Legal.vue` | 隐私政策 - 星辰商行 | |
| `/rules` | `Rules` | `pages/Legal.vue` | 平台规则 - 星辰商行 | |
| `/:pathMatch(.*)*` | `NotFound` | `pages/NotFound.vue` | 页面未找到 - 星辰商行 | |

**为什么 `/support` 没有 `requiresAuth`**：服务端 `/supportApi` 也没挂
`requireRegisteredAccount`（`server/src/index.js:254` 的注释解释了原因）—— 游客是一期里
唯一「没有账号邮箱、也永远收不到站内通知」的身份，客服中心是他唯一的求助通道，关掉它
等于把人堵死。游客登录态同样带 access token 与 `users.id`，所以「我的会话」的归属判断
对两种身份是同一份代码；差别只有一处：**游客必须自己填联系邮箱**（回执与客服回复只发到那里）。

**为什么 `/member/benefits` 也不要求登录**：权益规则是公开信息（先知道能拿到什么才会考虑开通），
所以它是八项权益的唯一公开说明页，同时给非会员与会员看。数据来自 `getPlans` 的 `levels[]`（公开的
八档数值矩阵）与 `getOverview` 的 `benefits[]`（只有本人登录后才有）；未登录时卡片只显示解锁等级、
不显示数值，矩阵照常显示全部八档 —— 页面标题下方那句「数值全部来自服务端，页面上不写死任何折扣或倍率」
是这个文件的存在理由。

**导航守卫**有三个：

1. `router.beforeEach` 第一件事是 `markRouteLoading()`（顶栏那条进度条），
   然后**先确保身份就绪**（`userStore.init()`，幂等），再判断 `to.meta.requiresAuth`：
   未登录时**打开登录弹窗**并把原目标写进 `query.redirect`，然后回首页。
2. `router.afterEach` 把 `to.meta.title` 写入 `document.title`，并 `markRouteLoaded()`。
3. `router.onError` 同样 `markRouteLoaded()` —— 分包下载失败时若不收，
   进度条会一直挂在页面顶部。

> 为什么必须在守卫里等身份：受保护接口要带 token，而组件在 `onMounted` 里立刻发请求。
> 身份没就绪就发请求会 401 → 刷新失败 → 触发「登录态失效」回调 →
> 被带回首页，表现就是**深链访问任何页面都静默变成首页**（实测冷启动访问 `/tool`）。
>
> 未登录时只弹提示不打开弹窗的话，用户还得自己找到右上角的登录入口 ——
> 因此这里直接 `userStore.openLoginModal(...)`，弹窗本体挂在 `App.vue` 上（全站唯一实例）。

**滚动行为**：优先恢复 `savedPosition`；有 `hash` 时滚动到锚点
（页脚的「联系我们」→ `/about#about-contact` 依赖这条，否则锚点等于失效）；否则回到顶部。

---

### 扩展工具页（31 个，`pages/tools/`）

这一批页面统一走 `ToolPageShell` + `ui-kit-tool.css` 的六段结构（页头 / 骨架 / 输入 / 四态结果 / 辅助信息 / 模式页签），
页头文案放在 `constants/tool-pages.js`（`TOOL_PAGES_EXTRA`，合并进 `content.js` 的 `TOOL_PAGES`）。

| 分类 | 路径 |
| --- | --- |
| 文本 | `/text/kit`、`/text/encoding-kit`、`/text/number-base`、`/text/regex-kit` |
| 代码 | `/code/kit`、`/code/highlight` |
| 媒体 | `/media/image`、`/media/av`、`/media/pdf` |
| 办公 | `/office/convert`、`/office/sheet`、`/office/slides` |
| 设计 | `/design/color`、`/design/shape`、`/design/layout` |
| 转换 | `/convert/unit`、`/convert/time`、`/convert/calc` |
| 开发 | `/dev/crypto`、`/dev/hash`、`/dev/jwt`、`/dev/cron` |
| 数据 | `/data/format`、`/data/sql`、`/data/mock` |
| 其他 | `/utility/generate`、`/net/kit`、`/net/qrcode`、`/net/share`、`/life/daily`、`/fun/box` |

> 现状（2026-10-18）：这 31 页 + 3 个早期工具页（`/video/downloader`、`/image/compressor`、`/dev/json-formatter`）
> 都已经接上**真实能力**，不再是骨架：
>
> - **纯前端真做**：哈希/编码/Markdown/JSON/SQL/YAML/JWT/正则/Cron、图片压缩与裁剪、PDF 合并拆分旋转删除、
>   XLSX 解析、DOCX→文本/Markdown、二维码生成与识别、AES-GCM 加解密、农历换算 —— 数据不出浏览器。
> - **走服务端**（浏览器拿不到或需要留存）：公网 IP、DNS、目标站响应头、OG 预览、短链（`/toolApi/net/*`、`/toolApi/shortlink`）。
> - **明确不做并写在页面上**：音视频转码、Office 保真转换、第三方平台视频直链解析（需要编码器 / LibreOffice / 平台授权）。
> - **每次操作都留痕**：每页 `useToolUsage('<路由路径>')`，成功/失败各上报一次，落 `sstc.tool_usage`，令牌有效时绑定用户。
>
> 逐页能力与「明确不做」的完整对照见 `docs/tools-feature-matrix.md`；改动记录见 `docs/changes/2026-10-18-工具页*.md`。

## 5. 加载状态：三层各管一段

刷新时页面必须先把数据请求回来才能显示（顶栏的头像/昵称就是典型），
Vercel 上这段可能到几秒。**不能用一个全屏转圈盖住所有情况** ——
那会把「边看边加载」变成「更久的白屏」。因此按「要等多久 / 能不能先渲染」分三层：

| 层 | 覆盖什么 | 表现 | 实现 |
| --- | --- | --- | --- |
| **首屏启动遮罩** | 身份解析 + 首次路由就位（含首屏分包） | 全屏品牌动画 | `hooks/useBootScreen` + `App.vue` |
| **顶栏身份占位** | 身份**尚未**解析出来的那一瞬 | 与头像等尺寸的骨架 | `Navbar.vue` 的 `identityResolved` |
| **顶部路由进度条** | 应用内导航（懒加载分包下载） | 视口顶部 4px 细条 | `hooks/useRouteLoading` + 路由守卫 |
| **页面内局部加载** | 各页面自己的数据 | 骨架屏 / `.u-loading-block` | 各组件（见下） |

### 首屏启动遮罩的三个时间闸

`useBootScreen` 不是简单的 `v-if="booting"`，那样会有两个反向问题：加载快时闪一下白屏、
加载慢时一闪而过。因此：

| 闸 | 默认 | 解决什么 |
| --- | --- | --- |
| `delay` | 200ms | 本地开发身份初始化只要几十毫秒，遮罩一闪而过比不显示更难看。**加载快就全程不出现**，这段由顶栏的骨架顶着 |
| `minVisible` | 400ms | 一旦出现就至少留够这段时间，否则「出现→立刻消失」是反方向的闪烁 |
| `maxWait` | 8000ms | 后端挂住时 axios 要等自己的超时，不能让遮罩无限期盖住应用 |

计时器通过参数注入（`schedule` / `cancel` / `now`），因此这套时序可以在没有浏览器的情况下
用假时钟测（`test/bootScreen.test.js`）。

另外两条硬约束：遮罩挂在 `.app-container` **外面**（这样启动期间可以给应用壳加 `inert`，
Tab 键不会跑进还没就绪的界面）；遮罩 `z-index: 2500` 压在 toast（3000）**之下**，
启动期间的告警仍然看得见。

### 局部的加载态约定

- 区块级加载用共享类 `.u-loading-block` + `.u-spinner`，**不要各页面自己写间距**
- 列表/卡片用骨架屏 `.u-skeleton`（含 `--avatar` / `--card` 等变体，走 `--skeleton-*` 令牌）
- 顶栏身份占位直接复用 `.u-skeleton--avatar`（它的尺寸就是 `--avatar-size`，与真头像等宽等高，
  出现与消失都不会让顶栏跳动）
- **「暂无数据」不等于「加载中」**：数据没回来之前显示空态是**错的**，
  用户会以为站点没内容。分类区块此前就是这样（加载期间显示「暂无商品分类」），已修

### 层级顺序（改 z-index 前先看这张表）

顶栏 `100` < 回到顶部 `900` < 路由进度条 `950` < 模态框 `2000` < 启动遮罩 `2500` < toast `3000`

**导航菜单**（`constants/index.js` 的 `NAV_MENU`，被 `Navbar` 渲染）：首页、商品分类、热门推荐、工具分享、关于我们。
顶栏右侧另有：明暗切换、**购物车（带角标）**、登录/注册或用户头像下拉。

下拉分两组：**账号资产**（个人中心 / 我的订单 / 我的收藏 / 卡密管理 / 每日签到）与
**会员权益**（会员套餐 / 积分中心 / 成长值 / 我的优惠券），
两组之间用分隔线 + 小组标题分开 —— 平铺会变成一条十一项的长列；退出登录在末尾。
组内按使用频率排序（个人中心 → 订单 → 收藏 → 卡密 → 签到），名称与跳转目标未变。
**下拉里不重复顶栏已有的入口**：会员中心（顶栏皇冠）与消息中心（顶栏信封）刻意不放进下拉，
去重由 `test/navbarUserMenu.test.js` 与 `test/navbarMail.test.js` 双向钉住。
每个条目左侧有一个 `aria-hidden` 的装饰图标（`.dropdown-item-icon`，图标名在 `iconSet.js`）。
昵称右侧的徽标是「游客」或**当前会员等级**（`levelName` 为空时整个徽标不渲染）。
展开下拉时会静默刷新一次会员概览：等级可能因「客服确认结算」而在会话中途变化。
无障碍与交互：触发器带 `aria-haspopup="menu"` / `aria-controls="user-menu"` / `aria-expanded`，
面板是 `role="menu"` + 每条 `role="menuitem"`；`↓` 展开并把焦点落到第一项，面板内 `↑/↓` 循环、
`Home/End` 到首尾、`Esc` 关闭并把焦点还给触发器（`Tab` 不拦截，交给浏览器默认顺序）。
面板 `max-height: var(--dropdown-max-height)` + `overflow-y: auto`（短视口不再看不到「退出登录」），
展开动画收紧到 180ms（全局 `--enter-duration` 是页面进入的节奏，下拉就地展开用它会显得卡）。
消息铃铛**尚未实现**（`notifyApi` 只有契约、没有服务端实现），所以不放点不开的入口。

> `/other/2fa` 与 `/other/appleId` 不在顶部导航里，属于直接通过 URL 访问的工具页。

### 页面构成

| 页面 | 结构 |
| --- | --- |
| `Home.vue` | `HeroSection` + `HotProductsSection` + `HotToolsSection`。**4.37.0 移除了 `CategoriesSection`**（导航栏「商品分类」已是常驻一级入口）：Hero 的「立即购物」与「了解更多」都滚到 `#hot-products-section`。**1.6.0 M8 起 Hero 右侧面板多一块「会员速览」**（`GET /heroApi/getHeroPersona` 的 `benefits` 分块）：等级与剩余天数、积分与折算金额、可用券与即将过期张数、今天签到可得多少分。游客与非会员拿到的是 `{}`（**整块缺席代表「没有这个能力」**） |
| `Categories.vue` | 页头 + `CategoriesSection` |
| `Hot.vue` | 页头（计数只数**商品**）+ `HotProductsSection` + `HotToolsSection` |
| `SearchResults.vue` | 两个分区：商品 / 工具，各查各的接口（都带 `keyword`，服务端搜索）、各有一套加载/错误/空态。用 `Promise.allSettled` 让两个分区互不拖累。**工具分区需要身份**（接口是 JWT 保护的），无身份时给登录引导而不是报错 |
| `ProductDetail.vue` | 面包屑 + 「左图右信息」两栏 + 描述面板 + 同类商品推荐 |
| `CategoryDetail.vue` | 标题带（含子分类入口）+ 该分类下的商品网格。**本分类为空时退回展示子分类的商品**（规则在 `utils/categoryProducts.js`，有单测）：本分类有自己的商品时绝不混入子分类的，否则「这个分类下有什么」就没法回答了 |
| `Cart.vue` | 左条目列表（勾选 / 步进器 / 移除）+ 右吸顶结算面板（**1.5.0 M7 起含选券、积分抵扣与试算明细**，再是联系方式、备注、提交订单）。结算面板**不自己算钱**：选中项一变就（250ms 防抖）调 `POST /couponApi/previewUse`，明细行原样展示服务端返回的六个数；提交时发的是 **试算后的 `points_used`** 而不是输入框里的数字，且只带 `coupon_code` / `use_points` 这两个意图字段 |
| `Tool.vue` | 工具页：左侧筛选轨（**「使用方式」+「分类」两组**，≤991 单栏时分类换行，不做隐藏滚动条的横滚条）+ 工具条（搜索 + 计数）+ `ToolCard` 网格。计数只在工具条里出现一次。**`2.5.0` 起目录全量加载**（`stores/tool.js` 按 `pagination.has_next` 聚合到 10 页 / 1000 条上限：服务端默认一页 20 条，只取首页会让分类计数偏小、搜索找不到第 21 个之后的工具），搜索同时匹配 `class_name`/`tool_name`/`display_name`/`description`/`tool_slug` 与派生标签（`toolTagsOf`） |
| `VideoTool.vue` | 本地视频分析页（`ToolPageShell` + 四态结果区）：选本地文件后读真实时长、分辨率、体积、估算码率、容器与 MIME，并用 `canvas.drawImage` 抽首帧导出 PNG。**不做在线直链解析**（需要服务端代理与平台授权），页面把这条写在「能力边界」里，也不再提供清晰度/格式这类做不到的控件。视频不上传，只在本地 `<video>` 解码 |
| `ImageCompressor.vue` | 图片压缩工具的**骨架页**：拖放/点选本地图片（校验类型与 5MB 上限）→ 压缩档位（约 80/60/40%）→ 「开始压缩」。**压缩是估算法**：只按档位系数折算体积，不做真实编码，预览用 `URL.createObjectURL`（离开或换图时 revoke）；下载按钮保持禁用并在侧栏写明「骨架阶段」。图片不上传，全部本地处理 |
| `JsonFormatter.vue` | JSON 格式化工具的**唯一真实实现页**：`JSON.parse` + `JSON.stringify(obj, null, indent)`，缩进 2/4/Tab、可切「压缩为单行」，失败时原样展示 `SyntaxError.message`（含位置），成功展示字符数与行数并可一键复制。解析期间插一帧让出主线程，保证加载态可见 |
| `Kami.vue` | 仅包一层 `KamiSection`（"我的卡密"表格 + "激活卡密"表单两个 tab） |
| `Assets.vue` | **我的资产（2.3.0 新增，`/user/assets`）**：三块独立卡片 + 独立 loading/error/刷新 —— ①「数字商品」把订单项里 `goods_type ∈ digital/account/service` 的拍平列出（形态标签、数量、金额、下单时间、订单号回链订单详情）②「我的卡密」（与卡密页同一数据源 `kamiStore.fetchUserKamis`）③「已激活工具」（`/kamiApi/myEntitlements`，含来源与剩余天数）。**实物不动**：`physical` 与 `goods_type` 为 `null` 的订单项不进这一块，仍归订单页。卡密页原先那张「已激活工具」表整体搬到这里，卡密页只留一条指路链接 |
| `Profile.vue` | **4.25.1 桌面日志单行台账 + 类型/结果筛选（≥768 默认展开）+ 4.24.x 服务端分页（每页 8 条）+ 4.23.0 按日分组 + 4.22.0 三条横条收敛 + 4.14.0 通行证摘要卡 + 编辑弹层 + 活动轨迹日志 + 手机号地区选择器**：4.22.0 邀请行改「礼盒圆片 + 标题/单行说明 + 去邀请胶囊」横向组件，日志的下载按钮与范围滑轨并成一条工具栏（滑轨 `flex: 1 1 auto`、导出 `margin-left: auto`，320×568 不换行），会员计划改浅底状态条（徽章 + 入口一行、说明第二行）。页面常驻只读摘要 —— `.ui-card.profile-summary` 一张「通行证」卡：4.14.0 起顶部是品牌渐变封面，身份行（头像 + 昵称 + 「注册于」；右上角徽标显示等级 / 注册天数 / 游客；右侧签到主按钮（日历图标），「编辑资料」降为注册信息行文字链，游客换成「去登录」）→ 会员计划行（等级名 / 有效期剩余天数 / 非会员升级说明；右侧「会员中心 ›」「套餐对比 ›」文字链）→ 统计轨（发丝线分栏、数字等宽大字；成长值 + 「距 V8 还差 N」或「已达最高等级」、积分、优惠券；说明用正文字体，会员 0 张券只给「暂无可用券 · 去领券」）→ 积分到期提醒（accent 圆角条）→ 浅底邀请页脚（说明 + 「去邀请」）。`profile-hero` 与 `profile-member` 已合并，不再各占一张卡；加载中显示骨架，失败显示「获取会员信息失败 + 重试」，游客只保留「未登录 + 去登录」。我的服务四入口（`/user/orders`、`/user/kami`、`/user/favorites`、`/coupons`；4.8.0 起收成一张 `.ui-card.profile-services` 分组卡：桌面四列 / ≤991px 2×2 / ≤575px 2×2 且隐藏描述，发丝分隔线分组）→ 账号信息面板（桌面两列、UID 跨行；**4.13.0 起手机端默认只展开 UID / 用户名 / 邮箱 / 手机号四条主信息**，账号类型 / 注册时间 / 最后登录收进「更多账号信息」按钮；575 下去掉盒状底板、每行改「标签在上、值在下」两行一组）→ 操作日志。**资料编辑不常驻**：「编辑资料」打开 `#profile-editor` 模态框（`.ec-overlay` + `.ec-dialog`，`useModalA11y` 提供 Escape / 焦点陷阱 / 焦点归还 / 滚动锁，初始焦点在昵称），表单为昵称 / 邮箱 / 手机号 / 性别 / 生日（昵称独占一行，其余两两并排，≤575px 单列）+ 头像编辑器 + `<details>` 外链区；保存中不可关、有未保存修改时 `confirm`，保存成功自动收起并刷新摘要；路由离开与 `beforeunload` 只在「弹层打开且有改动」时拦截。**手机号 4.7.0 起带地区语义**：只读表显示 `+86 138 0000 0000`（大陆 11 位按 3-4-4 分组），存库仍是纯数字；编辑弹层的前缀是 `PhonePrefixPicker` —— 点开面板可按中文名 / 英文名 / ISO / 区号搜索，「中国大陆」可选，其他地区标注「即将支持」且置灰，数据随语言切换；面板 teleport 到 `body`、`fixed` 定位、`z-index` 走 tooltip 档，`useClickOutside` 的 `alsoInside` 保证点面板内部不误关；值只存 11 位数字，清空已绑定凭据被拦下。生日日历用 `DatePickerField` 的 `teleport` 模式：面板挂到 `body`、`fixed` 定位、视口内夹取并在下方放不下时向上翻转，滚动 / 缩放重算，`z-index` 提到 modal 档，不再被弹层的 `overflow-y: auto` 裁切；`useClickOutside` 的 `alsoInside` 保证点面板内部不会误关。UID 复制成功给 toast「已复制」，按钮 1.5 秒成功态（`.ec-icon-btn.is-ok`），失败提示具体原因。只读表不输出 `status` 英文枚举：`banned` / `deleted` 用顶部 `AppAlert`（注明「正常不可达」：登录只放行 active）+ 联系客服。头像 `avatar_url` 以 `/` 开头时外链区显示「当前头像由上传设置」、输入框留空，保存跳过内部地址。游客可进本页：摘要卡给「去登录」，登录后按 `?redirect=/user/profile` 回跳。表单失焦校验：昵称 2–32 字，**邮箱 / 手机号 4.5.0 起可直接改**（格式校验、不做短信验证；只提交改动字段，服务端改绑后把 `email_verified` / `phone_verified` 置 false，重复占用返回 409），错误挂字段下方。账号说明里的「账号与安全 / 联系客服」是行内文本链接（4.5.0 移除了下方两个按钮）。**操作日志 4.14.0 起是活动轨迹**：类别字形 + 动作 + 结果圆点，时间 / 类别为辅助行，有细节才出现第三行；桌面 6 条、手机默认 3 条，点「查看全部记录」后按日期分组的轨迹行 + 分页（每页 8 条，底部「‹ 第 N 页 · 每页 8 条 ›」，首页/末页按钮禁用，≤575 只留箭头），切范围回到第 1 页并同时刷新列表与导出；**4.25.0 桌面 ≥768 默认展开为单行台账**（时刻 / 动作 / 类别胶囊 / 细节 / 结果），并出现「类型 / 结果」筛选（服务端 `category` / `outcome`，移动端不显示筛选），筛选变更回第 1 页、可一键清除；4.25.1 起台账的图标列与 32px 圆片同宽（4 个 space-unit），列间再留 1.5 个 space-unit，时刻文字不再贴图标；4.25.2 起手机端每条日志压成两行（动作 / 结果 + 时刻 · 类别 · 细节），登录记录省掉重复的「账号登录（username）」，桌面五列台账仍保留细节列；导出是标题右侧的描边文字按钮，范围选择是自研分段滑轨（不再复用 `u-tabs--pill`），带空态、加载骨架与失败重试。禁改：头像栏左右两栏（左「头像 + 说明文字」、右「上传图标按钮」——`label` 里必须保留文字）、选完即传、保存按钮 `!isDirty` 禁用 + 成功 toast、UID 掩码/复制。`.ui-card` 不设外边距，摘要卡的下外边距必须显式给 |
| `Member.vue` | 会员中心（**枢纽，七区块**）：身份区（等级徽标 / 有效期 / 开通或续费 + 权益详解入口）、资产三卡（积分 / 优惠券 / 会员到期日，**就地显示已有数值**，不新增后端调用）、成长值进度（`growth_to_next` 存在才渲染）、八项权益卡（已解锁显示服务端下发的当前值，未解锁显示解锁等级；**`2.6.1` 起「会员免卡密」的 `u-mm-benefit-next` 按本等级实时额度渲染** —— `api.getMemberQuota()` 取 `{ used, quota, remaining, unlimited }`，有限档写「可解锁 已用/上限 个卡密工具（还可激活 N 个）」，v7/v8 的 `quota<0` 写「不限次数，已激活 N 个」，非会员写引导语）、下一档预告（用 `benefits[].value.next` 与 `next_level`）、快捷入口（含每日签到）。四个分支按优先级排：未登录引导 → 骨架 → 错误（带重试）→ 正式内容 |
| `MemberBenefits.vue` | 会员权益详解（**公开页，不要求登录**）：权益说明（八项，逐项给规则与当前值）、**8×8 数值矩阵**（全部来自服务端 `levels[]` 的六个新列，当前档高亮，窄屏降级成「每档一张卡」）、规则与常见问题。**页面上不写死任何折扣 / 倍率 / 金额 / 档位数字** —— 数字只有服务端一份，改档位不用改页面。**1.5.0 M6/M7 起文案与矩阵也走服务端**（`GET /memberApi/getBenefits`）：`benefitDetails` 按字段回落（服务端缺哪个字段就用内置的那一条），`faq` 优先服务端、`detail` 归一成数组逐行渲染，矩阵取 `memberStore.matrixLevels`（服务端 `benefitsPage.levels` → `plans.levels` → `[]`） |
| `MemberGrowth.vue` | 成长值（原 `/growth`）：汇总三数（累计 / 成长值等级 / **当前生效等级**）、升级进度、来源说明（四条规则文案由 `getGrowthHistory` 的 `rules` 下发）、八档门槛对照表。**满级时服务端不下发 `next_level` 三键，进度块整块不渲染**（判据是 `!== undefined`，不是 `> 0`）；非会员不写「已是最高等级」，而是说「按成长值门槛定档、到账即时生效」 |
| `Growth.vue` | 12 行的**转发薄壳**：渲染 `MemberGrowth.vue`。留着它的唯一理由是 `test/growthPage.test.js` 直接渲染这个文件路径，而路由已迁到 `/member/growth` |
| `MemberPlans.vue` | 会员开通（`2.5.0` 重构）：身份卡 + **一张 ¥10「会员开卡资格」卡**（一次付费、永久有效、已开通时按钮换成静态文案）+「成长值怎么涨」（购买商品 / 兑换卡密两条真实入口）+ 等级阶梯（`MemberLevelLadder`，8 档）+ 结算与退款说明。**等级不再售卖**：`plans` 只剩 `member_activation` 一条，身份卡等级取 `overview.level` 而不是 `plans[].is_current`（后者会把 v3 会员显示成 V1）；开卡卡用页面级网格 `minmax(0, 480px)` 限宽（页族契约禁止页面自设 `max-width`） |
| `Points.vue` | 积分中心：**四个页签** —— 「概览」（余额 / 折抵金额 / 积分倍率与「会员加成生效中」/ 即将过期提醒）、「流水」（原 `PointsHistory` 的类型筛选 + 分页整体并进来，只有一页时不渲染分页控件）、**「商城」（1.5.0 M3：券与实物，库存只认服务端，不可兑时先给理由再禁用按钮）**、**「任务」（1.5.0 M5：进度条 + 四态按钮，签到任务显示「自动发放」）**。页头说明「签到、消费与任务都能获得积分，100 积分可抵 ¥1」。页签值写进 `?tab=`（`normalizeTab()` 认不出回 `overview`），直接落在商城/任务的分享链接也能取到数据。列表每条**横向排版**（图标 · 名称 · 说明 · 积分/库存 一行，右侧按钮一行，两处都可换行），`≤575` 退回上下两行 —— 纵向排版会把每条记录拉到三行高，条数一多就翻不到底。**行上同时挂了全局 `.ui-card`（它是 `flex-direction: column`），所以每条列表都必须显式写 `flex-direction: row`**，`test/pointsPage.test.js` 直接读源码钉住这一点 |
| `UserCheckin.vue` | 每日签到（**挂在个人中心下**，`/user/checkin`）：连续天数、签到日历与补签（剩余补签次数来自接口的 `replenish_left`）、奖励规则。签到与会员**结构解绑、倍率保留**：服务端 `sstc.checkin` 仍按 `get_member_snapshot` 的 `points_multiplier` 放大积分（成长值固定 +5），所以文案是「会员等级倍率对签到积分同样生效」，不能写成消费专属。**1.6.0 M8 起可补签**：本月已经过去、且没签到的日子渲染成按钮（虚线描边 + 手型光标），点击即补（`POST /pointsApi/replenishCheckin`）；不可补签的日子同样给出理由（今天直接签到 / 已签到 / 次数用完 / 积分不足），判定与文案都在 `utils/checkinDisplay.js`，**服务端仍是最终裁决**。补签成功后必须**重拉日历** —— 服务端会重算整条连续段（含补签日之后已签到的天），只改本地那一个格子会让 `streak` 与服务端分叉。**`2.6.1` 整页重排**：状态栏（今日徽标 + 大号连续天数 + 当前档位/账户积分 + 主按钮）→ 三档积分阶梯（`checkin-tier-rail`，`is-current`/`is-reached` + 「再连签 N 天升到 X 分/天」）→ 带星期表头的月历（`leadingBlanks` 前导占位、已签实心绿 + 勾、今天描边环、可补签虚线 + 「补」角标、四项图例）→ 规则收进 `<details>`；档位数值 10/15/20 与补签成本仍与库函数手工对齐。**`2.6.2` 合并版面**：档位不再是独立卡片，`checkin-tiers` 并入 `checkin-calendar` —— `.checkin-cal-body` 两列网格（左 `.checkin-cal-main` 日期块靠左、右 `.checkin-cal-side` 档位栏 `align-items: center` 垂直居中），档位改竖排三行；卡头右上新增日期筛选 `SelectField`（全部 / 只看已签到 / 只看待签到 / 只看可补签），只筛显示不改统计（`本月已签`、`剩余补签` 恒为整月真值，另附「筛选命中 N 天」），被筛掉的格子留小圆点占位保持网格对齐，≤767px 转单列。**`2.6.3` 右栏补齐三段**：上一版合并后右栏只剩档位一块（约 225px）却占着约 480px 高，上下各空约 128px；现在 `.checkin-cal-side` 是连续侧栏，三段依次为 ① 当前档位（大号数字 + 到下一档的进度条，进度由 `checkinTierProgress()` 纯函数算，基准点是「已达成档位的最大天数」—— 用 `currentTier` 会让 streak=0 时算成满条）② 连签里程碑（三档阶梯，已达成/当前用边框与底色区分，不填实色）③ 本月账本（已签天数 / 最长连签 / 剩余补签，全部取自 `calendar.days` 与 `replenish_left`，不额外请求）+ 可点的规则行（展开 `<details ref="rulesRef">` 并 `scrollIntoView`）；右栏宽度固定 `space-unit * 40`（320px）而非 `1fr`。**`3.0.0` 重构为「签到日历」**：格子改用 `cells`（`utils/checkinCalendar.js` 的 `buildCalendarCells()` 产出 `{type:'blank'|'day'}`，前导占位与日期格共用 `.checkin-cell`，所以 `.checkin-blank` 必须显式 `border-color/background: transparent`），每格两行 —— 上行日期 + `.checkin-cell-badge`（`resolveDayBadge()` 的休/班），下行 `.checkin-cell-sub`（`resolveDaySubLabel()` 的优先级：`holidayName` → `festival` → `solarTerm` → `lunar`，≤767px 隐藏）；副数据来自服务端 `GET /pointsApi/getCheckinCalendar` 新增的 `lunar/lunarMonth/lunarDay/leap/dayType/holidayName/festival/solarTerm`（服务端 `utils/calendarAux.js`，节日走 `MAJOR_FESTIVALS` 16 项白名单）。**点格子只选中不写库**（`selectDay()`），写操作统一在右栏 `.checkin-side-detail` 的主按钮（`actOnSelected()`）—— 加副数据后一格有两个可点语义，直接补签容易误触；右栏因此四段：选中日详情 / 档位进度 / 连签里程碑 / 本月账本。月切换 `‹ / 回到今天 / ›`（`shiftMonth()` + `pointsStore.fetchCalendar({ month })`，**`3.1.0` 起「下一个月」不再禁用**：可以往后翻到任意未来月份，副标题加「· 未来月份，仅预览」，未来格子走 `is-future`、右栏只显示「还没到这一天」；翻月按钮用 `pointsStore.calendarLoading` 锁住防连点；「是不是本月」用 `calendar.today` 截出的 `todayMonthKey` 判断，不能用 `calendar.month` —— 服务端会把请求月份原样回传），签到成功后清掉 `currentMonth`/`selectedDate` 回到当月。漏签但补不了时只给文案「漏签，但补签次数或积分不足」（`resolveDayStatus()` 的 `options.canReplenish` 与格子虚线同口径），不给按钮。**`3.2.0` 骨架屏与翻月节流**：三处 `v-if="!calendar"` 骨架（hero 三条 `.checkin-skeleton-line` + 按钮占位 / 月历区 `role="status"` + 真星期表头 + 42 个 `.checkin-skeleton-cell` / 右栏三个 `.checkin-side-block`），避免首屏先闪「0 天连续签到」再跳成真实值；翻月加 260ms 同步闸门（`MONTH_NAV_THROTTLE` + `monthNavAllowed()`，`goMonth`/`goToday` 改状态前先判），两个翻页按钮同时按 `pointsStore.calendarLoading` 禁用；`points` store 按月缓存 15 秒（`CALENDAR_CACHE_TTL`）并提供 `prefetchCalendar()`（只写缓存不动画面）与 `invalidateCalendarCache()`，首屏后静默预取相邻两月；**没有 `days` 数组的半截响应不算加载成功**（`this.calendar` 保持 `null`，否则骨架屏退场、四栏全渲染成 0 与空网格）；`doReplenish` 只清缓存不再自己重拉（重拉交给页面，它知道用户翻到哪个月）；翻月期间 `.checkin-cal-main.is-loading` 把旧月历压暗 45% 占位，避免整块消失跳版；右栏「本月账本」三列数字居中 |
| `Coupons.vue` | 我的优惠券：三态页签（**角标来自服务端的 `counts`，前端不自己数**）+ 券列表，带门槛与有效期提醒 |
| `Invite.vue` | 邀请中心（`/invite`，**1.6.0 M8 新增**）：邀请码与邀请链接（都可一键复制，走共享的 `utils/clipboard.js`）、三态计数（已注册 / 已完成首单 / 已失效）、奖励口径（好友完成首单后双方各得多少）、进度条（满 N 人额外奖励，**每账号只发一次**）、邀请榜、邀请记录（分页）。四条纪律写在文件头：码与链接一律用服务端返回值、奖励数字不自己算、`invitee_label` 已在库内脱敏、**发奖时机是「首单」而不是「注册」**（所以 `registered` 状态显示「待完成首单」）。**2.3.0 修布局**：`.invite-code-card` 从单列 flex 改成两栏 grid —— `.ui-card` 自带 `flex-direction: column`，旧代码只覆盖 `display` 没改方向，链接块的 `flex: 1 1 30×space-unit` 被当成**高度**基准，1440 下卡高 435px、按钮下方约 150px 死白（现 198px） |
| `Mail.vue` | 消息中心：三个页签（通知 / 通知偏好 / 邮件记录）+ 顶栏下拉入口的未读角标。通知页每条可单条或全部标为已读，**未读圆点只看服务端的 `is_read`**；偏好页六个开关直接对应 `notification_preferences` 的六列，改动只提交差异项（`master` 总开关的后果写在界面上，不藏在注释里）；邮件记录页是自查用的投递台账（状态、重试次数、时间），**不含正文**。游客能看到的是登录引导而不是空列表 |
| `Support.vue` | 客服中心：两个页签（提交反馈 / 我的会话），**游客与注册用户共用同一个页面**。提交成功后第一件事是把**回执号**摆到最显眼处（游客丢了登录态就只剩邮件里的回执号），因此有复制、深链 `/support?thread=FB…`、「再提一条」三个出口；「我的会话」内部再分列表与详情（状态、分类、联系邮箱、消息记录 + 追问）；会话对外**只有回执号**，404 一律说「没找到」而不区分「不存在」与「不是你的」（防枚举）。长度上限 `maxlength`、邮箱预填与「必填」提示都按身份分叉，频次上限（24 小时 5 次）写在表单下方。两处文本域（详细描述、追问）都用 `.support-textarea`：**高度固定 144px、圆角固定为卡片档** —— `--radius-input` 是给单行输入框用的令牌（液态玻璃主题下是 9999px 全胶囊），文本域一长高，四角就变成夸张的尖胶囊，高度越大越明显 |
| `Favorites.vue` | 胶囊页签（商品 / 工具）+ 卡片网格，被删除的收藏保留一行并给出清理入口 |
| `Orders.vue` | 状态页签 + 订单卡片列表（缩略图、金额、取消/完成/详情）+ 分页 |
| `OrderDetail.vue` | 订单号标题带 + 明细面板（**有优惠时展示金额明细**：商品原价 / 会员价优惠 / 优惠券抵扣 / 积分抵扣（N 积分）/ 实付，复用结算页的 `settlementRows()`；没有优惠时只留一行「订单金额」）+ 联系备注 + 状态时间线 + 动作行 |
| `Legal.vue` | 左目录吸顶 + 右正文；三份文档共用一个组件，由 `meta.legalKey` 选内容 |
| `AppleId.vue` | 工具页壳（`ToolPageShell` + `AppleIdRiskGate` + `AppleIdSection`，`back-inline` 把「返回工具页」收进页头右侧）。**4.30.0 起风险门禁包住整页**：确认前目录不挂载、请求不发出；`4.29.0` 起页面本身不再报数。**2.3.0 起外壳只有一个 slot**：原先右侧的两段 `.ui-card.tool-aside-card`（使用说明 / 注意事项）删除，说明统一收进目录（4.30.0 改为教程视图 / 抽屉） |
| `2FA.vue` | 纯前端 TOTP 生成器：Base32 解码 → WebCrypto HMAC-SHA1 → 动态截断，30 秒倒计时并自动复制。页头与结果区已并入工具页壳（空态 / 加载 / 成功 / 失败四态由 `ToolResultPane` 渲染），**TOTP 逻辑与密钥处理未动** |
| `About.vue` | 静态内容：愿景、核心价值、联系方式 |
| `NotFound.vue` | 404 页 + 站内推荐链接 |

---

## 5. 状态管理

所有 store 都定义在 `src/stores/`，遵循 `state` / `actions` 的对象式写法。

### `user.js` — `useUserStore`

| 成员 | 说明 |
| --- | --- |
| `isLoggedIn` | 是否已登录（`user_type === 'registered'`；游客也有 token，但不算登录） |
| `isGuest` / `userId` | 是否游客 / 当前用户 id |
| **`hasIdentity`**（顶栏的本地 computed，非 store 成员） | **是否有身份（游客也算）**，取 `Boolean(userId)`。顶栏据此二选一：有身份 → 头像 + 用户面板；无身份 → 「登录 / 注册」按钮。它与 `isLoggedIn` 是**两个不同的问题**，混用会让游客既看不到自己的头像、也找不到退出入口（这正是改造前的状态） |
| `userInfo` | 当前用户信息（来自 `GET /userApi/getUserInfo`） |
| `loginModalOpen` | 登录/注册弹窗开关。**放 store 是因为拉起登录的入口不止顶栏一个** —— 下单、加购、收藏、路由守卫都要能拉起它；弹窗本体因此在 `App.vue` |
| `init()` | 身份初始化：本地有双 token 就拉用户信息，否则调 `POST /user/visitorLogin`。并发调用共享同一个 Promise |
| `getUserInfo()` | 拉取并合并到 `userInfo` |
| `login(payload)` / `register(payload)` | 账号登录 / 注册，返回 `{ success, message }`。`payload.rememberMe` 是纯客户端偏好，会被解构掉、不发给服务端 |
| `updateProfile(patch)` | 修改昵称/头像/性别/生日，成功后把回读结果并入 `userInfo` |
| `uploadAvatar(image)` | 上传头像（data URL），成功后把服务端回写的相对路径并入 `userInfo` |
| `avatarUrl` (getter) | **可直接放进 `<img src>`** 的头像地址。`avatar_url` 可能是外部 URL，也可能是后端托管的 `/uploads/...` 相对路径 —— 后者经 `resolveAssetUrl` 补上 API 基地址（否则生产环境会打到 web 域名上 404） |
| `openLoginModal(reason)` / `closeLoginModal()` | 打开（可带一句提示）/ 关闭登录弹窗 |
| `logout()` | 清空凭据与身份，进入**无身份**状态（顶栏显示登录按钮）。**刻意不再重新以游客身份初始化** —— 那会立刻拿到一个新游客，用户点「退出」后看到的还是一张头像，永远等不到登录按钮。两个必须留意的点：`initialized` 保持 `true`（置回 `false` 会让路由守卫在下一次导航时重新 init 出游客），`initPromise` 清空（让「退出后主动登录」能再初始化） |

> **退出之后会怎样**：进入无身份状态后，公开页面（首页 / 分类 / 热门 / 关于 / 法务）照常可用；
> 需要身份的两处会给出登录引导而不是报错 —— 工具页与共享 Apple ID 页的列表都来自 JWT 保护的
> `/toolApi/*`，无身份时不发请求，直接显示「登录后即可查看」。
>
> **刷新页面会重新分配一个游客身份**：游客是这个应用对「没有任何 token 的访客」的默认处理
> （否则 `/toolApi` 这类只读接口无法工作）。也就是说「退出游客」在**当前这次页面会话内**有效，
> 刷新会回到默认的游客态。要让它跨刷新保留，需要额外持久化一个「已主动退出」标记，
> 那会牺牲新访客的开箱体验，因此没有做。

### `shop.js` — `useShopStore`

| 成员 | 说明 |
| --- | --- |
| `shopClass` | 商品分类树 |
| `shopInfo` | 商品列表（`getProducts` 默认拉 `limit: 100`） |
| `searchKeyword` | 商品搜索关键词（顶栏搜索图标展开后写入） |
| `filteredProducts` | **getter**：按 `searchKeyword` 过滤后的商品列表。匹配规则只此一处 |
| `pagination` | 分页信息 |
| `setSearchKeyword(kw)` | 写入搜索关键词（空串表示不过滤） |
| `getCategories()` | 以 `{ tree: true }` 调 `/class/getCategories` |
| `getProducts(extra)` | 以 `{ in_stock: 'all', limit: 100 }` 调 `/shop/getProducts` |
| `init()` | 并行调用上面两个，并在 `finally` 里收尾 `loading` |

> **搜索为什么仍在客户端**：`filteredProducts` 是搜索栏与商品网格共用的唯一匹配规则，
> 改成服务端搜索意味着两处都要变成异步、且要各自处理 loading 与竞态。
> 折中做法是把 `limit` 提到服务端上限（100），超过 100 件商品时首页只展示前 100 条，
> 完整目录走分类详情页（那里按 `category_id` 过滤）。

### `cart.js` — `useCartStore`

| 成员 | 说明 |
| --- | --- |
| `items` / `totalQuantity` / `totalAmount` | 购物车行与汇总（**全部来自服务端**） |
| `availableCount` / `unavailableCount` / `hasUnavailable` | 可下单与不可下单的计数 |
| `availableItems` / `count` / `isEmpty` | 结算用、角标用、空态用的派生值 |
| `fetch({silent})` | 拉购物车。`silent` 时不进入 loading（首屏角标刷新用） |
| `add(productId, quantity)` / `updateQuantity(id, q)` / `remove(id)` / `clear()` | 四个写操作 |
| `reset()` | 清空本地状态（切换账号时调用） |

三条刻意的约定：

1. **不做本地乐观更新**。每个写接口都返回整份购物车，store 直接把响应覆盖到 state ——
   前端再算一遍金额就等于有两套逻辑，迟早对不上。
2. **需要登录账号**。游客请求会拿到 403 `REGISTERED_ACCOUNT_REQUIRED`，
   action 把它翻译成 `{ needLogin: true }` 交给调用方弹登录弹窗，
   而不是把 403 当普通错误弹一个「操作失败」。
3. **action 不抛异常**，统一返回 `{ success, message, needLogin }`。

### `favorite.js` — `useFavoriteStore`

| 成员 | 说明 |
| --- | --- |
| `productIds` / `toolIds` | 已收藏的 id（渲染星标用） |
| `productItems` / `toolItems` | 收藏详情（「我的收藏」页用，服务端已补齐 `target`） |
| `isProductFavorited(id)` / `isToolFavorited(id)` | 判断（id 兼容数字与字符串） |
| `load(force)` | 从**正确的来源**加载；用 `loadedForUserId` 记住这份数据属于谁 |
| `toggle(type, id)` / `toggleProduct(id)` / `toggleTool(id)` | 收藏 / 取消收藏 |
| `reset()` | 清空（切换账号时调用） |

**为什么工具收藏有两套存储**：改造前工具收藏**只有** localStorage（游客也能用），
商品收藏则完全不存在。现在登录用户的收藏统一放到服务端（跨设备一致、换浏览器不丢），
但**保留游客态的 localStorage 兜底**（沿用原 key `SSTC_TOOL_FAVORITES`，老数据不丢）——
直接砍掉会让游客点星星时突然被要求登录，那是功能退化而不是完善。
游客收藏**商品**时返回 `{ needLogin: true }`。

`loadedForUserId` 用 `user:<id>` / `guest` 作为键：同一用户重复进页面直接返回，
切换账号时自动重载 —— 否则会把上一个账号的收藏显示给新账号。

### `tool.js` — `useToolStore`

| 成员 | 说明 |
| --- | --- |
| `toolData` | 工具数据。`fetchTools()` 会把接口返回的 `data` 与 `classifyToolsByClass()` 的结果合并进去，因此实际含 `tools` / `pagination` / `filters` / `classified` / `classes` |
| `toolMeta` | 接口 `meta`（仅写入，未被读取） |
| `activeCategory` | 当前选中分类，默认 `'all'`。除了真实 class（`dev`/`video`…）与 `all`，还接受两个**伪分类** `__card__`（需要卡密激活）与 `__free__`（免费工具）—— 见 `pages/Tool.vue` 的说明 |
| `appleIds` | 共享 Apple ID 数据，实际是 `{ nanoCloud, fangQiangNan, wwkj }` 对象（`4.32.0` 起第三条线路；`wwkj` 缺失时按空线路处理，老后端也能跑） |
| `validToolIds` | 当前用户**有效**的工具授权 id 数组。`null` = 不知道（未登录 / 查询失败），`[]` = 确定没有授权。两者对界面含义不同，不要合并 |
| `fetchTools()` / `fetchAppleIds()` / `setActiveCategory()` / `init()` | 见 server README 的 `/toolApi` 接口说明 |
| `fetchEntitlements()` | 拉 `/kamiApi/myEntitlements`。**失败时保留 `null`**：若写成 `[]`，一个已付费但查询失败的用户会被引导回激活页 |
| `clearEntitlements()` | 退出登录时清空，避免同一标签页换账号后沿用上一个人的授权 |

### 工具页的「使用方式」两个分类

工具页左轨分两组，是**两根独立的轴**：

| 组 | 回答的问题 | 取值 |
| --- | --- | --- |
| 使用方式 | **要不要卡密** | `__card__`（需要卡密激活）/ `__free__`（免费工具） |
| 分类 | 工具的**主题** | `all` / `dev` / `image` / `video` / `outher` |

两根轴不叠加：轨本身是单选的（同一个 `activeCategory`），
所以不会出现「视频 + 免费」这种组合态，也**不需要第二套筛选状态**。
实现上关键是分类过滤必须写成 `else if` —— 写成独立 `if` 的话，
选「需要卡密」时还会再按 `class` 过滤一遍，得到空列表。

需要卡密的工具由后端 `tools.requires_card` 标记（不是前端写死 id）。
卡片按三态呈现：

| 状态 | 标注 | 按钮 |
| --- | --- | --- |
| 不需要卡密 | 无 | 打开工具 |
| 需要卡密、未激活 | 「需卡密激活」+ 一句提醒 | **立即激活** → `/user/kami?tool_id=<id>` |
| 需要卡密、已激活 | 「已激活」 | 打开工具 |

**已激活**的判定要同时满足三件事，缺一不可（`pages/Tool.vue` 的 `hasEntitlement`）：

1. `tool.requires_card` 为真 —— 免费工具不存在「激活」，永远算可用
2. 有身份（`userStore.userId`）—— 退出登录后不能沿用上一个账号留下的授权
3. 授权**已查到** —— 查询失败时按未激活呈现。此时按钮指向激活页，
   用户点进去能自助解决；反过来若把失败当成「已激活」，用户会看到一个点不动的按钮

第 3 条是 `stores/tool.js` 里 `validToolIds` 用 `null`（不知道）而不是 `[]`（确定没有）
的原因 —— 两者对界面含义不同。换账号时由 `pages/Tool.vue` 的 `watch(userStore.userId)`
重取（清除或重新拉取），因此不需要在 logout 里反向调用 tool store。

### 早期五个工具页：从骨架到真实能力

数据库 `tools` 表里每一条工具的 `tool_path` 都必须有一个能打开的页面 ——
最早只有两个（`/image/compressor`、`/dev/json-formatter`），在「工具分享」点「打开工具」会 404。
现在五个路径全部落地，并统一走 `ToolPageShell` + `ToolResultPane` 的骨架：
**页头 → 输入区 → 操作区 → 结果区（空/加载/成功/失败四态）→ 辅助信息（侧栏说明）**。

| 工具（`tool_path`） | 路由 / 页面 | 状态 | 现在真在哪 |
| --- | --- | --- | --- |
| 视频工具 `/video/downloader` | `pages/VideoTool.vue` | **真实可用（本地文件）** | 时长/分辨率/体积/估算码率/容器/MIME + 首帧导出 PNG。在线直链解析、转码、提取音轨都不做，页面写明理由 |
| 图片压缩工具 `/image/compressor` | `pages/ImageCompressor.vue` | **真实可用** | 按目标体积二分搜索质量参数（0.30–0.95，最多 8 次真实编码），显示编码后的实际字节数；未命中 ±10% 容差时如实说明 |
| JSON 格式化工具 `/dev/json-formatter` | `pages/JsonFormatter.vue` | **真实可用** | `JSON.parse` + `JSON.stringify`，缩进/单行、报错定位、字符数与行数、一键复制 |
| 2FA 密钥验证 `/other/2fa` | `pages/2FA.vue` | **真实可用** | TOTP 逻辑本来就是真的（`utils/totp.js` 对齐 RFC 6238），本期只换页头与结果区外观 |
| 共享 Apple ID `/other/appleId` | `pages/AppleId.vue` | **真实可用（4.33.0 起卡密制）** | 数据来自 `toolApi/getAppleIds`，无权益时服务端返回 403、页面换成激活面板；4.29.0 整页重做（页头、目录、卡片、四态、多端） |

新工具页的接入方式：在 `src/constants/content.js` 的 `TOOL_PAGES` 里加一条（键就是数据库里的 `tool_path`），
写一个用 `ToolPageShell` 包住的页面组件，在 `src/router/index.js` 里加一条懒加载路由即可 ——
`vercel.json` 是 SPA 的 catch-all rewrite，**不需要改部署配置**。

### 搜索：命令面板 + 独立结果页，关键词只在组件内

| 动作 | 发生什么 |
| --- | --- |
| 打字 | 只更新 `GlobalSearch.vue` 内的一个局部 `query` ref，**不影响任何列表** |
| `Ctrl / Cmd + K` 或点顶栏图标 | 打开命令面板：页面结果本地匹配，商品 / 工具走接口各取前 5 条 |
| `Enter` / 点击结果 | 商品进详情页、工具直接打开、页面直接跳转；「查看全部」跳 `/search?q=<关键词>` |

**顶栏不再内嵌输入框**：旧的展开式 `SearchBar` 一次只能搜商品，还要挤占 Logo 与图标的位置；
现在顶栏只有一枚放大镜，桌面与移动端走同一个对话面板（移动端为全屏）。

**手机端只做「输入 → 结果」，出口不止一个 ×。** 4.11.0 起 ≤767px 是一张从顶边拉下的抽屉：
40×5 抓握条 + 输入行 + 右侧「取消」，`max-height: min(82dvh, 720px)`、下缘圆角，
背后的页面仍可点（点遮罩即关）。三个出口：**下拉收起**（位移 >72px 或速度 >0.6px/ms）、
**「取消」文字按钮**、**Esc**；输入后另有圆形清空键。空输入时给**最近搜索** chip
（`localStorage['sstc.search.recent']`，上限 6 条，去重前置，点开结果才记录，可一键清除；
隐私模式写入失败退化为会话内）。**4.12.0 起顶栏不再让位**：抽屉自己在顶部压一段
0→74px 实底、96px 渐隐的不透明帽，顶栏的图标不会从 84% 的表面里透出来，关抽屉时也不会再有
背景「突然出现」的淡入（旧做法是 `html.gs-open` 把顶栏 `opacity` 归零）。

**为什么改掉全屏面板**：4.10.x 的手机面板铺满 `100dvh`，遮罩被自己盖住，
于是「怎么退出去」只剩右上角一个 ×——用户的原话是「目前只能通过点击 × 取消搜索」。
把面板收回成顶部抽屉后，遮罩、手势、按钮三条路同时存在，× 不再是唯一答案（桌面仍保留 ×）。

**关键词刻意不进 store。** 它一度双向绑定到 `shopStore.searchKeyword`，
而首页/热卖榜的商品栅格会按那个字段持续过滤 —— 于是
「搜索之后点首页，下面的商品列表还是搜索后的结果」（用户报的 bug）。
根因不是「忘了清空」，而是把**瞬态的输入框内容放进了全局状态**：
只要它还在 store 里，任何读它的列表就会一直受它影响。

现在 `shop.js` 里那个字段、写入它的 action、以及按它过滤的 `filteredProducts`
getter **一并删除**（`HotProductsSection` 改读 `shopInfo`，`Hot.vue` 的计数同理），
这样也不存在「重新接回 store」的机会。同类守卫见
`test/searchAndHotTools.test.js` 的「搜索关键词不得进 store」。

**为什么搜索要有独立页面**：工具的数据在另一个接口、另一个 store 里，
**客户端过滤拿不到**，需要一个把两边结果放在一起的地方。
两个接口**都已支持 `keyword`**（商品搜 `main_title`、工具搜 `tool_name`），
因此结果页是服务端搜索，不需要新增后端接口，也不必把两份全量数据拉到前端。

> ⚠ `/toolApi/getTools` 是 **JWT 保护**的（实测无 token 返回 401）。
> 访客由 `App.vue` 的 init 自动创建，所以正常访问一定有身份；
> 只有「刚退出登录 / 退出游客」例外。**任何调用工具接口的地方都必须先判断身份** ——
> 否则用户看到的是「工具加载失败：token已失效或已过期」，像是页面坏了。
> `Tool.vue`、`SearchResults.vue`、`HotToolsSection.vue` 三处都做了这个判断。

### 组件类名不得跨组件复用 scoped 样式

`.section-inner`（区块内容容器：限宽 + 居中 + 两侧内边距）原先只在
`CategoriesSection` 与 `HotProductsSection` 的 `<style scoped>` 里各写一份。
**scoped 样式只作用于本组件** —— 新的 `HotToolsSection` 复用这个类名时拿到的是
**零样式**：不限宽、不居中、没有内边距，整块内容横向铺满视口，与上方区块对不齐。
这就是用户报的「热门工具排版 bug」。

现已收进 `global.css` 第 13 节（组件的 scoped 副本已删除；
移动端 `@media` 覆写仍留在各组件内，那是本项目的约定）。

> 这个坑的特征是「**看起来有定义**」（grep 类名能搜到）却不生效，且不报错 ——
> 只能靠真机看。同一个坑在 `VideoTool.vue` 上又踩了一次（借用了 `Tool.vue` 的
> `.workspace-*`），现已改用全局的 `.page-shell-*`。
> `test/componentClasses.test.js` 机械地把这一类挡在提交前：
> 模板里用到的类名若**只存在于别的组件**的 scoped 样式里，即判失败
> （「谁都没定义」的纯语义类名不算错，本项目有不少）。
>
> 同一个文件里还有两条更严的守卫（2026-10-12 补）：
> ① 设计系统前缀 `u-` / `ui-` 的类名**必须**在共享样式或本组件样式里有定义
> —— 这个前缀只可能来自设计系统，写出一个不存在的名字几乎一定是拼错；
> ② `STATUS_VARIANT` 映射出的每个 `u-tag--*` 变体必须有 CSS 定义。
> 两条都来自真实缺陷：`.u-card` 与 `.u-btn` 曾在 5 个会员 / 积分页面里
> **从未有过定义**（卡片与按钮整套外观静默失效，页面看着“就是对不齐”），
> `.u-tag--muted` 在标签族里也不存在（「已禁用」状态退化成中性标签）。
> 详见 `docs/changes/2026-10-12-会员积分页面卡片按钮类名修复.md`。

### 热门工具

`HotToolsSection` 与 `HotProductsSection` **并列**而不是合并：取数来源、排序字段、
卡片组件都不同（商品按销量/浏览量，工具按 `collection_count`，卡片是 `ToolCard`）。
硬塞进一个组件只会得到一堆 `isTool` 分支。

- 排序用后端已有的 `sort_by=collection_count`，**不在前端重排**
- **游客也看得见（4.35.0）**：有身份走 `GET /toolApi/getTools`（按当前身份算权益与收藏），
  没身份或个性化接口失败时降到 `GET /toolApi/public/tools`（无鉴权、按匿名视角脱敏，
  付费工具 `tool_path`/`tool_slug` 为空、只带 `locked`/`gate`）。两级都失败才整块不渲染 ——
  工具是公开内容，不该因为「游客登录还没返回」或「token 过期」就在首页消失
- **取不到工具就整块不渲染**：它是补充推荐，缺了不该留个空壳区块
- 取数失败**静默**（不弹 toast）：首页不该为一块补充内容弹错误；收藏失败才提示（那是用户主动操作）
- 榜单变体也**保留自己的区块头** —— 榜单页的页头（「热卖榜 / 按销量与浏览量排序的精选商品」+「N 件在榜」）讲的只是商品，第二个栅格没有标题的话用户会以为那还是商品
- 榜单变体**不加「上榜名次」角标**（商品榜有，工具榜没有）。两个原因：
  工具卡媒体区的左上角已被「新」标记占用（今天没有 `is_new` 的工具所以看不出来，
  一旦有就会重叠），右上角是收藏按钮（还带一个向外凸出的计数徽标）；
  而商品榜的名次在右上角，工具放到左上角就和商品榜**镜像**了，同一页两处位置不一致。
  何况名次对工具本就冗余：列表已按收藏数降序、每张卡自己也显示着收藏数。
  将来若确实要名次，正确做法是像 `ProductCard` 那样给 `ToolCard` 加 `rank` prop，
  由卡片内部挑一个不冲突的位置渲染

### `theme.js` — `useThemeStore`

明暗主题的运行时状态。**这里不写任何设计数值**（取值在 EC 令牌层，见 §9.3）；
它只负责「记住用户选的三档、把属性写到 `<html>` 上」。

| 成员 | 说明 |
| --- | --- |
| `mode` | 三档之一：`light` / `dark` / `auto`（顺序即 EC theme-switch 的按钮顺序） |
| `THEME_MODES` / `THEME_STORAGE_KEY` | 三档常量与存储键 `ec-theme`（`SSTC_THEME_PREF` 是旧五套风格的遗留键，初始化时清掉） |
| `apply()` | 只写三个属性：`<html data-theme>`（解析后的 `light`/`dark`）、`data-theme-mode`（用户选择）、`style.colorScheme` |
| `applyWithTransition()` | 换肤的两条互斥路径：支持 `document.startViewTransition` 时整页交叉淡出（渐变/阴影/描边一起过渡）；否则挂 `is-theme-switching` 260ms 让 7 个颜色属性过渡 240ms |
| `setMode(mode)` | 定 mode → 换肤 → `writeMode()` 落盘；连点先 `clearTimeout` 复位 |
| `init()` | 从 `localStorage` 恢复并应用；由 `main.js` 在 mount 前调用 |
| `watchSystem()` | 跟随系统时监听 `prefers-color-scheme`，同样走 `applyWithTransition()` |

> 为什么写属性而不是行内样式：EC 的暗色是 `tokens/theme-dark.css` 用 `[data-theme="dark"]`
> 覆写同一批令牌，行内自定义属性会**盖掉**这层覆写（旧实现逐条写几百个行内令牌，
> 正是它无法适配 EC 的原因）。`apply()` 用能力检测（`style.setProperty` 是否存在）
> 而不是 `typeof document` 来兼容 SSR 与测试桩。

### `kami.js` — `useKamiStore`

| 成员 | 说明 |
| --- | --- |
| `userKamis` | 当前用户的卡密列表 |
| `pagination` | 分页信息 |
| `filters` | `status` / `card_type` / `tool_id`（仅声明，未被读写） |
| `fetchUserKamis(userId, opts)` | 调 `GET /kamiApi/getUserCards/:user_id`，写入列表与分页 |

> `KamiSection.vue` 通过 `kamiStore.fetchUserKamis` 取数并就地读 `pagination`。

---

### `member.js` — `useMemberStore`

| 成员 | 说明 |
| --- | --- |
| `overview` | `/memberApi/getOverview` 的整份响应（等级、有效期、成长值、**8 项权益解锁态与逐档数值**、待办） |
| `plans` / `levels` | 套餐列表与等级阶梯表（8 档）。两者同一次 `getPlans` 响应下发；`MemberPlans.vue`、`MemberBenefits.vue` 的 8×8 矩阵与成长值页的 `MemberLevelLadder` 都取 `levels`，**新六列（券包 / 抵扣上限 / 免卡密额度 / 生日 / 客服档 / 身份档）也在里面** |
| `paymentNotice` / `refundNotice` | **服务端下发的文案**，前端不自己编：`payment_notice` 按「是否配置支付通道」在「在线支付 / 线下结算」两句之间切换，`pay_enabled` 决定是否渲染支付面板 |
| `growth` / `growthSummary` / `growthRules` / `growthPage` / `growthTotal` / `growthTotalPages` / `loadingGrowth` | 成长值页（`/member/growth`）的全部状态，来源是 `getGrowthHistory` 一条响应（`list` / `summary` / `rules` / `thresholds` + 分页元数据） |
| `isMember` / `level` / `levelName` / `points` / `benefits` / `todos` | 派生 getter |
| `growthTotalValue` / `growthHasPrev` / `growthHasNext` | 成长值派生 getter（分页控件与「还能翻页吗」的判断） |
| `hasLevels` | `Array.isArray(levels) && levels.length > 0`。**`levels` 的初值是 `null` 而不是 `[]`**，页面里写 `memberStore.levels.length` 会在首屏抛 `TypeError` 并打断 `onMounted` 的后续请求 —— lint / build / SSR 渲染都看不见（SSR 不跑 `onMounted`），所以统一走这个 getter，由 `test/stores.member.test.js` 钉住 |
| `hasExpiringTodo` | 是否存在「会员即将到期」待办（按 `type` 在 `todos` 里找） |
| `benefitsPage` / `loadingBenefits` | **权益公开页（§4.4 `getBenefits`）的整份数据**：`{benefits, levels, faq}`。文案与服务端下发的 `level_names` 都来自这里；取不到时页面逐字段回落到前端常量（同一份说明书，不该因为一次网络抖动变成空白页） |
| `hasBenefitsPage` / `matrixLevels` | 「有没有服务端说明书」与「矩阵用哪份档位表」—— `matrixLevels` **优先 `benefitsPage.levels`，空则退回 `plans` 的 `levels`**，两者都没有给 `[]` |
| `fetchOverview({silent})` / `fetchPlans({silent})` / `fetchGrowthHistory({page, silent})` / `fetchBenefits({silent})` / `reset()` | `silent` 用于「已有数据时静默刷新」，失败不弹错、不清空；`reset()` 也清成长值（`App.vue` 登出时统一调），**但保留 `benefitsPage`** —— 权益公开说明书与登录身份无关 |

两条纪律写在文件头：**不做本地乐观更新**（会员状态只能由服务端确认），
以及「**不适用以键不存在表达**」—— 非会员的响应里没有 `points` / `coupons` /
`days_left`，判断必须用 `!== undefined`，写 `=== 0` 会把「不适用」当成「零」。
401 不算错误（未登录时 `error` 置空、数据置 `null`）。

### `points.js` — `usePointsStore`

| 成员 | 说明 |
| --- | --- |
| `account` / `calendar` | 积分账户与签到日历（两个独立接口，各自有加载态） |
| `history` / `page` / `limit` / `total` / `totalPages` / `historyType` | 明细列表与筛选分页 |
| `summary` | 明细的「累计获得 / 累计消耗」 |
| `points` / `pointsValue` / `multiplier` / `isMember` / `expireSoon` | 派生 getter（`pointsValue` 是折抵金额，不是积分） |
| `todayChecked` / `streak` | 签到派生状态，`streak` 供「连续签到 N 天」 |
| `hasPrev` / `hasNext` | 分页按钮可用性（只有一页时不渲染控件） |
| `mallItems` / `mallLoaded` / `loadingMall` / `redeemingId` | **积分商城清单（1.5.0 M3）**：`stock` 只认服务端（`null` = 不限量、`0` = 已兑完），端上不做本地扣减 |
| `hasMallItems` / `fetchMall({silent})` / `redeemItem(itemId)` | 商城派生与动作；`redeemItem` 成功后**用服务端返回的 `data.item` 覆盖那一行**（券是共享库存，本地 `-1` 会说谎），失败把错误抛给页面弹提示 |
| `applyBalance(source)` | **共用**：把响应里的 `points` / `points_value` 写回账户快照（签到与兑换都走它，避免两处各写一遍） |
| `fetchAccount` / `fetchHistory({page})` / `setHistoryType` / `fetchCalendar({month})` / `doCheckin` / `reset` | 动作 |

**改筛选要把页码拉回第 1 页**（`setHistoryType` 已处理）：否则在第 3 页换类型
会落到一个不存在的页码上。

### `checkout.js` — `useCheckoutStore`

购物车结算面板（`Cart.vue`）的「券 + 积分」状态。**券与积分都不在端上算钱**：
服务端的 `sstc.preview_order_amount()` 同时服务 `POST /couponApi/previewUse` 与
`POST /orderApi/createOrder`，所以试算多少、下单就扣多少。

| 成员 | 说明 |
| --- | --- |
| `coupons` / `loadingCoupons` / `couponError` | `/couponApi/getAvailable` 的可用券列表（含 `selectable` 与不可用 `reason`） |
| `couponCode` / `usePoints` | 用户当前的选择（**只是意图**，金额由服务端决定） |
| `quote` / `quoting` / `quoteError` / `couponNotice` | 试算结果与状态；`couponNotice` 是「已取消使用该券：…」这类需要解释的提示 |
| `hasQuote` / `hasCoupons` / `selectableCoupons` / `effectivePoints` / `warnings` | 派生 getter。**`effectivePoints` 是 `quote.points_used ?? usePoints`，提交时必须用它**（服务端会把积分下调到上限） |
| `fetchCoupons({amount, productIds})` / `setCoupon(code)` / `setPoints(n)` / `refreshQuote({items})` / `reset()` | 动作 |

两条纪律：**商品为空不发试算请求**（注定 400）；**券被服务端拒绝时自动清空选择**并留一句说明
（`COUPON_NOT_AVAILABLE` / `COUPON_THRESHOLD`），否则用户会一直撞同一个 409。

### `task.js` — `useTaskStore`

任务中心（`/points?tab=tasks`，1.5.0 M5 的两条端点）。

| 成员 | 说明 |
| --- | --- |
| `tasks` / `claimablePoints` / `loaded` / `loading` / `claimingId` / `error` | 清单与加载态。进度由服务端现算，端上不缓存、不自增 |
| `hasTasks` / `claimableCount` | 派生 getter；可领合计**只用服务端的 `claimable_points`**，不在端上求和 |
| `fetchTasks({silent})` / `claimTask(taskId)` / `reset()` | 动作。`claimTask` 成功后**重新拉一次清单**（进度、可领数、按钮四态都要跟着变），失败不吞、抛给页面提示 |

### `invite.js` — `useInviteStore`

邀请中心（`/invite`，1.6.0 M8 的两条 P2 端点）。

| 成员 | 说明 |
| --- | --- |
| `summary` / `loadingSummary` | `GET /inviteApi/getSummary`：邀请码、链接、三态计数、奖励口径、进度、榜单 |
| `records` / `page` / `limit` / `total` / `totalPages` / `loadingRecords` | `GET /inviteApi/getRecords`：分页记录（`invitee_label` 服务端已脱敏） |
| `hasSummary` / `inviteCode` / `inviteLink` / `counts` / `reward` / `progress` / `ranking` / `progressPercent` / `hasRecords` / `hasPrev` / `hasNext` | 派生 getter |
| `fetchSummary({silent})` / `fetchRecords({page})` / `reset()` | 动作 |

三条纪律：**邀请码与链接一律用服务端返回值**（码由 `uuid` 现算、链接由服务端按基址拼，
前端补域名一定会与邮件里的链接分叉）；**奖励数字不自己算**（500 / 200 / 满 3 人 +500 定义在库内常量函数里）；
**发奖时机是「好友完成首单」而不是注册**，所以 `registered` 状态显示「待完成首单」。

### `hero.js` — `useHeroStore`

首页人格位（`HeroSection.vue` 的「会员速览」，1.6.0 M8 的 `GET /heroApi/getHeroPersona`）。

| 成员 | 说明 |
| --- | --- |
| `persona` / `loaded` / `loading` / `error` | 人格位数据；**游客与非会员拿到的是 `{}`** |
| `benefits` / `hasBenefits` / `memberLevelName` / `hasCheckinHint` | 派生 getter；`hasBenefits` 直接看 `persona.benefits` 是否存在 |
| `fetchPersona({silent})` / `reset()` | 动作；失败**保留**上一次速览（一次网络抖动不该把面板清空） |

响应里 `coupons` / `coupon_expiring` / `checkin_available` 是「有才下发」，消费端必须用
`'key' in benefits` / `!== undefined` 判断，**不能写 `|| 0`** —— 那样会把「没有这个能力」显示成「0 张券」。

### `coupon.js` — `useCouponStore`

| 成员 | 说明 |
| --- | --- |
| `list` / `status` / `page` / `limit` / `total` / `totalPages` | 券列表与三态页签 |
| `counts` | 服务端给的角标（`available` / `used` / `expired` / `expiring_soon`）—— **前端不自己数** |
| `availableCount` / `hasAny` / `hasExpiring` / `expiringCount` / `hasNext` | 派生 getter |
| `fetchMine({page})` / `setStatus(status)` / `doClaim(templateId)` / `reset` | 动作 |

角标来自服务端而不是本地 `filter`：列表是分页的，本地数出来的只会是当前页的数量。

### `mail.js` — `useMailStore`

| 成员 | 说明 |
| --- | --- |
| `list` / `page` / `limit` / `total` / `totalPages` / `loadingMessages` / `messagesError` | 通知列表（分页） |
| `unreadCount` / `marking` | 未读数（顶栏角标的唯一来源）与「标为已读」的进行中标志 |
| `preferences` / `hasEmail` / `emailMasked` / `loadingPreferences` / `savingPreferences` | 通知偏好与邮箱状态（`emailMasked` 是服务端脱敏后的值） |
| `log` / `logStats` / `logPage` / `logTotalPages` / `loadingLog` | 邮件投递台账（只读） |
| `hasUnread` / `unreadLabel` / `hasMessages` / `hasPrev` / `hasNext` / `hasLogPrev` / `hasLogNext` / `emailEnabled` | 派生 getter |
| `fetchUnreadCount({silent})` / `fetchMessages({page})` / `markRead(ids)` / `fetchPreferences()` / `savePreferences(patch)` / `fetchMailLog({page})` / `reset` | 动作 |

三条约定值得记住：

1. **角标失败不吵人**：`fetchUnreadCount` 默认 `silent: true` —— 角标是装饰性信息，
   拉失败时保留旧数字、不写错误横幅（只有显式 `silent: false` 才把错误写进 `state`）。
2. **标已读后就地改本地那一行**，不重新拉整页列表（否则会把用户正在看的位置顶掉）；
   `updated === 0` 时不动列表，`marking` 无论成败都必须复位，否则按钮永久禁用。
3. **换号/登出必须 `reset()`**（`App.vue` 里 `watch(userId)` 负责）：不清就会把上一个账号的
   角标与通知留给下一个人。

文案与枚举都在 `src/constants/mail.js`：三个页签、通知级别 → `.u-tag--*` 变体、
通知类型 → 中文分组名（先查精确表再按前缀兜底）、六个开关的中文名与说明、邮件状态中文名。
**中文名归前端**：后端 `notification_preferences` 只有六个布尔列与列注释，
前端再抄一份或后端再存一份都会变成两份事实。
`test/mailConstants.test.js` 直接读服务端的迁移 SQL（`docs/migrations/*.sql` 的 CHECK 约束与列清单）
做交叉校验 —— 哪一边先漂移都会在测试里红掉。

### `support.js` — `useSupportStore`

| 成员 | 说明 |
| --- | --- |
| `threads` / `threadsPage` / `threadsLimit` / `threadsTotal` / `threadsTotalPages` / `threadsUnread` / `loadingThreads` / `threadsError` | 我的会话（分页）与总未读（页签角标的唯一来源） |
| `currentNo` / `current` / `messages` / `loadingThread` / `threadError` | 当前打开的会话详情（`current` 含 `contact_email`，`messages` 是全文） |
| `creating` / `created` / `createError` | 提交反馈：进行中标志、成功后的 `{thread_no, message_id, status}`、错误文案 |
| `replying` / `replyError` / `replySent` | 追问的三态（`replySent` 只表示「刚发出去」，刷新后由详情本身说明状态） |
| `hasThreads` / `threadsHasPrev` / `threadsHasNext` / `hasThreadsUnread` / `threadsUnreadLabel` / `hasCreated` / `createdThreadNo` / `hasCurrent` / `hasMessages` / `currentStatus` / `currentEmail` | 派生 getter |
| `createThread(payload)` / `fetchThreads({page})` / `fetchThread(threadNo)` / `reply(body)` / `closeThread()` / `clearCreated()` / `reset` | 动作 |

四条约定值得记住：

1. **`createThread` 成功即返回回执号**，并把 `created` 与 `currentNo` 一起置上；
   失败时**连旧回执号一起清掉** —— 留着旧号会让人以为这次也提交成功了。
2. **追问成功后重新拉一次详情**，不在本地插一条：服务端会同时改状态（用户发言推回
   `open`）与 `message_count`，本地拼一行必然对不上。
3. **404 一律是「没找到这条会话」**：服务端对「不存在」与「不是你的」回同一个码
   （刻意的防枚举），前端不要试图区分。
4. **换号 / 登出必须 `reset()`**（`App.vue` 里 `watch(userId)` 负责）：游客换成另一个
   游客时，上一个人的回执号与会话列表留在页面上等于越权。

文案与枚举都在 `src/constants/support.js`：两个页签、六个分类、四个状态 → `.u-tag--*` 变体、
作者与来源的中文名、四个长度上限。`test/supportConstants.test.js` 逐项对着服务端的
`docs/migrations/*.sql` CHECK 约束与 `src/utils/notification.js` 的常量断言（分类、状态、
作者、来源、上限、邮箱正则），**中文名只在前端存在一份**。

## 6. 组件清单

### 布局与通用

| 组件 | 说明 |
| --- | --- |
| `Navbar.vue` | 固定顶栏（**4.12.0 起玻璃为「底色 + 图层」两段式**：`.navbar::before` 的 `background-color` 是 `--glass-nav-bg`（66%，滚动换 `-strong` 84%），`background-image` 是 `--glass-nav-specular` + `--glass-nav-wash`（品牌色 7%，滚动换 `-wash-strong` 10%，都是同色两停渐变 —— 因为 `background` 简写里只有最后一层能放颜色，中间层放颜色会让整条声明在计算值阶段作废，4.10–4.11 的玻璃就是这样一直没有底色的），`box-shadow` 是 `--glass-nav-highlight` + `--glass-nav-rim`（内缘描边）两段，`backdrop-filter: blur(24px) saturate(190%)`；滚动后模糊升到 `--glass-nav-blur-strong`（32px）；≤767px 令牌覆盖为 18/24px；`@supports not` 与 `prefers-reduced-transparency` 回退实底。**不做 `backdrop-filter: url(#filter)` 几何折射** —— Chrome 158 实测出现紫色渗边，见 CHANGELOG 4.11.0。**打开搜索时顶栏保持原样**（4.12.0 去掉 `html.gs-open` 与 opacity 过渡，改由抽屉顶部的不透明帽遮住那一行），不再有背景淡入。**≤767px 隐藏购物车与会员入口**，它们由底部 Tab Bar 承担，顶栏只留搜索、消息、头像与菜单；**手机头像收到 32px**（`--navbar-avatar-size`，桌面仍 36px），命中区由 `.user-avatar-btn::before { inset: -6px }` 补到 44×44，状态点 6px → 5px）：品牌、`NAV_MENU` 导航、**全站搜索按钮**（4.9.0 起：只负责打开 `GlobalSearch` 命令面板，`Ctrl / Cmd + K` 同效；旧的展开式输入框、焦点抢占与整套宽度动画已删除，顶栏不再内嵌 `SearchBar`）、`ThemeSwitch`（EC 三档明暗控件；≤767px 搬进抽屉）、**会员入口**（`crown` 图标 + `/member`，`v-if="userStore.userId"` —— 与购物车同一条「有身份就显示」，游客也算：未开通的人也要找得到会员中心。等级徽标 `navbar-member-badge` 与购物车件数共用一套微型角标样式，`memberStore.levelName` 为空（未开通）时整块不渲染；等级只由 `aria-label` 读出来，徽标是装饰）、登录/注册按钮或用户头像下拉（「账号资产」组含 个人中心 / 我的订单 / 我的收藏 / 卡密管理 / 每日签到，「会员权益」组含 会员套餐 / 积分中心 / **成长值** / 我的优惠券，末尾是退出登录。**会员中心与消息中心刻意不放进下拉** —— 顶栏皇冠与信封已经是它们，同一个目标两个入口会让人怀疑哪个是真的。面板 `role="menu"`、条目 `role="menuitem"`、触发器 `aria-haspopup`/`aria-controls`/`aria-expanded`，`↓` 展开落焦首项、`↑/↓` 循环、`Esc` 关闭并还焦；`max-height: var(--dropdown-max-height)` + `overflow-y: auto` 解决短视口看不到底；展开动画 180ms）、**消息入口**（信封图标 + `/mail`，`v-if="userStore.isLoggedIn"` —— 未读数是登录才有的概念，游客不显示。角标与会员等级徽标共用一套微型角标样式，未读为 0 时不渲染数字块；未读只由 `aria-label` 读出来，角标是装饰。点开下拉时顺带静默刷新一次未读数。**游客看不到这个信封**：游客的站内通知永远是空的（服务端 `enqueue_notification` 对非注册用户直接返回 false），给一个点进去什么都没有的入口不如不给 —— 游客的诉求（问客服）走 `/support`，入口在页脚与帮助弹窗里）、移动端汉堡 + 抽屉。**不自己拉会员概览**：由 `App.vue` 在身份就绪后统一取（登录 / 换号 / 首屏各一次），顶栏只消费 `memberStore`。毛玻璃写在 `.navbar::before` 上 —— 写在 `.navbar` 上会让 `backdrop-filter` 成为 fixed 后代的包含块，弹窗会被"钉"进导航栏 |
| `SearchBar.vue` | 受控搜索栏（`v-model` + `@submit`），并通过 `defineExpose` 暴露 `focus()` / `blur()` —— 顶栏点搜索图标要能把光标直接送进来。本身不碰 store，过滤规则属于数据层（`shopStore.filteredProducts`） |
| `ThemeSwitch.vue` | 导航栏右侧的明暗切换：EC 的 `.theme-switch` 三档分段控件（浅色 / 深色 / 跟随系统）。结构契约 `data-set-theme` + `aria-pressed` + `role="group"`，与设计系统行为层（`js/ec.js`）一致；点击只调 `themeStore.setMode()`，不持有任何视觉值。窄屏（≤767px）在顶栏隐藏、改由抽屉底部的同一组件承担 —— 390px 的顶栏放不下 80px 的三档控件 |
| `Footer.vue` | 页脚：品牌、简介、社交链接、支付方式、版权与法务链接，文案取自 `constants/content.js` 的 `FOOTER` / `SITE`。底部链接的第一项是**客服中心 `/support`** —— 顶栏信封只给注册用户，游客要有一个不带身份门槛的入口 |
| `LoginModal.vue` | 登录/注册弹窗。登录支持用户名/邮箱/手机号自动判别 `login_type`；注册成功后自动切回登录页签。「忘记密码」与新窗口「微信/QQ 登录」都指向 `HelpModal`（如实说明第三方登录尚未接入）。模态约定见下 |
| `HelpModal.vue` | 通用「说明 + 联系方式」弹窗：标题、引导段、编号步骤、可点的 `tel:`/`mailto:` 联系方式，以及**「去提交反馈」→ `/support`**（`feedback` 属性默认 `true`，弹窗里既然写了「请联系客服」，就得给一个真能到达的地方；`/support` 不需要登录，所以这个按钮对游客同样有效）。联系方式取自 `constants/CONTACT`，与页脚、关于我们共用一份 |
| `SectionHeader.vue` | **区块头**（icon + title + description + 可选 `#action`）。样式定义在 `global.css` 的 `.section-header` 系列，供各 Section 组件复用。**4.37.0**：手机端（≤767）改**左对齐两行栅格** —— 第一行「图标 + 标题」与右侧「查看全部 ›」同基线，第二行说明一行省略；区块头高度 100 → 50px。**4.34.0** 起带 `#action` 插槽：区块出口（「查看全部商品」等）由调用方决定是 `router-link` 还是按钮，样式走 `.section-action` / `.section-action-link` |
| ~~`PageHeader.vue`~~ | **已删除**（第三轮）。除主页外的页面不再套同一个页头，各自设计开场 —— 见 §9.9 |

### 区块

| 组件 | 说明 |
| --- | --- |
| `HeroSection.vue` | 首屏 hero：左栏 eyebrow / 标题 / 导语 / 主 CTA（`--fs-hero`、`--fs-hero-lead`），右栏**本期招牌展台**。**4.37.0**：右栏由「一大两小货架」改为**展台** —— 4/5 竖幅主图 + 右列缩略图换页器（`01 / 03` 计数、自动轮播 7s、悬停/聚焦/页面隐藏/减弱动效时停）；星野升级为四层动态（近层 52s、远层反向 96s、闪烁 7s、辉光 18s）加两枚流星；**手机端整套重排**（标题 → 展台 → 导语 → CTA → 承诺，`min-height` 扣掉底部导航）。**4.36.0**：高度 `calc(100svh - var(--navbar-height))`、标题上限 84px；右栏换成 `shopInfo` 前三件货架；背景加 `.hero-sky` 星野。**4.35.0**：高度 `clamp(500px, 70vh, 740px)`、右侧真品牌徽标白底圆盘。**4.34.0**：高度 `clamp(440px, 62vh, 620px)`，≤575「了解更多」退成文字链。**没有**浮动 emoji 与光斑 —— 规范排除装饰性渐变；星野是唯一允许的动态（只动 transform/opacity） |
| `CategoriesSection.vue` | 商品分类网格，分类卡是真实 `<button>`；**底纹用 `--accent` + 16% 透明度**（跟随主题）。**4.36.0**：卡片改**左右结构**（`grid-template-areas: 'visual name go' 'visual desc go'`，图标 52 左、名称 + 单行省略描述右、› 圆钮最右；桌面 2 列、≤991 单列、≤575 收尺寸），`.category-more`（浏览 →）只在索引变体保留；图标解析改为「图标名优先」（`icon_url` 已是 `globe / shirt / sofa / key` 这类图标标识）。**4.35.0**：图标改由 `assignCategoryIcons()` 统一分配，手机端「竖版小海报」瓦片 |
| `HotProductsSection.vue` | 热门商品网格，数据源 `shopStore.shopInfo`（**不**参与搜索过滤），首页截前 **8** 件（`HOME_PREVIEW_LIMIT`，4 列 ×2 / 2 列 ×4 都排满），`variant="board"` 不截断；含加载 / 错误 / 空三种状态 |
| `AppleIdSection.vue` | 共享 Apple ID 目录主体：左轨（风险常驻块 + 使用教程入口 + 线路切换）+ 主区（教程视图 / 四态：未登录引导、加载、`InlineErrorNote` 失败、目录 / 空态）。`lanes` 一条 computed 同时喂给线路切换、移动端吸顶条与分区标题（`4.32.0` 起三条：推荐 / 备用 / 扩展）；`visibleLanes` 过滤空线路，所以 0 条线路既不渲染区块也不留死锚点；≤991 左轨整体隐藏（教程入口变成目录最上方的按钮、线路切换变成吸顶条）。**4.31.0**：左轨补回风险常驻块（`.rail-risk`），线路链接走 `jumpToLane()`（教程视图下点线路先切回列表、`nextTick` 后滚到该线路并落焦）；**4.30.0**：折叠说明被教程视图 / 抽屉取代；`compact` 由 `matchMedia` 驱动，窗口变窄时不会同时出现教程视图与教程按钮 |
| `AppleIdRiskGate.vue` | 取号前的风险门禁：`role="alertdialog"` 模态，两条提示（只登 App Store / 本站不收解锁费）+ 一个确认动作 + 一个退出（返回工具页）。**确认前不挂载 slot**，所以账号列表不在 DOM 里、`/toolApi/getAppleIds` 不发出；桌面每次进入都问，≤767px 确认一次记 `localStorage`（`sstc.apple-id-risk-ack`）；Escape = 放弃取号回工具页。**4.31.0 重排**：等宽 kicker + 大字标题 + 前置说明 + 01/02 两栏编号卡（顶部语义色边）+ 动作行（返回靠左、主按钮靠右），720px 级宽度，删掉页脚说明 |
| `AppleIdGuide.vue` | 教程正文的唯一实现（桌面视图与手机抽屉共用）。**4.31.0 手册式两栏**：左栏时间轴（竖线 + 01/02/03 + 正文 + 第 1 步红线提醒），右栏 `sticky` 示意图（`public/apple-id-guide.jpg`，可点开原图）；问答改成「左问右答」定义表（≥768px）。`step-caution` = `--danger-bg` 底 + 3px 左红边 + 图标，手机贴满宽度 |
| `AppleIdActivate.vue` | **4.33.0 新增**：卡密激活面板。工具是卡密制且账号无权益时，主区显示它而不是空列表 —— 卡密输入 + 提交 + 「购买永久卡密 ¥15」入口 + 两条说明（卡密在哪看、只登 App Store）。复用 `useKamiActivation`（服务端报文原样展示，成功才清空表单），成功后重拉权益与账号、原地切成目录。购买入口是整页 `<a :href>` 而非 `RouterLink`：这是「离开本页去下单」的动作，也避免 SSR 单测环境不注册 `RouterLink` 时渲染成未解析组件 |
| `KamiSection.vue` | 卡密管理主体。`a-table` 卡密列表（状态筛选、刷新、分页、卡号脱敏）与激活表单；游客态显示登录提示 |

### 卡片

所有卡片共用 `global.css` 里的 `.ui-card` 外壳（背景 / 圆角 / 阴影 / hover 位移），
以及 `.ui-card-media`（媒体区固定比例 + 图片裁切 + hover 放大）。
卡片组件本身只保留各自特有的内部布局。

### 会员

| 组件 | 说明 |
| --- | --- |
| `MemberLevelLadder.vue` | **等级阶梯表**（8 档：等级 / 成长值门槛 / 消费折扣 / 积分倍率），`/member/plans` 与成长值页共用一张表。数据是服务端 `getMemberPlans` 的 `levels[]`，**门槛与倍率原样展示**（前端不抄第二份数字），折扣只经 `constants/member.js` 的 `discountLabel` 翻译。`currentLevel` 标的是**生效等级**（付费档与成长值档取高者），只标记不参与计算；`levels` 为空时整块不渲染。`showRewards=false` 时藏掉折扣与倍率两列（成长值页只有门槛数据，留着会渲染成一片空白） |
| `VipCard.vue` | 会员专属卡（EC `.ec-vip`）：身份 → 权益网格 → 方案选择三层。`VIP_APPEARANCE` 把 v1–v8 映射成三档外观（v1–v3 silver、v4–v6 gold、v7–v8 black，非法值回落 v1）；未拥有的权益只降透明度到 `.4` 并转灰、**不用危险色**；卡上按钮 `slice(0, 3)` 硬上限。用在会员中心身份区与会员方案页的当前等级。**权益页与等级阶梯页刻意不换**：前者是公共清单、没有个人卡槽位，后者是语义化表格 |

### 弹窗（模态）约定

容器一律用设计系统的 `.ec-overlay`：**登录弹窗 = Dialog**（`.ec-dialog`，单字段决策）、
**帮助弹窗 = Drawer**（`.ec-drawer`，长内容、可回看）。`global.css` 里**不再保留 `.u-modal*` 别名** ——
两个同名单类选择器并存时后注入者胜，会表现为「改了没效果」。

约定**只有一个实现**：`hooks/useModalA11y/index.js`。
`LoginModal`、`HelpModal` 两处都用它，不再各写一份。

| 约定 | 实现位置 |
| --- | --- |
| `role="dialog"` + `aria-modal="true"` + `aria-labelledby` 指向一个 `.visually-hidden` 标题 | 组件模板 |
| **Escape 关闭**：监听挂在 `document` 上（只挂容器不可靠，焦点可能不在其中） | `useModalA11y` |
| **焦点陷阱**：`Tab` / `Shift+Tab` 在弹窗内循环 | `useModalA11y` |
| **焦点归还**：打开前记录 `document.activeElement`，关闭时归还 | `useModalA11y` |
| **滚动锁定**：`useBodyScroll`（引用计数），关闭自动恢复 | `useModalA11y` |
| 关闭键是 `.ec-icon-btn` + `AppIcon name="x"`（不用 ✕ 字形，否则字号一变就与按钮尺寸脱钩） | 组件模板 |
| **登录弹窗的关闭键必须 `position: absolute` + `z-index`**，页签行必须 `padding-right` 让位 | `test/modalLayering.test.js` |

两种用法：

```js
// 挂载即打开（LoginModal / HelpModal）
const { modalRef } = useModalA11y({ close: () => emit('close') })

// 常驻组件 + 由状态开关（登录弹窗）
const { modalRef, activate, deactivate } = useModalA11y({ close, auto: false, initialFocus: '.theme-close' })
watch(() => store.panelOpen, (open) => (open ? activate() : deactivate()))
```

> **嵌套弹窗必须是兄弟节点，不能是子节点。** `.ec-overlay` 上有 `backdrop-filter`，
> 而 `backdrop-filter` 会让元素成为 `fixed` 后代的包含块（与 Navbar 踩过的坑同源）——
> 嵌在里面的弹窗会以遮罩层的 padding box 为参照定位，并在遮罩层滚动时跟着滚。
> `LoginModal` 因此用**两个根节点**（遮罩层 + `HelpModal`）。

### 表单与反馈

| 组件 | 说明 |
| --- | --- |
| `SelectField.vue` | 纯 CSS 驱动的下拉选择（`role="combobox"` / `listbox` / `option`，`aria-expanded` / `aria-selected` / `aria-controls`），键盘支持方向键 / Home / End / Esc / Tab，外部点击用捕获阶段 `pointerdown` 关闭。选项过滤与命中拆分的纯函数从普通 `<script>` 块导出，供测试直接调用 |
| `DatePickerField.vue` | 日期选择面板：恒 6×7 = 42 格、周一起始、跨月留白可见但不可点；`min` / `max` 越界禁用，带「今天 / 清除」与四键翻页（上一年 / 上一月 / 下一月 / 下一年）。面板宽度取 `--datepicker-width`，渲染后实测高度、下方放不下且上方更宽裕时翻到触发器上方（`.datepicker-panel--up`） |
| `PageBreadcrumb.vue` | EC `.ec-breadcrumb` 的薄封装：`items` 从外到内、末项 `aria-current="page"` 不可点。商品详情 / 商品分类 / 我的订单 / 订单详情 / 会员套餐 / 会员权益 / 成长值七处在用；详情页把它放在加载与错误分支**之外**，失败态也有回列表的路 |
| `AppAlert.vue` | EC `.ec-alert` 的薄封装：`variant`（info / success / warning / danger）、`title`、`body`、`icon`（`null` 用默认、`''` 不显示） |
| `ToastHost.vue` | EC `.ec-toast-layer` + `.ec-toast`，**没有关闭按钮**（EC：Toast 无操作按钮）；成功 2s、错误与警告 3s、最多 3 条；悬停与聚焦暂停；移动端贴底、从下往上堆。图标按类型着色（`.toast-icon` → `--ec-success` / `--ec-danger` / `--ec-warning` / `--ec-info`）——EC 的 `.ec-toast--success .ic` 规则对 `AppIcon` 的 `app-icon` 类**从来命中不了**，这是成功图标一直是默认灰的原因 |
| 分区页签 | 直接用 `.ec-tabs` + `.ec-tabs__item`（消息中心 / 积分中心 / 支持中心）：选中态只由 `aria-selected="true"` 驱动，不另加 `--active` 类名，指示条由设计系统的 `::after` 提供。个人中心的导出时间范围是胶囊分段选择器，EC 无该变体，保留自研 `.u-tabs--pill` |
| 交易结果（订单详情） | 直接写 `.ec-redeem-result` 的 `__icon` / `__title` / `__desc` / `__actions` 四件套：下单成功用 `--success`（购物车跳转带 `?created=1`，落地消费一次后即从地址栏抹掉），订单不存在用 `--notfound`（图标走 `--ec-bg-muted`，不给危险色）。页面里只留 `.order-result` 一处间距，配色与排版全部来自设计系统 |

| 组件 | 说明 |
| --- | --- |
| `ProductCard.vue` | 商品卡（EC `.ec-product`）：封面 → 角标 → 标题 → `.ec-price--md` 三段式 → 元信息 → CTA 行。CTA 行依次是**收藏图标 / 加入购物车图标 / 立即购买主按钮**：收藏在 EC 里本来放封面右上角，本站按需求移到行首（模板与样式都有「不要改回去」的注释）；售罄加 `.is-soldout`、CTA 降级为 outline「到货提醒」并禁用加购。事件 `go-detail` / `add-to-cart` 在商品分类 / 收藏夹 / 搜索结果 / 商品详情四处都已接线 |
| `ToolCard.vue` | 工具行（EC `.ec-tool`）：图标 40×40 → 名称+描述 → 平台标签 → 状态点 → 操作。按 `access_policy` 分四档（`free` / `card` / `member_free` / `member_only`）再叠加会员身份，共 8 种组合；`member_free` 非会员给金色「会员免费」标签 + 「获取」跳卡密页，`member_only` 非会员只留「会员专属」标签、不渲染按钮。维护中置灰 + 橙点；已下架优先级最高、无操作 |
| `ToolPageShell.vue` | **工具页公共壳**：页头（`eyebrow` / `AppIcon` + 标题 / 简介）+ 返回工具页按钮 + 主区（默认插槽）+ 侧栏（`#aside` 插槽，无插槽时整页单列）+ 可选的「需卡密激活」标注。页头还认可选的 `accessPolicy` / `hasEntitlement`，按策略显示「已激活 / 需卡密激活 / 会员免费 / 会员专属」。新增 `back-inline`（默认 `false`）：把「返回工具页」从页头下方挪到页头右侧、`≤767` 退成文字链，避免它在正文之前先占一整行。五个工具页共用，新增工具页只需给它标题与图标 |
| `ToolResultPane.vue` | **工具页结果区四态**：`empty`（`.u-empty` + 可填 `#empty-actions`）/ `loading`（`role="status"` + `aria-busy`）/ `success`（`#actions` 放主操作）/ `error`（`role="alert"` + `#error` 重试）。状态名与文案由调用页给，组件不认业务 |
| `AppleIdCard.vue` | Apple ID 账号卡=一张「取号单」：等宽账号当标题 + 状态圆点 → 密码行（默认遮挡，点眼睛展开）→ 地区 · 相对时间（`8 小时前更新`，绝对时间放 `title`）→ 一主一次两个按钮（**复制账号**实心 / **复制密码**描边）。原 `source` prop 删除（数据源名是内部字段），`hover` 上浮关闭（卡片本身不可点）；英文等长文案下按钮 `flex-wrap` 各占一行，不再互相压住 |

### 卡密与 Apple ID

| 组件 | 说明 |
| --- | --- |
| `KamiSection.vue` | 卡密管理主体。`a-table` 卡密列表（状态筛选、刷新、分页、卡号脱敏）与**合并后的激活表单**（一个输入框粘贴卡密或用户 UID，400ms 防抖后按结构自动识别并选好工具；`.console-side` 左下是「激活说明」四条）。**2.3.0 起不再包含「已激活工具」表**，只保留一条「已激活的工具在「我的资产」查看」的指路链接 |
| `AppleIdSection.vue` | 共享 Apple ID 目录主体，含未登录引导、加载态、`InlineErrorNote` 失败态与**所有线路皆空**的空态（`不渲染空网格`） |

### 未被引用

| 组件 | 状态 |
| --- | --- |
| `ProductsSection.vue` | 已删除（无人引用的旧版硬编码实现，且导入不存在的 `HOT_PRODUCTS`，会让 `vite build` 失败） |
| `KamiCard.vue` | 已删除（卡密以表格而非卡片呈现） |

---

## 7. 请求层

### `src/api/request.js`

```js
const requests = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})
```

> `baseURL` 在 **dev 下为空字符串**（请求走相对路径 → Vite 代理 → 后端，同源无 CORS），
> 生产构建时注入 `.env.production` 里的绝对地址。详见 §10 与 §11。

**请求拦截器**：
1. 若调用方已显式设置 `Authorization`，**原样放行**（刷新请求就靠这个带上 refresh token）
2. **主动刷新**：本地解 access token 的 `exp`，剩余不足 **30 秒**就先刷新再发请求
3. 注入 `Authorization: Bearer <token>`（每次从 localStorage 读最新值 —— 不能在 `axios.create` 时求值，那样拿到的永远是模块加载时的 `null`）

**响应拦截器**（成功分支）

1. 读取响应头 `access-token` / `refresh-token` 并写入本地存储（后端头名为 `Access-Token` / `Refresh-Token`，axios 会小写化）；拿到新凭据时**清掉刷新失败记录**
2. 若响应体 `code === 401` 且不是刷新请求本身，则调用 `refreshToken()`，成功后用新 token 重放原请求；刷新失败则清理凭据并触发 `setAuthExpiredHandler`
3. 最后返回 `res.data`（**所有调用方拿到的是服务端 JSON 报文，不是 axios response**）

**响应拦截器**（失败分支）：把服务端 `message`/`status`/`code` 透传出去（不再压成固定字符串），超时会有专门提示。

#### 长短 token 与无感刷新

| 项 | 值 | 位置 |
| --- | --- | --- |
| access token（短） | 180 秒 | server `src/config/keyOptions.js` |
| refresh token（长） | 7 天（**滑动**：每次刷新重签，活跃用户不掉线） | 同上 |
| 提前刷新量 | 30 秒 | `request.js` 的 `REFRESH_SKEW_MS` |
| 刷新失败冷却 | 5 秒 | `request.js` 的 `REFRESH_FAIL_COOLDOWN_MS` |

**为什么要主动刷新。** 原先只在收到 401 时才刷新，于是每次过期都要白跑一趟：

```
请求 → 401 → 刷新 → 重放        3 个请求，第一个纯浪费，且这个请求的延迟翻倍
```

现在提前在本地判断（读 JWT 的 `exp`，**不发请求**）就能省掉那一趟：

```
刷新 → 请求                    2 个请求，没有一个白跑
```

两处刻意的设计：

- **懒判断而不是定时器**：只有真要发请求时才检查，后台标签页因此不产生任何刷新流量（不需要 `visibilitychange` 逻辑）
- **失败不阻断本次请求**：仍照常发出去，由 401 兜底路径接手。主动刷新只是「优化」，不该成为新的失败点

**401 兜底路径完整保留。** 主动刷新覆盖不到两种情况：客户端时钟偏差、服务端提前失效
（例如密钥轮换）。那时本地以为「还没过期」，只能靠 401 恢复 —— 这条路径没动，
`test/request.test.js` 的 14 条用例全部照常通过。

`decodeTokenPayload` **不验签**：token 是我们自己签的，前端也没有密钥，验签本来该由服务端做。
读 `exp` 只是为了「别带着一个必然过期的 token 出门」，读错了最坏结果是一次多余的刷新请求；
服务端仍会照常拒绝被篡改的 token，**安全边界没有下移**。解码失败一律返回 `null` 而不抛错 ——
它会被每个请求调用一次，抛错等于整站不可用。

### `src/api/ask/`

| 模块 | 导出 | 对应后端 |
| --- | --- | --- |
| `user.js` | `visitorLogin`、`login`、`register` | `POST /user/visitorLogin`、`/user/login`、`/user/register` |
| `userApi.js` | `getUserInfo`、`updateProfile(patch)`、`uploadAvatar({image})` | `GET /userApi/getUserInfo`、`PUT /userApi/profile`、`POST /userApi/avatar` |
| `shop.js` | `getCategories(params)`、`getProducts(params)`、`getProduct(id)` | `/class/getCategories`、`/shop/getProducts`、`/shop/getProduct/:id` |
| `toolApi.js` | `getTools`、`getToolClasses`、`getTool`、`getAppleIds` | `/toolApi/*` |
| `kami.js` | `getUserCards(user_id, params)`、**`getMyEntitlements()`**、`activateCard(data)`（`tool_id` 可选）、`verifyCard(data)`、`verifyCards(data)` | `/kamiApi/*` |
| `cart.js` | `getCart`、`addItem`、`updateItem`、`removeItem`、`clearCart` | `/cartApi/*` |
| `order.js` | `createOrder`、`getOrders`、`getOrder(orderNo)`、`cancelOrder`、`completeOrder` | `/orderApi/*`；`createOrder` 的 payload 自 1.5.0 M2 起可带 `coupon_code` / `use_points`（**只表达意图**，抵扣金额由库内 `sstc.preview_order_amount()` 现算） |
| `favorite.js` | `getFavorites({target_type})`、`addFavorite`、`removeFavorite` | `/favoriteApi/*` |
| `member.js` | `getOverview`、`getPlans`、`getGrowthHistory`、**`getBenefits`** | `/memberApi/getOverview`、`/memberApi/getPlans`（**游客可读**）、`/memberApi/getGrowthHistory`（成长值明细 + 汇总 + 来源规则）、`/memberApi/getBenefits`（权益公开页：文案 + 档位矩阵 + FAQ，**无令牌仍 401**，游客身份可读） |
| `points.js` | `getAccount`、`getHistory(params)`、`checkin`、`getCheckinCalendar(params)`、**`getMallItems`**、**`redeem(itemId)`**、**`replenishCheckin(date)`** | `/pointsApi/*`；商城的 `stock` 只认服务端（`null` = 不限量、`0` = 已兑完），兑换失败码 `ITEM_NOT_FOUND` / `MEMBER_ONLY` / `OUT_OF_STOCK` / `POINTS_NOT_ENOUGH`（后者带 `details.shortage`）；补签**必须传日期**，与签到相反，失败码 `CHECKIN_DATE_INVALID` / `ALREADY_CHECKED` / `REPLENISH_LIMIT` / `POINTS_NOT_ENOUGH` |
| `coupon.js` | `getMine(params)`、`claim(template_id)`、**`getAvailable({amount, productIds})`**、**`previewUse(payload)`** | `/couponApi/*`；后两条是 1.5.0 M1 的结算端点，与 `createOrder` **同一个库内函数**，所以「试算多少、下单就扣多少」 |
| `task.js` | `getTasks()`、`claim(taskId)` | `/taskApi/*`（2 个端点，1.5.0 M5）；进度由服务端现算，领奖成功后要重拉清单 |
| `invite.js` | **`getSummary()`**、**`getRecords(params)`** | `/inviteApi/*`（2 个端点，1.6.0 P2）；码由服务端从 `uuid` 现算、`invitee_label` 服务端已脱敏、链接由服务端按站点基址拼（未配基址时是相对路径 `/?invite=CODE`） |
| `hero.js` | **`getHeroPersona()`** | `/heroApi/getHeroPersona`（1.6.0 P2）；**游客与非会员拿到 `{}`**（`benefits` 整块缺席），`coupons` / `coupon_expiring` / `checkin_available` 都是「有才下发」 |
| `mail.js` | `getMessages(params)`、`getUnreadCount()`、`markRead(ids)`、`getPreferences()`、`updatePreferences(patch)`、`getMailLog(params)` | `/mailApi/*`（6 个端点，见 `server/docs/API.md` §4.23） |
| `support.js` | `createThread(payload)`、`getThreads(params)`、`getThread(threadNo)`、`reply(threadNo, body)` | `/supportApi/*`（4 个端点，**游客可用**，见 §4.24）；会话对外只有回执号 `FB…`，401 是「没带 token」，404 一律 `THREAD_NOT_FOUND` |

> **2026-10-16（1.5.0 M7）**：1.5.0 的四批端点（M1 结算试算、M3 商城、M4 补签、M5 任务、
> M6 权益公开页）在服务端全部落地后，前端这层也补齐了 —— 上面加粗的六条就是这轮接的。
> 之前的注释写着「`getBenefits` 与 `task` 故意先不写，否则只会得到一批永远 404 的函数」，
> 那是对**契约先于实现**阶段的正确做法，现在服务端已经实现，这段历史注释随之作废。
>
> **2026-10-16（1.6.0 M8）**：最后三条 P2（`inviteApi` ×2、`heroApi` ×1）在服务端落地后，
> 前端也接完了 —— **API.md 里写下的 68 个端点现在全部有调用方**，不再有「有契约为没人调」的接口。

> `getMyEntitlements()` 与 `getUserCards()` 回答的是**两个不同问题**：
> 后者是「我兑换过哪些卡」，前者是「我现在能不能用这件工具」。
> 一张卡兑换过、授权已过期时，卡列表里仍有它，工具却已经不能用 ——
> 工具页因此读前者，不读卡列表。
>
> `/uploadApi/image`（通用图片上传）目前**前端还没有调用方** ——
> 头像是走 `uploadAvatar` 的 base64 路径。这个接口是给后续需要传图的场景准备的。

`api/index.js` 把上述模块的具名导出汇总为一个对象并默认导出，组件里通过 `import api from '@/api/index'` 统一调用（如 `api.getProducts(params)`）。

**调用约定**：需要查询字符串的接口，axios 的第二个参数必须是 `{ params: {...} }`：

```js
api.getCategories({ tree: true })                       // ✅ 内部已包一层 params
api.getUserCards(userId, { page: 1, limit: 20 })        // ✅ 签名直通 axios config
```

### 鉴权与续期

- token 存在 `localStorage`：`ACCESS_TOKEN`、`REFRESH_TOKEN`（`hooks/useToken`）
- 后端下发的响应头名是 `AccessToken` / `RefreshToken`（首字母大写）
- 刷新流程在 `hooks/useRefreshToken/index.js`：维护一个"单飞" promise，避免并发刷新；刷新请求带 `__isRefreshToken` 标记，供拦截器判断（`isRefreshToken(config)`）

---

## 8. Hooks

| Hook | 导出 | 说明 |
| --- | --- | --- |
| `useToken` | `setAccessToken` / `setRefreshToken` / `getAccessToken` / `getRefreshToken` | localStorage 读写封装 |
| `useRefreshToken` | `refreshToken()` / `isRefreshToken(config)` | 刷新 token；promise 级去重 |
| `useBodyScroll` | `disableScroll` / `enableScroll` / `toggle` | 弹窗打开时锁 `body` 滚动，并在 `onUnmounted` 自动恢复 |
| `useModalA11y` | `modalRef` / `activate` / `deactivate` / `handleKeydown` | 模态无障碍的**唯一实现**（Escape / 焦点陷阱 / 焦点归还 / 滚动锁定）。`auto: false` 用于常驻组件，`initialFocus` 支持选择器/元素/函数 |
| `useAvatarUpload` | `preview` / `previewSize` / `sourceName` / `preparing` / `prepare(file)` / `reset()` | 头像上传的前端流程：校验 → 解码 → **canvas 缩到 256px** → 编码 data URL。纯逻辑部分在 `utils/avatarFile.js`，因此可单测 |
| `useProductActions` | `goDetail` / `addToCart` / `buyNow` / `requireLogin` | 商品的三个动作。未登录时拉起登录弹窗；下单成功后跳到订单详情。**不抛异常**，返回 `{ success, needLogin?, message?, skipped? }`。`addToCart` / `buyNow` 外面套了模块级 `guardAsync`（同一商品 600ms / 1500ms 冷却），连点被挡时返回 `{ skipped: true }` 且**不弹提示** |
| `useOpenTool` | `openTool(tool)`（`async`） | 打开外部工具。**先同步开空白占位窗口**（否则 `await` 之后再 `window.open` 会被浏览器拦截），再调 `POST /toolApi/openTool` 拿真实地址：放行则导航占位窗口、按错误码关窗并提示、接口不可用则回落 `tool.tool_path`。地址校验、复用已开窗口、被拦截提示三条行为保留 |
| `useClass` | `classifyToolsByClass(tools, options)` | 按 `class` 字段把工具数组分组，返回 `{ classified, classes }`。`classes` 内含一个合成的 `all` 分类 |
| `useBootScreen` | `visible` / `start()` / `finish()` | 首屏遮罩的三个时间闸（延迟出现 / 最短停留 / 最长等待），计时器可注入以便用假时钟测 |
| `useRouteLoading` | `loading`（只读） / `markRouteLoading()` / `markRouteLoaded()` | 路由是否在切换（顶部进度条）。用开关而不是计数器：重定向会再触发一次 `beforeEach`，计数器会漂移 |
| ~~`useEmoji`~~ | **已删除** | 原先提供 emoji → `linear-gradient(...)`（约 200 条映射），是「多色底纹由 emoji 决定」的旧方案。图标统一为线性单色后无人引用，连同它的两个测试文件一并删除 |
| `useSimpleTimeFormatter` | `toDate` / `formatISOTime` / `parseISOTime` / `getFriendlyTime` 等 | 基于 dayjs + `utc`/`timezone` 插件的时间格式化，默认时区 `Asia/Shanghai` |
| `useToast` | `notify.success/warning/error/info` | 提示框门面，供组件内外统一调用（路由守卫与 store action 也用它） |
| `useKamiDisplay` | `getStatusText` / `getStatusVariantClass` / `STATUS_VARIANT` / `formatCardDate` / `resolveToolName` / `toToolOptions` / `STATUS_FILTER_OPTIONS` / `KAMI_TABLE_COLUMNS` | 卡密展示层**纯函数**。状态文案与样式变体用 `lookupOr` 查表以避开原型链；`getStatusVariantClass` 产出 `u-tag--*` 类名（`disabled` 与未知状态走 `u-tag--muted`）；工具 id 兼容数字与字符串 |
| `useKamiActivation` | `activateCode` / `selectedToolId` / `activationResult` / `activating` / `activate()` / `resetForm()` / `clearResult()` | 卡密激活流程的状态与提交逻辑，依赖注入 `activateCard` / `getUserId` / `onActivated`。**不校验工具**：是否要工具由服务端按卡类型判断，没选工具时 payload 里**不带 `tool_id` 键**（不适用就不下发） |

> `useKamiActivation` 有一条与其他 hook 不同的约定：**激活成功后若列表刷新失败，
> 仍报告成功**（文案附「请手动刷新」）。因为卡密在服务端已经生效，
> 报失败会诱导用户重复激活。

## 9. 样式体系

全站视觉由 **EC Design System** 提供（`src/assets/ec/`，面向数字商品电商的业务级设计系统）：
颜色、字阶、间距、圆角、阴影、动效、组件与明暗主题全部由它定义，本站不自建第二套。
令牌清单与用法见设计系统自带的 `DESIGN.md` / `README.md`。

### 9.0 图标：一律用 `AppIcon` 的线性单色图标

**界面里不得再用 emoji 当图标。** 这不是审美偏好，是两条硬约束：

1. **emoji 的颜色不受 CSS 控制** —— 它由字体渲染成彩色位图，`color` 对它无效，
   于是「悬停变色」「明暗两套的强调色」在这些位置**全部失效**；
2. 字形随平台/字体变化，同一个页面在不同系统上观感不一致。

因此所有图标走 [`AppIcon.vue`](src/components/AppIcon.vue) + [`utils/iconSet.js`](src/utils/iconSet.js)：

| 项 | 约定 |
| --- | --- |
| 颜色 | **只来自 `currentColor`**，组件里不写任何颜色 → 天然跟随主题令牌 |
| 尺寸 | `1em`，跟着所在位置的 font-size（也就跟着主题的字号缩放）走走，不必逐个指定像素 |
| 描边 | 24 网格上 2.5，`stroke-linecap/linejoin` 都是 round（线条偏粗且圆滑） |
| 实心 | `filled` prop（填充色仍是 currentColor）—— 用于「收藏/未收藏」这类二元状态 |
| 无障碍 | 默认 `aria-hidden`；图标按钮把 `aria-label` 给 `<button>` |

**数据库里的 emoji 是「数据」，不改造数据。** `sstc.tools.icon` 与
`product_categories.icon_url` 存的就是 emoji（运营录入习惯），渲染端用
`emojiToIconName()` 映射成图标名；**映射不到时原样显示那个 emoji** ——
运营随时可能录一个表里没有的（🚀），不能因为不认识就渲染成空白。

> `emojiToIconName` 内部走 `utils/safeLookup.js` 的 `lookup`，**不能写成
> `EMOJI_TO_ICON[key]`**：键来自外部数据，而普通对象会沿原型链查找，
> `'toString'` 会取到 `Object.prototype.toString` 那个函数（本项目已踩过这个坑）。

两个守卫测试把这件事钉住（`test/noEmojiIcons.test.js`）：

- 剥掉注释后全仓扫描，任何 `.vue`/`.js` 里出现 emoji 即失败（`©` 与映射表本身除外）；
- **映射表必须覆盖数据库里实际存在的 emoji**（当前是 `🎬 💻 📝 🖼️` 与 `💬`）——
  这条是照真实数据定的，漏一个那张卡片就会渲染回彩色 emoji。

> 历史：分类卡的底纹原先由 emoji 算出一个多色渐变（`hooks/useEmoji`），
> 那是「颜色由 emoji 决定」的旧方案。图标统一后该模块无人引用，已连同它的
> 两个测试文件删除；底纹改为 `--accent` + 低透明度（跟随主题）。

### 9.1 EC 设计系统（唯一的视觉来源）

本站的样式**不再自建**。视觉语言、组件、令牌、明暗主题全部来自
`ec-design-system`（一份面向数字商品电商的业务级设计系统），原样拷贝在
`src/assets/ec/`：

```
src/assets/ec/
├── tokens/           四层令牌（Primitive → Semantic → Component → Business）+ 暗色覆写
│   ├── tokens.css      入口，@import 顺序不可调换
│   ├── primitive.css   唯一允许写色值的层之一
│   ├── semantic.css    语义角色（背景 / 文字 / 描边 / 行动 / 功能 / 渐变）
│   ├── type.css        字阶（7 级）+ 字体族
│   ├── component.css   组件旋钮（按钮 / 输入 / 卡片 / 表格 / 弹层 …）
│   ├── business.css    业务语义（价格 / 卡密 / 会员 / 状态点）
│   └── theme-dark.css  暗色覆写（只改 token，组件层零改动）
├── ec.css           组件库：基线 + 原子 + 组合（.ec-btn / .ec-card / .ec-input …）
└── ec-business.css  业务组件（.ec-price / .ec-product / .ec-code / .ec-vip …）
```

> **同步规则**：`src/assets/ec/` 是设计系统的原样拷贝，**只在同步时整体替换**，
> 不在本地逐条改。唯一允许的本地改动是 `ec.css` 顶部的 `@import` 路径
> （原文件在 `css/` 下、tokens 在兄弟目录，拷贝后两者同层，`../tokens/` 改为 `./tokens/`）。

组件库分三层，页面可以直接用：

| 层 | 类名 | 例子 |
| --- | --- | --- |
| 原子 | `.ec-btn` `.ec-input` `.ec-tag` `.ec-status` `.ec-avatar` | `<button class="ec-btn ec-btn--primary">` |
| 组合 | `.ec-card` `.ec-tabs` `.ec-steps` `.ec-table` `.ec-dialog` `.ec-empty` | `<div class="ec-card ec-card--lg">` |
| 业务 | `.ec-price` `.ec-product` `.ec-tool` `.ec-vip` `.ec-code` `.ec-redeem` | `<span class="ec-price ec-price--md">` |

### 9.2 令牌桥接层（为什么页面不用改类名）

旧令牌名（`--bg-page` / `--text-primary` / `--accent` / `--fs-body` / `--radius-card` …）
被 90 个页面与 6 个组件分片引用了 400 余处。它们**全部保留**，但值改为指向 EC 语义令牌：

```css
/* src/assets/styles/variables.css —— 一张对照表，不持有任何色值 */
--bg-page:       var(--ec-bg-base);
--text-primary:  var(--ec-text-primary);
--text-muted:    var(--ec-text-tertiary);   /* neutral-450，5.47:1（旧值只有 2.53） */
--accent:        var(--ec-action-primary);
--fs-h1:         var(--ec-h1-size);
--radius-card:   var(--ec-radius-lg);
```

结果是：**取值只有一个来源**（EC），改动面收敛到一个文件，而 90 个页面零改动完成换肤。

铁律（由 `test/themeContract.test.js` 强制）：

- `variables.css` 只允许 `var(--ec-*)` 与结构性常量（1px、比例），**不得出现色值**；
- 不得覆写 `--ec-*`（覆写会让 EC 的暗色层失效）；
- 页面与组件的样式里出现 `#hex` / `rgba()` 即失败（工具页的取色器除外，那是用户数据）。

### 9.3 明暗切换（EC theme-switch）

主题只有**一维**：`light` / `dark` / `auto`。

- `stores/theme.js` 只做三件事：记住用户选择、把 `data-theme` + `data-theme-mode` 写到
  `<html>`、持久化到 `localStorage` 的 `ec-theme`（键与 EC 文档站一致）。
  它**不合成任何取值** —— 暗色由 `theme-dark.css` 在属性选择器下覆写同一批令牌。
- 导航栏右侧是 `ThemeSwitch.vue`：EC 的 `.theme-switch` 三档分段控件
  （浅色 / 深色 / 跟随系统），结构契约 `data-set-theme` + `aria-pressed` + `role="group"`，
  与设计系统的行为层（`js/ec.js`）完全一致。
- 窄屏（≤767px）把它搬进移动端抽屉：390px 的顶栏要放下搜索 / 购物车 / 会员 / 消息 /
  头像 / 汉堡六个入口，再塞一组 80px 的三档控件必然溢出。
- `index.html` 里有一段**同步脚本**兜底首屏：它在 JS 包下载完成之前读同一个键、
  写同样两个属性，避免「先看到浅色再闪一下切深色」。

> 旧版是「五套风格矩阵 + 单项微调」（`src/theme/presets.js` 1732 行，把几百个令牌
> 逐条写进 `<html>` 的行内样式）。行内样式会盖掉 EC 的暗色覆写，所以那套实现
> 与新令牌层不兼容，已整体删除（`src/theme/` 目录、`ThemeSwitcher.vue`）。

### 9.4 与数据层的联动

价格仍然是**分段**渲染（整数 / 小数各一个 span，小数小一号），因为三段式排版
需要分别设字号，拼成一个字符串就做不到了：

- `useThemeStore()` 暴露 `pricePrefix`（`¥`）与 `priceDecimals`（2）——
  EC 只有一套人民币口径，不再按主题切换货币；
- `formatUtils.splitPrice(price, currency)` 把价格拆成
  `{ prefix, integer, decimals, text }`；
- `ProductCard.vue` 从 store 取货币再拆分渲染，模板里不写货币符号；
  划线原价与折扣标签直接消费后端已返回的 `original_price` / `has_discount` / `discount_percent`
  （见 server `router/products.js`），不在前端重算折扣。

同理，商品搜索的匹配规则放在 `shopStore` 的 `filteredProducts` getter 里，
导航栏搜索栏与商品网格共用同一份规则。
### 9.6 共享组件类

组件规范表的落地点是 `global.css` 里的一批共享类，组件只负责布局：

| 组件 | 类 |
| --- | --- |
| 按钮 | `.u-btn-primary` / `.u-btn-secondary` / `.u-icon-btn` |
| 输入框/搜索框 | `.u-input` / `.u-search` / `.u-search-icon` |
| 表单字段 | `.u-field` / `.u-field-label` / `.u-field-hint` / `.u-field-error` / `.u-field-value`（只读值用等宽字体，与可编辑输入框区分） |
| 卡片 | `.ui-card` / `.ui-card--lg` / `.ui-card-media` / `.ui-card-body` / `.ui-card-title` / `.ui-card-sub` |
| 价格 | `.u-price` / `.u-price-decimals` / `.u-price-original` / `.u-discount` |
| 标签 | `.u-tag` + `--accent/--success/--warning/--danger/--info` |
| 提示框 | `.u-toast-host` / `.u-toast` / `.u-toast--*` |
| 模态框 | `.u-modal-overlay` / `.u-modal` / `.u-modal-title/body/foot/close` |
| 下拉 | `.u-dropdown` / `.u-dropdown-item(--active)` / `.u-dropdown-divider` |
| 进度与加载 | `.u-progress(-bar)` / `.u-spinner(-sm/-lg)` / `.u-loading-block` / `.u-skeleton` |
| 头像与复选框 | `.u-avatar` / `.u-checkbox` / `.u-checkbox-box` |
| 事务页外壳 | `.page-shell` / `.page-shell--narrow`（窄页族九个阅读型页面：会员中心、会员权益详解、成长值、每日签到、会员套餐、积分中心、我的优惠券、消息中心、客服中心） / `.page-shell-head(--row)` / `.page-shell-eyebrow/title/title-link/desc` |
| 事务页面板 | `.page-panel(-head)` / `.page-note(--warning/--error)` / `.page-empty(-title/-hint)` / `.page-actions` |

> **事务页外壳为什么可以共享，而 `.page-header` 当年必须删掉**：
> `.page-header` 被删是因为**营销页**（分类索引 / 榜单 / 工作台 / 目录 / 编辑式双栏）
> 各有自己的开场节奏，套同一个居中页头等于「一个模板换文案」。
> 而购物车、订单、收藏、个人中心、法务与两个详情页属于**另一族**：
> 信息密集型事务页 —— 窄标题带 + 单列内容 + 明确的动作区，版式本就应当一致。
> 把这族的外壳收成一套共享类，好过在 8 个页面里各抄一遍（约 320 行相同 CSS）。

命名迁移（旧 → 新）：`.u-cta` → `.u-btn-primary`、`.u-btn` → `.u-btn-secondary`、
`.u-chip` → `.u-tag`；`.u-cta--lg` 已删除（规范没有「大按钮」这一档）。

动效全部由令牌参数化：`enterUp` 关键帧的起点取自 `--enter-shift` / `--enter-scale`，
延迟步长取自 `--stagger-step`，装饰性浮动由 `--decor-animation` 开关。
`.scroll-reveal` 用 scroll-driven animation（`animation-timeline: view()`），
**包在 `@supports` 内**，不支持的浏览器内容保持可见。
`variables.css` 末尾有 `prefers-reduced-motion: reduce` 的全局降级。

### 9.7 提示框为什么不用 antd 的 message

提示框按 EC Toast 的规格实现：顶部居中、最大宽 320px、最多同屏 3 条、
成功 2s / 错误 3s 自动消失、悬停暂停、无操作按钮。
antd 的 `message` 只能顶部居中且样式由它自己的样式表固定，
完全不消费本项目的令牌 —— 换明暗时它会是一块「没跟着变」的异色区域。

因此改为自建：`stores/toast.js`（队列、计时、悬停暂停）+ `components/ToastHost.vue`
（唯一渲染出口，挂在 `App.vue` 根部）+ `hooks/useToast/index.js`
（`notify.success/warning/error/info` 门面，供组件内外统一调用，路由守卫与 store action 也用它）。

### 9.9 页面版式（第三轮）

除主页（其「页头」就是 Hero）外，**不再有统一的页头组件**：`PageHeader.vue` 与
`.page-header` 样式已删除，每个页面按自己的信息结构设计开场，文案仍集中在
`constants/content.js` 的 `PAGES`（字段 `eyebrow / title / description`）。

| 页面 | 版式 | 开场 |
| --- | --- | --- |
| 主页 `/home` | **目录**：Hero（半屏）+ 分类卡片网格 + 商品网格 + 工具列表，每个区块各带一个「查看全部」出口 | Hero（眉标 + 大字标题 + 导语 + 主 CTA；右栏面板装品牌、三条承诺与会员速览） |
| 商品分类 `/categories` | **索引**：行式索引面板（序号 + 图标 + 名称 + 说明 + 浏览），`CategoriesSection` 的 `variant="index"` | 竖排：眉标 + 大字标题 + 说明 + 分类数 |
| 热门推荐 `/hot` | **榜单**：标题带 + 带序号的商品网格，`HotProductsSection` 的 `variant="board"` | 横向标题带（左标题 / 右计数） |
| 商品详情 `/product/:id` | **事务页**：面包屑 + 左图右信息两栏 + 描述面板 + 同类商品 | `.page-shell-head`（眉标 + 大字标题） |
| 分类商品 `/category/:id` | **事务页**：标题带（含子分类入口）+ 商品网格 | `.page-shell-head--row` |
| 购物车 `/cart` | **事务页**：左条目列表 + 右吸顶结算面板 | `.page-shell-head--row`（右侧件数标签） |
| 工具分享 `/tool` | **工作台**：左侧筛选轨（分类 + 计数 + 已收藏）吸顶 + 右侧工具条与网格 | 左对齐：眉标 + 大字标题 + 说明 + 工具数 |
| 卡密管理 `/user/kami` | **控制台**：左激活面板（吸顶）+ 右卡密表格与分页 | 眉标 + 大字标题 + 说明 + 卡密总数 |
| 个人中心 `/user/profile` | **事务页**：会员摘要单卡（身份 + 签到/编辑 + 会员计划 + 统计 + 邀请）→ 我的服务四入口 → 账号信息 → 操作日志时间线；资料编辑在「编辑资料」弹层里，生日日历 teleport 出弹层 | `.page-shell-head--row` |
| 我的收藏 `/user/favorites` | **事务页**：胶囊页签 + 卡片网格 | `.page-shell-head--row` |
| 订单管理 `/user/orders` | **事务页**：状态页签 + 订单卡片列表 + 分页 | `.page-shell-head--row` |
| 订单详情 `/user/orders/:orderNo` | **事务页**：订单号标题带 + 明细 / 备注 / 状态时间线三个面板 | 标题带带等宽订单号 |
| 用户协议 / 隐私政策 / 平台规则 | **事务页 · 编辑式双栏**：左目录吸顶 + 右条款正文 | 眉标 + 标题 + 最后更新日期 |
| 共享苹果 ID `/other/appleId` | **目录**：左线路轨（风险提示 + 线路切换 + 使用说明折叠）+ 右账号目录；`≤991` 拆件重排为「风险 → 吸顶线路条 → 列表 → 教程」 | 眉标 + 大字标题 + 说明 + 右侧「返回工具页」 |
| 关于我们 `/about` | **编辑式双栏**：左侧目录吸顶 + 右侧正文（编号价值列表 + 标签值对照表） | 左栏：眉标 + 大字标题 + 说明 + 页内锚点 |
| 2FA `/other/2fa` | **终端面板**：窗口标题栏（三个圆点 + 等宽标题）+ 输入区 + 读数区 + 进度条；教程区在面板下方做键值对照 | 面板标题栏 |
| 404 | **大号数字**：`404` 作为视觉主体（`calc(var(--fs-display) * 2.5)`）+ 右侧说明与行式建议链接 | 大号数字 |

**装订线只有一条**：`--container-max`。原先 1320 与 1280 并存，会让导航栏的
Logo 左边缘对不上下方的卡片与表格 —— 这是导航栏「排版有问题」的根因之一，
`--container-content` 已删除。

**窄页族另有一条宽度契约**（2026-10-12 统一，2026-10-13 加入消息中心，2026-10-14 加入客服中心，
2026-10-15 随会员体系重构换血：`Checkin` / `PointsHistory` 退出，`MemberBenefits` / `MemberGrowth` / `UserCheckin` 加入）：
会员中心 / 会员权益详解 / 成长值 / 每日签到 / 会员套餐 / 积分中心 / 我的优惠券 / 消息中心 / **客服中心**这些
阅读型页面用 `.page-shell--narrow`，
宽度只认 `--container-page-narrow`（`clamp(960px, 72vw, 1180px)`，随视口收敛）。
页面自己**不得**再声明 `max-width`，否则同族页面在宽屏上会各走各的比例 ——
`test/componentClasses.test.js` 的「窄页族宽度契约」用例把关。
`--container-narrow`（1000px）保持固定值不动：它是 Hero / KamiSection /
NotFound 里几处 `calc(var(--container-narrow) * N)` 派生宽度的基准，也是
About / Footer / Kami / Tool 这几个页面的固定页宽，改成流体值会让它们一起漂移。
（2FA 页原先也用它压窄，改造为工具页骨架后已改为整宽 + 页壳，不再依赖这个令牌。）
个人中心（`/user/profile`）**有意不进这一族**，它是「会员摘要单卡 + 我的服务」前置区块的单栏页面；4.6.0 起身份条与会员条合成一张 `.profile-summary`，资料编辑收进「编辑资料」按钮打开的弹层（生日日历再 teleport 出弹层），签到收进摘要卡右上方，不再有常驻双栏资料区、独立会员卡与下方的签到卡。

带吸顶侧栏的页面统一用 `top: calc(var(--navbar-height) + var(--space-unit) * 2)`
让出粘性顶栏的高度（`≤767px` 时顶栏是 `var(--navbar-height) * var(--mobile-nav-scale)`）。

### 9.9.1 首页版式：目录型首页（4.34.0）与首屏收放的第二次校准（4.35.0）

首屏只有一个任务 —— 让人知道「这里卖什么、从哪进去」。旧版把整屏留给 hero：
1440×900 下 844px 只有一句标题加一块几乎空白的品牌卡，分类与商品一件都看不到（页高 4460px）。

| 项 | 4.33.0 | 4.34.0 | 4.35.0 | 依据 |
| --- | --- | --- | --- | --- |
| Hero 高度 | `calc(100vh - navbar)` = 844 | `clamp(440px, 62vh, 620px)` | `clamp(500px, 70vh, 740px)` | 首屏要露出下一区块的开头，但也不能只剩「目录页」的份量 |
| 首屏标题 | `--fs-display` 32（桌面）/ ×0.7 = 22.4（手机） | `--fs-hero` 48 / 47 / 40 / 36 / 32 | `--fs-hero` 60 / 52.6 / 42.6 / 36.4 / 34 | 60 是 6 个汉字在 1152 版心上仍能一行放下的上限 |
| 导语 | 14（body） | `--fs-hero-lead` 18 → 15 | 19 → 16 | 首屏副文 18–20，行长 42ch |
| 右侧视觉 | 星标 + 店名 + 口号（365×208） | 品牌头 + 三条承诺 + 会员速览（340） | 品牌徽标盘（`/favicon.ico`）+ 三条承诺三栏（360，贴右缘） | 通用星标撑不起一屏右侧重量；徽标要能指认品牌 |
| 区块头到内容 | `--section-gap` 64 | ×0.5 = 32 | 不变 | 间距阶：块间 64 / 组间 32 / 元素 8·16 |
| 移动端区块标题 | `calc(--ec-h2-size × --mobile-title-scale)` = 14 | ×0.9 = 18 | 不变 | 14 与 `.ec-product__title` 同级，区块读不出层级 |
| 商品栅格 | `auto-fill minmax(280px, 1fr)` → 1440 只有 3 列 368 | ≥1200 强制 4 列 270、≤767 2 列 | 首页只取 **8** 件（4×2 / 2×4 都排满） | 4×270 + 3×24 = 1152，正好等于内容宽 |
| 分类栅格（手机） | 1 列，单卡 150 高 | 2 列瓦片 170×130 | 2 列「小海报」瓦片 170×144（说明两行 + 右上角 ›） | 4 张分类卡从 2 屏收成 1 屏，同时保住「这块里有啥」 |
| 分类图标 | 逐项 `emojiToIconName(icon_url)` | 同左（三项撞车成 💬） | `assignCategoryIcons()`：slug → 中文名 → emoji，撞车顺延备用池 | 数据里三项 `icon_url` 完全相同，纯 emoji 映射必然重复 |

两条与令牌测试有关的注意事项：

- `--fs-hero` / `--fs-hero-lead` 是**本站自建的两个令牌**（EC 只有 7 级字阶，首屏需要第 8 级），
  用 `clamp()` 而不是缩放系数，所以任何视口都落在整数档附近；
  它们定义在 `variables.css` 的 A6 段，必须被至少一处样式引用（`test/designTokens.test.js` 的死令牌检查）。
- `@media (min-width: 1200px)` 的列数覆盖**必须写在 `.products-grid` 基础规则之后**，
  否则会被基础规则盖掉（4.34.0 第一轮验证就踩过：仍是 3 列 368px）。

品牌徽标的三个硬约束（改这块前先看）：

- **用图片不用图标**：`public/favicon.ico` 是 256×256 单帧 ICO，96 显示尺寸下仍清晰；
  它是全站唯一的真徽标，`AppIcon name="star"` 只是通用线性图标，两者不能互换。
- **徽标盘恒定白底**：logo 主色是深藏青（约 `#2A2D7A`），放在暗色主题的 `--bg-surface-2` 上
  只有约 1.6:1。品牌牌在深色界面上用白底是常规做法，所以盘面取 `--ec-neutral-0`，只有外圈描边跟随主题。
- **`alt=""` + `aria-hidden`**：旁边的 `.hero-panel-text` 已经是店名，读屏不该把品牌念两遍。
  （4.36.0 起徽标搬去顶栏：`<img alt="">` 仍在 `aria-hidden` 的 `.logo-icon` 里，读屏读的是 `.logo-text` 的店名。）

### 9.9.2 首页首屏：铺满一屏 + 招牌货架 + 星野（4.36.0）

4.35.0 的首屏是「品牌名片」（高度 70vh、右侧徽标盘）。4.36.0 按需求把它推回**铺满一屏**，
但这次不是靠调大留白，而是把右栏换成**真商品**，让一屏里同时有「气质」和「卖什么」。

| 项 | 4.35.0 | 4.36.0 | 依据 |
| --- | --- | --- | --- |
| 首屏高度 | `clamp(500px, 70vh, 740px)` | `calc(100svh - var(--navbar-height))`，单列与手机同口径 | 用户要求「铺满屏幕、恢复首屏气势」；`svh` 处理手机地址栏伸缩 |
| 首屏标题 | `--fs-hero` 上限 60 | 上限 **84**（1440 73.1 / 1920 84 / 1024 59.8 / 768 46.3 / 390 40） | 60 是「6 字一行」的下限式上限；吃满一屏后大字号才不显空 |
| 右侧视觉 | 品牌徽标盘 + 三条承诺三栏 | **本期招牌**：`shopInfo` 前三件，01 跨两列 + 02/03 并排，整块可点 → 详情；末尾「看全部商品 ›」 | 首屏要回答「卖什么」；货架的图与下方商品卡同口径 16/10 |
| 品牌徽标 | 首屏右栏 96 白盘 | 移进**顶栏**替换 `logo-icon`（24px；手机 ×1.25 + 浅色托盘） | 「一眼指认品牌」是顶栏的活，首屏重复放 logo 等于浪费一块版面 |
| 分类卡 | 竖排卡片（图标在上） | **左右结构**：图标 52 左 / 名称 + 单行省略描述右 / › 圆钮最右；桌面 2 列、≤991 单列 | 左右结构让 4 张卡从 2 屏收成半屏（卡高 213 → 70），描述恒一行不再撑高 |
| 背景动效 | 无 | 两层 CSS 星点（160px / 320px 网格，130s / 190s 反向）+ `--accent` 15% 辉光（16s 呼吸） | 静态大留白在铺满一屏后会显空；星点是「星辰商行」唯一不违和的动态语言 |
| 手机货架 | — | ≤991 三张等宽横排；≤575 只留主推一件 | 手机上一大两小会把货架拉到 320px，首屏立刻被推出屏幕 |

三条实现约束（改这块前先看）：

- **商品名取 `main_title`**：`/shop/getProducts` 下发的是 `main_title` / `main_image_url` / `price`，
  不是 `title`。4.36.0 第一版用 `product.title` 渲染，结果三张卡只有价格没有名字。
- **封面裁切 `object-position: center 38%`**：商品图是 640×640 方形（占位图底还带一行说明字），
  放进 16/10 的框里居中裁会把说明字切半截贴在边缘。与 `ProductCard` 一致保留 `object-fit: cover`，
  只把取景偏上。
- **动效只动 `transform` / `opacity`**，并在 `prefers-reduced-motion: reduce` 下全部 `animation: none`；
  星点用 `color-mix(in srgb, var(--accent) …)` 取色，深浅两套主题不需要各写一段。
- **封面按视口高度收口**：主推封面 `max-height: min(36vh, 360px)`、小卡 `min(20vh, 200px)`。
  首屏是 `100svh` 的定高容器，只按宽度算 16/10 比例时，1440×765 这类矮屏会把「看全部商品」顶出折线。

### 9.9.3 首页首屏：展台 + 缩略图换页器，手机端按手机的路子重排（4.37.0）

4.36.0 的首屏右栏是「一大两小货架」：三件商品同时出现，但每一件都很小，鼠标扫过去只有「一堆图」。
4.37.0 换成**单件展台**——一次只讲一件，想换就点缩略图，不点就 7s 自己换。左侧文字块**一行未改**。

| 项 | 4.36.0 | 4.37.0 | 依据 |
| --- | --- | --- | --- |
| 右栏形态 | 一大两小货架（三件同时出现） | **展台**：4/5 竖幅主图（左）+ 三枚缩略图换页器（右），顶 `01 / 03` 计数，底小圆点 + `看全部商品 ›` | 商品图的细节（卡密图形、衣服版型）在小格子里读不出来；一次一件才看得清 |
| 轮播 | 无 | **7s 自动**；悬停 / 键盘聚焦 / `document.hidden` / `prefers-reduced-motion` 任一成立即停；手选后重新计时 | 自动轮播是「展台」的默认期待，但抢焦点是原罪：只要有交互意图就必须停 |
| 星野 | 近层 130s 位移 90px（≈0.7px/s，肉眼等于静止） | 近层 120px 网格 **52s**（≈2.3px/s）、远层 300px 反向 96s、闪烁层 7s、辉光 18s、两枚流星 14s/23s | 用户反馈「没看到动态」——动效速度必须落在可感知区间（≈2px/s 起步），过慢等于没有 |
| 首页结构 | Hero + Categories + Products + Tools | **Hero + Products + Tools**（`CategoriesSection` 从首页移除） | 顶栏「商品分类」已是常驻入口，首页再铺一遍只是把商品推到第二屏 |
| 首屏 CTA 落点 | `.categories-section` | `#hot-products-section`（`HotProductsSection` 根节点） | 分类区不在首页了，落点必须跟着改，否则两个 CTA 都会滚到空处 |
| 手机端顺序 | 标题 → 导语 → CTA → 承诺 → 货架（货架在第五屏位置） | 标题 → **展台** → 导语 → CTA → 承诺（`.hero-content{display:contents}` + `order`） | 手机上一屏只够一件事：先看见卖什么。做法是让文字块不再成盒，子项直接参与首屏 flex 排布 |
| 手机端高度 | `calc(100svh - 顶栏)` | 再减 `--bottom-nav-height` | 不减的话最后一行承诺被底部固定导航压住（390 实测导航顶边 780，内容到 736） |
| 手机端区块头 | 居中三行（图标+标题 / 说明 / 查看全部），高 100 | **左对齐两行栅格**：标题 + 右侧「查看全部」同基线，说明一行省略，高 **50** | 手机上信息密度优先；居中三行在 390 宽下每行都是短句，垂直浪费一半 |
| 手机端商品标题 | 两行（EC 基线 `min-height: 2×1.5em`） | **一行**（`-webkit-line-clamp: 1` + `min-height: 1.5em`） | 双列卡片下两行标题会把同一行的两张卡拉成一高一矮 |

三条实现约束：

- **编号只挂当前缩略图**：三枚缩略图各带一块白标签会把 84px 的图压成碎片；「第几张」由顶部计数与当前项描边承担。
- **停止条件要写全**：`prefers-reduced-motion` 之外的三个（悬停、聚焦、页面隐藏）都是「用户正在看这一张」的证据，
  少写一个都会出现「刚点开就被换走」。手选后重新计时同理。
- **`order` 依赖 `display: contents`**：`.hero-content` 一旦恢复成盒子（比如为了加背景），`order` 立刻失效，
  手机端顺序会静默回退到桌面顺序——改这块前先确认它是 `contents`。

### 9.9.4 首页首屏：轨道陈列 + 星野去故障感 + 桌面区块头两行（4.38.0）

4.37.0 的展台被用户判为「图集控件」并要求**整体重做**。这一版不改造，直接换一套构图：
商品**立在轨道中心**，两条极淡椭圆环从左右切过画面 —— 与品牌徽标（行星 + 光环）同一套视觉语言，
记忆点是「被星环抱着的商品」。换页器从缩略图换成**环下的三个等宽数字节点**。

| 项 | 4.37.0（展台） | 4.38.0（轨道陈列） | 依据 |
| --- | --- | --- | --- |
| 右栏主体 | 4/5 竖幅主图 + 右列三枚 84px 缩略图 | 4/5 竖幅主图（`.hero-orbit-frame`，380 宽）+ 两条椭圆环 | 缩略图既当导航又承载封面信息，84px 里挤着图、编号、描边；主图本该是唯一主角 |
| 换页器 | 一列缩略图（选中项描边 + 编号） | **环下三个等宽数字节点**（`01/02/03`，当前项实心 accent），与 `看全部商品 ›` 同一条发丝线 | 节点只回答「第几件」，长什么样交给主图 —— 一个控件只干一件事 |
| 换页动效 | 主图直接替换 | 交叉淡入（`--ec-dur-base` + `--ec-ease-out`，enter `scale(1.015)` / leave `scale(0.99)`） | 同一张画框里换内容，横移会读成「翻页」；淡入读成「显影」 |
| 星野漂移 | `-120px, -90px`（对 120px 格子，垂直不是整数倍） | `-120px, -120px`（近层）/ `300px, 300px`（远层） | 平铺纹理位移必须是格子尺寸的整数倍，否则每轮结束瞬跳 → 整片「闪一下」 |
| 流星 | 两枚 14s / 23s 的斜掠亮线 | **整层删除** | 用户反馈「突然一个亮线滑下来是啥」——一个与内容无关、只能被读成装饰的动效，不如没有 |
| 闪烁 / 辉光 | 7s `opacity .35 ↔ .95`、18s `.55 ↔ .92` + `scale(1.06)` | 26s `.42 ↔ .50`、34s `.5 ↔ .62` + `scale(1 → 1.02)` | 星野是底噪不是主角；跨度过大时注意力会被边缘吸走 |
| 桌面区块头 | 三行居中（图标+标题 / 说明 / 查看全部），高 100 | **左标题 + 右侧出口两行栅格**，说明单行省略，出口跨两行右对齐，高 **54** | 首页只剩两个区块头，三行每块白占约 46px；扫读应从左上进入、出口在右 |

三条实现约束：

- **平铺纹理位移只能取格子尺寸的整数倍**：改 `background-size` 时同步改 `@keyframes` 的位移量，
  否则动画循环点会变成一次可见的跳变（这是「突然一闪」的全部成因）。
- **环是装饰，必须压到低对比**：外环虚线 `color-mix(accent 38%, transparent)`、内环实线 24%；
  再亮一档就会和主图抢注意力，商品反而看不清。
- **单列时环要收进版心**：`≤991` 把环宽改成 `100% - 2 单元`、`≤767` 改成「略宽但更高」的椭圆
  （`height: 100% + 8 单元`），否则环的两端会被屏幕边缘切断，读起来像裁切错误。

### 9.9.5 首页首屏：右栏改通顶橱窗 + 星野四层带视差（4.39.0）

4.38.0 的轨道陈列仍是「一张卡 + 两条环」。用户这次直接点破了这个惯性：**「为什么一直围绕卡片进行设计？」**
所以这一版不再在卡片上做减法，而是把**卡片的容器本身**换掉 —— 右栏是一块从导航栏底边一路落到折线的
通顶竖幅，只切掉右上角；商品图铺满整块（无内边距、无圆角、无阴影），信息与换页器压在图上。

| 项 | 4.38.0（轨道陈列） | 4.39.0（通顶橱窗） | 依据 |
| --- | --- | --- | --- |
| 右栏容器 | 380px 宽竖幅卡 + 两条椭圆环 + 卡片阴影 | **通顶竖幅**（桌面约占 42vw，右缘出血到视口边），只切右上角 24px | 卡片一出现就在说「这是一个组件」；通顶竖幅说的是「这是版面的一道空间」 |
| 环 | 两条椭圆环作为主视觉 | **去掉环**，改由通顶的纵向比例本身提供「竖」的力量 | 环是为了让卡片看起来不像卡片 —— 去掉卡片，环就多余了 |
| 商品名 | 卡下方居中，浅色卡面上 | 压在**左下角双层薄纱**上（竖直压底 + 水平保左缘），白字 30px | 名字贴着图走，图与名才是一个整体；分开摆就又是「图 + 说明」的卡片式关系 |
| 换页器 | 环下三个等宽数字节点 + 一条发丝线 | **右缘竖排刻度** `01/02/03`（当前项左侧拉一条 accent 竖线） | 竖排刻度顺着画面的竖势，且不占版面横向空间 |
| 出口 | 与节点同一行的 `看全部商品 ›` | 右下角，与刻度同一条基线 | 出口与换页器同处一条视线，扫读路径「图 → 名 → 刻度 → 出口」不折返 |
| 图与文字的关系 | 卡片外：图在上、文字在下 | 卡片内：图是底、字压在图的下缘（`mask-image` 让图自己淡出） | 示例素材底部自带一行说明字，压在薄纱后仍会隐约透出；让图淡出才彻底 |
| 星野层数 | 三层点阵（120 / 200 / 300）+ 1 闪烁 + 2 星云 + 辉光 | **四层点阵**（120 / 200 / 300 / 150，52s / 78s / 96s / 140s）+ **2 闪烁**（26s / 9s 错峰）+ 2 星云 + 辉光 | 三层里有大段空黑读起来像噪点；第四层细密尘埃填掉缝隙 |
| 星野分布 | 全屏均匀 | `mask-image` 做**上密下疏**（底部 2% 全透、34% 起满） | 天空本来就是越靠地平线越稀；均匀点阵是壁纸不是星空 |
| 视差 | JS 每帧写 `--sky-shift`，系数 0.14 | 同一条链路保留（实测 420px 滚动 → 58.8px 位移） | 只更新一个变量、位移留在合成层，比逐层 `translate` 便宜 |

三条实现约束：


### 9.9.6 首页首屏：右栏改成站点目录（4.40.0）

4.39 的通顶橱窗已经不「像」卡片了，但它仍然**是商品**。用户这次的判词更根本：
**「为什么要围绕商品进行设计？依旧是商品卡片，只不过换成轮播形式」** —— 换页形式不是问题，
「首屏以商品为主体」才是问题。所以 4.40 把右栏的**主体**换掉：不放图、不轮播，只放一份四行目录。

| 项 | 4.39.0（通顶橱窗） | 4.40.0（站点目录） | 依据 |
| --- | --- | --- | --- |
| 首屏主体 | 一件商品的巨幅图 | **四个入口的文字索引** | 首屏的任务是回答「这里是什么、从哪开始」，不是替用户挑一件商品 |
| 图形元素 | 出血商品图 + 竖排刻度 | 只有文字 + 发丝线 + **虚线引线** | 一旦出现图片或色块，它就会重新变成卡片的变体 |
| 换页 | 7s 自动轮播 + 刻度 | **无**（目录不需要换页） | 四个入口同时可见，比一次看一件更重要 |
| 商品信息 | 名称 + 三段式价格压在图上下缘 | 全部移除，交给下一屏「热门商品」 | 同一信息在首屏与商品区各出现一次就是重复噪音 |
| 第三项落点 | — | `/member/benefits`（**不是** `/member`） | `/member` 要求登录，游客点进去会被弹回首页；权益详解页刻意对游客开放 |
| 手机端 | 橱窗压成横带（占 ~400px） | 目录四行（占 ~300px），首屏容得下「导语 → CTA → 目录 → 承诺」 | 手机上首屏的竖向预算更紧，目录比大图更省 |
| 星野 | 四层 + 视差 | 原样保留 | 这一版只动右栏与两栏宽度，背景不动 |

实现约束：

1. **`.hero-content { display: contents }` 与 `align-items` 的坑**：基础规则为两栏栅格写了 `align-items: center`，
   手机端切成 flex 列之后它会让每个子项缩成内容宽（按钮变成一小块 102px）。手机端必须显式写回 `align-items: stretch`。
2. **目录不要加底色块**：`.hero-index-row` 悬停时只浮出左侧 accent 发丝线、箭头右移 4px，不铺背景、不改行高 ——
   一旦有背景，它就从「目录的一行」变成了「入口卡」。
3. **引线用 dashed 不用 dotted**：1px 的点在高分屏上会被抹成灰雾，读不出「引线」。

> 4.39 那套「通顶竖幅 + 单列 flex 横带 + 商品图遮罩」的三条实现细节随橱窗一并删除，
> 只在 CHANGELOG 留有记录；星野的四层参数与相位在下文 §9.9.7 继续有效。

### 9.9.7 首页首屏：右栏改星图 + 星野与下方衔接（4.41.0）

4.40 的目录解决了「不放商品」，但用户对它的判词是**「目录的设计不怎么满意，参考新颖的设计」** ——
四行文字加引线是对的（信息清楚），但它读起来像一个后台菜单，不像这家店该有的第一屏。
第二条意见更具体：**「hero-sky-nebula 和下面内容不搭，滑下去感觉像是两个页面」** ——
首屏自带一片天，滚过去却是素白的商品区，中间没有过渡。

#### 三案与裁决

| 案 | 主张 | 五轴（层级/节奏/一致/记忆/风险） | 结论 |
| --- | --- | --- | --- |
| A 保守 | 目录加轮播缩略图、加分类小图标 | 3/3/2/1/3 = 12 | 出局：又回到「入口卡」 |
| B 主流 | 大标题 + 三个特性图标行（Linear 式） | 3/3/3/2/3 = 14 | 出局：与下方「三条承诺」重复 |
| C 选中 | **星图**：徽标居中，四条辐线放射到四个星点 | 3/3/3/3/2 = 14 | 记忆点唯一；与 logo（行星 + 光环）同源 |

裁决：**选 C**；代价 —— 星图是图形，四个入口的可扫描性弱于列表（找「会员」要多看一眼）；
证据 —— 四个节点在 1440 下的横向跨度 892→1206px，互相不遮挡，且每个节点都有中文名 + 等宽英文；
改选条件 —— 若入口增加到 6 个以上，放射会被挤成花，应回到「两列分组列表」。

#### 从「目录」到「星图」改了什么

| 项 | 4.40.0（目录） | 4.41.0（星图） |
| --- | --- | --- |
| 结构 | 四行横排，编号 + 名称 + 说明 + 引线 + 箭头 | 圆心徽标 + 四条辐线 + 四个星点，名称挂在点下 |
| 阅读方式 | 从上往下扫（列表） | 先看中心、再沿辐线看四周（放射） |
| 图的角色 | 无（只有线与字） | 有：徽标 + 两条刻度环 + 一道虚线光环 |
| 次序暗示 | 编号 01–04 暗示优先级 | **没有编号**，四个入口等权 |
| 动效 | 无 | 刻度环 240s 反向慢转、星点 7s 错峰呼吸、辐线 9s 呼吸 |
| 手机端顺序 | 第 5（CTA 之后） | 第 3（标题之后）—— 图形先给看，文字后给读 |

#### 实现约束（改星图必读）

1. **容器必须是正方形**：四个节点用百分比定位（`left/top = 50% + dx/dy`），容器一变扁，
   星图就被拉成椭圆。`.hero-radial-plane { aspect-ratio: 1 }` 是硬约束。
2. **只有放射，没有连接线**：把四个入口用折线连起来会读成「先分类 → 再工具」的动线，
   而它们之间没有先后。放射只表示「围绕同一个圆心」。
3. **点与文字分离**：`.hero-radial-node` 的坐标给的是**点**，文字用绝对定位挂在点下方 2.4 单位处 ——
   否则辐线端点会落在「点 + 文字」这个盒子的中心，看起来像没接上。
4. **局部 CSS 变量要进白名单**：`--angle / --dx / --dy / --delay` 由模板 `:style` 注入，
   必须在 `test/designTokens.test.js` 的 `RUNTIME_SCOPED_VARS` 里登记，
   否则「引用的令牌必须已定义」这条会红（与 `--i`、`--sky-shift` 同一条规矩）。

#### 星野与下方内容的衔接（用户第二条）

根因不是星云不够美，而是**天空有边界**：`.hero-sky` 到 `.hero` 底边为止，滚动时那条边就是
一道看得见的地平线，于是「一屏天」和「一屏白」被读成两个页面。三层治理：

| 层 | 做法 | 为什么 |
| --- | --- | --- |
| 天空自身 | `.hero-sky { mask-image: linear-gradient(to bottom, black 58%, transparent 100%) }` | 让星点与星云在首屏下三分之一处开始退场，而不是到边为止 |
| 星云亮度 | `--one` 的 accent 从 17% 收到 **13%** | 它原本是全屏最亮的一块，和素净的商品区并置时最像「另一个页面」 |
| 页面接缝 | `.hero::after` 用 `linear-gradient(to bottom, transparent, var(--bg-page))` 盖最后 14vh | 首屏结束时两侧是同一个颜色，滚动时不会有可见边界 |

星野四层参数（4.41.0 未改位移，只改了上面三处）：

| 层 | 格子 | 位移 / 周期 | 说明 |
| --- | --- | --- | --- |
| 近 | 120px | `-120px, -120px` / 52s | 6 颗星点，最快，负责「动」 |
| 中 | 200px | `200px, -200px` / 78s 反向 | 3 颗，速度介于远近之间 |
| 远 | 300px | `300px, 300px` / 96s | 3 颗，几乎不动，提供「无限远」 |
| 尘埃 | 150px | `-150px, 150px` / 140s | 5 个 0.9–1.1px 小点，填掉空黑 |

#### 实测（Edge headless，7 档）

| 视口 | 页高 | 星图直径 | 首屏高 | 横向溢出 | 控制台错误 |
| --- | --- | --- | --- | --- | --- |
| 1920×1080 | 2973 | 480 | 1024 | 0 | 0 |
| 1440×900 | 2793 | 480 | 844 | 0 | 0 |
| 1424×765 | 2658 | 480 | 709 | 0 | 0 |
| 1024×768 | 3161 | 429 | 712 | 0 | 0 |
| 768×1024 | 4320 | 384 | 968 | 0 | 0 |
| 390×844 | 3227 | 256 | 788 | 0 | 0 |
| 320×720 | 3172 | 256 | 680 | 0 | 0 |

四个节点实测直达：`/categories`、`/tool`、`/member/benefits`、`/about`（游客态，未登录不被弹回）。
暗色下：页面 `#0B0E14`、徽标盘 `#12161F`、节点名 `#E8EBF2`、刻度环 `accent/30%`。

#### 本轮被推翻的旧判断

4.40 的结论是「首屏该回答『这里是什么、从哪开始』，所以用目录」——**结论对，形式错**。
目录把这件事做得像一张菜单；这一版承认：首屏除了信息，还要**交代这家店的气质**，
所以把同一组入口画成与品牌同源的星图，信息量不减，记忆点回来了。

### 9.10 导航栏排版修复（第三轮）

| 问题 | 根因 | 修法 |
| --- | --- | --- |
| Logo 与下方内容左右错位 20px | 导航用 `--container-max`(1320)，商品/工具/卡密区块用 `--container-content`(1280) | 令牌层只留 `--container-max`，全站一条装订线 |
| 导航链接会压到搜索栏上 | `.navbar-menu` 曾是 `flex: 1`（basis 0）+ `min-width: 0`，而 `.menu-list` 不换行 → 宽度不足时菜单盒被压到 0，链接溢出 | 菜单改 `flex: none` 不参与伸缩；`≤1199` 再收一档密度 |
| 导航项与操作区之间是一个大空洞 | 菜单 `flex: 1` 吃掉了全部剩余空间 | 曾把搜索栏改成可伸缩来填满空洞。**后来搜索收成了一个图标（浮层展开，不参与布局）**，空洞由 `navbar-actions` 的 `margin-left: auto` 解决 |
| 展开 320px 的搜索框会把顶栏顶出屏幕 | 搜索框若参与文档流，1024px 与手机上 Logo + 菜单 + 五组图标的总宽会超视口 | 展开态改为**绝对定位浮层**（`right: 0` + 宽度 `min(输入框高度 × 8, 100vw - 边距)`），相邻元素不再被推挤 |
| 底边那一像素没有背景/模糊 | `::before` 的 `inset: 0` 只覆盖 padding box，边框区域露出页面内容 | 边框移到 `::before` 上，背景 + 模糊 + 边框同层铺满整高 |
| 菜单项可点区域只有约 21px | `.menu-link` 是 `padding: 4px 0` | 改为整条通高（tab 式），下划线落在导航栏底边上 |

### 9.11 组件套件（第四轮：第三批规范 21 节）

第二批只做到「组件尺寸」，这批是完整的交互组件，拆成四个分片文件
（按族划分，不按页面）。**2026-10-25 做过一次整族清理**：规范给了 19 族，
其中 9 族在全站 0 个使用点，已连同它们的令牌一起删除（跳号即已删）：

| 文件 | 现存 | 已删 |
| --- | --- | --- |
| `ui-kit-form.css` | §1 下拉/选择器、§2 复选框、§4 开关 | §3 单选框、§5 滑块 |
| `ui-kit-nav.css` | §8 选项卡 | §6 步骤条、§7 手风琴、§9 面包屑 |
| `ui-kit-data.css` | §10 表格、§11 日期选择器 | §12 文件上传、§13 评分 |
| `ui-kit-feedback.css` | §16 骨架、§17 空态、§18 徽标、§19 滚动条、§21 通用状态 | §14 气泡、§15 抽屉 |

删除判据是**全站 0 引用**（含模板字面量与动态拼接，用子串搜索复核），
不是「暂时没人用」—— 因此 `test/kitAllowlist.js` 那张「规范已给、页面还没写」的
白名单随之失去存在理由，当前是空表且应当保持为空。

`main.js` 的引入顺序是 **variables → global → 四个分片**：分片要覆盖基础层的旧实现
（骨架屏动画、滚动条、`.u-field-error` 三处已从 `global.css` 删除）。

**先做减法再落地**。规范里大量取值与第二批逐值相同，能复用就不新增：

- §1 下拉触发器那张 8 行表**只产出 2 个新令牌**（箭头尺寸与颜色）——
  高度/内边距/圆角/字号/描边分别与 `--input-height` / `--input-padding-*` /
  `--radius-input` / `--input-font-size` / `--stroke-*` 逐值相同。好处是下拉框与相邻
  输入框**天然对齐**，不需要 `calc()` 凑。
- `--dropdown-shadow` **没有登记**：§1 的面板阴影取值与既有的 `--shadow-float` 相同
  （tech `0 8px 24px rgba(0,0,0,.4)` / glass `0 8px 32px rgba(99,102,241,.12)` /
  bento `0 4px 16px rgba(0,0,0,.08)` / neo `6px 6px 0 #000000` / mono `none`），
  于是共用，并在 `themeContract.test.js` 留了一条**反向断言**防止日后又拆开。

**死令牌白名单**（`test/kitAllowlist.js`）：`designTokens.test.js` 要求「已登记的令牌必须有人用」，
白名单是它唯一的豁免口，四条规则 —— 未登记引用失败；已登记无人用且不在白名单失败；
在白名单允许但必须写明 `family` 与 `expectedConsumer`；**在白名单却已有人用则失败**。
第四条是关键：白名单只能缩小，不能腐烂。
**当前白名单是空表** —— 9 个 0 引用的族已删除，剩下的令牌全部有人用。
新增组件族时若短期内没有页面消费，正确做法是**先写页面再落样式**，
而不是往白名单里加一行。

**标记契约**（接线时必须遵守，否则样式不生效）：

| 组件 | 约定 |
| --- | --- |
| 半星 | `[aria-checked="mixed"]`（整星 `"true"`，空星无属性） |
| 表格 | `.u-table` 是真 `<table>`，假定 `thead`/`tbody`；`aria-sort` 放 `th`、`aria-selected` 放 `tr`；**无 sticky 表头**（规范未给 max-height） |
| 日期选择器 | 只读 `aria-readonly="true"` 在 `.u-datepicker` 根上；「今天」要同时给 `color` 与 `box-shadow`（标记值用 `currentColor`） |
| 半星 | 已随评分族删除 |
| 表格 | `.u-table` 是真 `<table>`，假定 `thead`/`tbody`；`aria-selected` 放 `tr`；**无 sticky 表头**（规范未给 max-height）。排序列（`aria-sort`）的样式已删，需要时按 `variables.css` 的 C10 段补回 |
| 日期选择器 | 只读 `aria-readonly="true"` 在 `.u-datepicker` 根上；「今天」要同时给 `color` 与 `box-shadow`（标记值用 `currentColor`） |
| 下拉 | `.u-select-panel` 不滚动、`.u-select-list` 滚动（否则搜索型下拉的搜索框会跟着滚走） |
| 聚焦 | 分片**不抹掉**全局 `:focus-visible` 的 outline，而是叠加 `box-shadow: var(--focus-ring)` —— 强制色/高对比度模式下仍可见，这是无障碍底线 |
| 加载圈 | 区块级用 `global.css` 的 `.u-spinner`；按钮内联圈已由 EC 的 `.ec-btn.is-loading` 提供 |
| 字段错误 | 挂在外层 `.u-field` 上（`.u-field-error` / `.u-field-success` 作子元素，样式在 feedback 分片） |

**视觉复核怎么做**（`bsk` 不可用时的替代路径）：把 `variables.css` + `global.css` + 四个分片
内联进一个静态 HTML，再用 headless Chrome 截图 + 读 computedStyle。
这条路径发现过的真问题：渐变按钮的 `background-color` 是 transparent，
对比度探针会一路取到页面底色、测出 1.00 的假失败 —— 必须单独算渐变的三个 stop。

### 9.12 组件套件（第五批：会员与邮件域，前缀 `.u-mm-`）

会员与邮件是**业务复合件**，既不是 `.u-*` 原子层（按钮/输入/标签），也不是 `global.css` 的
`.ui-*` 通用复合层（卡片/抽屉），因此单独成第五个分片 `src/assets/styles/ui-kit-member.css`
（24 节、208 个选择器块、全部由既有原子拼装，不定义任何新令牌）：

| 段 | 覆盖 |
| --- | --- |
| §1–§4 共享层 | 区块壳 `u-mm-section`、**四态容器 `u-mm-state`**（未登录/骨架/错误/空态）、分页壳 `u-mm-pager`（元信息行 `u-mm-meta` 于 2026-10-25 删除：0 引用） |
| §5–§19 会员域 | 等级徽章、身份卡、资产摘要卡、成长进度、权益格、等级阶梯、权益矩阵、套餐卡、优惠券卡、签到格、积分余额、流水行、任务条目、商城条目、待办条 |
| §20–§24 邮件域 | 通知条目、偏好开关行、联系邮箱、台账统计卡、台账行 |
| §25 布局 | 原 `u-mm-hub` / `u-mm-detail` / `u-mm-split` 三个页面骨架已于 2026-10-25 删除（0 引用） |

三条纪律（与其余分片一致，`test/designTokens.test.js` 与 `test/componentClasses.test.js` 守着）：

1. **只定义 `.u-mm-*` 类** —— grep 复核过，文件里除三条 `@media` 外没有任何裸元素/全局选择器，
   所以「引入但页面还没用」时**零视觉影响**（这正是本次能安全先落分片、再逐页迁移的前提）。
2. **只用令牌**，不写字面颜色/尺寸；**几何值五主题完全一致**（不定义令牌即天然满足）。
3. **断点只用 1199 / 991 / 767 / 575 字面量，且每个断点在本文件里只出现一次**。

它解决的三个已存在的事实问题（写在文件头）：**四态被六个页面各抄一遍**（`*_state` 类名六套）、
**权益矩阵的列定义有两份**（`MemberBenefits.vue` 与 `MemberGrowth.vue` 各写一份 `MATRIX_COLUMNS`）、
**邮件偏好键二次硬编码**（`constants/mail.js` 的 `PREFERENCE_KEYS` 与 `Mail.vue` 的 `draft` 各写一遍）。

> 现状（2026-10-16）：分片已纳入构建与共享样式守卫，迁移按页面逐个走（先共享层的四态/区块壳，
> 再域件），每页独立提交。**已完成**：七页的四态收敛到 §2（`Member` / `MemberPlans` /
> `MemberGrowth` / `Coupons` / `Points` / `UserCheckin` / `Invite`）；**矩阵列定义已收敛**到
> `constants/member.js` 的 `MEMBER_MATRIX_COLUMNS` + `memberMatrixColumns()`（两页只覆盖各自标题）；
> **邮件偏好键已收敛**到 `constants/mail.js` 的 `PREFERENCE_KEYS`（`Mail.vue` 的草稿由它生成）。
> 文件头列的三个既有问题至此都已消除，**只剩域件（§5–§25）的逐页迁移**。
>
> 域件迁移进度：**已迁移** `/coupons`（§13 券卡 + §4 分页壳）、`/user/checkin`（§14 签到格）、
> `/points`（§15 余额 + §16 流水 + §17 任务 + §18 商城条目 + §4 分页壳）、`/mail`（§20 通知条目 + §21 偏好行 +
> §22 邮箱卡 + §23 统计卡 + §24 台账 + §4 分页壳）、`/member`（§6 身份卡 + §7 资产摘要 + §8 成长进度 +
> §9 权益格 + §19 待办条 + §23 统计卡）、`/member/plans`（§12 套餐卡 + §23 统计卡，等级阶梯随
> `MemberLevelLadder` 走 §1 + §10）、
> `/member/growth`（§1 + §8 + §10 等级阶梯 + §11 权益矩阵 + §16 明细行 + §4 分页壳）、
> `/member/benefits`（§11 权益矩阵 + §26 的「一档一卡」移动端降级 + §2 空态；八项权益的富卡片
> 是「说明书」式内容，与 §9 概览格的内容模型不同，按变更记录显式留边界）；
> **待迁移** 页面级骨架 §25（§5 等级徽章只在页面内联使用，未单独建模条目）。

### 9.13 组件套件（第六批：工具页骨架，前缀 `.tool-`）

五个工具页要长得一样，因此把它们共用的骨架单独成第六个分片
`src/assets/styles/ui-kit-tool.css`（7 节，全部由既有原子拼装，**不定义任何新令牌**，
因此 `test/kitAllowlist.js` 保持为空）：

| 段 | 覆盖 |
| --- | --- |
| §1 布局 | `tool-layout`（主区 + 侧栏两列）、`tool-layout--single`、`tool-main`、返回按钮、页头里的标题图标与「需卡密」标注 |
| §2 面板 | `tool-panel`（与 `.ui-card` 合写）、面板标题 |
| §3 输入区 | `tool-form`、`tool-actions`、`tool-textarea`、拖放区 `tool-file-drop(--active)`、文件名 |
| §4 结果区 | `tool-result`、加载块、成功体、操作行、错误块（`--danger`）、结果元信息行 |
| §5 输出 | `tool-preview`（等宽、可滚动、保留换行）、媒体预览 |
| §6 侧栏 | `tool-aside`、`tool-aside-card`、标题、列表、注意事项、跳转链接 |
| §7 响应式 | ≤991 折单列；≤767 面板内边距 × `--mobile-padding-scale`、操作按钮竖排撑满 |

三条纪律与其余分片一致：**只定义 `.tool-*` 类**（不含裸元素选择器，未使用时零视觉影响）、
**只用令牌**、**断点只用 991 / 767**。`test/componentClasses.test.js` 的 `SHARED_STYLES`
已登记本分片 —— 否则「模板里用了 `.tool-*` 但共享样式没定义」会被判为失败。

### 9.14 硬编码与断点纪律

- 组件样式**只允许消费令牌**。需要新色值时，先在 EC 的 Semantic 层找到角色；
  找不到就补一个语义角色（并附对比度验算），**不要**在页面里写第二套色值。
  旧名登记在 `variables.css` 的对照表里，新增令牌要同时进那张表。
- **不许有死令牌**：`test/designTokens.test.js` 会把「定义了没人用」和
  「引用了未定义令牌」都判为失败；判定「有人用」时会排除 `variables.css` 与
  `assets/ec/tokens/`（那是写出令牌名的地方）。
- **规范里有、产品里没有对应组件的档位不入册**（Radio 目前无使用场景、
  头像只登记实际使用的那一档），否则会触发死令牌检查。
- **断点没有令牌**：CSS 自定义属性不能出现在 `@media` 条件里，实际断点必须写字面量，
  统一使用 `1199` / `991` / `767` / `575`（`min-width` 互补写法用 `768`）。
  同一文件内**不得重复声明相同的媒体查询**。

**设计规范的单一来源**：`.dsh/skills/project-ui-system/SKILL.md`。

---

## 10. 环境变量

| 文件 | 变量 | 值 |
| --- | --- | --- |
| `.env.development` | `VITE_API_BASE_URL` | 空（`''`）—— 请求走相对路径，由 Vite 代理转发 |
| `.env.development` | `VITE_API_TARGET` | 未设置 —— 代理目标回退到 `http://localhost:8080` |
| `.env.production` | `VITE_API_BASE_URL` | `https://starry-sky-trading-company-server.vercel.app` |

Vite 只把 `VITE_` 前缀的变量注入客户端（`import.meta.env.VITE_*`）。

> **开发环境为什么留空**：`baseURL` 为空时 axios 发相对路径，请求与页面**同源**，
> 由 `vite.config.js` 的 `server.proxy` 转发到后端 —— 与前端跑在哪个端口无关，也没有预检。
> 若改成绝对地址 `http://localhost:8080`，就变成跨源请求，必须依赖后端的 `CORS_ORIGINS`
> 白名单放行，而本地 Vite 端口是**会漂移**的（5173 被占用时自动退到 5174、5175……）：
> 实测过白名单只写 5173、前端跑在 5174 时，预检拿不到
> `Access-Control-Allow-Origin`，登录与列表接口全部 `Network Error`。
> 需要直连别的后端时设 `VITE_API_TARGET`（`vite.config.js` 优先读它）。

> 这两个文件**已被 git 跟踪**（`.gitignore` 只忽略 `*.local`），当前内容是公开 URL、不含凭据。

---

## 11. 本地开发

```bash
npm install
npm run dev        # http://localhost:5173
```

需要后端同时运行在 8080（见 [server README](../starry-sky-trading-company-server/README.md)）。

**dev 的 API 请求走代理，不走 CORS**：`.env.development` 的 `VITE_API_BASE_URL` 为空，
axios 发相对路径 → 同源 → 由下面的代理转发到 8080。因此**前端跑在哪个端口都无所谓**
（5173 被占用时 Vite 自动退到 5174、5175……，`strictPort: false`），也不需要后端 CORS 白名单配合。

`vite.config.js` 为每个后端前缀逐条配置了开发代理：`/user/login`、`/user/register`、
`/user/visitorLogin`、`/user/refreshToken`、`/userApi`、`/shop`、`/class`、`/toolApi`、`/kamiApi`、
`/cartApi`、`/orderApi`、`/favoriteApi`、`/memberApi`、`/pointsApi`、`/couponApi`、`/taskApi`、`/inviteApi`、
`/heroApi`、`/mailApi`、`/supportApi`、`/uploads`、`/userBackend`、`/health`，
默认指向 `http://localhost:8080`（可用 `VITE_API_TARGET` 覆盖）。
由于 `/user` 下既有后端接口也有前端路由（`/user/kami`、`/user/orders` 是页面），代理只列了四个具体接口
而非 `/user` 前缀 —— **新增后端接口时若路径不在上述之内，需要同步在这里加代理规则**，
否则该接口在 dev 下会 404（打到 dev server 自己，不会转发给后端，而且返回的是 index.html，
前端拿到一段 HTML 去解析，报的却是「网络错误」，排查方向会被带偏）。

> **这条规矩有机器守卫了**：`test/devProxy.test.js` 把「`src/api/ask/*.js` 的每条调用路径」
> 与「`vite.config.js` 的 proxy 键」做静态比对（整条路径命中，或它的第一段命中），
> 跑 `npm test` 就会拦下漏配。`npm run verify:dev` 在此基础上再**真实请求**三个交易前缀、
> `/mailApi`、`/supportApi` 与 `/uploads`，确认返回的是 JSON 而不是 index.html。
> 本项目踩过两次同一个坑（v1.1.0 的 member/points/coupon，v1.3.0 的 mail/support），
> 第二次是被 `verify:dev` 抓住的 —— 但它要起服务，所以同一套判定规则也进了默认门禁。
> **1.5.0 M7 新增 `/taskApi`**：proxy 表里补了这一键，`devProxy.test.js`
> 与 `verify:dev` 都因此是绿的（`/taskApi` 已在 `src/api/ask/task.js` 里被调用）。
> **1.6.0 M8 又新增 `/inviteApi` 与 `/heroApi`**：同样先补 proxy 再写调用方。

> `/uploads` 这条尤其容易漏：它不是 `request()` 调用而是 `<img src>`，
> 漏了的表现是「**头像上传成功但图片不显示**」，几乎不会有人联想到代理配置。
> `npm run verify:dev` 因此单独断言了它。

> `npm run verify:dev` 会**静态比对**「前端 `src/api/ask/*.js` 里的每条调用路径」
> 与「`vite.config.js` 的 proxy 键」，并真实请求三个交易前缀与 `/uploads` 确认返回的是
> JSON 而不是 index.html。忘记加代理规则会被这条断言直接拦下。

> 只有「刻意把 `VITE_API_BASE_URL` 设成 `http://localhost:8080`（直连、跨源）」时才需要后端
> 的 `CORS_ORIGINS` 放行；那份白名单在 server 仓库的 `.env` 里，且支持 `/正则/` 条目以覆盖端口漂移。

其他脚本：

```bash
npm run build        # 产出 dist/
npm run preview      # 预览构建产物
npm run lint         # ESLint 检查（src + test + scripts）
npm test             # 单元测试（node:test，共 974 个用例）
npm run check        # lint + test
npm run verify:dev   # 真实启动 dev server + 后端，验证代理转发与 HMR 推送（17 项）
npm run verify       # lint + test + build + verify:dev
```

> `npm run build` 在本机偶尔会因 esbuild 清理系统临时目录失败而报
> `[vite:esbuild-transpile] remove ... Access is denied` —— 那是环境问题而非代码问题。
> 把 `TEMP`/`TMP` 指到工作区内的目录即可：
> `$env:TEMP="F:\Starry Sky Trading Company\.npm-cache\tmp"; npm run build`。

### `npm run verify:dev` —— 唯一的「真实运行」验证

`test/*.test.js` 直接加载 `src/` 源码，**无法证明** dev server 能起来、代理能转发、
HMR 能推送。`scripts/verify-dev.cjs` 补上这一段：

| 断言 | 说明 |
| --- | --- |
| vite dev 启动并就绪 | 真实拉起 `vite`，等 `ready in` 输出 |
| `/` 返回 200 且含 HMR 客户端与入口 | 确认 dev 中间件正常 |
| 代理 `/health` 转发到后端 | 真实后端，返回后端 JSON |
| 代理 `POST /user/visitorLogin` 返回 token | 确认带响应头的接口也能透传 |
| **代理能覆盖全部前端 API 调用路径** | 静态比对 `src/api/ask/*.js` 的每条调用路径与 `vite.config.js` 的 proxy 键（整条匹配或首段匹配） |
| **三个交易前缀真实转发** | `/cartApi`、`/orderApi`、`/favoriteApi` 经 5173 请求后端，断言返回 JSON 而不是 index.html |
| **`/uploads` 真实转发** | 用户上传的头像靠它才能在 dev 下显示；漏了的表现是「上传成功但图片不显示」，极难联想到代理配置 |
| HMR WebSocket 握手 | **必须带子协议 `vite-hmr`**，否则握手失败 |
| 改源文件后收到变更推送 | 实测收到 `custom:file-changed` 且指向该文件 |
| 未触发整页 reload | HMR 应为局部热更新 |
| 探测后源文件已还原 | 脚本自身保证不留残留 |

> 会真实启动 vite（5173）与后端（8080），结束时自动关闭并清理临时目录。
> 在受限沙箱中需一次性放宽权限（esbuild 要派生子进程）。

**路径别名**：`@` → `./src`，在 `vite.config.js` 的 `resolve.alias` 生效；`jsconfig.json` 里有一份对应配置供编辑器解析。

---

## 12. 部署

Vercel 静态站点，构建命令为 Vite 默认流程，产物目录 `dist`（`vercel.json` 未显式声明，依赖自动探测）。

`vercel.json`：

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

这条回退是 `createWebHistory` 所必需的：直接访问 `/user/kami` 这类深层路径时也要返回 `index.html`。Vercel 会先匹配文件系统，所以 `/assets/*` 的哈希资源不受影响。

生产 API 地址由 `.env.production` 的 `VITE_API_BASE_URL` 在构建期注入。

---

## 13. 代码检查与测试

### 代码检查

```bash
npm run lint        # 或 npm run check（lint + test）
```

ESLint 9 扁平配置，文件为 **`eslint.config.cjs`** —— 因 `package.json` 声明了
`"type": "module"`，`.js` 会被当作 ESM 加载，而配置里用的是 `require`。

**只启用能抓真实缺陷的规则**（`no-undef`、`no-unused-vars`、`no-unreachable`、
`no-unsafe-optional-chaining`、`no-self-assign` 等），加上 `eslint-plugin-vue` 的
`flat/essential`。风格规则（缩进/引号/分号/`vue/html-indent` 等）全部关闭 ——
历史代码风格不统一，开启它们只会淹没真正的问题。

`vue/no-undef-components` 也已关闭：它按「模板标签是否在组件内注册」判断，而本项目
大量使用原生标签与 `u-*` 组件类，开启后误报多于收益。
（移除 `unplugin-vue-components` 之前，这条规则是因为 `a-*` 自动导入而关闭的。）

### 测试

使用 **Node 内置 `node:test`**，无新增依赖：

```bash
npm test
```

```
test/
├── loaders/
│   └── alias.mjs                     # 解析钩子：@/ 别名、省略扩展名、antd 测试替身
├── setup.js                          # 公共设施：Storage 桩、浏览器桩、import.meta.env
├── utils.test.js                     # src/utils 的纯函数（价格/计数格式化、节流、平滑滚动）
├── assetUrl.test.js                  # 后端静态资源地址解析（dev 同源 / 生产补基地址）
├── avatarFile.test.js                # 头像纯函数：文件校验、等比缩放、data URL 体积
├── modalLayering.test.js             # 「点不到」类缺陷守卫：关闭按钮的层叠层级与让位
├── useClass.test.js                  # 工具分类与统计（分组、排序、映射、缺字段兜底）
├── useSimpleTimeFormatter.test.js    # 时间格式化（时区、季度、相对时间、非法输入）
├── noEmojiIcons.test.js                # 界面不得再用 emoji 当图标（剥注释后全仓扫描）+ 映射表覆盖数据库实际取值
├── useToken.test.js                  # token 双存储读写与响应头提取
├── appIcon.test.js                    # 线性图标体系：颜色只来自 currentColor、模板引用的名字都存在
├── globalSearch.test.js              # 全站搜索：旧搜索实现已删、对话/combobox/listbox 语义、Ctrl+K 与路由收起、商品/工具接口参数、键盘路径、手机抽屉（抓握条/72px/速度阈值/取消/清空键）、最近搜索、抽屉不透明帽（不再让顶栏退场）、中英文案
├── navbarMember.test.js              # 顶栏会员入口：有身份即显示（游客也算）、等级徽标只对会员渲染并读进 aria-label、入口本体不是 button 套 router-link
├── navGlass.test.js                  # 导航玻璃：色/光/影令牌（wash/specular/highlight/rim/lift/floor/float/sheen/glow/highlight-soft）、顶栏「底色 + 图层」两段式与新阴影、滚动态加深模糊、手机 blur 覆盖、`backdrop-filter` 缺失与降透明回退、底部 Tab Bar 56% 底色 + 冠光 + 高光膜地板光 + 品牌色外发光 + 20px 模糊、共享胶囊 / 软尾 / 图标上浮、手机头像 24px / 1.5px 描边 / 44 命中、三个落点 40 视觉盒等宽（图标 20、箭头 9）、移动端隐藏购物车 / 会员、我的服务一张分组卡
├── languageDrawer.test.js            # 语言抽屉：单选下拉（listbox + option + aria-selected + 勾）、键盘 ↑↓/Home/End/Esc 与焦点归还、语言反馈出口 (/support?topic=language)
├── supportLanguageTopic.test.js      # 语言反馈模式：不新增反馈分类、?topic=language 才出现预设、标题/正文骨架与英文镜像
├── categoryProducts.test.js          # 分类为空时退回子分类商品的规则（本分类有货时绝不混入子分类的）
├── bootScreen.test.js                # 首屏遮罩时序：假时钟测延迟/最短停留/最长等待
├── bootOverlay.test.js               # 启动遮罩与路由进度条在 App.vue 上的接线
├── render.mjs                        # 渲染辅助：编译 .vue + SSR 渲染 + 环境桩
├── stores.user.test.js               # 用户 store：getters / init / login / register / logout
├── stores.shop.test.js               # 商品分类 store：数组形状不变量、loading 复位
├── stores.tool.test.js               # 工具 store：toolData 形状、分类产出、Apple ID 双来源
├── stores.kami.test.js               # 卡密 store：用户切换重置、筛选拼装、分页合并
├── stores.cart.test.js               # 购物车 store：整份覆盖、needLogin 翻译、loading 复位
├── stores.favorite.test.js           # 收藏 store：游客走 localStorage、登录走服务端、缓存键按 userId
├── useKamiDisplay.test.js            # 卡密展示层纯函数（状态文案/配色、工具名、日期）
├── useKamiActivation.test.js         # 卡密激活流程（校验、服务端失败、异常、activating 复位）
├── designTokens.test.js              # 设计令牌卫生（无死令牌、断点白名单、无重复媒体查询）
├── themeContract.test.js             # 主题契约：名册↔预设一致、合成不产出空令牌、组件尺寸速查总表逐格断言
├── stores.toast.test.js              # 提示框：3000ms 自动消失、悬停暂停/恢复、上限挤出、未知 id 兜底
├── constSafety.test.js               # 静态检查「对 const 绑定赋值」
├── distContract.test.js              # 产物契约：标识/令牌是否真的进了打包结果（无 dist 时跳过）
├── renderComponents.test.js          # 组件渲染（SSR）：全部 .vue 渲染、无警告/插值事故
├── renderKamiData.test.js            # 注入真实 store 数据渲染：逐格断言 8 列内容与状态分支
├── renderTradeData.test.js           # 注入 store 数据渲染交易页：购物车/收藏/个人中心/法务的具体内容
├── growthPage.test.js                # 成长值页：汇总/进度/来源规则/明细/空态/错误态/分页，满级时进度块整块不渲染
├── mailConstants.test.js              # 消息中心文案/枚举 ⇄ 服务端迁移 SQL 交叉校验（通知级别、偏好六列、邮件状态、总开关）
├── stores.mail.test.js                # 消息 store：角标静默失败、标已读的连点保护与本地同步、偏好只提交差异、台账与 reset
├── mailPage.test.js                   # 消息中心页（SSR）：三页签、未读圆点与按钮、空/骨架/错误态、分页、无 Vue 警告
├── navbarMail.test.js                 # 两个入口的身份边界：注册用户才见顶栏信封与未读角标；页脚与帮助弹窗的 /support 对游客开放；下拉里不再重复消息中心
├── navbarUserMenu.test.js             # 头像下拉：不与顶栏重复（无会员中心/消息中心）、分组与排序、图标位一致且图标名已登记、↑↓/Home/End/Esc 与还焦、可滚动与 180ms 动画、767 断点 44px 触控
├── navbarActionStates.test.js         # 顶栏三态回归（4.26.0）：窄屏明暗切换靠特异度压过基础尺寸、滑块与格子同一套数值、× 两臂由间距+线高推出、身份箭头翻转、粗指针下不给 :hover 残影
├── supportConstants.test.js           # 客服中心文案/枚举 ⇄ 服务端迁移 SQL 与 constants 交叉校验（分类、状态、作者、来源、四个上限、邮箱正则）
├── stores.support.test.js             # 客服 store：开单记回执号与连点保护、会话列表与详情、404 文案、追问后重拉详情、reset
├── supportPage.test.js                # 客服中心页（SSR + 源码断言）：游客/注册的邮箱提示分叉、表单上限、回执卡取代表单、无 Vue 警告
├── renderIdentity.test.js            # 顶栏的身份呈现：游客显示头像与标记、退出后显示登录按钮
├── stores.member.test.js             # 会员 store：levels 初值 null 与 hasLevels 判据、benefits 未解锁项无 value 键、fetchPlans 六列原样保留、失败回退
├── memberBenefitValue.test.js        # 权益数值翻译：rate/multiplier/money/percent/quota/tier 六种 type 与「0 与不限」的区别、未知类型不产出 undefined
├── profilePage.test.js               # 个人中心布局与交互：编辑弹层开关/关闭确认/保存后收起、身份条签到主按钮与编辑文字链、会员卡间距与字体、摘要卡按钮分层、优惠券空态字体、账号信息两列与 UID 跨行、说明里的行内链接、邮箱/手机号可编辑与校验、手机号 +86 只读分组与 PhonePrefixPicker、日志时间线与范围切换、我的服务四列/两列/2×2、575 只读去盒、头像外链代理值与保存跳过、CSV 文件名
├── phonePrefixPicker.test.js         # 手机号地区选择器：区号/ISO/中英文名搜索、只读 3-4-4 分组、teleport + listbox/option 语义、alsoInside 防误关、非大陆置灰「即将支持」
├── pointsPage.test.js                # 积分中心流水列表：每条横向排版且可换行、左右两端对齐、极窄屏退回两行、**列表行（挂了 .ui-card）必须显式 flex-direction: row**
├── stores.points.test.js             # 积分 store 的商城部分：fetchMall 落库/失败保留旧清单、兑换用服务端返回的 item 覆盖（不做本地 -1）、失败抛出且不留 redeemingId、applyBalance、reset
├── stores.task.test.js               # 任务 store：清单落库与可领数、失败保留旧清单、领奖后重拉（断言 POST 再 GET 的顺序）、失败抛出、reset
├── taskDisplay.test.js               # 任务/商城展示纯函数：周期文案、进度百分比（target 为 0 不炸）、按钮四态（**回归：未完成不能显示成「自动发放」**）、库存与不可兑理由
├── checkoutUtils.test.js             # 结算口径纯函数：积分校验（空/小数/非 100 倍/超上限收口）、上限取金额与余额的较小者、明细行筛选与「实付」文案、券选项文案
├── stores.checkout.test.js           # 结算 store：券与试算一起发、不用券时不发字段、空购物车不发请求、被下调时提交用 points_used、券被拒自动清选择、商品错误不迁怒于券、reset
├── stores.invite.test.js             # 邀请 store：概况落库与 URL、失败保留已显示的邀请码、记录脱敏字段与分页、失败清空、reset
├── stores.hero.test.js               # 首页人格位 store：游客的 {} 不记错、会员缺键不补 0、checkin_available 只认 true、失败保留旧速览、401 不记错、reset
├── checkinReplenish.test.js          # 补签展示纯函数：可补签判定与五种理由的优先级、格子标题、失败码文案（含 shortage）、规则文案
├── api-contract.test.js              # 前后端接口契约（跨仓库静态校验）
└── devProxy.test.js                  # dev 代理覆盖：每条 API 调用路径都能被 vite proxy 接住（静态，不需起服务）
```

共 974 个用例。

### 主题契约测试

`themeContract.test.js` 是 EC 主题层的安全网，覆盖五类只有"打开浏览器点一遍"才容易发现的缺陷：

1. **状态机**：三档（light / dark / auto）、写 `data-theme` + `data-theme-mode`、
   持久化到 `ec-theme`、auto 跟随系统、脏数据回落浅色、旧键（`SSTC_THEME_PREF`）被清理。
2. **控件契约**：`ThemeSwitch.vue` 必须带 `data-set-theme` / `aria-pressed` / `role="group"`，
   三档图标真的存在于 `iconSet`；`Navbar` 用的是 `ThemeSwitch` 而不是已删除的 `ThemeSwitcher`。
3. **令牌唯一来源**：除 `assets/ec/tokens/` 与工具页的取色器外，
   任何样式出现 `#hex` / `rgba()` 即失败；桥接层不得覆写 `--ec-*`；
   引用的每个 `--ec-*` 都必须在令牌层里存在。
4. **暗色覆写完整**：背景 / 文字 / 描边 / 行动 / 功能 / 渐变六组语义角色都要有暗色值；
   暗色主按钮必须是「亮面 + 深字」（白字压在 `#A5AEFF` 上只有 2.08:1）。
5. **对比度（可复算）**：用 WCAG 2.1 相对亮度公式实测 —— 主按钮渐变三段压白字 ≥ 4.5、
   暗色深字压亮面 ≥ 4.5、三级文字在各自底色上 ≥ 4.5；同时把
   「品牌渐变 cyan 端白字只有 1.81:1」这条**反例**也钉住，
   防止有人把装饰渐变改回按钮底。

第 5 类是本设计系统存在的理由：这类缺陷上线不报错，只在弱视用户、低亮度屏幕
与截图分享时暴露。

### 测试基础设施（无新增依赖）

要让 `node:test` 直接跑 `src/` 里的源码，需要补掉两处 Vite 专有特性：

| 特性 | 方案 |
| --- | --- |
| `@/` 别名、省略扩展名的导入（`./ask/user`、`@/hooks/useToken`） | `test/loaders/alias.mjs` 用 `module.registerHooks` 注册同步 resolve 钩子 |
| `import.meta.env` | `test/setup.js` 的 load 钩子注入最小实现（源码无需为可测试而改写） |

> **关于曾经存在的 ant-design-vue 测试替身**：最初是给 `document` 打桩，然后一路补
> `getElementsByTagName` → `createElementNS` → `createComment` → `getComputedStyle`……
> 每补一个就冒出下一个。那是**用桩去追一个 UI 库**，而不是测试被测逻辑。
> 改为在解析层替换成替身后，`setup.js` 的浏览器桩缩到极小。
> **2026-10-12 移除 ant-design-vue 之后，替身与那层桩都不再需要** ——
> 现在渲染类测试走 `@vue/server-renderer`（见 `test/renderComponents.test.js`），
> 不需要 jsdom。若将来确需真实 DOM，应引入 jsdom，而不是继续往桩里加 API。

### 接口契约测试

`api-contract.test.js` 会**静态解析两端源码**（不启动服务、不连数据库），断言：

1. 前端 `src/api/ask/*.js` 里调用的每个「方法 + 路径」在 server 的 `src/router/*` 中都有对应路由
2. 不存在同名路径但方法不一致的情况
3. 26 个关键接口（登录/注册/刷新/用户信息/资料修改/商品列表与详情/分类/工具/卡密/购物车/订单/收藏/探活）显式存在
4. 解析器自检 —— 解析结果数量低于阈值即失败，避免正则失效导致「假通过」

动态段会归一化后比较（前端 `${userId}` 与后端 `:user_id` 视为同一段）。
该测试会读取 `../starry-sky-trading-company-server/src`，因此**两个仓库需要保持并列的目录结构**；
server 源码缺失时断言会直接失败，不会静默跳过。

> 注意：它只校验「路径与方法」，**不校验请求体/响应字段的形状**。

### 构建产物契约测试

`distContract.test.js` 在「源码测试」与「渲染测试」之间补一层：源码测试直接加载 `src/`，
而生产用的是 Vite 打包产物 —— 若模块被 tree-shaking 掉、导出名丢失、或样式令牌没进 CSS，
**源码测试不会发现**。它断言：

1. 已修缺陷的**行为标识**仍在产物中（`__isRetry`、`__isRefreshToken`、`登录状态已失效` 等）
2. 抽取出的 composable 文案确实被打包（`请选择工具`、`请输入卡密` 等）
3. 设计令牌完整进入 CSS，且**已删除的死令牌无残留**
4. `:root` 只输出一次（防止 `@import` 重复引入回归）
5. `index.html` 引用的产物文件都存在（哈希不匹配会导致白屏）
6. 无异常空的 JS chunk；解析器自检（防止空产物造成假通过）

> **`dist/` 不存在时该组整体跳过**（`{ skip: true }`），因此 `npm test` 无需先构建。
> CI 若要覆盖这组，需在 `npm test` 前先 `npm run build`。

> 它能抓「代码没进产物 / 令牌没进 CSS / 哈希不匹配」，**抓不到「模板绑错了变量」**——
> 渲染与交互仍需 jsdom 或真实浏览器。

### 组件渲染测试（基于 SSR，不需要 jsdom）

`renderComponents.test.js` 用 `@vue/server-renderer` **在 Node 里真正执行**组件的 setup 与
render 函数。它**不引入任何新依赖** —— `@vue/server-renderer` 是 `vue` 自身的依赖。

- 组件清单**自动发现**（遍历 `src/**/*.vue`），当前 25 个组件全部纳入
- `test/render.mjs` 提供 `renderComponent()` 与 `createRenderEnv()`：
  后者注册 `router-link`/`router-view` 桩、11 个 `a-*` antd 组件桩、
  以及 5 个带必需 props 的子组件包装 —— 目的是**去掉噪音**，
  让「渲染期间无 Vue 警告」这条断言有信号
- `.vue` 的编译在 `test/loaders/alias.mjs` 的 `load` 钩子里完成
  （`@vue/compiler-sfc`，`inlineTemplate: true`）

> **能抓**：模板引用了不存在的变量、computed 抛错、把 `undefined`/`NaN` 插值到页面、
> 组件缺必需 prop 直接崩、渲染期间的 Vue 警告。
>
> **抓不到**：CSS 布局与响应式、真实点击/键盘事件、无障碍树、
> `onMounted` 里的数据加载（SSR 不执行 `onMounted`）。

`renderKamiData.test.js` 在此基础上**注入真实 store 数据**再渲染
（`createPiniaWithState({ user, kami, tool })` —— store 是选项式写法，无需 mock api），
逐格断言卡密表格的 8 列内容与状态分支。它抓到过一个**纯空态渲染发现不了的缺陷**：
`#bodyCell` 插槽缺少 `card_name` 分支，导致「卡密名称」**整列为空**
（表头还在、其它 7 列都有值，只有这一列空着 —— 人工检查时很容易漏）。

> 关键语义：`a-table` **一旦提供 `#bodyCell`，所有单元格都由该插槽决定**，
> 未命中的列**不会**回落到 `dataIndex` 默认渲染 —— 因此每列都必须有分支。
> `render.mjs` 里的 `a-table` 桩也按这个语义真正渲染 `data-source` 并调用插槽，
> 否则单元格模板根本不会执行（这一点是能发现上述缺陷的前提）。

`growthPage.test.js` 用同一套办法测成长值页，其中两个用例专门守「不适用」的口径：
满级时服务端**不下发** `next_level` 三键，进度块必须整块不渲染、且页面里不出现
`undefined`；未登录时登录引导之外的汇总与明细区**都不渲染**（判据用章节 `id`
与 `role="progressbar"`，不要用会出现在文案里的词 —— 第一版就是这么挂的）。

`package.json` 中的脚本带 `--test-isolation=none`：默认的按文件进程隔离会派生子进程，
在受限环境下会被拒绝，同进程运行即可。**代价是所有测试文件共享进程，因此新测试不得依赖执行顺序** ——
各文件都自行安装所需的全局桩。

**为什么不用 vitest**：曾安装并尝试，但 vitest 加载配置文件与 vite 一样要经 esbuild
派生常驻子进程，在受限环境下报 `spawn EPERM`；`node:test` 零依赖且可直接运行，故改用后者
（vitest / jsdom / @vue/test-utils 已卸载）。

**注意**：测试直接以原生 ESM 加载 `src/` 源码，因此源码中的依赖导入必须写完整路径
（例如 `dayjs/plugin/utc.js` 而不是 `dayjs/plugin/utc`）—— Vite 能解析无后缀形式，Node 不能。

**尚未覆盖**：

| 未覆盖 | 原因与说明 |
| --- | --- |
| 真实浏览器行为 | 本机 `bsk`（BrowserSkill CLI）未安装，无法真实打开页面。CSS 布局、响应式、真实点击/键盘事件、无障碍树都只能靠人工看 |
| `hooks/useBodyScroll` | 依赖 DOM 尺寸测量 |
| `hooks/useModalA11y` 的焦点陷阱 | 依赖 `offsetParent` 与真实焦点，SSR 下拿不到 |
| `hooks/useAvatarUpload` 的 canvas 部分 | 依赖 `Image` / `createImageBitmap` / `canvas.toDataURL`；纯逻辑（校验、缩放尺寸、体积换算）已抽到 `utils/avatarFile.js` 并覆盖 |
| 由 `onMounted` 取数的页面内容 | SSR 不执行 `onMounted`，`Orders` / `OrderDetail` / `ProductDetail` / `CategoryDetail` 只能断言首屏骨架（见 `renderTradeData.test.js` 末尾） |

已覆盖：`utils`、`assetUrl`、`avatarFile`、`modalLayering`、`useClass`、`useSimpleTimeFormatter`、`useEmoji`、`useToken`、`useKamiDisplay`、`useKamiActivation`、
六个 store（`user` / `shop` / `tool` / `kami` / `cart` / `favorite`），
带数据的页面渲染（卡密表格逐格、交易页具体内容），以及跨仓库的接口契约。

> 测试基础设施（`test/loaders/alias.mjs`、`test/setup.js`）模拟了 Vite 的解析规则；
> 若 `vite.config.js` 的 `resolve.alias` 有变动，这里需要同步。
>
> **`import.meta.env` 注入的是转发用的 Proxy**（见 `test/setup.js`）。
> 早先是直接把 `globalThis.__SSTC_TEST_ENV__` 赋给 `import.meta.env`，而只要有代码
> 把那个全局换成新对象（`setTestEnv()` 与 `request.test.js` 都这么做过），
> 已经加载的模块就会继续指向旧对象 —— 表现为「单独跑通过、全量跑失败」的顺序依赖。
> 转发之后 `import.meta.env.VITE_X` 永远读当前值，两种写法都成立。
> 相应地，**改了环境变量的测试必须还原**（`request.test.js` 的 `freshRequestModule`
> 就紧跟着 `finally` 还原）。

---

## 14. 问题状态

完整的问题清单与成因分析见根目录 `代码审查报告.md`。下表是**当前状态**（✅ 已修 / ⬜ 未修）。

**阻断性 — 已全部修复**

| 状态 | 问题 |
| --- | --- |
| ✅ | 登录/注册不可用：已补 `api/ask/user.js` 的 `login`/`register` 与 `stores/user.js` 的对应 action，注册分支不再为空 |
| ✅ | 游客被当作已登录导致登录入口消失：`isLoggedIn` 改为 getter，仅 `user_type === 'registered'` 成立 |
| ✅ | **反过来的一刀切：游客被当作「未登录」** —— 顶栏只给一颗「登录 / 注册」按钮，于是游客看不到自己的头像与昵称，也**没有任何退出入口**（用户菜单整块是注册用户专属）。已把顶栏的判断从 `isLoggedIn` 改为 `hasIdentity`（游客也算有身份）：游客显示头像（带「游」标记）+ 用户面板（游客徽标、身份说明、登录入口、退出游客身份）；退出后进入无身份状态并显示登录按钮。另修掉 `logout()` 里「退出后立刻又建一个游客」的死循环 —— 详见 `docs/changes/2026-10-05-游客身份呈现与退出.md` |
| ✅ | token 从未被保存：响应头统一为 `Access-Token`/`Refresh-Token`，Authorization 改由请求拦截器动态注入 |
| ✅ | 401 刷新链路不通：刷新请求补 `Bearer `、promise 保证 settle、失败触发 `setAuthExpiredHandler` |
| ✅ | 商品/分类不加载：`App.vue` 调用 `shopStore.init()`；store 改为数组承接 |
| ✅ | `vite build` 因 `HOT_PRODUCTS` 缺失而失败：`ProductsSection.vue` 已删除 |

**功能缺陷**

| 状态 | 问题 |
| --- | --- |
| ✅ | `useClass` 调用了不存在的 `getDefaultIcon()` / `getMostPopularCategory()`（已补齐实现） |
| ✅ | `KamiSection` 双层 `{ params }` 导致分页与筛选失效（已重写并统一到 API 层包装） |
| ✅ | 请求失败统一抛 `'faile'`，服务端 `message` 被丢弃 |
| ✅ | `Navbar` 卡密管理项把 `<router-link>` 嵌在 `<button>` 里（已改为独立 `<router-link>`） |
| ✅ | 区块头被复制 5 份、页面头被复制 4 份 —— 区块头已抽取为 `SectionHeader.vue`；页面头在第三轮**整体删除**，改为每页独立开场（见 §9.9） |
| ✅ | `Tool.vue` 的搜索对 `tool.description` 直接调 `.toLowerCase()`（已统一 null 安全处理） |
| ✅ | `Tool.vue` 收藏是写死的 `Set([1,3,5])`（已改为真实可切换并持久化到 localStorage） |
| ✅ | `2FA.vue` 中 `countdown === 0` 永不成立（已改为 `=== 30`，并给异步计算加序号守卫） |
| ✅ | 非 HTTPS 下 `crypto.subtle` 不可用却报「无法解析密钥」（已改为明确的安全上下文提示） |
| ✅ | `useSimpleTimeFormatter` 的 `getRelativeTime()` 恒返回空串（插件改为静态注册） |
| ✅ | 季度计算 `Math.ceil(month()/3)+1` 偏差 1（已改为 `Math.floor(month()/3)+1`） |
| ✅ | `router/index.js` 无鉴权守卫（已加 `beforeEach`，`/user/kami` 标记 `requiresAuth`，登录后按 `redirect` 回跳） |
| ✅ | 卡片外壳被复制到 3 个组件（已收敛为 `global.css` 的 `.ui-card` / `.ui-card-media`） |
| ✅ | `ProductCard.vue` 静态容器带 `role="button"` 但无键盘处理（已改为 `role="link"` + Enter/Space） |
| ✅ | `ProductCard.vue` 模板直接取 `product.stock_status.message` 会崩溃（已改为 computed 兜底） |
| ✅ | token 自动续期从未生效：401 重试逻辑写在成功回调里（axios 对 4xx 会 reject，那段代码不可达），且请求拦截器无条件覆盖 `Authorization` 使刷新请求带的是 access token；另有 `api/ask/user.js` 的同名 `refreshToken` 覆盖了正确实现。已移入错误处理器、拦截器改为「已显式设置则提前返回」、删除重复实现，并补 `__isRetry` 防死循环 |
| ✅ | `useBodyScroll` 无引用计数，任一持有者解锁即恢复滚动；`Navbar` 还在从不加锁的情况下调用 `enableScroll`（无主释放）。已加引用计数与实例级持有标记，并删除 `Navbar` 的无主解锁 |
| ✅ | `2FA.vue` 的 TOTP 算法无法被测试（嵌在 `.vue` 中）。已抽到 `utils/totp.js` 并对照 RFC 6238 官方测试向量验证（6/6 通过） |
| ✅ | 复制验证码/密钥失败时完全静默（丢弃 `execCommand` 返回值、降级分支无任何提示）。已抽出 `utils/clipboard.js`，按结果提示，失败明确告知用户 |
| ✅ | 后台标签页返回前台后仍显示上一周期的验证码（`setInterval` 被节流）。已加 `visibilitychange` 监听，重新可见时立刻重算 |
| ✅ | `obj[key]` 命中原型链：`icon_url` 为 `toString` 等值时分区块渲染崩溃（实测可达）。已加 `utils/safeLookup.js` 并修复 4 处同类查表 |
| ⬜ | `Navbar` 的个人中心 / 我的收藏 / 订单管理仍为 TODO |
| ⬜ | 商品「标签 / 评分」等字段后端未提供，卡片已不再渲染，若需要需先扩展 `products` 表 |
| ⬜ | `product_categories.icon_url` 有 6 行为 NULL，这些分类会渲染出空白图标（数据问题，需确认是否补齐） |

**工程卫生**

| 状态 | 问题 |
| --- | --- |
| ✅ | `Navbar.vue` 重复的 `<style>` 块（1109 行 → 828 行） |
| ✅ | 死文件 `ProductsSection.vue` / `KamiCard.vue` / `stores/home.js` / `__tests__/imports.test.js` 已删除 |
| ✅ | `variables.css` 的非法值（`--glass-backdrop` 曾含属性名）、缺失语义令牌、重复 `@import`、缺失中文字体栈 —— 均已修复（已实测确认：`global.css` 第 1 行为注释说明不再 `@import`；字体栈含 `PingFang SC`/`Microsoft YaHei`；已补 `--color-muted`/`--color-border`/`--color-success`/`--color-warning`/`--color-danger`） |
| ✅ | `package.json` 的 `name` 已改为 `starry-sky-trading-company-web`；已有 `lint` / `test` / `check` 脚本；已接入 ESLint 9 与 `node:test`（668 个用例） |
| ⬜ | `.vscode/settings.json` 仍是 Vite-TS 模板残留 |

> 上表中的 ✅ 条目均经实际检查确认，不是「应该已修」。
>
> **环境限制**：本仓库的 `vite build` / `vite dev` 需要 esbuild 以管道 stdio 派生常驻子进程，
> 在受限沙箱中会被拒绝（`vite build` 已通过一次性放宽权限实际执行成功，产物已验证）。
> **组件渲染类行为仍未在真实浏览器中实测** —— 需要 jsdom 或浏览器环境，属尚未决定引入的依赖。

17. `constants/index.js` 缺少部分被引用的导出（`CATEGORIES`、`HOT_PRODUCTS`）。
