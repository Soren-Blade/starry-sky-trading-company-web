# 变更记录 · 前端（starry-sky-trading-company-web）

本文件按版本倒序记录**对外可见**的变更：页面、路由、store、接口依赖、样式体系。
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

**版本号规则**：两个仓库共用同一个产品版本号（它们一起部署，前端直接依赖后端契约）。
`1.x.0` 为阶段性功能扩展，`1.x.y` 为缺陷修复，`2.0.0` 为破坏性变更。
阶段内的开发中间态用 `-rc.N` 后缀标记。

---

---

## [4.65.0] - 2026-12-16

### 变更

- **积分流水**：类型筛选加入弹性滑动指示块，随选中项切换；首次挂载用 `ResizeObserver` 同步宽度，避免首屏滑块宽度为 0；退款返还类型改用可读的语义成功色。
- **积分商城与任务**：券类兑换改为票根式左右分栏，右侧撕口按钮不再挤压名称；任务进度条显示真实填充比例，已领取任务不再整卡降透明。
- **消息中心**：加载时按真实行高显示 4 / 4 / 3 条骨架；已有列表刷新时保留旧数据并轻量降透明，首次加载时计数显示加载中而非 0 条。
- **会员权益矩阵**：手机端等级卡片组支持鼠标滚轮横向滚动，保留 `scroll-snap` 与键盘聚焦轮廓。
- **订单管理**：≤767px 金额与操作按钮保持同一行，按钮不再等宽撑满，隐藏金额标签。
- **工具页**：移动端选中分类的计数徽标改为高对比配色，不再与强调底撞色。
- **优惠券**：已使用券状态标签复用票根盖章样式。

### 测试

- `npm test -- --run` 1348 / 1348 通过；`npm run lint` 通过；`npm run build` 通过（构建时 TEMP/TMP 指向 `.tmp-esbuild`）。
- ego-browser 复验：积分流水/商城/任务、消息骨架与列表、会员权益矩阵 390px 滚轮横滑、订单 390px 同行、工具页计数徽标。

---

## [4.64.0] - 2026-12-16

### 变更

- **积分中心**：概览 hero 改为通栏档案带；四个页签统一字号、间距与强调色；商城卡片与任务列表重排，会员专享标签固定在卡片右上角，不再挤压名称；任务列表在桌面与移动端保持单列。
- **积分/优惠券/邮件细节**：积分流水「退款」类型使用可读的语义色；已使用优惠券改为票根存根样式，不再整卡降透明度吃文字；消息中心列表收为单行，点开在右侧抽屉查看详情并自动标为已读，补充中英文案。
- **会员中心**：资产摘要合并为一个无单项边框的统计带（积分 / 优惠券 / 到期），桌面三列、移动端单列；成长值头部文案保持一行；会员卡继续共用 `VipCard`。
- **会员权益详解**：≤767px 的权益矩阵改为横向滑动的等级卡片组，保留 `scroll-snap`，一屏显示一张完整卡并露出下一张。
- **订单管理**：768–991px 商品行不再换行，订单保持一张卡一行；≤767px 三个操作按钮等宽同行。
- **工具页**：桌面端分类图标补齐别名/首字兜底并恢复显示。

### 测试

- `npm run lint` 通过，`npm test -- --run` 1348 / 1348 通过；`npm run build` 通过（构建时 TEMP/TMP 指向可写目录 `.tmp-esbuild`）。
- ego-browser 复验：订单详情 hero/支付台、积分首页/商城/任务、邮件列表与抽屉、会员权益 390px 横向矩阵、会员中心资产带、工具页 390/991/1440。

---

## [4.63.0] - 2026-12-16

### 变更

- **订单详情票根**：`.od-hero` 改为带票根缺口的档案卡，订单身份与应付金额重新分区；金额贴齐右缘，下方展示下单/支付时间；
  待付款订单的「立即支付」在桌面端点击后右侧支付台打开并滚动到视野内，移动端仍直接进收银台。
- **支付倒计时**：`PaymentPanel` 使用服务端 `expires_at` 渲染「支付二维码剩余 mm:ss 有效至 HH:mm」，每秒递减；
  二维码过期后覆盖提示并提供 **重新生成二维码**，倒计时归零后停止轮询。已有可恢复支付单时不重复建单，
  同支付方式不重复调用；自动选中支付方式时显示「已自动选择」。
- **工具页细节**：「全部工具」固定在分类首位，计数角标移到右上角并在选中态使用高对比底色；
  分类图标增加别名映射与「首字」兜底，修复 Web 桌面端分类图标丢失或显示错误字符。

### 测试

- `npm run lint`、`npm test -- --run`（1348 / 1348）通过；ego-browser 验证订单 hero 同一行、支付倒计时 27:46→27:44、
  二维码渲染、工具页 390 / 991 / 1440 布局与图标。
- 本地 `npm run build` 受 Windows 下 esbuild 临时文件删除权限异常影响未完成；使用 `esbuild:false` 的临时配置验证产物可正常生成，
  待 Vercel 构建环境最终验证。

---

## [4.62.9] - 2026-12-16

### 变更

- **统一分页重塑**：`PagerBar` 改为参考 Ant Design 的页码结构——上一页 / 页码窗口（1 … 当前页 ±1 … 末页）/ 下一页 / 跳页；当前页实心强调色高亮，页数 ≤7 时全量展示，移动端居中并在窄屏保留跳页入口。
- **订单详情主区**：`.od-hero__body` 将订单身份与应付金额合并到同一行（左身份、右金额），桌面端金额贴齐版心右缘，≤767px 自动转为纵向排布。
- **工具页**：≤991px 统一切换为移动端样式；`workspace-rail` 与「已收藏」同一行展示（分类左、收藏右），计数改为 rail-item 右上角角标；修复窄屏下 `workspace-main` 未落位到 toolbar 下方的问题；修复 Web 桌面端分类 `rail-icon` 图标丢失。

### 测试

- `npm run lint` 通过，`npm test -- --run` 1348 / 1348 通过，`npm run build` 通过（构建时需将 `TEMP/TMP` 指到可写目录）；ego-browser 复验 Tool 991 / 390 / 1440、订单详情 1440 与分页 demo。

---

## [4.62.8] - 2026-12-15

### 变更

- **统一分页**：新增共享 `PagerBar`（首页/末页/上一页/下一页与页码跳转），订单、资产、优惠券、邀请、消息、成长值、积分、客服 8 个页面统一接入；订单列表切换筛选时保留旧列表并显示刷新态，不再整页闪成加载中。
- **订单详情**：`.od-sum` 取消 `max-width: 420px` 与右对齐，金额明细铺满内容列；`.od-hero__body` 顶端对齐，订单身份与应付金额不再错位沉底。
- **我的资产**：移动端表格里的商品名改为单行省略，不再折行撑高行。
- **卡密中心**：加载态从表格底部移到表格中央遮罩；状态筛选浮层右对齐不再溢出；≤575px 刷新与状态筛选保持同一行。
- **签到日历**：≤767px 恢复每月农历/节气/节日副标签，字号 9px 单行显示。
- **工具页（移动端）**：搜索与筛选合并为一条吸顶工具栏，使用方式/分类/收藏收成单行胶囊（去图标、计数徽标）；分类与收藏改为互斥单选，收藏入口恢复显示；桌面双栏布局不变。
- **会员中心**：资产摘要卡重排为「标签 + 查看链接同一行 / 大号数值 / 底部提示」，不再每个字段独占一行。

### 测试

- `npm run lint` 通过，`npm test -- --run` 1348 / 1348 通过，`npm run build` 通过（构建时需将 `TEMP/TMP` 指到可写目录）。

---

## [4.62.7] - 2026-12-15

### 变更

- **订单与资产**：订单列表筛选不再整页替换为加载态，切换「待处理/已支付/已完成/已取消/已退款」保留列表并显示刷新态；资产页修复中文面包屑键名，数字藏品过滤已取消订单，三张资产表补齐分页。
- **商品详情**：收紧商品图版上方留白；规格摘要改为 6 项两列卡片；正文与规格上下排布并保留详细说明折叠；移动端统一 4px 小圆角、6 项参数卡片与紧凑信任区。
- **确认单与积分**：优惠与抵扣区按原价 → 会员价 → 优惠券 → 积分 → 折后应付 → 9% 手续费 → 应付合计展示，0 元优惠也保留行；积分输入 `<100` 必须整百、`>=100` 允许任意整数，试算防抖且失焦不打断输入；手续费说明按商品应付金额计算。
- **支付**：支付台打开自动生成/恢复二维码，加载占位、失败内联重试；支付方式支持单选/多选并提示未选；二维码卡片居中重做；订单列表移除「支付通道尚未接入」的过期提示。
- **登录注册**：576–991 档登录/注册弹层改为完整可滚动布局，底部 CTA 在窄屏保持可见。
- **签到与工具**：签到月切换与日期筛选收进一行，月历在≤767 档铺满版心并居中；工具页≤767 只保留标题，筛选条吸顶为两排横向滚动胶囊；关于页移动端重做封面、价值卡片与联系方式卡片。

### 修复

- 订单列表 `status` 筛选的 SQL 占位符缺失导致 `character varying = integer`；待付款订单超过 24 小时后读取时自动取消。

### 测试

- web：`npm run lint` 通过，`npm test -- --run` 1348 / 1348 通过，`npm run build` 通过。
- server：`npm test` 1003 / 1003 通过；迁移 `2026-12-14-order-ops-points.sql` 已在本地库应用。

---

## [4.62.6] - 2026-12-14

### 变更

- **支付台自动出码**：点击订单详情「立即支付」（或带 `pay=1` 回跳）展开右侧支付台后，`PaymentPanel` 自动先 `refreshStatus` 恢复已有支付单，没有可恢复的二维码才自动建单；桌面端不再停在空态等第二次点击。加载期间用同尺寸占位块占住二维码位置，失败给内联错误与「重新生成二维码」，不再弹重复 toast。
- **移动端保持直达收银台**：手机仍直接跳转 `pay_url`，不展示二维码；自动流程下切换支付方式会清掉旧码并自动生成对应通道的二维码。
- **建单超时放宽**：`POST /payApi/create` 前端超时由默认 15 秒提到 30 秒，避免网关已建单但响应慢时误报失败（重试会复用同一笔未过期支付单）。

### 测试

- `npm run lint` 通过，`npm test` 1348 / 1348 通过（新增支付台自动出码测试 4 项）；`npm run build` 通过。
- `test/distContract.test.js` 读取样式时剥掉注释，避免 `theme-dark.css` 说明文字里的暗色选择器被误计为第二份覆写块。

---

## [4.62.5] - 2026-12-14

### 变更

- **订单组重排**：`od-block` 行（商品/卡密/联系）横向铺开，`od-rail` 落在其下方并保持一行；两者包进 `.od-group`，作为同一组参与页面宽度分配。
- **支付台从右侧挤出**：移除正文底部的 `04 / PAYMENT` 常驻区。点击 hero 或成功回执的「立即支付」后，`.od-stage` 切到 `65fr / 35fr`，订单组占 65%（1440 实测 728px），右侧支付台占 35%（392px）；支付台 sticky，点「收起」恢复单列。
- **支付台重排**：`04 / PAYMENT` 顶栏 + 收起按钮 + `PaymentPanel` 组成独立操作台；窄桌面/平板/手机自动落回订单组下方，点 CTA 会滚动到支付台并预留 sticky 导航高度。
- **支付成功收口**：`handlePaid` 同步 `payOpen=false`，订单进入 paid 后不再保留空着的 35% 列。

### 修复

- **右栏左缘未对齐**：`ORDER STATE` 与 `02 / JOURNEY` 统一为同规格卡片（`1px` 边框 + `20px` 内边距 + 表面底色），`od-note--warn` 水平内边距提到 `20px`，状态说明、时间线标题与提醒文字左基线一致（1440 实测 `x=972`）。
- 仅改 `OrderDetail.vue` 与对应结构测试，不涉及接口、数据与金额口径。

### 测试

- `npm run lint` 通过，`npm test` 1335 / 1336 通过（1 项跳过、0 失败）。

---

## [4.62.4] - 2026-12-13

### 变更

- **订单详情重做**：`OrderDetail.vue` 改为 `ORDER DOSSIER` 档案版式——超大 `ORDER` 标题、订单号/件数/下单日期为档案元信息，右侧只留一个金额焦点与支付 CTA；主栏 `01 / ITEMS`、`02 / ACCESS`，右栏 `ORDER STATE` 与 `02 / JOURNEY` 状态时间线。移除头部重复的「立即支付」，支付入口收敛为 hero CTA。
- **金额口径**：待付款头部显示「应付」并取含 9% 手续费的 `pay_total_fen`；已付/完成显示「实付」；新增「含支付手续费 ¥x（9%）」明细。线下/人工完成的订单不再误标「支付宝 · 已支付」。
- **状态说明**：`stateNote` 按待处理/已支付/已完成/已取消/已退款分别说明，待付款单在状态卡与时间线同时提示 24 小时自动关闭。
- **确认单优惠区**：无可用优惠券时改为静态「暂无可用优惠券」，不再渲染禁用下拉；积分先读账户余额，余额 0 时输入框禁用并提示「当前积分 0，暂不可抵扣」，有余额时按余额与订单上限取小，输入超限即时截断。0 元优惠行不占版面。
- **结果回执**：下单成功不再用整块 `ec-redeem-result` 把正文推下去，改为一条带 check 标记的 `od-flash`，保留去支付/查看订单出口。

### 测试

- `npm test` 1344 / 1344 通过，`npm run lint` 通过，`npm run build` 通过。
- 生产支付宝支付实跑：订单 `SSTC20261213TPHBXZXQ` 建单后 45 秒变为 `paid`，卡密自动发放并完成；`payment_orders.trade_no=2026121323175774509`。收银台 `https://9401.cn/pay/submit/...` 可正常跳转支付宝，未复现「商户公钥错误」。
- egolite 实跑：1440 / 820 / 390 三档；待付款 `SSTC20261213HAFZ6YQY` 头部应付 `¥8,718.91`，与收银台一致；余额 0 账号的积分输入为禁用态。

---

## [4.62.3] - 2026-12-13

### 变更

- **订单确认金额脊柱**：`OrderReviewPanel` 在提交前展示商品原价、会员价优惠、优惠券、积分、折后应付、9% 手续费与应付合计；优惠券下拉与积分输入并入两列布局，右侧不再重复数量小计，改为「商品卡 + 联系方式 / 备注」。
- **平板图版**：`ProductPlate` 在 608–991px 显示 `PLATE 01` 标号与底部三列档案摘要（商品编号 / 品类 / 形态），移动端 ≤575px 回到 1:1 并隐藏 meta。
- **移动端信任区**：`atlas-trust` 在 ≤767px 改为带边框的单列卡片，不再用三个孤立图标排三行；桌面与平板不变。
- **待付款不能确认完成**：`canConfirmComplete` 只认 `paid`；订单详情不再给待付款单渲染「确认完成」。

### 测试

- `npm test` 1344 / 1344 通过，`npm run lint` 通过，`npm run build` 通过。
- egolite 实跑：1440 / 820 / 390 三档截图；本地商品 `TEST-PAY-001` 下单后订单详情出现「立即支付」。

---

## [4.62.2] - 2026-12-13

### 修复

- **订单确认改为弹层**：`OrderReviewPanel` 用 `Teleport` 渲染，复用 `useModalA11y`（焦点陷阱、Esc 关闭、背景滚动锁）；「立即购买」不再在档案版式中间常驻一块确认区。
- **卡密单不能绕过支付**：`ProductDetail` 的购买校验不再用实物库存挡住卡密商品；支付未启用时服务端拒绝手工完成卡密单（`409 CARD_PAYMENT_REQUIRED`）。
- **应付金额含 9% 手续费**：订单确认弹层、订单详情支付面板、成功回执统一展示「商品金额 / 支付手续费（9%）/ 应付合计」；新增 `src/utils/payFee.js`（按分四舍五入）与 `getPayConfig()`，费率由服务端下发。
- 订单详情「去支付」滚动预留 88px，避免标题被 sticky 导航遮住。

### 测试

- `npm test` 1342 / 1342 通过，`npm run lint` 通过，`npm run build` 通过。
- 浏览器实跑（临时栈 `pay_enabled=true`）：卡密商品 `/product/10` → 立即购买弹层 → 提交订单 → 订单详情，订单 `SSTC20261213PX7WSBRG` 显示「立即支付」与手续费；验证后取消并退回库存。

---

## [4.62.1] - 2026-12-13

### 修复

- **恢复支付引导**：商品详情「立即购买」提交建单后带 `pay=1` 进入订单详情，自动定位支付区；成功回执在 `pending && payEnabled` 时新增「去支付」入口。易支付配置启用时支付面板直接可见，不再被误述为「未接入」。
- 商品详情订单确认文案改为「进入订单详情完成支付（易支付）；通道未开通时才转线下结算」，四步流程第 4 步同步。
- `PaymentPanel` 标题改为「待支付金额（已付时「支付金额」）」，消除与订单详情「在线支付」章节标题重复。

### 测试

- `npm test` 1340 / 1340 通过，`npm run lint` 通过。
- 浏览器实跑（临时栈 `pay_enabled=true`，测试账号 `payprobe7`）：`立即购买 → 订单确认 → 提交订单 → 订单详情`，订单 `SSTC202612135NQR2FCJ`，`#order-payment` 可见「立即支付」，成功回执含「去支付」；未点击真实支付，未向易支付网关发起请求。

## [4.62.0] - 2026-12-13

### 变更

- **商品详情页重做为「商品档案」版式**：左图版 + 右档案双栏；新增 `PRODUCT_ARCHIVE` / `NO.` 编号、`PRODUCT_READOUTS`（库存 / 销量 / 浏览）、`SPECIFICATIONS`（商品编号 / 形态 / 库存 / 上架日期）、`DESCRIPTION` 档案正文与 `FROM PLATE TO PARCEL` 四步流程条。
- **「立即购买」改为页内订单确认**：点击后在档案栏内展开数量、应付金额、联系方式、订单备注与「提交订单」；提交成功后跳转订单详情，不在详情页重复整页表单。未接入在线支付时，按订单详情页的线下结算提示收尾，不伪造支付成功。
- 新增详情专用组件：`ProductPlate`（图版 / 折扣印戳 / 图纸网格）、`ProductReadouts`、`ProductSpecSheet`、`PurchaseFlow`、`OrderReviewPanel`，并把档案字段整理进 `src/content/productAtlas.js` + `PRODUCT_ATLAS` 中英词条。
- **`ProductCard` 新增 `variant="atlas"`**：同类商品去阴影与圆角、改直角细边、封面 1:1、主按钮退为右对齐文字动作；默认变体保持全站卡片不变。
- 登录 / 收藏 / 加购 / 立即购买共用同一套 `useProductActions` 与登录弹窗；未登录操作先拉起登录，登录后留在当前页。
- 「同类商品」改为更安静的档案卡后，页面唯一的实心紫色动作只剩主 CTA；流程条随「加入购物车 / 立即购买 / 页内确认」推进到对应步骤。
- 新增设计说明 `docs/design/2026-12-13-product-atlas.md`，记录版式、令牌、交互契约与验收口径。

### 修复

- 折扣印戳曾显示原始 i18n key `productAtlas.discountStamp`：改用 `fillCopy()` 直填 `PRODUCT_ATLAS` 文案，避免依赖全局 `t()` 的词条注册时序。
- 新组件里的色值字面量违反 EC 令牌契约：图版渐变 / 网格 / 描边 / 印戳改为 `--ec-neutral-*`、`--ec-action-primary-dim`、`--ec-border-inverse`、`--ec-text-on-action` 等令牌。
- 三个详情组件的 `product` prop 改为默认空对象并加注释：组件级 SSR / 单测不带 props 挂载时不再抛 `Cannot read properties of undefined`。

### 测试

- `npm test` 1338 / 1338 通过，`npm run lint` 通过。
- 浏览器实测 1440×2200 与 390×3661（CDP 设备模拟）：无横向溢出；登录后「立即购买 → 订单确认 → 提交订单 → 订单详情」全链路通过（测试订单 `SSTC20261213NWBM6ZC7`）；未登录点加购 / 收藏拉起登录弹窗。

## [4.61.0] - 2026-12-12

### 变更

- 首屏地平线（≥768px）从 `200vw` 再放宽到 **`240vw` 正圆**：1440 下弧宽 3456、中心到边缘下沉 150px，弧在左右两侧贴到画面边缘（y≈871）而不是中途出画。
- **超宽屏单独开两档**：`@media (min-aspect-ratio: 21/9)` → `300vw`；`@media (min-aspect-ratio: 32/9)` → `420vw`。判据是 `k ≥ 1.15·(W/H)`——`k` 不够时弧会在到达左右底角之前就沉到画面外，宽度感少一截。
- 形状参数仍只有一个：`aspect-ratio: 1` + `top: 78%`；三档之间只改 `width`，曲率随视口长宽比一起放大，不会变形。
- ≤767 不变（`150vw` / `top: calc(100% - 21vw)`）。

### 测试

- 1440×900 / 1920×1080 / 2560×1440 / 3440×1440（21:9）/ 5120×1440（32:9）五档：宽高比恒为 1.00，左右两端 y 值一致、都落在画面边缘（871 / 1064 / 1415 / 1431 / 1445）；1330 tests、build ✓。

## [4.60.0] - 2026-12-12

### 变更

- 首屏地平线（≥768px）从 `112vw` 正圆放宽到 **`200vw` 正圆**：弧不再在 x≈±515 处出画，而是一路延到左右底部边角（1440 下 2880px 宽、边缘落到 y≈907，正好贴着下边框）。
- 形状参数仍然只有一个：`aspect-ratio: 1` + `top: 78%`。宽度 `k·视口宽` 时，中心到屏幕边缘的下沉约 `W/(4k)`；`k=2` 时 1440 下约 193px（4.58 的宽椭圆只有约 100px），既够宽、也还有可见的弧度。
- ≤767 不变（`150vw` / `top: calc(100% - 21vw)`）。

### 测试

- 1440×810 / 1920×1080 / 2560×1440 / 1366×768 四档实测：弧宽 = 2×视口宽、比例恒为 1、左右边缘 y 值一致（837 / 1112 / 1478 / 794），宽屏下形状一致、不变形；1330 tests、build ✓。

## [4.59.0] - 2026-12-12

### 修复

- 桌面端椭圆弧「不圆」：4.58 回到的是 `150% 宽 + 78vh 高` 的宽椭圆，1440 下长宽比 **3.08**——数学上是椭圆，视觉上已经接近一条直线，中心到屏幕边缘只下沉约 100px，看起来就像地平线被压平了。
- 改成 **112vw 的正圆**（`aspect-ratio: 1`、`top: 78%`）：1440 下弧宽 1613、中心到视口边缘下沉约 440px，读起来才是一颗行星的边缘；弧的两端落到画面左右下角，不再横贯整屏。
- 手机（≤767）维持 150vw / 21vw，不动。

### 测试

- 1330 pass / 0 fail、lint 干净、build ✓；6 档弧宽 2150 / 1613 / 1147 / 860 / 585 / 480，`overflowX` 全 0；浅色加档（线 52%）保留。

## [4.58.0] - 2026-12-12

### 变更

- 首屏 ≤767px：两枚 CTA 由「各占一半铺满」改成**按内容收宽、居中并排**（`flex: 0 0 auto`、`padding-inline: var(--ec-space-4)`、`min-height: 44px`），与 Web 端的按钮关系一致——主按钮实心、次按钮描边，不再像一条通栏动作条。
- 椭圆弧光分端：**≥768px 回到上一版设计**（`left/right: -25%`、`bottom: -58vh`、`height: 78vh` 的宽椭圆，矢高约 0.22 屏）；**≤767px 保留 4.57 的正圆**（`width: 150vw`、`aspect-ratio: 1`、`top: calc(100% - 21vw)`）。两套都只露顶部一段，不互相影响。
- 浅色主题单独把弧加深一档：线 34% → 52%、外发光 26% → 34%、顶部内晕 18% → 10%（深色保持原值）。用 `:global([data-theme='light'] .hero-horizon)` 覆盖，写 `:global(...) .x` 会被 Vue 丢掉后面的 `.x`，整条选择器都要包进 `:global()`。

### 测试

- 1330 pass / 0 fail、lint 干净、build ✓；6 档首屏高 1024 / 844 / 712 / 655 / 507 / 492，`overflowX` 全 0、console 0 error；390 下按钮实测 102×44（改为收宽前是 172×44）。

## [4.57.0] - 2026-12-12

### 变更

- 首屏 ≤767px：两枚 CTA 由竖排改**并排各占一半**（`min-height: 44px` 保住命中区），次按钮保留描边，读作第二个按钮而不是文字链。
- 椭圆弧光改成 **`aspect-ratio: 1` 的正圆**：`width: 150vw`、`top: calc(100% - 15vw)`（手机 21vw）。原来宽吃视口宽、高吃 `78vh`、再用 `bottom` 偏移，比例一变弧就被压扁；现在曲率只由宽度决定，换设备不变形。
- 首屏不再占满一屏：≤767 按内容收高（390 下 724 → 507），≤991 收到 `clamp(480px, 64vh, 760px)`；「热门商品」在首屏下缘露头。
- 弧的顶缘线加了一档外发光（`0 -1px 0 accent 34%` + `0 -20px 64px -22px accent 26%`），短版首屏里不至于消失。

### 测试

- 1330 pass / 0 fail；6 档页高 2934 / 2793 / 3161 / 4320 / 2946 / 3008，`overflowX` 全 0；`designTokens.test.js` 的令牌检查通过（弧的尺寸直接用 vw，没有新增局部令牌）。

## [4.56.0] - 2026-12-12

### 新增

- `src/utils/heroLine.js`：首屏那一行的拼装抽成纯函数——`clipName`（14 字截断）、`periodOfHour`（6 档时段）、
  `fragmentOf`（片段→词条，依赖注入）、`composeHeroLine`（连接词规则）、`buildFallbackLine`（兜底 `{parts, params}`）。
- `test/heroLine.test.js`：12 例，用真实中英词条跑拼装，覆盖截断边界、时段边界、连接词、整段丢弃、未知片段、空 parts、兜底句。

### 修复

- `periodOfHour(3)` 原返回 `morning`，凌晨 3 点会问候「早上好」；改为 `hour < 5 → night`。这是抽出纯函数后由测试抓到的。

### 变更

- `HeroSection.vue` 只保留取数、打字与渲染，拼装改调 `composeHeroLine` / `buildFallbackLine`；行为不变（游客「欢迎您」、登录带名字、切语言重拼重打）。
- 测试总数 1318 → 1330。

## [4.55.0] - 2026-12-12

### 新增

- 首屏问候语带上当前登录用户的名字：`晚上好，阿尔卑斯 · 4 个品类 · 11 件在架 · 营业到 22:00`；未登录（含游客账号）为 `晚上好，欢迎您 · …`。
  名字超过 14 字截断，避免把这一行撑成两行；名字随登录态变化实时重拼（走同一条 `watch` 路径，不需要刷新）。
- `hero.members.*` 词条：会员胶囊四枚（等级 / 剩余天数 / 积分 / 券 / 签到）不再写死中文，英文页面显示 `Vstar · 20 days left`、`320 points`、`3 coupons`、`Check in +5`。

### 变更

- 拼装规则：问候语片段自带逗号，所以 `parts[0] === 'period'` 时后续一律用 ` · ` 连接；没有问候语时仍在第一段后接 `，`。

### 测试

- 无新增断言；`npm run lint` 干净、**1318 tests 通过**、`npm run build` ✓。实测：登录态 / 游客态 / 超长昵称 / 中英双语各一张截图，均为一行。

## [4.54.0] - 2026-12-11

### 新增

- 首屏那一行改成**多段事实**：接口返回 `parts`（`period` / `season` / `categories` / `shelf` / `hours` / `member` / `points`）与 `params`，前端按当前语言拼成
  `晚上好，4 个品类 · 11 件在架 · 营业到 22:00`（英文 `Good evening, 4 categories · 11 in stock · open until 22:00`），一行能占满版心。
- `hero.line.*` 词条（`src/i18n/locales/zh-CN.js` 与 `src/i18n/locales/en-US/common.js` 各一套）：片段措辞、连接词（`，` / ` · `）、时段与季节文案、营业口径。
- `HeroSection.vue` 的 `composeLine()` / `lineText` / `watch(lineText)`：文案或**语言**变化时重新拼并重新打字，切英文不会夹一行中文。

### 变更

- `GET /toolApi/public/hero/persona` 契约改写（§4.40）：不再返回成品句子，也不接受 `weather`；候选从「单维度一句」改成「多维度片段组合」（6 条候选，最多 6 条、`parts` 组合去重）。
- **天气维度整段下线**：`WEATHERS`、两条天气候选、`weather` 参数与 `context.weather` 全部删除。
- 打字机节奏从 65ms 调到 **45ms/字**（句子变长了，65ms 会拖到 2 秒以上）。
- 会员速览的 `getHeroPersona()` 保持原样（那是 `/heroApi/getHeroPersona` 的会员数据，与首屏文案接口不是一回事）。

### 测试

- server 新增 `test/heroPersona.test.js` 重写为 7 例（片段与标签、天气已移除、会员/积分门禁、缺数字整条丢弃、营业口径、问候兜底、≤6 且 id 与片段组合唯一）；**1002 tests 通过**。
- web 无新增断言；`npm run lint` 干净、**1318 tests 通过**、`npm run build` ✓。

## [4.53.0] - 2026-12-11

### 新增

- 首屏「此刻的一句」改由接口生成：`GET /toolApi/public/hero/persona`（公开、契约 §4.40），按时段（6 档）/ 季节（4 档）/ 天气（5 档，调用方传）/ 身份（游客、会员、积分）返回 4–6 条候选，前端**每次加载随机取一条**——12 次刷新命中 4 条不同文案。
- 打字机呈现：65ms/字、260ms 起手、accent 光标闪烁；`prefers-reduced-motion: reduce` 时直接整句，不逐字。
- `src/api/ask/hero.js` 新增 `getHeroLine(params)`（与既有的会员速览 `getHeroPersona()` 并存，两者契约不同）。

### 变更

- 首屏副文回到**一行**：撤掉 4.52 的「品牌句 + 数据行」两行结构，也撤掉品牌句本身；数据行与会员胶囊重复的问题随之消失。
- 接口不可用时退回本地兜底句（按小时问候 + 在架/品类），首屏不再出现空行，也不弹 toast。

### 测试

- 无新增断言；`npm run lint` 干净、**1318 tests 通过**、`npm run build` ✓。

## [4.52.0] - 2026-12-11

### 新增

- 首屏副文下方新增一行**真实数据**：`N 个品类 · N 件在架 · 22:00 打烊`（营业中显示打烊时间，否则显示开门时间）；会员再追加「等级 · 积分」。按 `hero-persona` 的 `needs` 思路逐项判断，取不到的项不出现。

### 变更

- 首屏三条承诺从「带图标小字平铺」改为**规格带**：细边框胶囊 + 发丝线分隔；手机改三段等宽格。
- 会员胶囊下移到规格带之下、单独一行（间距 16–24px），不再与承诺挤在同一层。

### 修复

- 标题在 >1500px 折成两行：`.hero-content` 的 `max-width` 44rem（704px）容不下 6×120px（720px），改为 `min(100%, 56rem)`；2560 / 1920 / 1512 实测均 1 行。

### 测试

- 2560 / 1920 / 1512：标题 1 行、宽 706px、字号 120px；副文与数据行各 1 行。
- 6 档：页高 2973 / 2793 / 3161 / 4320 / 3163 / 3092，`overflowX` 全 0；lint 干净、1318 tests、build 通过。
## [4.51.0] - 2026-12-10

### 修复

- 流星看不见：起点由「两侧走廊」改为**左上角天区**（x 4–18%、y -4–4%），行程 62–88vmin → 86–116vmin，可见窗口 23% → 62%（条数 3 → 4，实测 74% 的采样帧里有流星）；删掉避让走廊（星野在文字之下，不存在遮挡）。
- 滚轮下滑时星野整体下移：根因是 `--sky-shift = scrollY × 0.22` 的滚动视差，整段移除（监听、rAF、`--sky-shift` 四处 `translate` 一并清掉），星点与页面 1:1 滚动。
- 副文在 1024/768 被折成两行：`44ch` 在中文里只等于 401px（`1ch` = 「0」的宽度），改 `em`/`none`；同时 `.hero-content` 补 `width: 100%`，避免这一列缩到最宽子项的尺寸、反过来限死副文。

### 变更

- 删除 4.50 加的首屏两侧「边注」及其时钟/店铺统计逻辑（用户要优化的是中间文字，不是两侧加内容）。
- 首屏副文换成 26 字新文案：「从数码到家居，从服饰到工具 —— 把日常挑成想要的样子。」（en-US 同步）。
- 标题上限 100 → 120px（1440 实测 115.2px）。

### 测试

- 6 档实测：页高 2973 / 2793 / 3161 / 4320 / 3163 / 3092；副文行数 1 / 1 / 1 / 1 / 2 / 2；`overflowX` 全 0、console 0 error。
- 滚动 400px 后星点位移 -400.3px、`.hero` 位移 -400px，`--sky-shift` 已不存在。
- lint 干净、1318 tests、build 20.66s。

## [4.50.0] - 2026-12-09

### 新增

- 首屏两侧「边注」（仅 `min-width: 1200px`）：左侧时段名（NIGHT SHIFT / CLOSED）+ 当前时刻 + 营业状态，右侧品类数 / 在架数 / 距打烊或开门。数据来自系统时钟（30s 对表）与 `shopStore`，`aria-hidden` 不进 tab 顺序。
- 流星**安全走廊**：起点限定为 x ≥ 78%（55° 俯冲）或 x ≤ 22%（125° 反向俯冲），整条轨迹不进入中间标题簇。

### 变更

- 首屏两侧留白改为承载「此刻的事实」，中间脊柱（眉/题/导/按钮/承诺）不再继续加内容块。

### 测试

- `npm run lint` 干净；`npm test` 1318 / 1318；流星避让轮询 106 个可见帧，内容区命中 0；6 档页高 2973 / 2793 / 3161 / 4320 / 3163 / 3092，`overflowX` 全 0。

## [4.49.0] - 2026-12-09

### 新增

- 星野**每次进入重排**：种子改为 `Date.now() ⊕ Math.random()`，同一会话内稳定，刷新/重新进入换一片天。
- 流星补齐 `--ma`（俯冲角 55°）与 `--mt`（行程 62–88vmin），并为三条流星抽随机起点、周期与**负延迟**（进场即在飞行中）。

### 修复

- 流星「斜着飘」：尾巴 `rotate()` 与位移 `translate()` 分属两个坐标系，且位移用 `vw/vh` 混算导致角度随视口变化。改为 `transform: rotate(var(--ma)) translateX(var(--mt))`，旋转与位移同源，位移量统一 `vmin`。

### 变更

- 居中版面重排：标题→导语间距 18–28px；动作区与承诺行各自成组（不再被统一 `gap` 均分）。
- **页脚小字**（`SINCE 2026 · 每日 9:00 – 22:00`）从正文簇末尾移到首屏底边绝对定位，上带 24px 短线，与顶部 eyebrow 上下对称。

### 测试

- `npm run lint` 干净；`npm test` 1318 / 1318 通过；6 档实测页高 2973 / 2793 / 3161 / 4320 / 3163 / 3092，`overflowX` 全 0、console 0 error。

## [4.48.0] - 2026-12-09

### 新增

- 星野改**程序化生成**：`buildStars()` 用固定种子的 `mulberry32` 生成 373 颗星（尘埃 150 / 远 110 / 中 72 / 近 34 / 亮星 7），铺在 1440×900 的 `viewBox` 里，由 `preserveAspectRatio="xMidYMid slice"` 裁切。刷新不变，但整体没有可辨网格。
- 每颗星自带 `--tw`（13–30s 闪烁周期）与 `--dl`（−24–0s 相位），五层各自以 46–110s 的 `ease-in-out alternate` 漂浮。
- 三颗**流星**：渐隐尾 + 亮头（`::after` 4px 圆点），32° 下落，9.5 / 13 / 16s 错峰，每轮可见约 3s；`--mx` / `--my` 控制起点。
- 亮星的光晕改用 `feGaussianBlur` 滤镜圆（`stdDeviation 2.8`），不再是实心大圆。

### 变更

- 移除四层平铺星点与两层整体闪烁（`background-image` + `sky-drift*` / `sky-twinkle*` / `sky-bright` 关键帧），改用 SVG 与 `sky-float-a/b/c/d`、`star-blink`、`meteor-fall`。
- 版心横向尺度：≥1200 时 eyebrow 两侧细线 8 个单元；承诺行 `min(100%, 33 个单元)` 宽、居中排布。
- `designTokens.test.js` 的 `RUNTIME_SCOPED_VARS` 增加 `--tw` / `--dl` / `--md` / `--mdl` / `--my` / `--mx`（模板注入，样式侧消费）。
- **底部椭圆弧光 `.hero-horizon` 未改**（用户明确要求不动）。

### 测试

- `npm run lint` 干净；`npm test` **1318 pass / 0 fail**。
- 深浅两套 6 档截图：1440 首屏 844 / 页高 2793 / 标题 100px；390 724 / 3163 / 40.56px；320 600 / 3092 / 34px；`overflowX` 全 0、console 0 error。
- 流星取证：轮询 `getComputedStyle(.hero-sky-meteor).opacity`，在 0.86–0.96 的帧截图，深浅两套都拍到在下落。

## [4.47.0] - 2026-12-08

### 新增

- 星野加一层**亮星** `.hero-sky-stars--bright`：每颗 = 8–9px 外晕 + 2.4–3.2px 实心，4 颗 / 460px 平铺，`sky-bright 19s` 呼吸；近层点阵由 10 点/格补到 12 点/格，颜色统一为 accent 主导（`color-mix(accent 40–92%, …)`）。
- 首屏右下加一行 mono 小字 `SINCE 2026 · 每日 9:00 – 22:00`（`.hero-stamp`，`letter-spacing: .16em`），与顶部 eyebrow 对称收住版面；`HERO.stamp` 走 i18n，en-US 为 `SINCE 2026 · Daily 9:00 – 22:00`。

### 变更

- **首屏改成跟随主题**：`.hero` 五个局部变量从写死的 `--ec-neutral-*` / `--ec-blue-300` 改指主题令牌（`--text-primary` / `color-mix(text-secondary, text-primary)` / `--ec-text-link` / `--divider`）；天空底色由 `--bg-page` 与 `--accent` 合成（深色＝夜空，浅色＝白昼观星台）。导航栏与首屏之间不再有硬边。
- **版面居中**：`.hero-content` `align-items: center` + `text-align: center` + `max-width: 44rem`；eyebrow 两侧各加一条 3.5 单元细线；CTA 行居中；承诺行去掉顶部分隔线。标题 `clamp(50px, 7.2vw, 100px)`（原来 `clamp(48px, 7.2vw, 100px)`）。
- 标题内「星辰」提级：`titleParts` 拆出该词，`.hero-title-em` 走 `--fw-display` + `--ec-text-link` + `0 0 .18em` 微光晕；其余四字降到 `--fw-body`。
- 副文与页脚小字改 `color-mix(--text-secondary 55%, --text-primary)`（直接 `--text-secondary` 在白底只有 3.93:1）；`.hero-stamp` 用 80% 混合（≈5.5:1）。
- `.hero-scrim` 改成以 `--bg-page` 合成的椭圆压底；≤991 原本写死 `--ec-neutral-950` 的纵向渐变在浅色下会把整块糊成深色，一并替换。
- **底部椭圆弧光 `.hero-horizon` 一行未改**（`-25% / -58vh / 78vh` + `accent 10%` 径向 + 1px 顶缘线）。

### 测试

- `npm run lint` 干净；`npm test` **1318 pass / 0 fail**。
- 深浅两套各 6 档截图：1440 首屏 844 / 页高 2793 / 标题 100px；390 724 / 3163 / 40.56px；320 600 / 3092 / 34px；`overflowX` 全 0、console 0 error。
- 对比度实测（浅色）：副文 6.3:1、stamp ≈5.5:1、标题 15:1；深色副文 9:1。

## [4.46.0] - 2026-12-05

### 新增

- 首屏改成**单栏 + 全幅星野面板**：右栏整体删除（货架 / 展台 / 轨道陈列 / 橱窗 / 目录 / 星图 / 刊头 / 斜切大字 / 星辰钟 / 星辰坐标十版全部下线），标题、导语、CTA、三条承诺压在星野上。
- 星野新增第三团星云与两层错峰闪烁（`.hero-sky-twinkle--fast`），近层点阵加密到 10 点/格。
- 地平线：`.hero-horizon` 用超大椭圆的 `radial-gradient` 画一道微亮弧线，配 `border` 顶部 accent 22%，读作「行星边缘」。

### 变更

- **首屏改为夜空面板，不随主题变**：`background: var(--ec-neutral-950)`，面板内前景色走局部变量（`--hero-ink` / `--hero-muted` / `--hero-accent` = `--ec-blue-300` / `--hero-rule`）。理由：星点画在白底上不叫星空；主题切换只影响面板下方页面。
- `.hero::after` 从 `transparent` 渐变到 `--bg-page`，浅色主题下形成「夜空面板 → 白页面」的过渡，不再有硬边。
- 标题上限提到 `clamp(48px, 7.2vw, 100px)`（1440 得 103.68、1920 得 112）；导语 `max-width: 31em` + `text-wrap: balance`（原来 `36ch` 按 "0" 宽算，中文 20 字就断行）。
- 浅色主题下星点从 40% 白提到 55–100% accent 并加密（原来几乎看不见）。
- 手机端：高度 `calc(100svh - navbar - bottom-nav)`，CTA 竖排、次按钮退成文字链，地平线抬到 `-46vh`；标题 `clamp(38px, 11vw, 56px)`。

### 测试

- `npm run lint` 干净；`npm test` **1318 pass / 0 fail**；`npm run build` ✓ 13.05s。
- 7 档实测：页高 2973 / 2793 / 3161 / 4320 / 3163 / 3092（1920→320），`overflowX` 全 0，console error 0。
- BrowserSkill：首屏渲染 → `立即购物` 滚到「热门商品」→ 顶栏「商品分类」→ 切深色（面板与页面过渡正常）→ 切回浅色。

## [4.45.0] — 2026-12-05

主页第十二次改版：首屏右栏从「星辰钟」换成**一张星辰坐标** —— 横轴货量、纵轴价格，
三件在架商品按价格落点；按住加速、← → 切换，十字游标跟随当前点。

### 新增

- `HeroSection.vue`：`.hero-stage` 系列 —— 4×4 网格盒子（`aspect-ratio: 1.24`）、纵轴价格刻度、
  横轴货量布局（18% / 55% / 92%）、三个 `<button class="hero-stage-point">`（名字 + 价格 + 光晕）、
  十字游标（`--active-x` / `--active-y`）、扫掠条（`--stage-energy`）、读数 `STAR COORDINATES / 03 件在架`。
- 交互：`@pointerdown` 按住加速（1.2s → 0.26s 一格）、`@pointerup/leave/cancel` 松开恢复、`← →` 切换、
  点选/聚焦切换；`aria-label` 一次读出「在架几件、当前哪件、多少钱」。
- `HERO.stageKicker / stageReadUnit / stageAxis`（中英各一份）。

### 变更

- 星野视差幅度 0.14 → **0.22**，上限从一屏放到一屏半；四层系数不变（近 0.55 / 中 0.78 / 远 1 / 尘埃 1.45）。
- 最右一列点的标签翻到左边（`is-flush`），避免被盒子裁掉；手机端只保留当前点的名字。
- 删掉 4.44 的表盘样式与 `OPEN_MINUTE / CLOSE_MINUTE / now / clockText / isOpen / openState` 等脚本。
- `test/designTokens.test.js`：运行时注入的变量白名单去掉 `--now-angle`，加入
  `--stage-energy / --active-x / --active-y / --x / --y`。

### 测试

- `npm run lint` 干净；`npm test` 1318/1318；`npm run build` ✓ 15.22s。
- 实测 7 档：1920/1440/1424/1024/768/390/320 页高 2973 / 2793 / 2658 / 3161 / 4376 / 3227 / 3156；
  盒子 484×390（≥1024）、720×581（768）、352×234（390）；`overflowX` 全 0、console 0 error。
- 交互实测：按住 1.7s 当前点 01 → 02，`aria-label` 同步；`←` 键回退；无 console error。
## [4.44.0] — 2026-12-05

主页第十一次改版：首屏右栏从「斜切大字」换成**一台会走的钟**。
前九版都在「摆一件东西」或「排一行字」，这一版换的是种类：右栏报的是「现在几点、开没开门」。

### 新增

- `HeroSection.vue`：右栏换成 `.hero-clock` —— `SINCE 2026 · 星辰钟` 注释 + 24 小时表盘
  （`.hero-clock-ring` 发丝表壳、`.hero-clock-hours` 9:00–22:00 营业弧、`.hero-clock-ticks` 24 格刻度、
  `.hero-clock-hand` 分针、`.hero-clock-core` 等宽 `HH:MM` + 营业中 / 已打烊）+ `每日 9:00 – 22:00` 页脚。
- 表盘以 `role="img"` + `aria-label` 朗读一句话（现在几点、营业状态、营业时段），内部刻度与指针全部 `aria-hidden`。
- 分针角度由 `(已过分钟 / 1440) × 360` 算得，写进 `--now-angle`；每 30s 更新一次，`onBeforeUnmount` 清理定时器。

### 变更

- 营业弧用 `conic-gradient(from 135deg, accent 0 195deg, transparent 195deg)` + 径向遮罩留环：
  135° = 9:00、330° = 22:00，13 小时正好 195°。
- 刻度用 `repeating-conic-gradient` 15° 一格（24 格 = 24 小时），颜色取 `--text-muted` 60%，避免抢弧。
- 分针从 1px 改成 2px，并带 `margin-left: -1px` 让旋转轴落在圆心；尾部加 4px 圆点。
- 圆心用 `--bg-surface` + `--shadow-card` 的胶囊承接时间，等宽数字 + `tabular-nums`（跳分钟时不抖）。
- 响应式：≤991 表盘 300px；≤767 整块 `order:6`（排在 CTA 之后）、表盘 `min(72vw, 264px)`、注释换行居中；
  ≤575 表盘 `min(76vw, 240px)`、时间降到 `--fs-h3`。
- 删掉不再使用的 `SITE` 导入（lint 会报未使用）。

### 测试

- `npm run lint` 干净；`npm test` 1318 项全通过；`npm run build` 通过。
- 7 档视口实测（`verify-v14.cjs`）：1920/1440/1424/1024/768/390/320 页高分别 2973 / 2793 / 2658 / 3161 / 4320 / 3227 / 3156，
  表盘 340/340/340/340/300/240/240，`overflowX` 全 0、console error 0；21:28 时指针 322°、`aria-label` 完整。
- 暗色：弧 blue-300、时间 `#E8EBF2`、表壳 `--border`。

## [4.43.0] — 2026-12-05

主页第十次改版：首屏右栏从「竖排刊头」换成**横排斜切的大字**（−7°，右缘出血被裁），
用版面的裁切代替一切装饰。星野维持 4.42 的分层视差，未改参数。

### 新增

- `HeroSection.vue`：右栏换成 `.hero-slab` —— 一行等宽注释（`SINCE 2026 · 每日 9:00 – 22:00`）+
  `<p class="hero-slab-word">` 巨号店名（`clamp(68px, 10.2vw, 150px)`、`rotate(-7deg)`、`transform-origin: right center`）+
  一条同角度、由右向左渐隐的 accent 细线（`.hero-slab-rule`）+ 一行字距 0.2em 的三条承诺（`.hero-slab-sub`）。
  大字靠 `margin-right: calc(var(--container-padding) * -1)` 越过版心右缘，再由 `.hero` 的 `overflow: hidden` 裁掉。

### 变更

- 删除 4.42 的竖排刊头样式与结构（`.hero-poster*`、`writing-mode`、旋转边注），
  `HERO` 常量沿用 `posterMetaTop / posterMetaBottom / posterPromisesLabel`，`posterRail` 不再使用。
- 响应式：≤991 大字居中、`transform-origin` 改 `center`、`margin-right` 归零（否则手机上被切半个）；
  ≤767 排到 CTA 之后（第 6 位）、字号 `clamp(52px, 15vw, 72px)`、角度 −5°；≤575 字号 46–60px、承诺降到 micro。
- 三条承诺从刊头下沿移到斜线下方，仍只作为标签（不可点）。

### 测试

- `npm run lint` 干净；`npm test` 1318 pass / 0 fail；`npm run build` ✓。
- Edge headless 7 档：页高 1920 2973 / 1440 2793 / 1424×765 2658 / 1024 3161 / 768 4320 / 390 3227 / 320 3156；
  字号 150 / 146.9 / 145.2 / 104.4 / 76.8 / 54.6 / 46px；`overflowX` 全 0、console 0 error。
- 暗色：大字 `#E8EBF2`、注释 `#858FA2`、斜线 blue-300；浅色大字为正文墨色。

## [4.42.0] — 2026-12-05

主页第九次改版：首屏右栏从「星图」换成**一页刊头**（竖排店名 + 边注 + 承诺，零链接）；星野改成**分层视差**并补第三团星云。

### 新增

- `HeroSection.vue`：右栏改成一页**刊头**（`.hero-poster`）—— 竖排店名（`writing-mode: vertical-rl` +
  `text-orientation: upright`，92–104px）、左侧一条旋转的 `SELECTED GOODS` 边注（竖发丝线 + 0.24em 字距）、
  右上两条边注（`SINCE 2026` / `每日 9:00 – 22:00`）、下沿一行字距放大的三条承诺（发丝线分隔）。
  没有图、没有链接、没有底色块与阴影：这一版只做排版。三条承诺从**左栏**移到这里，左栏只留「说什么」。
- **星野分层视差**：JS 仍只写一个 `--sky-shift`，每一层在自己的 `translate` 里乘系数 ——
  近层 0.55、中层 0.78、远层 1、尘埃 1.45、闪烁 1.2 / 1.35、星云 0.28 / 0.42 / 0.6。
  整片同移只有平移、没有纵深；分层之后近快远慢，滚动时才看得出「天空在后面」。
- **第三团星云**：`.hero-sky-nebula--three`（accent 7%、58s 周期）压在右栏文字背后，
  让竖排的字底下不是一块死底色，并与另外两团错开明灭。

### 变更

- `constants/content.js` / `en-US/common.js`：`HERO` 的 `mapLabel` / `mapHint` / `index[]` 换成
  `posterMetaTop`（`SINCE 2026`）/ `posterMetaBottom`（`每日 9:00 – 22:00`）/ `posterRail`（`SELECTED GOODS`）/
  `posterPromisesLabel`（无障碍标签）。四个入口不再出现在首屏，路径交给顶栏与底部 Tab。
- `.hero-sky` 的外扩从 `inset: -6%` 放到 **-12%**，遮罩终点从 100% 收到 **96%**：尘埃层要移 1.45 倍位移，
  用原来的外扩会把天空顶边推出可视区。
- 响应式：≤991 刊头整块居中（单列时它成了这一屏的题头）；≤767 刊头排到 **CTA 之后**（第 6 位）并隐藏旋转边注；
  ≤575 店名 52–64px、承诺字号降到 caption、边注行距收紧。
- `test/designTokens.test.js`：`RUNTIME_SCOPED_VARS` 移除 `--angle / --dx / --dy / --delay`
  （星图删掉后不再有模板注入的局部变量）。

### 测试

- `npm run lint` 干净；`npm test` **1318 pass / 0 fail**；`npm run build` ✓。
- Edge headless 6 档：页高 1920 2973 / 1440 2793 / 1024 3161 / 768 4320 / 390 3227 / 320 3156；
  刊头块 484×572（1920）、484×522（1440）、352×358（390）；店名 104 / 92 / 66 / 69 / 62 / 52px；
  `overflowX` 全 0、控制台 0 error。
- 滚动 420px：`--sky-shift = 58.8px`，近层 32.34px、尘埃 85.26px、远层 58.8px（四层不同步）；
  暗色下页面 `#0B0E14`、店名 `#E8EBF2`、内容卡 `#12161F`。

## [4.41.0] — 2026-12-04

主页第八次改版：首屏右栏从「站点目录」换成**星图**；星野补上退场与首屏接缝治理，滚动时不再像翻到另一个页面。

### 新增

- `HeroSection.vue`：右栏改成**星图**（`.hero-radial`）—— 品牌徽标在圆心，四条辐线放射到
  「商品分类 / 实用工具 / 会员权益 / 关于星辰」四个星点，每个星点带中文名 + 等宽英文小字；
  外圈两圈刻度环（`stroke-dasharray` 画的短刻度）与一道虚线光环，刻度环 240s 反向慢转，
  星点 7s 错峰呼吸，辐线 9s 呼吸。用**放射**而不是连接线：四个入口之间没有先后，
  折线会读成一条动线。`prefers-reduced-motion` 下三条动画全停。
- `constants/content.js` / `en-US/common.js`：`HERO` 的 `indexLabel` / `indexHint` 改为
  `mapLabel`（`STAR MAP`）/ `mapHint`（`点一颗星，从这里开始`）；`index` 每项去掉长说明、加 `en`。

### 变更

- **星野退场**：`.hero-sky` 加 `mask-image: linear-gradient(to bottom, black 58%, transparent 100%)`，
  星点与星云在首屏下三分之一开始散掉，而不是「到边为止」。
- **星云亮度**：`.hero-sky-nebula--one` 的 accent 从 17% 收到 **13%** —— 它原本是全屏最亮的一块，
  与素净的商品区并置时最像「另一个页面」。
- **首屏接缝**：新增 `.hero::after`，用 `linear-gradient(to bottom, transparent, var(--bg-page))`
  盖住最后 `clamp(96px, 14vh, 180px)`，首屏结束时两侧同色。
- **手机端顺序**：星图从第 5 位提前到第 3 位（标题之后、导语之前）—— 图形先给看，文字后给读；
  手机上星图 256px、节点名 14px。
- `test/designTokens.test.js`：`RUNTIME_SCOPED_VARS` 增加 `--angle` / `--dx` / `--dy` / `--delay`
  （星图节点几何与呼吸错峰由模板 `:style` 注入，与 `--i`、`--sky-shift` 同一条规矩）。

### 测试

- `npm run lint` 干净；`npm test` **1318 pass / 0 fail**；`npm run build` ✓。
- 7 档实测（Edge headless）：1920 页高 2973 / 1440 **2793** / 1424×765 2658 / 1024 3161 /
  768 4320 / 390 **3227** / 320 3172；星图直径 480 → 429 → 384 → 256；`overflowX` 全 0，控制台 0 error。
- 四个节点游客态实测直达 `/categories`、`/tool`、`/member/benefits`、`/about`；
  暗色下页面 `rgb(11,14,20)`、徽标盘 `rgb(18,22,31)`、节点名 `rgb(232,235,242)`。
- 接缝实测（滚到首屏底边前 55% 处截图）：天空已淡出为页面底色，与「热门商品」之间无可见边界。

## [4.40.0] — 2026-12-04

主页第七次改版：首屏右栏**不再放商品**，改成一份四行站点索引（目录）。旧的通顶橱窗整块删除。

### 变更

- `HeroSection.vue`：右栏从「商品橱窗」换成**站点目录**（`.hero-index`）—— 四行纯文字索引：
  `01 商品分类 / 02 实用工具 / 03 会员权益 / 04 关于星辰`，每行是编号 + 名称 + 一行说明 + 箭头，
  行与行之间只有发丝线，行内用虚线引线连到箭头。没有图片、没有轮播、没有底色块与圆角。
  前三版（货架 → 展台 → 橱窗）都在换「怎么摆商品」，本次换掉的是**主体本身**：
  首屏回答「这里是什么、从哪开始」，商品陈列交给下面的「热门商品」。
- `constants/content.js` / `en-US/common.js`：`HERO` 新增 `indexLabel` / `indexHint` / `index`
  四项（标题与说明可翻译，`to` 只在前端侧）；`picksEyebrow` / `picksAction` 保留但已无引用。
- 目录第三项指向 `/member/benefits` 而不是 `/member`：后者 `requiresAuth`，游客点进去会被弹回首页；
  权益详解页刻意对游客开放（见 `router/index.js` 的注释）。
- 首屏两栏回到版心内（`max-width: var(--container-max)` + `--container-padding`），
  不再需要 4.39 那套「右栏出血」的宽度计算；`--fs-hero`、间距阶、星野四层与视差全部沿用。

### 测试

- `npm run lint` 干净；`npm test` **1318 pass / 0 fail**；`npm run build` ✓。
- 7 档实测（playwright）：1440 页高 2793（4.39 同为 2793）、hero 844、标题 73.08、目录块 484×392；
  768 单列时目录满宽 720；390 首屏 788 内「导语 → CTA → 目录 → 承诺」全部可见；`overflowX` 全 0。
- 四个出口实测：`/categories`、`/tool`、`/member/benefits`、`/about` 均直达；暗色 body `rgb(11,14,20)`、标题 `rgb(232,235,242)`。
## [4.39.0] — 2026-12-04

主页第六次改版：首屏右栏不再是一张卡，改成**通顶橱窗**（旧轨道陈列整块删除）；星野加到四层并补齐错峰闪烁与上密下疏。

### 新增

- `HeroSection.vue`：首屏右栏整体重做为**通顶橱窗**（`.hero-window`）—— 容器从导航栏底边一路落到折线，
  右缘出血到视口边、只切右上角 24px；商品图铺满整块（无内边距 / 无圆角 / 无阴影），
  商品名与三段式价格压在下缘的**双层薄纱**上（竖直压底 + 水平保左缘），白字，名称最多两行。
  整块仍是 `<button>`，可点直达详情。
- `HeroSection.vue`：换页器改为**右缘竖排刻度**（`.hero-window-ruler`，`01/02/03` 等宽单行，
  当前项左侧拉一条强调色竖线），`<ol>` + `<button>` + `aria-current` 语义不变；
  `看全部商品 ›` 移到右下角、与刻度同一条基线。
- `HeroSection.vue`：橱窗骨架 `.hero-window--skeleton`（同位置同尺寸的封面 + 三枚刻度占位），
  仅在 `shopStore.loading` 时出现。
- `HeroSection.vue`：星野新增**尘埃层** `.hero-sky-stars--dust`（150px 格子、140s、5 个 0.9–1.1px 小点），
  填掉大星点之间的空黑；新增**第二层闪烁** `.hero-sky-twinkle--fast`（9s、星位不同、`animation-delay:-3s`），
  与 26s 那层错开，不再整片一起明灭。

### 变更

- `HeroSection.vue`：删除 4.38.0 的轨道陈列 —— `.hero-orbit*` 模板与样式（含两条椭圆环、环下节点行、
  环宽的三档响应式）全部移除，`hero-orbit` 字样清零。
- `HeroSection.vue`：商品图加 `mask-image: linear-gradient(to top, transparent 0%, transparent 17%, black 33%)`，
  让图的下缘自己化进夜底 —— 示例素材底部自带的说明字（「CARD KEY」）压在薄纱后仍会隐约透出，
  只有让图淡出才彻底；遮罩只用 `black` / `transparent` 关键字，不写色值。
- `HeroSection.vue`：星野三层点阵全部补 `mask-image`（底部 2% 全透、34% 起满），做成「上密下疏」，
  星点越靠近地平线越稀 —— 均匀点阵读起来像壁纸。
- `HeroSection.vue`：`≤991` 单列时 `.hero-inner` 改 `display: flex; flex-direction: column`，
  横带 `flex: 1 1 auto; min-height: min(44svh, 380px)` —— 让横带底边正好压在折线上；
  换成 flex 之前用 grid 撑不开，横带下面会留一条白边。
- `HeroSection.vue`：`≥992` 的栅格改为 `minmax(0,1fr) minmax(0, min(42vw, 660px))`，
  橱窗 `margin-right: calc(var(--container-padding) * -1)` 出血到视口右缘。
- `HeroSection.vue`：`prefers-reduced-motion` 块补上新增的尘埃层与错峰闪烁层（一起静止）。
- `test/designTokens.test.js`：`RUNTIME_SCOPED_VARS` 补 `--sky-shift` —— 首屏星野的滚动视差在 `rAF` 里用
  `el.style.setProperty('--sky-shift', …)` 注入，样式侧只负责消费，检查器不该把它当「未定义令牌」。

### 测试

- `npm run lint` 干净；`npm test` **1318 pass / 0 fail**。
- 7 档视口实测（320–1920）：docH 1920 **2973** / 1440 **2793** / 1024 **3161** / 768 **4320** /
  390 **3163** / 320 **3092**；`overflowX` 全 0；首屏标题 84 / 73.08 / 59.77 / 51.58 / 35.1 / 32.4 / 30；
  橱窗名称 30.24（1440）/ 16（390）。
- 动效实测（playwright 连续采样）：近层 3.2s 内位移 `-13.5 → -20.9px`、尘埃层反向 `-6.3 → +9.7px`、
  闪烁层 `opacity .420 → .483`、星云 `.559 → .571`；滚动 420px 后 `--sky-shift` = **58.8px**（系数 0.14）。
- 暗色与骨架、`prefers-reduced-motion` 均在 bsk / playwright 复核通过（无 console error）。

## [4.38.0] — 2026-12-03

主页第五次改版：首屏右栏换成「轨道陈列」（旧展台整块删除）、星野修掉闪烁与流星、桌面区块头从三行居中收成两行栅格。

### 新增

- `HeroSection.vue`：首屏右栏整体重做为**轨道陈列**（`.hero-orbit`）—— 商品立在两条极淡椭圆环中心，
  换页器是环下三个等宽数字节点（`01/02/03`，当前项实心 accent、带 `aria-current`），节点与
  `看全部商品 ›` 共用一条发丝线；主图整块是 `<button>`，可点直达详情；换页用交叉淡入
  （`--ec-dur-base` + `--ec-ease-out`，enter `scale(1.015)` / leave `scale(0.99)`，无横向位移）。
  7s 自动轮播与四条停止条件（悬停 / 键盘聚焦 / `document.hidden` / `prefers-reduced-motion`）沿用 4.37.0。
- `HeroSection.vue`：陈列骨架 `.hero-orbit--skeleton`（4/5 封面 + 三枚节点同形），仅 `shopStore.loading`
  时出现，加载失败时不显示。

### 变更

- `HeroSection.vue`：删除 4.37.0 的整套展台 —— 模板 `.hero-stage*`、`.hero-stage-hint` / `-eyebrow` /
  `-foot` 三条死规则，以及 4.37 的过期设计注释。
- `HeroSection.vue`：**删除流星整层**（`.hero-sky-meteor` / `-one` / `-two` 三块样式 + DOM 里两枚 `<span>`
  + `@keyframes sky-meteor`）—— 用户反馈的「突然一个亮线滑下来」就是它。
- `HeroSection.vue`：星野漂移位移改为**平铺格子的整数倍**（近层 120×120 格子 → `translate3d(-120px, -120px, 0)`；
  远层 300×300 → `(300px, 300px)`）。原来垂直 −90px 不是 120 的整数倍，每 52s 一轮结束瞬跳 30px，
  整片星野「闪一下」。
- `HeroSection.vue`：闪烁与辉光压到噪声级 —— `sky-twinkle` 7s `opacity .35 ↔ .95` → 26s `.42 ↔ .50`；
  `sky-glow` 18s `.55 ↔ .92` + `scale(1.06)` → 34s `.5 ↔ .62` + `scale(1 → 1.02)`。
- `assets/styles/global.css`：桌面 `.section-header` 由「三行居中」改为**两行栅格** ——
  `grid-template-columns: minmax(0, 1fr) auto`，标题左对齐、说明单行省略（`text-overflow: ellipsis`）、
  出口 `.section-action` 跨两行落在右侧并居中。桌面区块头 **100 → 54px**，与手机端同一条规则。
- `HeroSection.vue`：`≤991` 单列时 `.hero-inner` 加 `align-content: center`（默认 `stretch` 会把余量
  摊进行间，读起来像「文字与陈列之间空了一大条」）；环宽收进版心。
- `HeroSection.vue`：`≤767` 环改成「略宽但更高」的椭圆，不再被屏幕两侧切断。
- `HeroSection.vue`：`.hero-orbit-cover` 去掉 `max-height`、补 `width: 100%` —— 上一版竖幅被压矮而宽度
  不跟着收，右侧漏出一条白边。

### 测试

- `npm run lint` 干净；`npm test` **1318 pass / 0 fail**；`npm run build` ✓（TMPDIR/TEMP/TMP 指向
  `.dsh/verify-scratch/tmp`）。
- 7 档视口实测（320–1920）：docH 1920 **2973** / 1440 **2793**（4.37 为 2885）/ 1024 3161 / 768 4320 /
  390 3163 / 360 3084 / 320 3092；`overflowX` 全 0；区块头 54（桌面）/ 50（手机）；
  首屏标题 84 / 73.08 / 59.77 / 51.58 / 35.1 / 32.4 / 30。
- 交互实测（playwright）：点第 3 个节点 → 名称与价格切到「纯棉男士T恤 ¥89.00」、`is-active` 为 `03`；
  主图 → `/product/7`；`看全部商品` → `/hot`；轮播 7s 后 01 → 02，悬停后 7s 保持 02。
- 暗色实测（`localStorage['ec-theme']='dark'`）：body `rgb(11,14,20)`、卡片 `rgb(18,22,31)`、
  环 `color(srgb 0.647 0.682 1 / 0.38)`、商品名 `rgb(232,235,242)`。

## [4.37.0] — 2026-12-03

主页第四次改版：首屏右栏改成「展台 + 缩略图换页器」、星野真的动起来、首页移除分类区、手机端首屏与所有区块头重排、手机端商品标题收成一行。

### 新增

- `HeroSection.vue`：首屏右栏重做为**展台**（`.hero-stage`）—— `.hero-stage-head`（`Picked for you · 本期招牌` + `01 / 03` 等宽计数）、`.hero-stage-body`（左 4/5 竖幅主图 `.hero-stage-frame`，右一列 `.hero-stage-thumb` 缩略图换页器）、`.hero-stage-foot`（`.hero-stage-dots` 小圆点 + `看全部商品 ›`）。主图与缩略图都是真实 `<button>`，主图整块可点直达详情，缩略图带 `aria-label` / `aria-current`。
- `HeroSection.vue`：展台**自动轮播**（`ROTATE_MS = 7000`），四条停止条件 —— 悬停、键盘聚焦（`focusin/focusout`）、`document.hidden`、`prefers-reduced-motion: reduce`；手选一张后重新计时（`select()` 里重开定时器），避免刚点的这张 1s 后又被换走。
- `HeroSection.vue`：展台骨架 `.hero-stage--skeleton`（大图 + 三枚缩略图同形），只在 `shopStore.loading` 时出现；加载失败时不显示，不留永远不消失的灰块。
- `HeroSection.vue`：星野四层动态 —— 近层点阵 120px 网格 / `sky-drift 52s`（≈2.3px/s）、远层 300px / `sky-drift-reverse 96s`、闪烁层 240px / `sky-twinkle 7s`、辉光 18s，另加两枚流星（`sky-meteor 14s` / `23s`，`translate3d + rotate` 斜掠上半屏）。全部只动 `transform` / `opacity`。

### 变更

- `pages/Home.vue`：**移除 `CategoriesSection`** —— 导航栏「商品分类」已是常驻一级入口，分类区在首页只是把商品推得更远；`立即购物` / `了解更多` 的滚动目标由 `.categories-section` 改为 `#hot-products-section`。
- `HotProductsSection.vue`：根节点补 `id="hot-products-section"`，作为首屏 CTA 的滚动落点。
- `HeroSection.vue`：手机端（≤767）整套重排 —— `.hero-content { display: contents }` 让文字块不再是盒子，子项直接参与首屏 flex 排布，用 `order` 表达移动端顺序：**标题 → 展台 → 导语 → CTA → 承诺**；`min-height` 改为 `calc(100svh - var(--navbar-height) - var(--bottom-nav-height))`（扣掉底部固定导航，最后一行不再被压在导航条下）；展台在手机上竖排（主图 16/10 + 三枚 44px 缩略图并排）；隐藏 `.hero-stage-foot`（缩略图本身就是页码）；三条承诺压成一行 11px 文字（去掉胶囊与竖线）。
- `assets/styles/global.css`：手机端 `.section-header` 由居中三行改为**左对齐两行栅格** —— 第一行「图标 + 标题」与右侧「查看全部 ›」同基线，第二行说明单行省略；`margin-bottom` 由 `19.2px` 收到 `16px`。390 实测区块头 **100 → 50px**。
- `ProductCard.vue`：≤767 商品标题收成一行 —— `-webkit-line-clamp: 1` + `min-height: 1.5em`（EC 基线是两行 `min-height`，只改 clamp 不改 min-height 位置仍是两行）；360 下卡片高 275 → 245。

### 测试

- `npm run lint` 干净；`npm test` **1318 pass / 0 fail**；`npm run build` ✓（TMPDIR/TEMP/TMP 指向 `.dsh/verify-scratch/tmp`）。
- 7 档视口实测（320–1920）：1440 页高 **3277 → 2885**、390 页高 **3879 → 3163**，`overflowX` 全 0，卡片内部无溢出；手机端区块头 100 → 50、商品卡 275 → 245、商品标题 `clamp 1`。
- 交互实测（playwright）：缩略图换页 01 → 03、主图直达 `/product/7`、`立即购物` / `了解更多` 都滚到 `#hot-products-section`（scrollY 900）、`/categories` 索引仍渲染 4 行。
- 动效实测：`.hero-sky-stars` 3s 内位移 `-14.8 → -21.8px`（≈2.3px/s），`.hero-sky-twinkle` opacity `0.38 → 0.89`，流星 opacity 峰值 0.81。
- 暗色实测：body `rgb(11,14,20)`、当前缩略图描边 `rgb(165,174,255)`、主图名称 `rgb(232,235,242)`。

## [4.36.0] — 2026-12-02

主页第三次改版：分类图标从数据根治、分类卡改左右结构、首屏吃满一屏并换成「本期招牌」货架、品牌徽标进导航栏、背景加星野动效。

### 新增

- `Navbar.vue`：`.logo-icon` 内由 `AppIcon name="star"` 换成 `<img class="logo-mark" src="/favicon.ico">`（24×24、`alt=""`、`decoding="async"`）。手机端（≤575）放大到 `--nav-logo-height × 1.25` 并补一圈 `--bg-surface` 托盘 + `--border` 描边。
- `HeroSection.vue`：首屏右栏重做为「本期招牌」货架 —— `ul.hero-shelf` 一大两小（`.hero-shelf-item--lead` 跨两列），每张是 `<button class="hero-pick">`，含 `.hero-pick-cover`（SmartImage + `01/02/03` 编号）+ `.hero-pick-body`（名称 + 三段式价格），整块可点直达商品详情；末尾 `.hero-visual-more` → `/hot`。数据取 `shopInfo.slice(0, 3)`。
- `HeroSection.vue`：背景「星野」层 `.hero-sky`（`aria-hidden`）—— 两层纯 CSS radial-gradient 点阵（160px / 320px 网格，130s / 190s 反向漂移）+ 一层 `--accent` 15% 辉光（`sky-pulse 16s`）。只动 `transform` / `opacity`，`prefers-reduced-motion: reduce` 下全部静止。
- `HeroSection.vue`：会员速览从右栏面板移到标题下方的一行胶囊（`.hero-members`），契约判断不变（`hasBenefits` + `!== undefined`）。
- `constants/content.js` 的 `HERO` 新增 `picksEyebrow: 'Picked for you · 本期招牌'`、`picksAction: '看全部商品'`；`i18n/locales/en-US/common.js` 的 `hero` 段同步。
- `utils/iconSet.js`：新增 `isIconName(value)`（`lookup` 判断，避免原型链命中）；`resolveCategoryIcon` 改为「图标名优先 → slug 规则 → 中文名规则 → emoji → 空」；`assignCategoryIcons` 收窄唯一性口径（已解析出的同名图标照用，只有解析失败的才从兜底池取未占用项）。
- server：`docs/migrations/2026-12-02-category-icon-tokens.sql`（12 行 `icon_url` 改为图标名 + 列注释）；`admin/domains.js` 的 `product_categories` 域新增 `labels.icon_url` 与 `patterns.icon_url`（只接受图标名或单个 emoji，拒绝 URL 与整句）。

### 变更

- `variables.css`：`--fs-hero` `clamp(34px, 2.4vw + 18px, 60px)` → `clamp(40px, 3.2vw + 27px, 84px)`（实测 1920/1440/1024/768/390 = 84 / 73.1 / 59.8 / 46.3 / 40）。
- `HeroSection.vue`：`min-height` 由 `clamp(500px, 70vh, 740px)` 改为 `calc(100svh - var(--navbar-height))`（单列与移动端同口径）—— 首屏重新铺满一屏，分类区回到折线之下，由右侧货架承担「这里卖什么」。
- `CategoriesSection.vue`：卡片改**左右结构** —— `.category-card` 用 `grid-template-areas: 'visual name go' 'visual desc go'`，图标 52px 在左、名称 + 描述在右、`›` 圆钮（`.category-go`，28px，hover 变实心）在右；`.category-more`（浏览 →）在栅格变体中隐藏，仅索引变体（`.category-row`）保留。
- `CategoriesSection.vue`：描述恒为一行 `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` —— 1440 下四张卡不再被「工具卡密」的两行描述撑到 213px（现约 70px）。
- `CategoriesSection.vue`：栅格 4 列 → 桌面 2 列宽卡（≤991 单列）；≤575 单列并收尺寸（图标 44、名称 `--fs-h3`、描述 `--ec-caption-size`、圆钮 24）；骨架 `min-height` 18 → 9 个 `--space-unit`。
- `HeroSection.vue`：≤991 单列时货架由「一大两小」改三张等宽横排；≤575 只留主推一件（`16/10` 封面）。
- `HeroSection.vue`：封面 `object-fit: cover` + `object-position: center 38%`（方形商品图放进 16/10 框，避免把图底说明文字裁成半截）。
- `Navbar.vue`：`.logo-icon` 尺寸 `×0.82` → `×0.95`，并加 `border-radius: 50%` + `overflow: hidden`（ICO 自带白底方块，深色主题下裁成圆形徽章）。
- `CategoryDetail.vue`：子分类图标改用 `resolveCategoryIcon`（图标名优先），并删掉「解析不到就把 `icon_url` 原样当文本渲染」的回退 ——
  口径改成图标名之后，那条回退会把 `shirt` 这样的标识直接画在页面上。

### 测试

- `npm test` 1318/1318、`npm run lint` 干净、`npm run build` 通过。
- 6 档视口实测（320 / 390 / 768 / 1024 / 1440 / 1920，Edge headless）：页高 1440 **3080 → 3277**、390 **3539 → 3879**（首屏吃满一屏带来的增长）；首屏 hero 高度 = 视口 − 56px；标题 84 / 73.1 / 46.3 / 59.8 / 40 / 40；分类卡高 213 → **70**（1440），320 下单列 281；`overflowX` 全 0、卡片内部溢出 0。
- 暗色实测（`localStorage['ec-theme']='dark'`）：body `#0B0E14`、商品卡 `#12161F`、标题 `#E8EBF2`、出口链接 `rgb(165,174,255)`；星野层在深色下读作真实星点。
- 后台口径实测：迁移后 `GET /class/getCategories` 返回 `globe / shirt / sofa / key`，前端不再依赖 emoji 兜底；`admin/domains.js` 的 `icon_url` 正则拒绝 URL。

---

---

## [4.35.0] — 2026-12-02

主页第二轮：换上真品牌徽标、把首屏气场找回来、分类图标去重、游客也能看到工具目录。

### 新增

- `public/favicon.ico` 首次进入业务（此前只作为浏览器标签图标）：256×256 单帧 ICO，首页首屏用作品牌徽标。
- `utils/iconSet.js`：`shirt` / `sofa` 两枚线性图标（24×24、`stroke-width` 2.5，沿用既有几何约定）；
  `CATEGORY_ICON_RULES`（16 条：slug → 中文名 → emoji 三级匹配）、`CATEGORY_ICON_FALLBACKS`、
  `resolveCategoryIcon(category)`、`assignCategoryIcons(categories)`（返回 `Map<id, iconName>`，
  撞车时顺延到备用池，保证整列唯一）。
- `api/ask/toolApi.js`：`getPublicTools(params)` → `GET /toolApi/public/tools`（游客可读）。
- 后端新端点（server 4.35.0）：`GET /toolApi/public/tools`，limit 1–24（默认 8）、
  `sort_by` 白名单、`sort_order` 只有 `asc` 生效，响应 `Cache-Control: public, max-age=30, stale-while-revalidate=120`。

### 变更

- `variables.css`：`--fs-hero` 由 `clamp(32px, 1.6vw + 24px, 48px)` 提到 `clamp(34px, 2.4vw + 18px, 60px)`，
  `--fs-hero-lead` 由 `clamp(15px, 0.5vw + 12px, 18px)` 提到 `clamp(16px, 0.45vw + 12.5px, 19px)`。
  实测 1920/1440/1024/768/390 = 60 / 52.56 / 42.58 / 36.43 / 34。
- `HeroSection.vue`（重排）：高度 `clamp(440px, 62vh, 620px)` → `clamp(500px, 70vh, 740px)`（1440 上 558 → 630）；
  右侧面板换成**徽标盘**（96 白底圆盘 + 虚线轨道环 + 68px 徽标），三条承诺由竖排改三栏「齿孔」
  （相邻项左边框），面板 `max-width` 340 → 360 并贴齐版心右缘（`justify-content: flex-end`）；
  `hero-panel-mark` 图标删除，改 `hero-emblem` + `<img src="/favicon.ico" alt="" aria-hidden>`。
  ≤575 面板「去卡片化」：背景 / 描边 / 阴影 / 内边距全去掉，徽标 44、承诺三栏 12px。
- `CategoriesSection.vue`：图标改由 `assignCategoryIcons()` 分配（三项 `💬` 不再都渲染成对话气泡）；
  卡片右上角加 `›` 角标（`.category-go`，桌面 `display: none`）；≤575 由「2 列瓦片、隐藏说明」
  改为「竖版小海报」：`min-height` 18×8、说明两行截断（`-webkit-line-clamp: 2`）、
  「浏览 →」隐藏、角标替位。
- `HotProductsSection.vue`：首页 `HOME_PREVIEW_LIMIT = 8`（`slice(0, 8)`），榜单变体不截断。
- `HotToolsSection.vue`：`loadTools()` 改为「有身份 → `getTools`，无身份 → `getPublicTools`；
  前者失败再降一级到 `getPublicTools`」，两级都失败才静默隐藏。`watch(userStore.userId)` 由
  「退出即清空」改为「身份变化就重取」—— 退出登录退回公开目录而不是让整块消失。
- `searchAndHotTools.test.js`：两条断言随契约更新（首页商品取 8 件；工具区「无身份 → 公开目录」），
  并新增「个性化接口失败时降级到公开目录」一条。

### 测试

- `npm test` 1318/1318、`npm run lint` 干净、`npm run build` 通过（15.81s）。
- 6 档视口实测（320 / 390 / 768 / 1024 / 1440 / 1920，Edge headless）：页高 1440 **3447 → 3080**、
  390 **4092 → 3539**；首屏 hero 高度 1920/1440/1024/768/390/320 = 740 / 630 / 538 / 592 / 441 / 441；
  标题 60 / 52.56 / 42.58 / 36.43 / 34 / 34；分类卡 1440 270×213、390 170×144（原 170×130）；
  商品与分类列数 1440 均为 4，390/320 均为 2；`overflowX` 全 0、卡片内部溢出 0。
- 暗色实测（`localStorage['ec-theme']='dark'`）：body `#0B0E14`、面板 `#12161F`，徽标盘 `#FFFFFF`
  （深藏青 logo 在深底上仅约 1.6:1，故盘面恒定白）；标题 `#E8EBF2`。
- 游客工具兜底实测：拦截 `GET /toolApi/getTools` 返回 500 后，页面自动改打
  `GET /toolApi/public/tools?limit=4`，渲染 4 张工具卡，其中 `card` 策略的两张显示「需卡密激活」。

---


主页从「整屏一句标题」改成目录型首页：首屏露出分类与商品，区块之间有可数的间距阶，手机上不再是 11 张单列大卡。

### 新增

- `variables.css`：`--fs-hero`（`clamp(32px, 1.6vw + 24px, 48px)`）与 `--fs-hero-lead`（`clamp(15px, 0.5vw + 12px, 18px)`）。EC 的字阶最高一级是 `--ec-display-size: 32px`，首屏需要第 8 级；用 `clamp()` 而不是缩放系数，任何视口都落在 32–48。
- `global.css`：`.section-action` / `.section-action-link` —— 区块出口（「查看全部分类 / 商品 / 工具」）的共享样式，标题下居中一行。文字色用 `--ec-text-link`（light 下 blue-600，白底 5.47:1）；不能用 `--ec-action-primary`（blue-500，14px 文字只有 4.17:1，过不了 AA）。
- `SectionHeader.vue`：`#action` 插槽。出口由调用方决定是 `router-link` 还是按钮，组件不替调用方选元素。
- `constants/content.js` + `en-US/common.js`：`sections.{categories,hot,hotTools}.viewAll` 中英词条。

### 变更

- `HeroSection.vue`（重排）：高度 `calc(100vh - navbar)`（1440 下 844px）→ `clamp(440px, 62vh, 620px)`；标题 `--fs-display` → `--fs-hero`、行高 1.12；导语 14 → `--fs-hero-lead`、行长 42ch；两栏由 `1.1fr .9fr` 改 `minmax(0,1.05fr) minmax(0,0.95fr)`、间距 `--ec-space-12`。
  三条承诺（品质保证 / 快速配送 / 安全支付）从左下角搬进右侧 `.hero-panel`：面板从「星标 + 品牌名 + 口号」的空白卡变成「品牌头 + 发丝线 + 承诺行 + 会员速览」；`max-width` 365 → 340，`min-height` 删除，文字改左对齐。≤991 单列时面板仍在（它现在有内容，不再重复两处信息）；≤575 不再 `display: none`。
- `CategoriesSection.vue`：区块 padding `--section-gap` → `× 0.5`；≤575 由 1 列改 **2 列瓦片**（`repeat(2, minmax(0, 1fr))`），图标块 56 → 44、名称回到 `--fs-body`、gap 收紧。
- `HotProductsSection.vue`：区块 padding 同上；`@media (min-width: 1200px)` **强制 4 列**（4×270 + 3×24 = 1152 = 内容宽；此前 `auto-fill minmax(280px, 1fr)` 在 1440 只能排 3 列 368px）；≤767 由 1 列改 **2 列**。注意这条媒体查询必须写在 `.products-grid` 基础规则之后，否则被基础规则覆盖。
- `ProductCard.vue`：≤575 卡片收紧 —— 隐藏收藏按钮、副标题与浏览/销量/库存行，CTA 只留「加购 + 立即购买」，价格降到 `--ec-price-int-sm`、隐藏划线原价、主按钮字号取 `--ec-caption-size`。原因：≤640 时 `.ec-icon-btn` 抬到 44（命中区下限），170px 的卡放不下三个命中区，320 宽时主按钮只剩 59px 且 14px 文案会溢出（实测 `scrollWidth` 61 > `clientWidth` 59）。
- `HotToolsSection.vue`：区块 padding 与移动端两侧内边距补齐（此前该区块没有 `--mobile-padding-scale` 缩进，与其他区块对不齐）。
- `HeroSection.vue`：≤575 主按钮独占一行，「了解更多 ↓」退成文字链（原来两条等高的满宽按钮读不出主次）。
- `global.css`：`.section-header` 的 `margin-bottom` 由 `--section-gap`（64）改为 `× 0.5`（32）—— 块间 64 / 组间 32 / 元素 8·16 才是一套阶；删除 `@media (max-width: 1199px)` 里那条 0.75 覆写。移动端 `.section-title` / `.title-icon` 由 `--ec-h2-size × --mobile-title-scale`（14px，与 `.ec-product__title` 同级）改为 `× 0.9`（18px）。
- `searchAndHotTools.test.js`：区块头断言从「自闭合 `<SectionHeader ... />`」改为「开标签 + 不带 `v-if`」—— 现在开标签后面可能跟 `#action` 插槽。

### 测试

- `npm test` 1317/1317、`npm run lint` 干净、`npm run build` 通过（14.61s）。
- 7 档视口实测（320 / 360 / 390 / 768 / 1024 / 1440 / 1920，Edge headless）：页高 1440 **4460 → 3447**（−23%）、390 **7500 → 4092**（−45%）；全部 `overflowX = 0`、卡片内部溢出 0；首屏 1440 能看到「商品分类」标题 + 一整排分类卡，390 能看到区块头 + 第一排瓦片。

---

## [4.33.0] — 2026-11-27

「共享 Apple ID」改成卡密制：没有卡密的访客看到的是激活表单，而不是空列表；同时把移动端全局提示从底部挪回顶部。

### 新增

- `src/components/AppleIdActivate.vue`：激活面板。卡密输入 + 提交，复用 `useKamiActivation`（服务端报文原样展示，成功才清空表单），成功后 `fetchEntitlements()` + `fetchAppleIds()` 直接切到账号列表；面板内给「购买永久卡密 ¥15」入口与两条说明（卡密在哪看、只登 App Store）。
- `src/stores/tool.js`：`appleIdsGate` 状态。`fetchAppleIds()` 捕获到 `code === 'TOOL_CARD_REQUIRED'` 时置 `'card'` 且**不写** `appleIdsError`（避免重试面板与激活表单同屏），成功或普通失败时清空。
- `src/pages/AppleId.vue`：`ToolPageShell` 传 `access-policy="card"` 与 `:has-entitlement`，页头因此显示「需卡密激活 / 已激活」徽标；未登录不预取权益，`validToolIds === null` 时才拉一次。
- i18n：`appleId.activate*` 中英各 12 条。

### 变更

- `src/components/AppleIdSection.vue`：`AppleIdActivate` 插在「未登录引导」之后、「加载态」之前，由 `appleIdsGate === 'card'` 驱动。
- `src/constants/content.js`：`/other/appleId` 的 `requiresCard` 改为 `true`，新增 `accessPolicy: 'card'`。
- `src/assets/styles/global.css`：移动端 `.ec-toast-layer` 从「贴底 + `column-reverse`」改为「顶栏下方 + `column`」——原来的位置正好压在固定 Tab Bar 上，复制账号/密码的提示会被导航挡住一半。

### 测试

- `test/stores.tool.test.js`：新增门禁三条（403 只置 gate、成功后清 gate、普通失败清残留 gate）。
- `npm test` 1315/1315、`npm run lint` 干净、`npm run build` 通过。

---

## [4.32.0] — 2026-11-27

「共享 Apple ID」补第三条库存线路：后端把 `https://ios.wwkejishe.top/#sectionAccounts` 页面上调用的小火箭共享账号接口并进 `/toolApi/getAppleIds`，前端原样多出一条线路，页面结构不变。

### 新增

- `src/stores/tool.js`：`appleIds` 增 `wwkj` 通道（初值 / `fetchAppleIds` 写入 / 失败清空 / `appleIdCount` 求和四处同步）。
- `src/components/AppleIdSection.vue`：`lanes` 增第三条 `{ id: 'wwkj', name: t('appleId.extraLane') }`。左栏切换、窄屏吸顶条、主区分区三处仍由同一份 `lanes` 派生，计数与区块自动跟上。
- `src/i18n/locales/zh-CN.js` / `en-US/tools.js`：`extraLane` = `扩展线路` / `Extra lane`。

### 变更

- 后端契约：`GET /toolApi/getAppleIds` 的 `data` 变为 `{ nanoCloud, fangQiangNan, wwkj }`（纯新增）；三路全失败才 503 `ALL_API_FAILED`。前端对缺字段的响应仍按空线路处理，可不升级后端单独发。

### 测试

- `npm test` 1312/1312、`npm run lint`、`npm run build` 全绿；`test/stores.tool.test.js` 的断言从「两个来源」改为「三个来源」。
- BrowserSkill 逐端：1440 三条线路（扩展线路 74 张卡）、1024 两列、390 吸顶条三个 chip。

## [4.31.0] — 2026-11-27

共享 Apple ID 页第二轮打磨：确认弹窗按「可扫读」重排，教程从三列卡片改回按时间顺序的手册版，
并补上两处 4.30.0 遗留的交互断点 —— 确认之后左栏看不见那两条风险、点完教程必须绕回「返回账号列表」才能看账号。

### 重构

- `src/components/AppleIdRiskGate.vue`：弹窗改成「等宽 kicker + 大字标题 + 前置说明 + 01/02 两栏编号卡 + 动作行」。
  两条风险各带顶部语义色边、编号与标签，不再是一整块竖线色块；宽度提到 720px 级（`ec-dialog--lg`），
  ≤767px 单列、主按钮整行、返回入口退成文字链。**删掉页脚说明**（`riskGateFoot`），
  记忆策略改由交互本身体现：桌面每次都问、手机确认一次即记住。
- `src/components/AppleIdGuide.vue`：教程从「三步三列卡片 + 居中大图 + 问答」改成**手册式两栏**：
  左栏是带竖线的时间轴（01/02/03 + 标题 + 正文 + 第 1 步红线提醒），右栏示意图 `position: sticky`
  常驻并配「操作示意图」标签；问答改成「左问右答」定义表（≥768px）。
  `step-caution` 由红字改为「`--danger-bg` 底 + 3px 左侧红边 + 图标 + 正文色文字」，桌面限宽 38em、手机贴满。
- `src/components/AppleIdSection.vue`：左轨顶部新增**风险常驻块**（`.rail-risk`，语义色左竖线 + 等宽 kicker +
  标题 + 一句话），确认弹窗之后仍可随时回看；线路链接与吸顶 chip 改走 `jumpToLane()` ——
  教程视图下点左栏线路会先切回列表、`nextTick` 后滚到该线路并落焦，不必再找「返回账号列表」；
  「使用教程」在桌面变成开关（再点一次收回）；线路跳转落焦时给 `.source-head` 焦点环，键盘用户看得见落点。

### 变更

- 中英词条：删除 `appleId.riskGateFoot`；新增 `riskGateKicker`（「取号前 · 安全检查」）、`guideFigureLabel`（「操作示意图」）；
  收紧 `riskGateLead`、`riskText`、`scamText`、`guideIntro`；FAQ 五条答案压缩到一句话，`guideFigureCaption` 去掉「示意图：」前缀。

### 测试

- `test/appleIdPage.test.js` 新增三条：弹窗不再有页脚（含两侧词条）、左轨风险常驻、线路跳转一步到位
  （`jumpToLane` / `@click.prevent` / `nextTick` / `scrollIntoView` / `prefers-reduced-motion`），共 15 条。
- web `npm test` **1312/1312**、`npm run lint`、`npm run build` 通过。
- BrowserSkill：1440×900（弹窗 → 目录 → 教程 → 线路跳转回流）、1024×800 目录、390×844 弹窗与教程抽屉、
  深色与浅色两套。证据见工作区根 `review-4.31.0/`。

## [4.30.0] — 2026-11-27

共享 Apple ID 页的「先确认、再取号」与「教程」两件事重做：风险提示从页内色块改成
**进页面的确认弹窗**（未确认前不渲染账号、也不发请求），使用说明从 300px 栏里的折叠块
改成**独立教程**（桌面切换右侧视图 / 手机右侧抽屉），内容按用户提供的截图与说明重写。

### 新增
- `src/components/AppleIdRiskGate.vue`：取号前的风险门禁。两条提示（只登 App Store /
  本站不收解锁费）做成 `role="alertdialog"` 模态，确认后才挂载目录 —— 门禁卡在 slot 上，
  未确认时账号列表根本不在 DOM 里，`/toolApi/getAppleIds` 也就不会发出。桌面每次进入都问；
  ≤767px 确认一次记进 `localStorage`，之后不再挡（手机上反复弹窗会挡住唯一的动作）。
  键盘：初始焦点在主按钮、Tab 在弹窗内循环、Escape 等于「不取了，回工具页」。
- `src/components/AppleIdGuide.vue`：教程正文的唯一实现（桌面视图与手机抽屉共用）。
  三步（登录 App Store → 下载软件 → 退出账号）+ 示意图 + 常见问题 5 条；第 1 步带红线提醒
  「只在 App Store 登录，不要在设置里登」。示意图 `public/apple-id-guide.jpg` 用 `BASE_URL`
  拼路径，可点开原图（拼图缩小后批注不可读）。

### 变更
- `src/components/AppleIdSection.vue`：删掉页内风险块与折叠说明；左栏只剩「使用教程」入口 +
  线路切换。桌面点教程把目录整块换成教程视图（带返回）；≤767px 入口是目录最上方的按钮，
  点开右侧抽屉，并随窗口宽度切换响应式判定（`matchMedia` + `compact` ref），避免窗口变窄后
  教程视图与教程按钮同时出现。≤991px 左栏整体隐藏（两块各有窄屏替身）。
- `src/pages/AppleId.vue`：`<AppleIdRiskGate><AppleIdSection /></AppleIdRiskGate>`。
- 中英词条：新增 `appleId.riskGate*`（5 条）、`appleId.guide*`（含 `guideSteps` 3 条对象、
  `guideFaq` 5 条问答、`guideFigureAlt/Open/Caption`）；删除 `guideToggle / guideTutorial /
  guideNotes / guideNoteItems` 与旧的 4 条字符串步骤。`sectionAria` 改为「教程入口与线路目录」。

### 测试
- `test/appleIdPage.test.js`：新增门禁（未确认不渲染目录、确认才挂载）、教程（三步 + 配图 +
  五问）、两种容器（视图 / 抽屉）、英文词条不回落的断言；`test/toolPages.test.js` 的辅助信息
  断言从「折叠块 + 页内风险块」改为「门禁包住目录 + 教程入口 + AppleIdGuide」。
- web `npm test` **1309/1309**、`npm run lint`、`npm run build` 通过。
- BrowserSkill：桌面 1440（弹窗 → 确认 → 目录 → 教程视图）、390（首访弹窗、确认后刷新不再
  提示、顶部教程按钮 + 抽屉、吸顶线路条）、深色模式。

## [4.29.0] — 2026-11-27

共享 Apple ID 页整页重做：从「风险提示 + 折叠教程 + 四行标签卡」的目录页，改成
**一张卡 = 一张取号单**的紧凑目录。移动端不再是桌面版折成一列——风险提示在前、
账号列表居中、使用说明后置，线路切换变成吸顶条。

### 重构
- `src/pages/AppleId.vue`：只留 `ToolPageShell` + `AppleIdSection`，删掉页头下方的统计行（计数原本在页头、统计行、卡片区各出现一次）。
- `src/components/ToolPageShell.vue`：新增 `backInline` prop，页头改为「标题块 + 返回入口」同一行；≤767 返回入口退成无边框文字链。不改默认值时其余工具页版式不变。
- `src/components/AppleIdSection.vue` 重写：
  - 左栏 = 风险提示 + 线路切换（桌面常驻）+ 使用说明（折叠）；≤991px 用 `display: contents` 摊进单列，风险提示 `order:1`、目录 `order:2`、使用说明 `order:3`——只有一份 DOM，不复制内容。
  - 线路 0 条时渲染成不可点的「暂无」，替换掉原来指向空区块的死锚点。
  - 加载 / 失败 / 未登录 / 空态四态：`u-spinner` + `role="status"`、`InlineErrorNote`（就地重试）、无身份给登录引导（不再发一个必然 401 的请求）、两条线路都空时给空态说明。
  - 新增 ≤991px 吸顶线路切换条：滚到第 12 张卡也能换线路。
- `src/components/AppleIdCard.vue` 重写：账号（等宽）作标题、密码行内显隐、地区与相对时间并成一行元信息、一主一次两个按钮（原来每卡两个实心主按钮，31 张卡 = 62 个同权重主行动）。数据源名 `FangQiangNan` 不再上屏，更新时间由「精确到秒」改为「3 分钟前更新」（悬停给绝对时间）。

### 新增
- 中英词条：`appleId.laneEmpty / errorTitle / errorHint`、`appleId.card.statusOk / justNow / updatedAgo / minutesAgo / hoursAgo / daysAgo / copiedAccount / copiedPassword`；删除不再使用的 `appleId.card.account / region / updatedAt / copied`。

### 变更
- 工具页描述改为「选一个账号，复制后到 App Store 登录。只登 App Store，不要登 iCloud。」（把安全前提提到页头，新手不必先读完整页）。
- 卡网格列宽 280px → 240px：1440 宽下两列变三列。

### 测试
- web `npm test` **1297/1297**、`npm run build` 通过。
- BrowserSkill 逐端验证：1440 / 1024 / 390、深色、未登录态、空线路。

## [4.28.0] — 2026-11-27

### 重构
- 首页商品失败态改用统一的 `InlineErrorNote` 面板：标题讲人话（不再把 `Request failed with status code 500` 当标题），后端原文折进「查看技术信息」的 `<details>`，出口是「重新请求」+「联系客服」两个。
- 失败说明不再写「请检查网络连接」——那是把服务端问题说成用户网络问题；改为「我们这边没能连上服务，稍后再试一次。」

### 新增
- `src/components/InlineErrorNote.vue`：区块级（E3）失败面板，props `title/hint/detail/retryLabel/retryingLabel/supportLabel/supportHref/loading/dense`，`@retry` 事件；窄屏 767 换行、575 动作区两端对齐。

### 测试
- `test/hotProductsErrorNote.test.js` 重写为 6 条（SSR 结构与「标题不含原文」、重试走 `shopStore.init()`、文字按钮与 `aria-busy`、窄屏版式、仅用令牌、中英文案）；`test/renderComponents.test.js` 登记 `InlineErrorNote.vue` 的必填 prop。
- web `npm test` **1297/1297**、`npm run build` 通过。
## [4.27.0] — 2026-11-27

首页「热门商品」区块加载失败时，原来只渲染一行红字（`products-note products-note--error`）：
占满整行、没有视觉重心、也没有任何出口——用户唯一的动作是刷新整页。本次把这一态做成
**有原因、有下一步、有按钮**的完整面板，并给失败一个就地重试的入口。

### 新增

- 错误态面板：警示图标 + 失败原因（主行）+ 「请检查网络连接后重新请求，或稍后再试。」（副行）
  + **「重新请求」文字按钮**。图标、文案、按钮在桌面端一条基线，窄屏（≤767）竖排堆叠。
- 「重新请求」调 `shopStore.init()`，因此分类与商品会一起重取（`error` 是两者共用的字段，
  只重取商品会让分类失败时按钮永远点不好）；请求期间按钮切「正在重新请求…」并禁用，
  避免连点打多次接口。
- 文案键 `productGrid.errorHint` / `retry` / `retrying`（中文在 `src/constants/content.js`，
  英文在 `src/i18n/locales/en-US/commerce.js`）。

### 修复

- `.products-note--error` 由「一行居中红字」改为 flex 三段式；错误文案改成
  `overflow-wrap: anywhere`，后端返回的长英文/URL 不再撑破面板。

### 测试

- 新增 `test/hotProductsErrorNote.test.js`（6 条）：SSR 渲染出按钮与两行文案、
  重试接线与禁用态、排版/断点/令牌约束、中英文案齐备、自定义属性全部已定义。

---

## [4.26.0] — 2026-11-27

手机顶栏三个「状态」缺陷，全部是**状态没被正确表达**，与视觉风格无关：

1. **明暗切换选错档**：窄屏那三条 `.theme-switch` 规则写在样式文件第 5 节，而基础尺寸在第 10 节——同特异度、后写者胜，于是窄屏尺寸整段失效（格子仍 28px），只有没有竞争对手的 `::after` 生效。组件里的选中滑块按 0.9 缩放成 25.19px，比格子窄 2.8px，每往右一格再偏 2.8px（浅色偏 3.8px、自动偏 7.6px），看起来像「选中块卡在两个图标中间」。同时命中区 `inset: -10px` 让三格各撑成 48px、相邻重叠 20px，点「浅色」靠近月亮的那一半会切到「深色」。
2. **× 的交叉点不重合**：两条杠的位移是手调的 `0.53 / -0.52` 单位，而间距 0.75 + 线高 0.3 的真实半程是 `0.525`——交叉点因此差 0.9px，放大看是歪的；且身份面板展开时箭头不翻转，读不出「再点一下能收起」。
3. **搜索图标像没复位**：EC 的 `.ec-icon-btn:hover` 与顶栏 `.navbar-action:hover` 都写死，手机上点完跳转后 `:hover` / `:focus` 会一直留在按钮上，返回时那个按钮仍带底色，像「还选着」。

### 修复

- `src/assets/styles/ui-kit-nav.css`（§5 的 767 块内，不新开同名块）：`.theme-switch.theme-switch` / `.theme-switch .theme-switch__btn` / `.theme-switch .theme-switch__btn::after` 各叠一层同类名提高特异度（比把响应式段搬到文件末尾更抗重排）；命中区改 `inset: -10px -1px`——竖向撑到 45 达 44 下限，横向只吃格距一半，三格命中区首尾相接、不重叠。
- `src/components/Navbar.vue`：`.menu-toggle.active` 两条杠位移改为 `calc(var(--space-unit) * 0.525)` / `-0.525`（由间距与线高推出）；`.navbar-identity-caret` 加 `transition: transform`，`.user-avatar-btn[aria-expanded='true'] .navbar-identity-caret` 翻 180°；`.navbar-action` 增 `-webkit-tap-highlight-color: transparent` 与 `touch-action: manipulation`，悬停底色包进 `@media (hover: hover) and (pointer: fine)`，并用 `@media (hover: none), (pointer: coarse)` 反向重置 `:hover` 与非键盘 `:focus`（`:focus-visible` 独立保留）。

### 测试

- 新增 `test/navbarActionStates.test.js`（5 条）：窄屏规则特异度压过基础尺寸且 767 块只有一个、滑块与格子同一套数值、× 位移由间距与线高推出且旧值不残留、身份面板箭头翻转、触屏不留 `:hover` 残影。
- `npm test` 1291 通过，`npm run lint` 通过。
- BrowserSkill 实测（390×844，iPhone-14）：槽 `padding: 1px`、三格各 25.19px，滑块 left 在浅色 / 深色 / 自动三档分别为 267.44 / 294.63 / 321.81，与对应格子 x **完全相等**（修前偏 3.8 / 0 / 7.6）；命中区 27.19 宽、起点 266.44 / 293.63 / 320.81，相邻只相接不重叠；× 两臂中心与按钮中心偏差 0.00 / 0.00、夹角 ±45°；`(hover: none)` + `(pointer: coarse)` 命中，按钮底色 `rgba(0, 0, 0, 0)`、`touch-action: manipulation`、tap-highlight 透明。

## [4.25.2] — 2026-11-26

手机端操作日志从每条三行压到两行：动作与结果占第一行，时刻 / 类别 / 细节合并到第二行；登录记录的细节（「账号登录（username）」）与动作、类别重复，手机端直接省掉，桌面五列台账仍保留细节列。

### 优化

- `src/pages/Profile.vue`：`.profile-log-meta` 改为不换行、`min-width: 0`、`overflow: hidden`，细节 span 进入 meta 行并使用省略号；新增 `.profile-log-sep--auth` / `.profile-log-detail--auth` 在手机端隐藏、≥768 恢复 `display: block`。

### 测试

- `npm test` 1286 通过；BrowserSkill 在 390×844 与 1254×715 复核：手机两行、无重复细节，桌面五列 detail 列仍显示。

## [4.25.1] — 2026-11-26

桌面日志台账的图标列与时刻文字之间留出稳定间距：图标列原本只有 2.5 个单位，而圆片本身 4 个单位，圆片溢出到列间空隙里，看起来「时间和图标挤在一起」。列宽改为与圆片同宽（4 个单位），并留 1.5 个单位呼吸。

### 修复

- `src/pages/Profile.vue`：`.profile-log-list--grouped .profile-log-item` 的 `grid-template-columns` 从 `2.5` 改为 `4` 个单位，`column-gap` 补 1.5 个单位。

### 测试

- `npm test` 1286 通过；BrowserSkill 在 1254×715 桌面复核图标与时刻之间留白稳定。

---

## [4.25.0] — 2026-11-26

日志在桌面端变成「单行台账」：默认展开，并可按类型 / 结果筛选；手机端保持三行轨迹，且不出现筛选条（区域有限）。

### 变更

- **桌面端日志默认展开**：≥768 时 `matchMedia` 判断后直接进入展开态；桌面隐藏「查看全部记录」折叠入口，避免出现「已经展开还能再展开」的重复动作。
- **桌面台账行**：`.profile-log-body` 改为五列网格（时刻 / 动作 / 类别胶囊 / 细节 / 结果），时刻与结果固定列宽、细节单行省略；手机端仍沿用折叠态的三行轨迹。
- **筛选条只给桌面**：`.profile-log-filters` 在 ≤767 隐藏；两个 `SelectField`（类型 / 结果）变更时回到第 1 页并重新请求，有筛选时显示「清除筛选」。
- **接口按类型 / 结果过滤**：`GET /userLogsApi/?format=json&category=trade&outcome=success&limit=8&page=1`；非法 `category` / `outcome` 忽略；CSV 导出永远不加筛选，保证导出是完整记录。

### 测试

- server `984/984`：新增「类型 / 结果筛选透传，非法值忽略，CSV 不带筛选」。
- web `1286/1286`：`profilePage` 更新分页请求断言，新增「桌面默认展开日志，筛选条与单行台账只在 ≥768 出现」。
- `npm run lint`、`npm run build` 通过；BrowserSkill 1440 下筛选「交易」→ 空态 → 清除恢复，390 下无筛选条、默认 3 条、展开后仍为三行轨迹与分页器。

---

## [4.24.1] — 2026-11-26

展开态去掉三列表格，行样式回到折叠态的轨迹：字形 + 动作/结果 + 时刻·类别 + 细节；日期分组头与分页器保留。用户反馈原话：「保留 profile-log-day 的设计，表格的样式设计参考展开前的设计」。

### 变更

- **展开日志不再用 `<table>`**：按日分组内改为 `ol.profile-log-list.profile-log-list--grouped`，每行复用 `.profile-log-item` 的轨迹结构（`.profile-log-icon`、`.profile-log-action`、`.profile-log-outcome`、`.profile-log-meta`、`.profile-log-detail`），与折叠态同一套视觉语言。
- 日期组头保持 `11月26日 · 周四` + 当天条数；组内行距比折叠态略收（1.25 单位，首行 0.25），767 收至 1.1，575 收至 1。
- 删除 `.profile-log-table` / `.profile-log-td-*` 全部样式与 `logsColTime/logsColAction/logsColOutcome` 文案；分页器与导出按钮不变。

### 测试

- `test/profilePage.test.js`：原「明细表」用例改为「展开后按日期分组，行样式沿用折叠态轨迹」，断言分组、`ol.profile-log-list--grouped`、`.profile-log-icon`、`formatLogClock`、日期条数，并断言不再出现 `profile-log-table` / `profile-log-td-`。
- `npm test` 1285/1285 通过；`npm run lint`、`npm run build` 通过；BrowserSkill 在 390×844 与 320×568 确认组头、轨迹行、分页器与无溢出。

---

## [4.24.0] — 2026-11-26

日志展开态从「一次加载、向下滚动」改成真正的分页表格：服务端按页取数，页面底部只保留一个分页器；1000 条记录也不必把 1000 行铺进 DOM。

### 变更

- **日志接口支持分页**：`GET /userLogsApi/?format=json&range=30d&limit=8&page=2`，`limit` 是每页条数（默认 8，最多 50），`page` 从 1 开始；响应新增 `page` / `page_size` / `has_more`，`count` 是当前页条数。CSV 导出仍从第一页取满 5000 行，不受分页影响。
- **不 COUNT 九表 UNION**：每页多取 1 条判断 `has_more`，避免翻页时再跑一次全量统计。
- **前端分页器**：展开态底部新增 `.profile-log-pager`，上一页 / `第 N 页 · 每页 8 条` / 下一页；已到第一页或最后一页时按钮禁用；切时间范围自动回到第 1 页，展开/收起保留当前范围。
- **手机端分页器只留箭头**：≤575 隐藏「上一页 / 下一页」文字（仍在 `aria-label` 里），320×568 也只占一行、不横向溢出。
- 折叠态仍是最近 6 条轨迹；桌面端不出现展开按钮，因此分页器只在手机展开时出现。

### 测试

- `test/profilePage.test.js`：展开用例改为「8 条/页」，新增分页器断言（`profile-log-pager`、禁用条件、`goLogPage`、`logPageInfo`、窄屏隐藏文字）。
- `server/test/userLogs.test.js`：分页参数（`limit`/`page`/`offset`）、`has_more` 由多取的一条决定、CSV 不分页、非法/超界回落。
- `npm test` 1285/1285；server 983/983；`npm run lint`、`npm run build` 通过；BrowserSkill 在 390 与 320 验证翻页、禁用态与范围切换回到第 1 页。

---

## [4.23.0] — 2026-11-26

展开全部记录后，日志从「同一天重复二十多次的时间线」改成「按日期分组的明细表」：日期只写一次，时间 / 操作 / 结果三列对齐，方便横向扫读与比对。

### 变更

- **展开态换成按日分组的表格**：折叠态仍是最近 3 条轨迹；展开后渲染 `.profile-log-groups`，每天一个 `section`，组头 `11月26日 · 周四` + 当天条数，表内三列（时间 / 操作 / 结果）。动作列第二行放「类别 · 细节」，比原来三行文本省一半纵向空间。
- **时间列与结果列固定宽度**：时间为等宽数字（`--font-mono` + tabular-nums），结果复用圆点语义色；`<thead>` 只给读屏（`visually-hidden`），移动端不占视觉空间。
- **320 宽的可读性**：767 以下「类别 · 细节」允许两行 `-webkit-line-clamp`，320×568 下仍完整显示「账号会话 · 账号登录…」，无横向溢出。
- 折叠态与展开态是两套 DOM，切换时列表高度会跳变（本次接受的代价，见审阅记录）。

### 测试

- `test/profilePage.test.js`：更新「展开 24 条」用例；新增「展开后按日期分组，切成可横向扫读的明细表」——断言 `v-else-if="logsExpanded"`、`logGroups`、三列表头文案、`formatLogClock`、日期组条数与读屏 `<thead>`。
- `npm test` 1285/1285 通过；`npm run lint`、`npm run build` 通过；BrowserSkill 在 390×844、320×568 与 1440 三档确认分组、列对齐与无溢出。

---

## [4.22.0] — 2026-11-26

个人中心手机端三件「各自为政」的横条收敛成三条紧凑组件：邀请行、日志工具栏、会员状态条。

### 变更

- **邀请行从「图标 / 文案 / 按钮各占一行」改成一条横向组件**：`.profile-member-invite` 改 grid `auto minmax(0,1fr) auto`——礼盒圆片、标题 + 单行说明、胶囊「去邀请 ›」同排；说明超长用省略号，完整文案在 `/invite` 页。旧的 `profile-member-invite-text` 与 `margin-left: auto` 换行规则删除。
- **日志的「下载日志」与范围选择并成一条工具栏**：标题区只留标题与说明；新增 `.profile-logs-toolbar`（flex），滑轨 `flex: 1 1 auto` 吃剩余宽度（桌面限宽 22rem），导出按钮 `margin-left: auto` 靠右。手机端两者同一行，320×568 也不换行、不横向溢出。
- **会员计划从三行同权信息改成浅底状态条**：`.profile-summary-plan` 用 grid areas `'name actions' / 'note note'`——徽章与「会员中心 / 套餐对比」入口一行，说明第二行；`--bg-soft` 底 + 1px `--divider` 描边 + `--radius-panel`，与下方统计轨分开。
- 575 断点同步压缩内边距与间距（plan 1/1.5、invite 1.25/2、toolbar gap .75、滑轨不限宽），删掉旧的「邀请入口换行」「日志 head 竖排」规则。

### 测试

- `test/profilePage.test.js`：邀请用例改为 grid 三列 + 说明省略号 + 胶囊入口且无 `margin-left: auto`；日志新增 toolbar、`flex: 1 1 auto`、`margin-left: auto` 与 575 规则断言；会员计划用例补 `grid-template-areas` 与 `--bg-soft` 底。
- `npm test` 1284/1284 通过；`npm run lint`、`npm run build` 通过；BrowserSkill 在 390×844、320×568 与桌面 1440 三档确认版式。

---

## [4.21.1] — 2026-11-26

短屏（320×568）上，顶部抽屉与身份面板会压到底部 Tab Bar 下面，语言反馈那行点不到。

### 修复

- **手机端两张浮层的限高补上底部 Tab Bar**：`.navbar-drawer` 与 `.user-dropdown` 的 `max-height` 原来只扣顶栏，320×568 下面板底边落在 532px、底栏从 488px 起，最后 44px 被底栏盖住。现在两者都再减 `var(--bottom-nav-height)` 与 5 个 `--space-unit`；实测抽屉底 468px、底栏顶 488px，语言反馈整行可见可点。
- 桌面与 ≥768 行为不变（两张浮层只在 ≤767 出现）。

### 测试

- `test/navbarUserMenu.test.js` 新增「短屏浮层不钻底部 Tab Bar」：断言 `.navbar-drawer` 与 `.user-dropdown` 的移动端 `max-height` 都含 `var(--bottom-nav-height)`；原有 767 断言放宽到多行 `calc(`。
- `npm test` 1284/1284 通过；`npm run lint`、`npm run build` 通过。

---

## [4.21.0] — 2026-11-26

顶栏动作区与语言选择器的第三轮返工。用户反馈原话：「重新设计移动端的 navbar-actions 区域…确保看起来美观一致」「重新设计语言选择器，参考新颖的单选下拉选择器设计」。

### 修复

- **搜索图标比汉堡小 6.7px（真正的「不像一家人」来源）**：`AppIcon` 渲染成 `.app-icon`，不吃 `.ec-icon-btn .ic { width: 18px }` 那条规则，于是一直按字号比例缩到 **13.3px**；汉堡条用的是 `--icon-btn-icon-size`，被我上一轮改成 20 之后两个图标一大一小。现在 `.navbar-action .app-icon:not(.navbar-identity-caret)` 明确给尺子：桌面 18、手机 20，身份里的箭头仍单独 9px。
- **身份按钮从 48.6×40 收回 40×40**：`width: auto` 让「24 头像 + 9 箭头 + 左右内边距」自己撑宽，于是它比两侧的 40 各宽 4.3px —— 这正是「三枚盒子不等宽」的残余。改成定宽 40、内部 `gap: 2px` 居中，三枚动作盒的 `getBoundingClientRect()` 现在完全一致（235.6 / 285.6 / 335.6，间距 10）。
- **打开态补可见反馈**：箭头只有 9px，「点开了」这件事改为底色 `--bg-soft` + 头像内环换成 `--accent`（`[aria-expanded='true']`）。

### 变更

- **语言控件从分段控件改成单选下拉**（`LanguageSwitch.vue` 的 drawer 形态）：触发器 `[ 简体中文 ⌄ ]`（32 高、胶囊、1px 描边，展开时描边转强调色、箭头旋转 180°），面板 `role="listbox"` + `role="option"` + `aria-selected`，当前项带 `check-circle` 勾。理由：分段控件把选项摊在行里，两门语言刚好，第三门就要挤；下拉只占一个触发器宽度，语言涨到五门也不改版式。
- 键盘与焦点：打开后焦点落在**当前项**；↑↓ 循环移动、Home/End 跳首尾；Esc 收起并把焦点还给触发器；点面板外（`pointerdown` 在根节点外）收起。抽屉与顶栏两个形态现在都注册这条外部点击监听。
- 面板底色改用 `var(--bg-elevated)`：它和抽屉卡片同用 `--ec-bg-surface` 时，暗色下面板与卡片几乎同色，只靠边框分辨。

### 测试

- `test/languageDrawer.test.js` 重写为下拉形态（listbox/option/aria-selected/check-circle、旧分段类名不得残留、触发器 32 高与面板定位、键盘五条绑定、选完 `closeMenu(true)`）。
- `test/navGlass.test.js` 头像用例改为「40 视觉盒 + 44 命中，头像 24 收进定宽 40 的盒里」，并钉住箭头 9px 与 `[aria-expanded='true']` 的强调色内环。
- `npm test` 1283/1283 通过；`npm run lint` 通过。

---

## [4.20.0] — 2026-11-26

手机顶栏「三个控件像三家人」与抽屉的第二轮收敛。用户反馈原话：「左边搜索图标比最右边图标小？中间头像比左右图标都要大？重新调整尺寸、布局、图标」「语言反馈的正文骨架自动带上当前界面语言」「重新设计 navbar-drawer active 的布局和排版及内容」「语言下方 lang-rows 改成单选的选择器，同 drawer-theme 一样左右结构排版」。

### 变更

- **顶栏三个落点共用一套动作盒 `.navbar-action`**：36×36 视觉盒、`border-radius: var(--radius-pill)`、透明底、`::after inset: -4px` 把命中区撑到 44。手机 40×40、桌面 36×36；搜索与汉堡同尺寸，身份按钮做成「24px 头像 + 12.6px 下拉箭头」的胶囊（48.6×40）。原因是 4.19.0 里搜索是 40、头像是 28 的圆盘、汉堡 40，三者高度与圆角各不相同，读起来是三个独立控件而不是一排动作。
- **头像从「顶端 36px 圆盘」改成「胶囊里的 24px 头像」**：36px 头像配 20px 图标是 1.8 倍，24px 是 1.2 倍；状态点因此挂到 `.navbar-identity-avatar` 定位盒上（`.u-avatar` 是 `overflow: hidden` 的圆，挂在里面会被裁成月牙）。
- **抽屉改成两张卡**：`发现`（3 条目的地，注册用户多一条「站内消息」，带未读点）与 `偏好`（明暗模式、语言、语言反馈脚注）。卡片用 `--ec-bg-surface` + 1px 描边 + `--ec-radius-lg`，分隔线只留在脚注上方——之前是「一列纯文字 + 三组控件混排」，层次全靠间距。
- **语言从两枚平分胶囊改为「左标签 + 右分段控件」**：`.lang-segments[role="radiogroup"]` 内两枚 `role="radio"`（文本用 `shortLabel`：中文 / EN），选中态白底胶囊 + 阴影。与右侧「明暗模式」的三档控件同构，两个偏好条目看起来是同一类东西；语言增加时只增加一枚片段，不改行高。

### 新增

- **反馈骨架带上当前界面语言**：抽屉脚注链接 `?topic=language&from=<locale>`，客服中心把它解析成「English (en-US)」写进正文末尾，客服不必再问「你当时用的哪个语言」。
- 文案：`SUPPORT.languageLocalePrefix`（界面语言： / Interface language: ），值由页面拼接。

### 修复

- **抽屉在桌面泄漏**：窄屏打开抽屉后拉宽窗口，整宽两张卡会盖住首屏（桌面没有汉堡，用户无法关掉）。加 `@media (min-width: 768px) { .navbar-drawer { display: none } }`。
- **占位符被 i18n 吃掉**：`languageLocaleLine: '界面语言：{language}'` 走 i18n 的 `{}` 插值，取词时占位符就被替换成空串，正文末尾只剩「Interface language: 」。改为只存前缀、由页面拼接。
- `.drawer-card` / `.drawer-row` / `.drawer-note` 替换 `.drawer-group-title--spaced`、`.drawer-theme`、`.drawer-theme-label`、`.drawer-lang` 的旧规则。

### 测试

- `test/languageDrawer.test.js` 重写为分段控件契约（`role="radiogroup"`、`role="radio"`、`aria-label`、`shortLabel` 文本、旧 `lang-rows`/`lang-row` 已退役）。
- `test/navGlass.test.js` 头像用例改为「三个落点共用一个动作盒：36/40 视觉盒 + 44 命中，头像缩成胶囊里的 24」。
- `test/supportLanguageTopic.test.js` 新增「正文骨架自动带上当前界面语言（?from=en-US）」，并断言 `languageLocaleLine` 不再存在。
- `test/globalSearch.test.js`、`test/navbarThemePolish.test.js`、`test/renderIdentity.test.js` 的类名断言跟着 `navbar-action` / 身份按钮的新类名走。

### BrowserSkill 验证备注（bsk 0.5.0，daemon protocol 1.9）

- `bsk doctor` 全绿：daemon 7876、扩展已连接、协议兼容、feature availability 通过；auto-update 0.4.0 → 0.5.0 仍报 `read update response body: error decoding response body: operation timed out`，**文件未被改动**（与 4.11.0 记录一致），不影响使用。
- 本轮新遇到的两条摩擦：① HMR 刚重编译时 `click` 报 `The pointer target is covered or unavailable`，重新 `sync` 后再点即可，不要重放；被遮挡的触发器用「元素 + 标签」选择器（`button.menu-toggle`）。② 关掉再开 emulation 后截图会拿到标签页网格图，需先 `bsk_tabs select` 选定目标标签页。
- 抽屉展开时 VOM 会带 `warning geometry incomplete: some page or frame content has no top-level coordinates`，属观察层的坐标补齐提示，不影响点击与截图。

## [4.19.0] — 2026-11-25

手机顶栏的「一眼重量」与两张浮层的内容排布。用户反馈原话：「重新调整移动端顶部导航栏头像的大小，头像太大了和左右图标对比太明显」「重新设计 lang-switch--drawer 的内容…后续可能增加其他语言，增加反馈按钮」「重新设计 user-menu，优化布局及排版，采用新颖的设计」。

### 变更

- **头像 36 → 28px**：4.18.0 的 36px 在一行 20px 图标里是唯一的「大色块」，放大到 1.8 倍就不像同一行的控件了。28px 是 20px 图标的 1.4 倍——眼睛认得出这是人，但不抢搜索与菜单。描边 2 → 1.5px（小圆上 2px 会吃掉一圈脸），状态点 9 → 7px。命中区补到 44×44（`::before inset: -8px`，28 + 8×2）。
- **汉堡按钮命中区 32.4 → 44px**：它与搜索按钮同排，之前却只有图标那么大，拇指在顶栏右端最容易点空。
- **身份面板头部改成身份卡**：`.user-info` 从两行文字变成「40px 头像 + 昵称/徽标 + 创建时间」的横向卡片，底色是品牌色洗染 + `--bg-soft`（与个人中心的通行证同一套语言）。它不承接点击——个人中心在下面第一格，同面板不放两个同目的地入口。
- **六个目的地从「3 列方格墙」改成「2 列横条」**：`.user-menu-grid` 在 767 断点下 `repeat(2, 1fr)`，条目 `flex-direction: row`、`min-height: var(--ec-control-h-md)`=44px。方格墙六格等重、每格 76px，像仪表盘而不是菜单；横条一行读完，面板高度少约 40%。桌面端仍是一列 `.u-dropdown-item`。

### 新增

- **语言切换抽屉重做**：两枚平分宽度的胶囊换成「语言行列表」（`role="radiogroup"` + 每行 `role="radio"` + 右侧勾）。理由是语言只会增加、不会减少——第三种语言出现时胶囊会掉行，行式列表只增加行数、不改版式。行高 44，选中行用 `--accent-soft` + 勾（不只靠颜色）。
- **语言反馈出口**：抽屉底部一条「没有你的语言？」的描边卡，CTA 直达客服中心的语言反馈模式（`/support?topic=language`）。
- **客服中心语言反馈模式**：`?topic=language` 时表单顶部出现三个预设（没有我的语言 / 翻译意思不对 / 文字显示异常），点一下把分类落到 `other`、标题与正文骨架填好，用户只补细节。**不新增反馈分类**——分类由服务端 CHECK 约束为 order/member/points/coupon/account/other 六种。
- 文案：`language.feedbackTitle` / `feedbackDesc` / `feedbackCta`（中英各一份）；`SUPPORT.languageTopicsLabel` / `languageTopicsHint` / `languagePresets` / `languageSubjects` / `languageBodies`。

### 修复

- **抽屉在路由变化后自己收起**：抽屉不在 `RouterView` 里，4.19.0 新增的「反馈语言问题」链接点完会落在「新页面被菜单盖住」的状态。加 `watch(() => route.fullPath)` 同时收起抽屉与身份面板。
- 语言反馈卡描述过长导致三行换行，收成一句（「告诉我们你想用哪种语言，或哪句读着别扭。」）。
- `.lang-feedback-desc` 误用未定义的 `--fs-caption`（designTokens 门禁抓到），改用 `--fs-label`。

### 测试

- 新增 `test/languageDrawer.test.js`（行列表契约、可扩展性、反馈出口）与 `test/supportLanguageTopic.test.js`（不新增分类、`?topic=language` 才出现预设、标题正文骨架 + 英文镜像）。
- `test/navGlass.test.js` 头像用例改 28px/1.5px/7px/44 命中；新增「三个落点命中区同高 44」。
- `test/navbarUserMenu.test.js` 窄屏用例改「整宽卡片 + 两列入口」，新增「身份卡抬头」与「抽屉路由变化后收起」。
- `npm test` 1280/1280 通过。

### BrowserSkill 兼容性（bsk 0.5.0）

- `bsk_interact click` 在 HMR 刚重编译后偶发「The pointer target is covered or unavailable」——页面结构正在替换，同步一次再点即可；**不要重放**（重放会点到旧坐标）。
- `bsk click` 用类选择器点被遮挡的触发器时会失败，改用「元素 + 标签」选择器（`button#user-menu-trigger`）或先关闭覆盖层。
- 会话在任务中途被回收（`session does not belong to this plugin`）时，`bsk_session list` 为空即表示已回收，重新 `start` 并把 emulation 与主题重新设一遍。

---

## [4.18.0] — 2026-11-25

手机顶栏从「把桌面那一排缩小」改成「只有三个落点」，抽屉与身份面板按手机的操作方式重排。用户反馈原话：「重新调整移动端顶部导航栏头像的大小 目前不美观」「button 按钮重设计」「drawer-list 要不要在移动端展示」「user-menu 有没有必要在移动端展示」。

### 变更

- **头像 32 → 36px，并加一圈表面色描边**（`--navbar-avatar-size: 36px` + `box-shadow: 0 0 0 2px var(--ec-bg-surface)`）：32px 时头像与旁边 20px 的线性图标几乎等重，还缺少与玻璃的分界，看起来像「贴上去的贴纸」；36px 配 2px 描边后它是一个明确的身份入口。状态点 5 → 9px 并骑在描边上（`right/bottom: -1px`），命中区仍是 48px（`::before inset: -6px`）。
- **顶栏落点收到三个**：搜索 / 身份 / 菜单。消息入口加 `hide-below-768`——它的内容在抽屉里，不必和另外两个抢位置；购物车与会员早在 4.8.0 就交给底部 Tab Bar。
- **操作区间距 12 → 8px**：三个落点、48px 命中区，8px 是「不误触邻居」的下限。
- **汉堡两条杠**：`.menu-toggle-bars` 从三条减到两条（gap 0.75 单位、条高 0.3 单位），展开时两条各 `translateY(±0.53 单位) rotate(±45deg)` 拼成 ×。三条杠在 47px 的栏里太密，两条更像「菜单」而不是「更多」。

### 新增

- **抽屉重做为浮动卡片**（`.navbar-drawer`，`role="dialog"` + `aria-label="站内菜单"`）：左右各 2 单位内边距、`--ec-bg-raised` 底、1px 边、`--ec-radius-xl`、`--ec-shadow-xl`，与身份面板同一张卡片的语言。
- **抽屉只放「发现」与「偏好」两组**：`drawerMenu` = `navMenu` 去掉 `/home`、`/categories`（这两项在底部 Tab Bar 里已经有了，抽屉再列一遍就是重复的四级入口），剩下热门推荐 / 工具分享 / 关于我们，各带图标与 chevron；已登录用户多一行「消息」(`/mail`)，带未读角标。组标题用 `--fs-label` + `--tracking-label` 大写。
- **身份面板改成整宽卡片 + 3×2 资产网格**：`.user-dropdown` 在 767 断点下从「右侧 224px 小下拉」变成 `position: fixed`、左右 2 单位、`width: auto`、`max-height: calc(100dvh - …)` 的卡片；六项资产（个人中心 / 订单 / 收藏 / 资产 / 卡密 / 签到）排成 3 列、格子 `min-height: 9.5 单位`=76px。桌面端保持原来的一列下拉不变。
- **文案**：`navbar.menuTitle` / `navbar.discoverGroup` / `navbar.preferencesGroup`（中文与英文各一份）。

### 修复

- 抽屉与身份面板互斥：打开一个会自动收起另一个（`toggleMenu()` / `toggleUserMenu()` 里各关一张），两个浮层不再叠在一起。
- `.drawer-group-title` 误用未定义的 `--tracking-overline`（designTokens 门禁抓到），改用 `--tracking-label`。

### BrowserSkill 兼容性（bsk 0.5.0 / protocol 1.9，扩展与 CLI 同 build `361da1d`）

- `bsk_interact evaluate` 在页面刚 reload 或 HMR 重编译后立刻执行，会报「The strict observation changed before this action」——此时页面还在变，sync 出来的 observation 立刻作废。正确做法是**不带 `observationId`、只带 `unverified: true`** 并让脚本自己校验前置条件；两者同时传会被拒：「unverified skips page verification; omit observationId, expect and dependsOn」。
- 对**非活动标签页**截图（`tabId` 指向后台标签）拿到的是浏览器的标签总览缩略图，不是页面本身；需先 `bsk_tabs select <tabId>` 再截图。
- 会话空闲约 5 分钟被 daemon 回收（`session not registered or already stopped`），一个任务跨多阶段时要重开 `bsk_session start`；这不是版本不兼容，doctor 全绿。

### 测试

- `test/navGlass.test.js`：「手机端头像」用例改为 36px + 表面色描边 + 状态点 9px；`navbar-mail` 断言改为类名前缀正则（允许追加 `hide-below-768`）。
- `test/navbarMail.test.js` / `test/navbarUserMenu.test.js`：下拉切片终点改到 `class="u-icon-btn menu-toggle`；「窄屏触控」用例重写为「身份面板改成整宽卡片 + 三列资产网格」（含 `position: fixed`、`calc(100dvh`、`repeat(3, minmax(0, 1fr))`、`min-height: calc(var(--space-unit) * 9.5)`）。
- `npm test` 1271 条全部通过；`npm run lint` / `npm run build` 通过。
- BrowserSkill（bsk 0.5.0，iPhone-14 模拟）：顶栏三个落点中心同在 y=24、相邻间距 8px；头像 36px、状态点 9px、描边 `rgb(255,255,255) 0 0 0 2px`；抽屉为浮动卡片（发现三行 + 偏好两组），汉堡变 ×；身份面板整宽、六格 76px；暗色下两张卡片均为 `--ec-bg-raised` 深色底、文字与边框正常；桌面 1264px 下身份菜单仍是 224px 右侧下拉、抽屉不出现。

## [4.17.0] — 2026-11-25

给悬浮导航补上「光」，并把模糊调回「认得出内容」的档位。反馈原话：「背景太模糊了达不到模态玻璃的效果，也没有发光效果」。

### 修复

- **太模糊**：手机悬浮 Tab Bar 的 `backdrop-filter` 从 `blur(32px)` 换成 `blur(20px)`（新令牌 `--glass-nav-blur-float`）。32px 会把后面的商品图糊成一片色块——「认不出下面是内容」就不再是模态玻璃，只是一块会变色的白塑料。20px 仍压得住文字噪点，但大形状与主色留得住，「透」靠认得出内容。
- **没有发光**：`box-shadow` 原来只有内高光 / 内描边 / 投影三层，全是「描边式」的亮，玻璃自己没有在发光。新增两层：
  - `--glass-nav-sheen` 冠光：`radial-gradient(130% 140% at 50% -35%, 高光膜 72%, transparent 62%)`，面状高光，和 specular 的棱线不同，它才是「整块在发光」的来源；
  - `--glass-nav-glow` 外发光：`0 0 22px -10px accent 34%, 0 16px 42px -20px accent 28%`。用品牌色而不是白/黑——白在黑底上像雾，黑在白底上像脏，只有品牌色在明暗两端都成立。

### 变更

- `BottomNav.vue` 的 `background-image` 变四层（sheen → specular → floor → wash），`box-shadow` 变四段（highlight → rim → lift-strong → glow），其余（56% 底色、胶囊、软尾、图标上浮、减少动效分支）不动。

### 测试

- `test/navGlass.test.js`：新增 `flat()` 压平空白后断言多行声明；「底部悬浮 Tab Bar」用例改为四层背景 + 四段阴影 + `blur(var(--glass-nav-blur-float))`；新增用例「玻璃要有光：冠光 + 外发光，且浮空块用更轻的模糊」。
- `npm test` 1271 条全部通过；`npm run lint` / `npm run build` 通过。
- BrowserSkill（bsk 0.5.0，iPhone-14 模拟）：`.bottom-nav` 计算值 `color(srgb 1 1 1 / 0.56)`、`blur(20px) saturate(1.9)`、末段阴影 `color(srgb 0.357 0.424 1 / 0.34)`（品牌色外发光）；压在深色商品图上时，下方卡片的轮廓与主色仍可辨认；暗色下 `blur(20px)`、底色 `color(srgb 0.071 0.086 0.122 / 0.56)`。

## [4.16.0] — 2026-11-25

悬浮导航再透一档，并且暗色下也「发亮」——把地板光的颜色来源从「表面色」换成会随主题翻转的**高光膜**。只动令牌与一处样式。

### 新增

- **语义层高光膜 `--ec-highlight-soft`**（`semantic.css` / `theme-dark.css`）：比表面更亮的一层，只给浮空材质的下缘受光用。亮色 `rgba(255,255,255,.55)`，暗色 `rgba(255,255,255,.09)`。这是 4.15.0 遗留问题的根：地板光原本取 `--ec-bg-surface`，而暗色主题的 surface 是深色（`--ec-ink-850`），于是「地板光」在暗色下变成一道更暗的边。
- **`--glass-nav-bg-float`**（`variables.css`）：浮空块的独立底色档，`--ec-bg-surface` 56%（常驻顶栏仍 66%、滚动态 84%）。

### 变更

- **手机悬浮 Tab Bar 底色 66% → 56%**（`BottomNav.vue`）：浮空的那一块四周都是内容，比常驻顶栏薄一档更符合「浮在内容上」的直觉；模糊仍是 `--glass-nav-blur-strong` 32px。
- **`--glass-nav-floor` 改用高光膜**：`linear-gradient(0deg, var(--ec-highlight-soft) 0%, transparent 62%)`。亮色下与原来的白膜等价（视觉几乎无差），暗色下由「压暗」变成「提亮」，下缘重新泛光。
- **底部标签改用一级文字**：玻璃再透之后，二级文字（#6B7280）在 56% 的合成底上只剩约 3.1:1；改用 `--text-primary` 后亮色约 9.9:1、暗色约 14:1。层级差交给字号、图标与选中色，不靠降低文字对比度。

### 测试

- `test/navGlass.test.js`：悬浮栏断言改 `--glass-nav-bg-float`；「地板光」用例改名并新增三条——高光膜在 `semantic.css` / `theme-dark.css` 都有定义（.55 / .09）、floor 只引用 `--ec-highlight-soft`、标签用 `--text-primary`、float 令牌为 56%。
- `npm test` 1270 条全部通过；`npm run lint` / `npm run build` 通过。
- BrowserSkill（bsk 0.5.0，iPhone-14 模拟）：亮色 `.bottom-nav` 计算值 `color(srgb 1 1 1 / 0.56)`、floor 图层 `rgba(255,255,255,0.55) 0% → 62%`；暗色 `data-theme="dark"` 下底色 `color(srgb 0.0706 0.0863 0.1216 / 0.56)`、floor 图层 `rgba(255,255,255,0.09)`，下缘可见提亮；两套主题下标签与胶囊均清晰。

## [4.15.0] — 2026-11-25

悬浮导航的**背景**换成真正的模态玻璃（选中胶囊保留不动），手机顶栏头像收到与一行图标等重的尺寸。只动样式与一个令牌，接口与结构不变。

### 新增

- **玻璃「地板光」令牌 `--glass-nav-floor`**（`variables.css`）：从底边往上 44%、62% 处消失的一道浅光。浮空玻璃除了上缘受光，下缘也会吃一次漫反射；它同时给 10px 的 Tab 标签压出稳定底色——再深的会把 66% 的玻璃糊回 84% 的实底，材质反而看不出来。

### 变更

- **手机悬浮 Tab Bar 的背景换成模态玻璃**（`BottomNav.vue`）：
  - 底色 `--glass-nav-bg-strong`（84%）→ `--glass-nav-bg`（66%，与顶栏常态同一档）；
  - 模糊 `--glass-nav-blur`（24px）→ `--glass-nav-blur-strong`（32px），饱和仍 190%；
  - `background-image` 增加地板光层：`specular, floor, wash`（拆法与顶栏一致，底色走 `background-color`）；
  - 选中胶囊、软尾、指示条、图标上浮、`prefers-reduced-motion` 全部保持 4.12.0 的行为不变。
- **底部标签在玻璃上改用二级文字**：`--text-muted`（#5F6878，白底 5.47:1）在半透明玻璃后面遇到暗色商品图只剩约 2.4:1；改用 `--text-secondary` 并配合地板光，标签与图标在「内容透上来」的前提下仍读得清。
- **手机顶栏头像 36px → 32px**（`Navbar.vue` @767 块 + 新令牌 `--navbar-avatar-size`）：桌面 36px 在 47.6px 高的手机顶栏里占 76%，压着 logo 与汉堡；收到 32px（67%）后一行三个落点等重。命中区用 `.user-avatar-btn::before { inset: -6px }` 补到 44×44（实测四角仍命中按钮），状态点 6px → 5px 并贴着头像右下角。

### 测试

- `test/navGlass.test.js`：悬浮栏断言改为「66% 底色 + specular/floor/wash 三层 + 32px 模糊」；新增「地板光是渐变图层、标签用二级文字」与「手机头像 32px + 伪元素补命中区 + 状态点 5px」两条。
- `npm test` 1270 条全部通过；`npm run lint` / `npm run build` 通过。
- BrowserSkill（bsk 0.5.0，iPhone-14 模拟）实测：`.bottom-nav` 计算值 `color(srgb 1 1 1 / 0.66)`、`backdrop-filter: blur(32px) saturate(1.9)`；`--navbar-avatar-size` 生效后头像 32×32、顶栏 47.6px、伪元素 `inset: -6px`，`elementFromPoint` 在四角与中心均命中 `.user-avatar-btn`。

## [4.14.0] — 2026-11-25

个人中心的两块「读起来像后台表」的内容重做成**有主次的阅读界面**：摘要卡变成一张带品牌封面的「通行证」，操作日志从五列表格改成一条活动轨迹。只动前端，接口与数据口径不变。

### 新增

- **摘要卡「通行证」版式**（`Profile.vue`）：卡片改为无内边距容器 + 顶部品牌渐变封面（头像 / 昵称 / 注册信息 / 签到按钮压在封面上），下半部分依次是等级徽章、统计轨、到期提醒与邀请页脚。统计数字升到 `--fs-h2` 等宽大字，三格之间用发丝线分栏；手机上成长值独占一行、积分与优惠券并排，邀请行变成浅底全宽页脚。
- **操作日志「活动轨迹」**：左侧按类别给字形（账号 / 订单 / 卡密 / 积分 / 签到 / 会员，未知退时钟），右侧是「动作 + 结果」一行、「时间 · 类别」一行、有细节才出现的第三行；结果从小胶囊改成圆点 + 文字。导出按钮从主色实心降级为描边文字按钮，时间范围从 `u-tabs--pill` 换成自研分段滑轨（选中段抬起），桌面限宽 22rem、手机满宽。
- `logIcon(item)` 类别映射：只服务扫读，不承担装饰。

### 修复

- **日志标题与导出抢焦点**：下载按钮此前是页面级主色按钮，和「立即签到」同级；现降为标题右侧的安静按钮，导出能力不变。
- **手机日志每行信息层级不清**：五列硬塞成三行后，时间/类别/动作/结果同权重；新轨迹先用字形与动作建立主信息，时间和类别退为辅助行。
- **摘要卡无视觉焦点**：此前身份、等级、数字、邀请四段同底同权；现在只有封面一处使用品牌渐变，其余靠字号与留白分层。

### 测试

- `test/profilePage.test.js`：更新摘要卡（gap 0 / padding 0 / overflow hidden / 封面渐变与内边距）、邀请页脚（浅底 + 全宽内边距）、日志轨迹（两列网格、结果圆点、手机 3.5 单位字形）断言；新增日志滑轨、导出按钮、`logIcon` 断言；手机摘要封面与两列统计断言。
- `test/ecTabs.test.js`：Profile 不再使用 `u-tabs--pill`，改为断言独立的 `.profile-logs-range`。
- `npm test` 1268 条全部通过；`npm run lint` / `npm run build` 通过。BrowserSkill（bsk 0.5.0）验证手机 390：封面、徽章、统计轨、邀请页脚、日志轨迹与分段滑轨；桌面 1440：摘要封面、日志限宽滑轨、导出按钮位置；均无横向溢出。

## [4.13.0] — 2026-11-25

个人中心的「长页」问题按移动端重做：账号信息与操作日志都改成**先给主信息、再按需展开**；同时收掉两处重复预留的底部空间 —— 页面不再自己再让一次悬浮 Tab Bar 的位置，页脚在手机上也不再沿用桌面 38.4px 的章节间距。

### 新增

- **账号信息渐进披露**（`Profile.vue`）：手机上默认只展示 UID / 用户名 / 邮箱 / 手机号四条主信息，账号类型、注册时间、最后登录收进「更多账号信息」；按钮带 `aria-expanded` / `aria-controls`，展开后箭头旋转、文案切成「收起账号信息」。桌面端始终展开、按钮 `display: none` —— 空间足够时不必多点一次。
- **操作日志渐进披露**：手机默认最近 3 条，点「查看全部记录」后把请求条数从 6 提到 24 并展开全部；切换时间范围会回到 3 条；按钮同样带 `aria-expanded` / `aria-controls`。桌面仍按 6 条预览、按钮不出现。
- **手机端日志改三行节奏**：时间与结果同排（结果变胶囊），动作与类别第二排、类别右对齐，细节跨行；桌面五列网格不变。

### 修复

- **底部空间被重复预留**：`App.vue` 的 `.app-container` 已经按 `--bottom-nav-height + 12px + safe-area` 留过一次，`.profile-page` 又按同一公式留了约 108px，最后一张卡到页脚被拉到约 150px。删掉 Profile 的重复 `padding-bottom`，只保留全站预留。
- **手机页脚距离**：`Footer.vue` 在 ≤767 把 `margin-top` 从桌面 `--section-gap`（38.4px）收到 2 个 space-unit（约 16px），与卡片间距同一节奏。
- **账号信息在手机上的可扫读性**：575 下每行改成「标签在上、值在下」两行一组，用发丝分隔线分组，UID 仍保留紧凑卡片形态。

### 测试

- `test/profilePage.test.js`：新增账号主四行 / 更多按钮、日志 3→24、575 账号两行与日志胶囊、页脚 16px 五条源码断言；「底部让位」改为断言 Profile 不再重复预留、App.vue 统一预留；日志正则改 `logLimit.value`。
- `test/profileUuid.test.js`：只读表定位从 `<dl class="profile-fields">` 改为 `class="profile-fields"`（dl 现有 id 与折叠绑定）。
- `npm test` 1268 条全部通过；`npm run lint` / `npm run build` 通过。BrowserSkill（bsk 0.5.0）验证 390：账号默认 4 行 → 展开 3 行、日志默认 3 条 → 展开 24 条、页脚距离收紧、无横向溢出；桌面 1440 回归：账号 7 行两列、日志 6 条五列、折叠按钮不可见。

## [4.12.0] — 2026-11-25

两个问题一起收口：**顶栏玻璃其实一直没有底色**（4.10–4.11 的写法在计算值阶段整条作废），以及**打开搜索时顶栏被隐藏、关掉又淡入**造成的背景跳变；底部悬浮 Tab Bar 则把「每项各自上底色」换成**一枚共享胶囊在格位间滑动**，再拖一条更慢的软尾。

### 修复

- **玻璃没有底色（根因）**：`background: var(--glass-nav-specular), var(--glass-nav-tint), var(--glass-nav-bg)` 这类写法里，`background` 简写**只有最后一层能放颜色**，中间层是颜色 → 整条声明在计算值阶段作废（不报错、不生效），于是顶栏 / 底栏 / 搜索面板只剩 `backdrop-filter` 与投影，白底页面上读起来「玻璃不存在」。改为 **`background-color`（表面色）+ `background-image`（specular、品牌洗染）** 两段式；洗染令牌随之从颜色改成同色两停渐变（`--glass-nav-wash` / `--glass-nav-wash-strong`），因为只有「图层」才能参与叠加。实测计算值：顶栏 `background-color: color(srgb 1 1 1 / 0.66)`、滚动态 `0.84`，底栏 `0.84`。
- **搜索打开时顶栏背景消失**：4.11.0 用 `html.gs-open` 把 `.navbar` 的 `opacity` 归零，关抽屉时顶栏要淡入 180ms —— 读起来就是「背景突然出现」。现在顶栏**始终保持原样**（不再有 `gs-open` 状态类、不再有 opacity 过渡），由抽屉自己在顶部压一段**不透明帽**（`background-image` 第一层：0→74px 实底，96px 渐隐）盖住顶栏那一行，图标不会从 84% 的表面里透出来。打开与关闭过程中顶栏的 `opacity`、`pointer-events`、玻璃色都不再变化。

### 变更

- **底部悬浮 Tab Bar 重做选中态**（`BottomNav.vue`）：不再由当前项自己上底色 + 顶部指示条，而是**一枚共享胶囊** `.bottom-nav-thumb` 绝对定位、宽度固定 `1/5`、以 `translateX(calc(var(--nav-index) * 100%))` 在五个格位间滑动（320ms，`cubic-bezier(.34, 1.4, .5, 1)` 的轻微过冲）。胶囊内部保留「玻璃上的凸起」：顶部径向受光 + 上缘 1px 内高光 + 下缘品牌色薄边，顶部 16×2 指示条跟着胶囊走。
- **液体软尾**：`.bottom-nav-flow` 是同一块材料的拖影，用更缓的曲线（560ms，`cubic-bezier(.22, 1, .36, 1)`）与 `blur(7px)` 追上来；只有位移、没有透明度变化，停下即追上，不留残影。
- **图标的第二重/第三重提示**：选中项图标 `translateY(-1px) scale(1.06)`、标签字重加粗、颜色取 `--accent`；按下时整项 `scale(0.96)`。因为胶囊是「形状 + 位移」提示，不只靠颜色（WCAG 1.4.1）。
- **格位对齐**：列表 `gap: 2px → 0`，胶囊宽度按 `calc((100% - 10px) / 5)` 计算；实测胶囊矩形与激活格位完全重合（390 宽下 left 88.8 / width 70.8）。
- **减弱动效**：`prefers-reduced-motion: reduce` 下胶囊一帧到位，软尾直接 `display: none`（拖影只会变成噪点）。

### 测试

- `test/navGlass.test.js`：玻璃改为「底色 + 图层」两段式断言、洗染令牌必须是渐变图层、胶囊滑动 / 软尾 / 指示条归属 / 图标上浮 / 减弱动效；旧的「当前项内缘高光」断言退役。
- `test/globalSearch.test.js`：删掉 `gs-open` 相关断言，改为「没有状态类 + 抽屉自带不透明帽」，并把面板背景断言改到 `background-color` / `background-image`。
- `test/designTokens.test.js`：把 `--nav-index`（`:style` 注入）登记进运行时作用域变量表。
- BrowserSkill（bsk 0.5.0）逐项验证：顶栏玻璃计算值、抽屉打开/关闭时顶栏三属性不变、抽屉顶部无幽灵图标、胶囊在五个格位间对齐（量取矩形）、浅色与暗色两套、Esc/取消/下拉收起三条出口仍可用。

## [4.11.0] — 2026-11-25

材质再进一档，交互补上「出口」与「记忆」：顶栏与悬浮 Tab Bar 在原有四层之上加入**品牌色 tint、内缘 rim、分层浮起阴影**，并给手机端搜索重做了一套可从顶边拉下、可下拉收起、带最近搜索的抽屉；个人中心页同步修掉底部被 Tab Bar 压住、徽标孤行、游客态空转三处问题。

### 新增

- **玻璃三层补全**（`variables.css`）：`--glass-nav-tint` / `--glass-nav-tint-strong`（`color-mix` 品牌色 7% / 10%）、`--glass-nav-rim`（`inset 0 0 0 1px` 内缘描边，32% 表层色）、`--glass-nav-lift` / `--glass-nav-lift-strong`（`--ec-shadow-lg` / `--ec-shadow-xl`，暗色自动跟随）、`--glass-nav-blur-strong`（32px）。顶栏与底栏背景改为 `specular + tint + bg` 三层，滚动/常态在两档之间过渡。
- **手机端搜索抽屉**（`GlobalSearch.vue`）：面板从「全屏铺满、只能点 ×」改为顶部下拉抽屉——顶部 40×5 抓握条、`max-height: min(82dvh, 720px)`、`border-radius: 0 0 --ec-radius-2xl`；**下拉手势收起**（超过 72px 或速度 > 0.6px/ms）、**「取消」文字按钮**、输入后出现**圆形清空键**，共三个出口。
- **最近搜索**：点开结果或「查看全部」时记入 `localStorage['sstc.search.recent']`（上限 6 条、去重前置），空输入时以 chip 呈现，并提供「清除」；隐私模式下写入失败退化为会话内。
- **品牌色 tint 让玻璃可读**：白底页面上单靠模糊与阴影读不出材质，加入 7% 品牌色后玻璃在浅色页面也能被指认。

### 修复

- **个人中心页底部遮挡**：`.profile-page` 的 `padding-bottom` 原先 38.4px，小于底部悬浮 Tab 占位（66 + 12 + safe-area），滚到底最后约 40px 内容被压住；改为 `calc(var(--bottom-nav-height) + 12px + env(safe-area-inset-bottom) + var(--ec-space-4))`（实测 92px）。
- **游客徽标孤行**：`≤767px` 下全局 `.page-shell-head--row` 被改成 `column`，徽标被挤到描述下方独占一行；个人中心页单独恢复 `row` 并对徽标 `flex: none`，徽标回到标题右侧。
- **游客态空转**：账号信息块对游客只是一屏「未设置 / 未绑定 / 未链接」，补一句「登录后可绑定邮箱与手机号，订单、卡密、收藏与优惠券也会同步到这里。」把七行空值变成可预期的收益。
- **UID 行触控区**：眼睛 / 复制按钮视觉约 28px，`--ec-control-h-lg`（44px）撑到达标。
- **搜索抽屉打开时顶栏幽灵图标**：`html.gs-open` 时隐藏 `.navbar`（270ms 后恢复）。修法踩过一次坑：`:global(html.gs-open) .navbar` 会把 `opacity: 0` 落到 `<html>` 本身导致整页空白，正确写法是把整条选择器交给 `:global(html.gs-open .navbar)`。

### 不采用（含实测证据）

- **几何折射（Snell / feDisplacementMap）不引入**。掘金实现方案的核心是用 `backdrop-filter: url(#filter)` 只扭曲边缘像素。实测 Chrome 158：`CSS.supports('backdrop-filter','url(#x) blur(20px) saturate(190%)')` 为 true、computed 值正常回显，但注入 8×64 位移图（圆角 SDF + `feDisplacementMap scale=26`，缩到 10 也一样）后，顶栏与底栏上缘出现**紫色渗边与弯曲涂抹**，不是干净的边缘折射——`backdrop-filter` 与 SVG 滤镜链的合成拿不到可靠色彩空间。全宽滤镜的开销与这点收益不成比例，因此只保留纯 CSS 的光学四层（色 / 光 / 影 / 变），把取舍写在这里。

### 测试

- `test/navGlass.test.js`：三层令牌、三层背景 + rim、滚动态同时加深模糊、手机端 `--glass-nav-blur: 18px` / `--glass-nav-blur-strong: 24px` 覆盖、底栏新阴影三元组、当前项内缘高光。
- `test/globalSearch.test.js`：手机抽屉几何（`min(82dvh, 720px)`、下缘圆角）、三个出口（抓握条 / 72px / 0.6px·ms⁻¹）、最近搜索（键名、上限、chip、记录时机）、清空键、顶栏退场，以及中英文案键。
- `test/profilePage.test.js`：新增 5 条手机端断言（页头 `row`、徽标 `flex: none`、`padding-bottom`、游客说明、44px 触控区）。
- `npm test` 1264 条全部通过；`npm run lint` / `npm run build` 通过。BrowserSkill（bsk 0.5.0）逐项走查：抽屉开合、下拉收起、取消、清空、最近搜索与清除、Esc 与焦点归还、桌面命令面板、暗色、个人中心三处修复。

### BrowserSkill 兼容性

- `bsk doctor` 全绿：daemon 0.5.0 / protocol 1.9、扩展已连接且 protocol 兼容、feature availability 通过、local pairing 可用；`bsk --version` 与 daemon 同时为 0.5.0（无 version skew）。auto-update 有一条历史记录：0.4.0 → 0.5.0 时下载响应体超时，**未改动任何文件**，之后照常升到 0.5.0。
- 本轮验证踩到、但属**设计行为**的四处摩擦（写在这里省下一次重走）：
  1. 每个动作前都要重新 `cooperate sync`，并把返回值的**顶层** `observation_id` 显式传 `observationId`；复用同一个会报 `requires an unused strict observation`，只传 `contextId` 会报 `requires a valid control context`。
  2. 会话空闲约 5 分钟被 daemon 回收（旧会话报 `session not registered or already stopped`）——分阶段验证要重开一个会话，不要以为浏览器掉了。
  3. `bsk_tabs borrow` 借用真人标签页需要人工确认；approvals 关闭时它会静默超时（本次借登录态标签就失败了），改用独立会话 + 游客态取证。
  4. 入场/退场过渡（`transform`/`backdrop-filter`）进行中截图偶尔整张全白，稍后重拍即正常；它不是渲染缺陷，别据此改样式。

## [4.10.1] — 2026-11-25

手机端搜索的玻璃回退一档：面板底色从 84% 的强档降到与顶栏同档的 66%，模糊 24px → 28.8px（`calc(24px * 1.2)`），遮罩 tint 24% → 16% 且只留 12px 轻模糊。结果是背后的卡片与标题仍可感知，但结果行与输入框文字不受干扰。

### 修复

- 4.10.0 的手机搜索面板在浅色页面上仍接近实底白屏（84% 底色），「模态玻璃」只剩模糊没有透光；本次降低底色不透明度并加重模糊，达到用户要求的「降低一点透明度 + 高斯模糊」。
- `test/globalSearch.test.js` 同步断言 66% 底色、`calc(var(--glass-nav-blur) * 1.2)` 模糊与 16% 遮罩 tint。

## [4.10.0] — 2026-11-25

导航与搜索的材质收口：顶栏和悬浮 Tab Bar 从「半透明 + 模糊」升级为四层 Liquid Glass（底色 / 上缘 specular / 内缘高光 / 描边），手机端搜索去掉快捷入口与键盘提示，只保留输入与结果。

### 新增

- **Liquid Glass 令牌**：`--glass-nav-specular`（上缘受光、向下衰减）、`--glass-nav-highlight`（`inset 0 1px 0` 内缘高光），与现有 `--glass-nav-bg` / `--glass-nav-bg-strong` / `--glass-nav-border` / `--glass-nav-blur` / `--glass-nav-saturate` 组成四层材质。
- **顶栏与底栏同时升级**：`.navbar::before`、`.navbar-scrolled::before` 与 `.bottom-nav` 使用 specular + 高光 + 24px 模糊 / 190% 饱和；底栏再叠一层 `--shadow-float` 做悬浮感。
- **手机端搜索精简**：`≤767px` 隐藏快捷入口分组与底部键盘提示，只保留搜索框、一行说明与结果；面板与遮罩改为同源玻璃（半透明底 + 模糊），不再是实色地板。

### 测试

- `test/navGlass.test.js` 覆盖 Liquid Glass 令牌（66% / 84% / specular / highlight / 24px / 190%）、顶栏 `background` 与 `box-shadow`、底栏 specular + `--shadow-float` 组合；`test/globalSearch.test.js` 增加手机端「无快捷入口、无键盘提示、玻璃面板」契约。
- `npm test` 1253 条全部通过；`npm run lint` / `npm run build` 通过。

## [4.9.0] — 2026-11-25

顶栏那个「点一下才展开的输入框」被整个换掉了：搜索收敛为一个全站命令面板（Ctrl / Cmd + K 或点放大镜），页面、商品、工具同屏出结果；移动端直接是全屏抽屉，键盘与触控都走同一条路径。

### 新增

- **GlobalSearch 组件**：`Teleport` + `dialog` + `combobox` / `listbox` 语义，自动聚焦、↑↓ 选择、Enter 打开、Esc 关闭、路由变化自动收起；空输入给 12 个站内快捷入口，输入后并发搜索商品与工具（工具需登录，游客只搜页面与商品），结果上限各 5 条，并给「在搜索结果页查看全部」。
- **全站快捷键**：`Ctrl / Cmd + K` 打开或关闭，桌面与移动端一致；移动端 ≤767 为全屏面板，处理顶部与底部安全区。
- **中英文案**：`pages.searchGlobal.*`（12 个快捷入口名沿用导航文案），跟随语言切换。

### 重构

- **删除旧的顶栏搜索**：移除 `SearchBar` 内嵌、展开/收起状态、focusin/focusout 监听与整段搜索框 CSS（约 5.4k 字符），顶栏只保留一枚 `全站搜索` 图标按钮；`navbarSearch` 测试随实现一起退场。
- **移动端搜索**：不再在窄屏挤掉 Logo 与图标，点开后是整屏可用的结果列表，结果行触控高度 ≥48px。

### 修复

- 搜索请求回包乱序时丢弃过期结果（`searchSeq`），避免慢请求覆盖新关键词。
- 搜索失败与空结果分开呈现：失败给「重新加载」，空结果给「换个关键词」。

### 测试

- 新增 `test/globalSearch.test.js`（源码契约 8 条：触发入口、对话语义、快捷键、接口参数、键盘路径、移动端全屏、双语文案、旧实现清理）。
- `npm test` 1278 → 1253 条（删掉 14 条旧搜索框测试、补 8 条全局搜索测试后的净值）全部通过；`npm run lint` / `npm run build` 通过。

### BrowserSkill 兼容性

- 本机 `bsk` CLI 从 0.4.0 升到 0.5.0，daemon 以前台任务常驻；扩展 0.5.0 / protocol 1.9 的 `bsk_session`、`bsk_inspect`、`bsk_interact`、`bsk_assist` 全部可用，`version_skew` 为 false。

## [4.8.0] — 2026-11-25

移动端与常驻导航的一次系统性收敛：手机端按主流原生应用重排为「分组卡 + 悬浮 Tab Bar」，顶栏与底栏去重，玻璃只给常驻导航用。

### 新增

- **导航玻璃令牌**：`--glass-nav-bg` / `--glass-nav-bg-strong` / `--glass-nav-border` / `--glass-nav-blur` / `--glass-nav-saturate`。顶栏与底部 Tab Bar 用半透明表面 + `backdrop-filter` 模糊与增饱和；不支持模糊或用户开启「降低透明度」时自动回退实底，不做假玻璃。
- **移动端悬浮 Tab Bar 玻璃**：底部 pill 从实底改为 modal glass，页面内容在浮层下仍可感知，同时保持文字对比度。

### 重构

- **我的服务收成一张分组卡**：四个入口不再各顶一张卡，改为一张卡内的 4 列（桌面）/ 2×2（≤991）分组列表，用发丝分隔线分组；悬停变底色而不是整卡上浮。
- **移动端节奏收紧**：摘要卡、账号信息、操作日志的卡片间距从 24 收到 16，账号信息与日志内边距收一档；摘要卡在手机上按「身份 → 签到 → 计划 → 统计」纵向排列。

### 修复

- **顶栏与底部导航重复**：购物车、会员两个入口在 ≤767 隐藏，改由底部 Tab Bar 承担；顶栏只保留搜索、消息、头像与菜单。
- **媒体查询选择器优先级**：服务卡与摘要卡在 991 / 575 的覆盖规则补上 `.ui-card` 前缀，避免被基础规则压回去（4.8.0 内测时手机端曾错误保持四列）。

### 测试

- 新增 `test/navGlass.test.js`：玻璃令牌定义、顶栏 / 底栏的模糊与回退、移动端隐藏购物车 / 会员、服务分组卡。
- 更新 `profilePage` / `navbarMember` / `navbarUserMenu` 断言；`npm test` 1278 pass / 0 fail，`npm run lint`、`npm run build` 通过。
- BrowserSkill：390 与 1440 实测顶栏去重、底部 Tab Bar 玻璃（`backdrop-filter: blur(22px) saturate(1.8)`）、服务 2×2 / 4 列、页面无横向溢出。

## [4.7.0] — 2026-11-24

个人中心第六次收敛：手机号补上可见的地区语义，编辑弹层的前缀变成可搜索的国家 / 地区选择器，摘要卡上的按钮按主次重新分层。

### 新增

- **国家 / 地区区号选择器**（`PhonePrefixPicker`）：点前缀弹出面板，可按中文名、英文名、ISO 或区号搜索；键盘可上下移动、Enter 选择、Esc 关闭；面板 teleport 到 `body` 并用 `fixed` 定位，不被编辑弹层裁切；中英双语名称随界面语言切换。
- **只读手机号带地区前缀**：账号信息里显示 `+86 138 0000 0000`（大陆号码按 3-4-4 分组），存库仍是纯数字。
- 手机号当前只支持大陆号码保存，其他地区在列表中展示并标注「即将支持」，点击不改变当前区号。

### 重构

- **摘要卡按钮分层**：签到是唯一主按钮（带日历图标）；「编辑资料」降为注册信息旁的文字链接；「会员中心 / 套餐对比」从两个次按钮改为带箭头文字链，窄屏不再各占一行。

### 测试

- 新增：区号搜索（86 / +852 / ISO / 中英文名 / 无结果）、只读分组格式、`PhonePrefixPicker` 的 teleport 与 listbox / option 语义、`alsoInside` 防误关。
- `npm test` 1273 pass / 0 fail；`npm run lint`、`npm run build` 通过。
- BrowserSkill：只读 `+86 138 0000 0000`、前缀下拉搜索「香港 / 86 / China」、非大陆置灰、键盘 Esc、英文国家名、1440 / 390 布局。

## [4.6.0] — 2026-11-24

个人中心第五次收敛：身份条与会员条合并成一张摘要卡，生日日历移出弹层裁剪，手机号补地区前缀，复制 UID 给出明确反馈。

### 新增

- **会员摘要单卡**：头像 / 昵称 / 注册信息与签到、编辑入口；会员计划与到期时间；成长值、积分、优惠券统计；积分到期提醒；邀请入口合并为同一张卡，按「身份 → 计划 → 数据 → 提醒 → 邀请」排列。覆盖会员（有下一级 / 已满级）、非会员、游客、加载骨架、加载失败重试五种状态。
- **手机号地区前缀**：输入框前置 `+86`，提示语与占位符走 i18n；值仍只存 11 位数字，失焦与提交校验不变。

### 修复

- **生日日历在编辑弹层内被裁切**：`DatePickerField` 新增 `teleport` 模式，面板挂到 `body` 并用 `fixed` 定位（视口内夹取、上下空间不足时翻转、滚动 / 缩放时重算），`z-index` 提到 modal 档，不再被 `.profile-editor` 的 `overflow-y: auto` 截断；`useClickOutside` 增加 `alsoInside`，面板内的点击不会被误判为外部。
- **UUID 复制按钮点击无反馈**：复制成功给出 toast「已复制」，按钮同时进入 1.5 秒成功态（图标 / 颜色 / 边框），失败仍提示具体原因。

### 测试

- 新增：摘要卡合并与五种状态、手机号 `+86` 前缀与 11 位校验、复制成功 toast 与成功态、`DatePickerField` teleport 定位与 `alsoInside`。
- `npm test` 1267 pass / 0 fail；`npm run lint`、`npm run build` 通过。

## [4.5.0] — 2026-11-24

个人中心第四次收敛：邮箱 / 手机号进入可编辑范围（格式校验，暂不做短信验证），账号说明里的入口降级为行内文本链接，操作日志从「只有下载」改成可读时间线。

### 新增

- **编辑资料支持修改邮箱与手机号**：弹层内新增两个字段，失焦与提交时校验（邮箱格式、11 位大陆手机号号段）；只提交改动过的字段，清空已有凭据会被拦下；保存成功后按服务端返回值刷新只读区。
- **操作日志时间线**：默认展示当前范围最近的 6 条（时间 · 类别 · 动作 · 细节 · 结果），切换时间范围同时刷新列表与导出；空态、加载骨架、失败重试各有独立状态，并提示「导出包含完整记录」。

### 修复

- **会员条空态字体不一致**：「暂无可用券 · 去领券」此前误用了数字样式（等宽字体 + 大字号），现改用正文字体与 `--fs-label`；数字仍保持等宽与字号对比。
- **账号说明与可编辑范围矛盾**：说明里仍写「邮箱、手机号暂不支持自助修改」，与新的可编辑能力冲突，改为「用户名不能自助修改；邮箱、手机号可以直接修改，暂不做短信验证」。

### 重构

- 删除只读区下方「账号与安全 / 联系客服」两个按钮，入口并入说明文字，以行内链接呈现（`/other/2fa`、`/support`），减少一排与主操作同级的按钮。

### 接口依赖

- `PUT /userApi/profile` 支持 `email` / `phone`；冲突时返回 409 `PROFILE_CONFLICT`，字段级错误优先挂到对应输入框下方。
- `GET /userLogsApi/` 支持 `limit`（仅收窄 JSON 预览，CSV 导出不受影响）。

### 测试

- 新增：会员条空态字体、说明文字里的行内链接、邮箱 / 手机号可编辑与校验、日志时间线与范围切换。
- `npm test` 1263 pass / 0 fail；`npm run lint`、`npm run build` 通过。

## [4.4.0] — 2026-11-24

个人中心（`/user/profile`）第三次收敛：资料改为「只读摘要 + 编辑按钮弹层」，不再常驻表单区域；可合并的信息合并（邀请并入会员卡）。本版无接口契约变化，后端只同步版本号。

### 重构

- **编辑资料改为按钮触发的弹层**：页面常驻的只有只读摘要；身份条上的「编辑资料」打开 `#profile-editor` 模态框，表单（昵称 / 性别 / 生日 / 头像 / 外链）不再占用页面纵向空间。
- 弹层复用 `useModalA11y`（项目唯一的模态实现）：Escape 关闭、Tab 焦点陷阱、关闭后焦点归还、背景滚动锁定；打开时焦点落在昵称。
- 关闭保护只作用于弹层：保存中不可关；有未保存修改时 `window.confirm`；路由离开与 `beforeunload` 只在「弹层打开且有改动」时拦截。保存成功后自动收起弹层并刷新只读摘要。
- **邀请并入会员卡**：邀请有礼改成会员卡最后一行（分隔线 + 一句说明 + 右侧「去邀请」），不再单占一张全宽卡。
- 游客不再渲染禁用表单：身份条直接给「去登录」主按钮，抬头显示「未登录」。

### 修复

- 弹层字段版式：昵称独占一行、性别与生日并排，生日不再被压成「2003 年 01…」；≤575px 单列。
- 会员卡窄屏两个入口并排，不再各占一行；邀请入口在窄屏换行左对齐。

### 测试

- `test/profilePage.test.js` 新增弹层断言（打开 / 关闭确认 / 保存后收起、路由与 `beforeunload` 只在弹层打开时拦截）；账号信息与邀请行的断言同步新结构。
- `test/renderTradeData.test.js`：表单相关断言改为源码级（SSR 不渲染关闭的弹层），游客态改为断言「未登录 + 去登录」且无表单。
- `npm test` 1259 passed / 0 failed；`npm run lint`、`npm run build` 通过。

---

## [4.3.0] — 2026-11-24

个人中心（`/user/profile`）二次重构：去掉「账号信息 / 修改资料」左右双栏造成的重复与占位，把签到提到身份条，并修会员条排版与头像外链的显示问题。本版无接口契约变化，后端只同步版本号。

### 重构

- 资料区改为整页单栏：身份条 → 我的服务 → 修改资料 → 账号信息 → 会员 → 邀请 → 操作日志；「账号与安全」「联系客服」入口随账号信息面板下移。
- 每日签到从页面下方的运营卡上移到身份条右侧，作为主按钮；「编辑资料」降为次按钮并锚到下方资料面板。签到卡与 `.profile-ops` 两列网格删除，邀请卡改为独立横向条。
- 身份条只保留「注册于某天」：等级 / 注册天数由右上角徽标表达，不再在 meta 行重复一遍；游客身份条抬头改为「未登录」，避免与「游客」徽标、登录说明三处重复。
- 昵称、性别、生日改为同一行三列（`.profile-field-grid`）：桌面三列、≤767px 两列且昵称独占、≤575px 单列。

### 修复

- **会员条数字与说明粘死**：数字与说明改为纵向排列并留 `0.75` 个间距单位；数字继续用等宽字体，说明改回正文字体，不再整块继承 `dd` 的等宽字形；卡片列间距加到 `4` 个间距单位，1024px 下「暂无可用券 · 去领券」不再贴到「会员中心」。
- **头像外链区暴露内部路径**：`avatar_url` 以 `/` 开头（如 `/userApi/avatar/9`）时，输入框显示为空并在上方说明「当前头像由上传设置」，summary 文案变为「改用外链」；保存时跳过以 `/` 开头的值，避免把内部地址再写回资料。
- 账号信息在桌面由「7 行盒状只读值」改为两列（UID 跨整行），移动端 ≤575px 去掉盒状底板，改为「标签 + 文本」紧凑行。
- 昵称字段级错误：服务端返回 `field: 'nickname'` 时挂回昵称下方并聚焦该字段，底部 banner 只留「昵称保存失败」；`userStore.updateProfile` 透传 `field`。
- `banned` / `deleted` 警示条注明「正常不可达」：服务端登录只放行 `status='active'`，保留为防御性代码。

### 测试

- `test/profilePage.test.js` 重写为 12 条源码断言（单栏与签到位置、hero 动作纵向、会员条间距与字体、账号信息两列与 UID 跨行、字段三档列数、服务四档列数与描述隐藏、575 只读去盒、邀请横向、优惠券空态、头像代理值与保存跳过、banned 注释、CSV 文件名）。
- 更新 `test/profileCheckinFlip.test.js`（签到文案改到身份条主按钮）、`test/profileUuid.test.js`（允许 575 媒体查询里一条只读去盒覆盖）。
- 全量 `npm test` 1258 passed / 0 failed；`npm run lint`、`npm run build` 通过。

---

## [4.2.0] — 2026-11-24

个人中心（`/user/profile`）按「先看我是谁 / 我有什么，再改资料」重排，并修掉几处「页面在说错话」。本版无接口契约变化，后端只同步版本号。

### 新增

- `Profile.vue` 首屏结构：身份条（头像 + 昵称 + 注册时间 + 会员等级 + 「编辑资料」锚点）→ 我的服务四入口（订单 / 卡密 / 收藏 / 优惠券）→ 账号信息与修改资料双栏 → 会员摘要 + 签到 + 邀请 → 操作日志。
- 「我的服务」四个 `router-link` 卡片，桌面四列、≤991px 两列、≤575px 单列。
- 签到 / 邀请两张卡收进 `.profile-ops` 两列网格（≥992px 并排，≤991px 单列），不再各占一行。
- 只读区补「账号与安全」（`/other/2fa`）与「联系客服」（`/support`）入口；「最后登录」补相对天数。
- 游客可达本页：右栏显示登录说明 + 「去登录」主按钮，登录成功后由 `?redirect=/user/profile` 回跳；路由移除 `requiresAuth`。
- 昵称失焦校验（2–32 字、禁止全空格、按 trim 后判 dirty），错误挂在字段下方并以 `aria-describedby` 关联；提交失败聚焦第一个错误；服务端文案原样展示。
- 未保存修改拦截：`beforeunload` + 路由离开确认。
- 头像 URL 收进「高级」`<details>`，普通用户不再看到 `/uploads` 路径提示。
- 账号级徽标替代「已登录」标签：会员显示等级名，否则「注册 N 天」，游客「游客」。
- 账号被禁用 / 注销时页面顶部 `AppAlert` 警示条 + 联系客服，取代只读表里的英文枚举。

### 修复

- **中文页漏出 `{points}` / `{date}`**：`i18n/index.js` 的 `translate()` 缺词条时直接返回 fallback、不做插值。新增 `interpolate()`，兜底与 catch 分支都走它；缺参时保留占位符。
- **成长值假进度**：不再渲染「36485 / 20000」，改用 `next_level_name` / `growth_to_next` 显示「距 V8 还差 13,515」，满级（后端删四个键）显示「已达最高等级」。
- **非会员「优惠券 0」**：非会员不下发 `coupons` 键，前端改为键存在才渲染，不再把「不适用」显示成「0 张」；会员 0 张时只给「暂无可用券 · 去领券」，不再把 0 与空态提示并排写出来。
- 会员摘要三个数字改为可点：积分 → `/points`、优惠券 → `/coupons`、成长值 → `/member/growth`。
- 操作日志导出文件名由 `tool-usage-*` 改为 `account-events-*`，与「账号与商城操作记录」一致。

### 文案

- 新增 `pages.profile.*` 中文键（注册天数、我的服务、成长距下一级、警示条、未保存确认等），en-US `common.js` / `commerce.js` 同步；`profileReadonlyNote` 从「暂不支持」改为给出去处；昵称占位改为「2 - 32 个字符」。

### 测试

- 新增 `test/i18nTranslate.test.js`（兜底插值、缺参保留占位符、0 / 空串、已存在词条）；`test/profilePage.test.js` 补优惠券 0 张单一空态与导出文件名两条源码断言。
- 更新 `test/profilePage.test.js`（`.profile-ops` 网格与我的服务三档列数）、`test/profileUuid.test.js`（只读 7 行且不含账号状态）、`test/renderTradeData.test.js`（新只读说明与两个入口）。

---

## [4.0.6] — 2026-11-20

### 说明（本版前端无代码改动）

- 产品版本号与服务端同步。支付异步通知迁到 `https://api.xingchenshanghang.top/payNotify/notify`，
  前端侧无改动：线上仍走 `vercel.json` 的**同源反代** `/api/(.*)` → `https://api.xingchenshanghang.top/$1`，
  浏览器端不产生跨域，`VITE_API_BASE_URL=/api`。

---

## [4.0.5] — 2026-11-01

### 修复

- **线上上传头像无效**：服务端改为把头像字节存进数据库、由 `GET /userApi/avatar/:id` 现取现发
  （Vercel 文件系统只读且实例会被回收，原来的 `uploads/` 落盘在线上必然失效）。
- `src/pages/Profile.vue` 的头像 URL 白名单补上 `/userApi/avatar/`：不放行的话，服务端
  回写的相对地址会被过滤成空字符串，表现为「上传成功但头像空白」。

---

## [4.0.4] — 2026-11-01

后端无代码改动（只同步版本号 + 文档）。本版修的是**验收脚本自身**的坑 —— 上一版教程里的校验片段会让照着做的人误判。

### 文档

- `docs/guides/2026-11-01-Cloudflare域名接入Vercel教程.md`
  - 新增 **〇、当前状态快照**（三入口哈希一致、根域 308、包内 API 基址带 `-nu`、域名 `verified`、登录态正常）；
  - 第六节验收脚本**重写为纯 ASCII、可整段复制、逐项打印 `True/False`** 的版本：
    - 处理根域 308（PS 5.1 不加 `-MaximumRedirection 0` 会抛 `(308) Permanent Redirect`，加了之后则返回 `StatusCode=308` 对象，两种都要判）；
    - 自动把抓到的哈希填进 `assets/` URL（不再有 `<上一步的哈希>` 这种一照抄就静默无输出的占位符）；
    - 校验 `Content-Type` 是否 `application/javascript`（缺失资源时 Vercel 会回退 `index.html`）、
      校验包内 API 基址是否带 `-nu`、校验深链跳转是否保留路径、校验 `ACAO`；
  - 常见坑速查补两行（308 是正常现象、占位符导致无输出）。

## [4.0.3] — 2026-11-01

后端无代码改动（只同步版本号）。本版修的是**自定义域名在生产上服务了旧构建**导致的「登录后立刻 401」。

### 修复

- **自定义域名登录后立刻报「token 已失效或已过期」**
  - 根因：`xingchenshanghang.top` / `www.xingchenshanghang.top` 在 Vercel 侧一直处于 `pending_domain_verification`
    （TXT 早就加好了，但域名是我用 API 挂上去的，Vercel 从未重新校验过），
    于是这两个域名被**旧的 production 部署**服务：它内联的 API 基址是 `https://starry-sky-trading-company-server.vercel.app`，
    而当前生产是 `https://starry-sky-trading-company-server-nu.vercel.app` —— 两个 host 的 `JWT_SECRET` 不同。
    实测：用当前生产密钥签的 token，旧 host 返回 **401**、新 host 返回 **200**。
  - 修法：`POST /v9/projects/<id>/domains/<domain>/verify` 让两个域名变成 `verified=true`，
    随后 `www`、根域、`*-web-two` 三个入口都指向**同一个**部署（构建哈希一致，包里内联的 API 基址是 `-nu`）。
  - 顺带把「设 Primary / 另一域名 301」这件事直接配好了：根域 → `www` 的 **308 永久跳转**（`redirectStatusCode: 308`）。

## [4.0.2] — 2026-11-01

后端无代码改动（只同步版本号）。本版把「域名接入」从一份操作步骤定稿成**有实测依据的方案结论**。

### 文档

- `docs/guides/2026-11-01-Cloudflare域名接入Vercel教程.md` 重写为终版：
  - 先给结论：**Cloudflare 只当 DNS 用，记录走灰云直连 Vercel**；
  - 补实测：橙云 HTML 均值 447ms / 直连 340ms；橙云静态资源 `cf-cache-status: REVALIDATED`（没命中）；
  - 补本次真故障：橙云 + Host 改写下一时刻两个入口引用的构建产物不同（`index-Bs52Qrsv.js` vs `index-DOCegoui.js`），
    旧 HTML 请求新 `assets/*` 命中 SPA 回退 → `text/html` 被当 JS 解析 → 白屏；
  - 补 Bot Fight Mode 拦截自动化访问的截图结论；
  - 六种方案对比表（CF 灰云 / 阿里云 DNS / NS 迁 Vercel / CF 橙云 / 阿里云 CDN / 自建反代）+ 回滚方式。

### 说明

- 服务端 `CORS_ORIGINS` 已在 `4.0.0` 加入两个自定义域名并重新部署，域名切换后无需再改；
- 本次**没有改任何运行时代码**，`npm test` / `npm run build` 仅作回归确认。

---

## [4.0.1] — 2026-11-01

### 修复

- **签到日历：切换月份永远自动选中 1 号**（用户报「切换月份默认都会选中 1 号」）。
  根因是 `selectedDay` 的回落顺序：`list.find(day => day.is_today) || list[0] || null` ——
  非本月里没有「今天」，于是直接落到数组第一项，也就是 1 号；1 号既被高亮成「选中」，
  右栏也一直在讲 1 号的情况，看起来像「1 号被自动签到/被选中」。
  现在只在两种情况下有选中日：用户点过某一天（`selectedDate`），或正在看本月且当天是今天；
  否则右栏显示月份概览（`已签 N 天 · 最长连签 N 天 · 剩余补签 N 次`）与「点日历上的任意一天查看当天情况」。
  守卫 `test/checkinMonthSwitch.test.js`（4 条）。

### 文档

- 新增 `docs/guides/2026-11-01-Cloudflare域名接入Vercel教程.md`（仓库外 `docs/` 目录）：
  分层排查、TXT 校验、`www` CNAME、apex 扁平化、灰云/橙云两套速度方案、
  安全验证页处理、旧 Host 改写清理、验收清单、常见坑速查。

---

## [4.0.0] — 2026-11-01

> 版本号跳到 4.x 是因为本次同时改了**设计系统的基础类**（`.u-tag`）与部署形态
> （自定义域名 + CORS 白名单），影响面覆盖全站所有标签与所有跨域请求。

### 修复

- **签到日历：过去的月份点日期没有选中反馈**（用户报「9 月和 8 月及之前的日期点击无选中效果」）。
  根因是 CSS 层叠：`.checkin-cell.is-selected` 与 `.checkin-cell.is-replenishable` 都是单类选择器
  （权重相同），后者声明在后，把选中的 `border-style` / `border-color` / `background` 全部覆盖；
  漏签日恰好都落在「可补签」分支，所以越往前翻越明显（右栏日期变了、格子上毫无痕迹）。
  修法：新增 `.checkin-cell.is-selected.is-replenishable` 组合兜底（声明在可补签之后），
  显式写 `border-style: solid` + 主色描边 + 提亮底色。守卫 `test/checkinSelection.test.js`（5 条）。
- **`.u-tag` 默认变体在深色表格里「隐身」**（用户报「来源下的 u-tag 被 padding 挤压」）。
  根因不是 padding，而是默认标签 `border: 1px solid transparent` + `background: var(--ec-bg-muted)`，
  与表格行底色 `--bg-surface-2` 在深色主题下几乎同色 —— 盒子看不见，只剩一串贴边的文字。
  修法：默认描边改用 `--ec-border-subtle`，标签恢复「浅底 + 描边 + 文字」三件套。
  变体（accent / success / warning / danger / info / muted）各自覆盖描边色，不受影响。
  守卫 `test/tagVisibility.test.js`（3 条：禁止 transparent、必须用 `--ec-border-*` 令牌、保持单行）。

### 变更

- **自定义域名上线**：`xingchenshanghang.top` 与 `www.xingchenshanghang.top` 已挂到 Vercel 前端项目；
  后端 `CORS_ORIGINS` 增补这两个来源（此前跨域被拒，页面能打开但所有接口失败），
  `MAIL_LINK_BASE_URL` / `YIPAY_RETURN_URL` 同步指向新域名。详见 server 仓库 README §4.13。

---

## [3.7.0] — 2026-11-01

### 新增

- **关于我们页宽度与入场**：容器从 `--container-narrow`（960px）改为 `--container-max`（1200px），
  与商品分类页对齐；aside 与正文各段（愿景 / 核心价值四项 / 联系我们）改用 `u-enter` + `--i`
  逐项入场，节奏沿用 `--stagger-step`（60ms）。
- **卡密商品「不可退」提示**：`constants/content.js` 新增 `CARD_PRODUCT`
  （购买前 / 待发卡 / 已发卡三句），商品详情在交付说明下、订单详情在商品明细与卡密区各显示一处；
  卡密订单不再渲染「确认完成」（服务端已自动完成）。
- **我的资产：卡密一键复制**：卡号单元格加复制按钮（`AppIcon clipboard` → `copyText`），
  复制的是**完整**卡号；卡密表 5 列收敛为 4 列（有效期并入状态文案）。
- **卡密状态显示到期时间**：直接渲染服务端 `status_text`，形如「已激活 · 2027-05-20 到期」
  「已过期 · 于 2026-10-22 过期」；用过的卡在状态列第二行显示使用时间。

### 修复

- **卡密控制台表格常驻横向滚动条**：8 列（合计 1160px）塞进 ≈757px 的右侧面板，
  「操作」列永远在视野外、卡号与名称被折成两三行。改为 6 列（有效期并入状态、
  使用日期并入状态第二行）、去掉 `th` 的行内 `min-width`、单元格内边距压到 1 个间距单位。
- **`MaskedValue` 会在窄单元格里换行**：`flex-wrap: wrap` 把卡号拆成「VERI / **** / RED01」三行，
  改为 `nowrap` —— 脱敏编码永远整体显示，空间不足交给列宽与省略号解决。
- **「已发放」的卡在操作列显示成「已激活」**：`issued` 与 `unused` 一样还没被兑换，
  现在两者都给「去激活」。

---

## [3.6.1] — 2026-10-31

### 修复

- **订单详情的「取消订单」缺少加载态**：这个按钮此前只置 `disabled`，没有转圈、也没有文案变化 ——
  点下去看起来像没反应，用户会再点一次。现在与列表页一致：请求期间显示 spinner +
  「处理中…」，并带 `aria-busy`。
- **订单详情的「确认完成」有转圈但文案不变**：只多了一个 spinner，标签仍是「确认完成」，
  用户无法区分「正在处理」和「点了没作用」。改为 `busy ? TRADE.orderProcessing : TRADE.orderComplete`。

> 这一处是 BrowserSkill 逐项验证时发现的：为了看清加载态，用 Network 规则把
> `/orderApi/completeOrder` 延迟 10 秒后截图放大，才看出「有 spinner、没文字变化」。

---

## [3.6.0] — 2026-10-31

### 新增

- **卡密脱敏 + 按需查看**：新增 `src/utils/mask.js`（`maskCode` / `splitMasked` / `hasMask`）与
  `src/components/MaskedValue.vue`。订单详情的卡密默认显示 `TEST****CF87`，点眼睛图标才展开完整
  卡号（按钮带 `aria-pressed`，`AppIcon` 的 `eye`/`eye-off`）；**「复制卡密」始终复制完整卡号** ——
  只给脱敏值的话买家根本没法去工具页兑换。已撤销的卡（`revoked_at`）就地提示「已随退款撤销，不再可用」。
- **脱敏随主题变化**：掩码段统一用 `var(--ec-code-mask)`，因此跟着 5 套主题走；
  「我的资产 / 我的卡密」的 `card_no_display` 也改由 `<MaskedValue>` 渲染，AppleId 卡片的 `.masked` 同改。
- **按钮点击态**：商品详情「立即购买」、订单页「取消订单 / 确认完成」在请求期间显示 spinner +
  「正在下单…」「处理中…」并置 `aria-busy`（路由跳转本身已有全局进度条 `useRouteLoading`，没有重复造）。
- **工具卡密分类入口**：商品分类页新增「工具卡密」根分类与两个子分类（视频下载卡密 / 通用激活卡密），
  `iconSet.js` 的 `EMOJI_TO_ICON` 补 `🎫 → ticket`（缺这条映射时图标会回落成彩色 emoji）。
- 新增 6 个本地商品插画 `public/images/product-*.svg`（笔记本 / 游戏本 / 手机 / T恤 / 夹克 / 牛仔裤）。

### 修复

- **个人中心「修改资料」被挤下去**：`.profile-layout` 是 grid，左右两块仍是相邻兄弟，
  命中了全局 `.page-panel + .page-panel { margin-top }`。已用
  `.profile-layout > .page-panel + .page-panel { margin-top: 0 }` 抵消；「操作日志」卡片补 `margin-top`。
- **商品卡布局错乱**：`.ec-product__cta` 改为 `margin-block-start: auto`（按钮吸底，同排对齐），
  `.ec-product__body` 加 `flex: 1 1 auto`；价格与「浏览·销量·库存」不再换行。
  触发条件正是**内容长度不一**的卡片（有副标题 / 无副标题、meta 换行）——之前靠内容等长掩盖了。

### 验证

- 新增守卫 `test/mask.test.js`（9 条）：订单详情不得直接插值完整卡号、Assets/KamiSection 必须用
  `MaskedValue`、掩码必须走令牌而非色值。
- 浏览器逐页核对：`/category/5` 三张笔记本卡按钮同排、`/category/10` 工具卡密子分类可点、
  `/hot` 10 张卡对齐、`/user/profile` 左右两栏标题齐顶、订单详情脱敏与眼睛切换、退款后卡片保留并标「已撤销」。
- 全量测试 **1234/1234**、`eslint` 无输出、`npm run build` 通过、`verify:dev` 18/18。

## [3.5.0] — 2026-10-31

### 新增

- **订单详情显示卡密**：卡密类商品在订单变成「已支付」时由服务端发卡，详情页新增「卡密」区块，
  逐张展示商品名 + 卡号（等宽字体，避免 `0/O`、`1/l` 认错）并给「复制卡密」按钮。
  非卡密订单（`cards` 为空数组）整块不渲染；卡片样式走 `--bg-surface-2` / `--radius-input` 等既有令牌。
- **订单页搜索框**：页签右侧新增 `<SearchBar>`（300ms 防抖），按订单号或商品名搜索，
  走后端 `keyword` 参数 —— 前端过滤只能过滤当前这一页，翻页就露馅。
- **支付回跳页识别网关参数**：从收银台跳回 `/user/orders?out_trade_no=…&trade_status=TRADE_SUCCESS…` 时，
  剥掉尝试序号取订单号、查一次支付状态并提示「支付成功，订单已更新为「已支付」」，
  随后用 `router.replace` 抹掉 query（刷新会重复提示、分享链接会带上别人的交易号）。
  订单号本身带连字符，所以用 `replace(/-\d+$/, '')` 而不是 `split('-')[0]`。

### 修复

- **商品卡结构不一致**：测试商品的 `main_image_url` 为空，`ProductCard.vue` 退化成紫蓝渐变占位块，
  和其他商品卡一眼就能看出差别。已补封面（`public/images/product-card-key.svg`）与副标题。
- 「我的资产」里商品卡密的 `status` 为 `issued` 时此前会原样显示英文，现已映射为「已发放」
  （服务端 `utils/kami.js` 的 `STATUS_TEXT`）。

### 验证

- 真实链路：商品详情（库存 10）→ 立即购买 → 订单详情在线支付 → 真实扫码付 ¥0.01 →
  按需对账发现已支付 → **订单详情出现卡密 `TESTK-0001-1ACF87`** 与「复制卡密」→
  「我的资产 / 我的卡密」显示「已发放」→ 人工退款后卡密区消失、库存回到 10。
- 订单搜索实测：输入 `P6KVHYBJ` 命中 1 笔、输入「测试卡密」命中 1 笔，清空后回到全部 14 笔。
- 全量测试 **1226/1226**、`eslint` 无输出、`npm run build` 通过。

## [3.4.2] — 2026-10-31

### 其他

- 仅同步版本号：本版改动都在服务端（Vercel Serverless 入口、支付对账定时工作流）。
  前端无功能变更；部署到 Vercel 时记得配构建期环境变量 `VITE_API_BASE_URL`。

## [3.4.1] — 2026-10-31

### 修复

- **订单详情时间线顺序颠倒**：退款后页面显示「下单 → 已完成 → 已支付 → 已退款」，
  已支付排在已完成之后。已按真实发生顺序调整为「下单 → 已支付 → 已完成 →（已取消）→ 已退款」，
  并在模板里写明这个顺序不是随手排的。

### 验证

- 真实 0.01 元支付 + 人工退款后，详情页时间线、状态徽标（已支付/已完成/已退款）与列表页
  「已支付」「已退款」页签筛选均实测通过。

## [3.4.0] — 2026-10-31 · 手续费明示、二维码可恢复、退款指引

- **支付面板明示手续费**（`src/components/PaymentPanel.vue`）：显示「商品金额 / 支付手续费（9%）/ 实付合计」三行，并说明「手续费由支付通道收取，收银台显示的金额即『实付合计』」。此前页面只显示商品金额，用户在收银台看到含手续费的金额会觉得「价格对不上」。首屏与「手续费为 0（¥0.01 单）」时回落显示订单金额，不再闪一下 ¥0.00。
- **再次进入自动恢复二维码**：进订单详情页时若已有 `pending` 支付单且支付方式当前可用，直接把上次的二维码与「打开收银台」按钮恢复出来，不需要重新点一次支付。
- **修「点微信支付却显示支付宝二维码」**：支付方式按钮切换时清空本地二维码并停表（服务端只在「支付方式相同」时复用旧单）；当服务商只开了一个通道时显示「当前仅支持支付宝支付。」而不是给出切不动的按钮。
- **退款指引**：`OrderDetail` 对已支付/已完成订单显示「如需退款，请 联系客服 提交售后工单，核对后由人工原路退回（会员权益同步撤销）」。**不放会失败的自助退款按钮**（商户后台自助退款未开启）。
- 新增 `canRequestRefund()`（`paid`/`completed`）；订单状态常量与后端五态保持一一对应。

## [3.3.0] — 2026-10-30 · 在线支付面板与订单五态

- **支付面板**（`src/components/PaymentPanel.vue`）：点「立即支付」才向服务端申请支付单；桌面端渲染二维码（白底烘进 PNG，暗色主题也能扫），移动端直接跳收银台；2.5 秒轮询 `/payApi/status`，付款成功即触发父组件刷新；后台标签页暂停轮询、401 立即停表、卸载清定时器（**刻意不套 `shortCache`** —— 8 秒缓存会让「已付钱」最多晚 8 秒才被看见）。
- **订单五态**：新增 `src/constants/order.js`（状态文案、徽标配色、动作判定的唯一实例，键集合与后端 `ORDER_STATUSES` 逐项一致）；`Orders.vue` 页签与徽标改五态并新增「去支付」入口；`OrderDetail.vue` 增加在线支付区、时间线补「已支付 / 已退款」、底部按钮改由 `canCancel` / `canConfirmComplete` 判定（此前两个按钮都写死在 `pending` 上，付款后会一起消失）。
- **接口与代理**：新增 `src/api/ask/payment.js`；`/payApi` 加入 dev 代理，`/payNotify`、`/payCron` 只由网关与定时任务调用、浏览器不发，**刻意不代理**。
- **文案对齐**：`payment_notice` 改由服务端下发（按是否配置通道在「在线支付 / 线下结算」两句之间切换），前端只保留兜底副本；条款里「会员开通后不支持自助退款」改为与退款实现一致的说法（退款经客服申请，成功后撤销该笔开通的会员权益，已发放券包不追回）。
- **守卫**：新增 `test/noStalePaymentCopy.test.js`（离线文案只允许一处副本、禁用已过期说法、不得把按钮写死在 `pending`、轮询不得套缓存、状态键与后端一致）。
- 积分明细的类型筛选补上「退款返还 / 人工调整」两个新增类型。
- 版本号 `3.2.0` → `3.3.0`（与后端共用同一产品版本号）。

## [3.2.0] — 2026-10-29 · 签到日历：骨架屏、翻月节流、数据加载提速

- **首屏骨架屏**（`UserCheckin.vue`）：日历接口回来之前，hero / 月历 / 右栏三处都渲染骨架块（`.checkin-skeleton-*`，复用 `.u-skeleton` 的闪烁动画）。此前首屏会先闪一下「0 天连续签到 / 今天还没签到 / 已签 0 天」，数字跳成真实值时才变 —— 既跳版又像「你没签到」。
- **翻月节流**：新增 `MONTH_NAV_THROTTLE = 260` 与同步闸门 `monthNavAllowed()`，`goMonth` / `goToday` 在改状态前过闸门。翻月是「一次点击一次请求」，响应要 0.2–0.9 s，连点五下会把五次往返全打出去且互相覆盖。按钮同时按 `calendarLoading` 禁用。
- **前端缓存 + 预取**（`stores/points.js`）：`fetchCalendar` 按月缓存 15 s（`CALENDAR_CACHE_TTL`），命中不发请求；新增 `prefetchCalendar(month)`（只写缓存、不动当前画面）与 `invalidateCalendarCache()`。首屏 `onMounted` 拿到当月后静默预取相邻两月，翻月直接命中。
- **半截响应不再当成加载成功**：`data.days` 不是数组时不写 `calendar`、不写缓存，骨架屏继续留着 —— 否则页面会把 `{}` 当「已加载」，四栏全渲染成 0 与空网格，比一直转圈更像坏了。
- **补签后由页面刷新**：`doReplenish` 只清缓存不再自己 `fetchCalendar`（页面知道用户翻到了哪个月），消除了原先 store 与页面各拉一次的重复请求。
- **三列数字居中**（`align-items: center` + `text-align: center`）：三个数字宽度不同（0 / 12 / 3），靠左会让视觉重心偏左。
- **服务端配套**（同版本）：`getCheckinCalendar` 加 10 秒 TTL 缓存并在响应头打 `X-Cache: HIT|MISS`。实测同一月份「冷 1113 ms → 热 37 ms」。
- 未改：窄屏（≤767px）单列、副数据行隐藏、日历格子与字段口径全部不变。

## [3.1.0] — 2026-10-29 · 签到日历：两栏吃满整行、放开「下个月」提前看未来

- **版式改回 `space-between`，但不再留空洞**：`.checkin-cal-body` 的列从「`auto` + 固定 320px + 整体居中」改成 `minmax(0, 1.45fr) minmax(35u, 1fr)` —— `space-between` 只保留对齐语义，剩余空间由两栏按比例分掉，中间只剩一个 24px 栅格间距。3.0.1 的居中把空白留在了中间，宽屏下更明显。
- **格子跟着列宽流体**：`.checkin-grid` / `.checkin-weekdays` 的轨道从「每格定宽 64px」改成 `repeat(7, minmax(0, 1fr))`。否则列变宽后多出来的宽度会留在日历列内部，看起来像第二个洞（1440 宽下约 71px/格，1900 宽下约 84px）。
- **「下一个月」放开**：不再按当前月禁用，可以往后翻到任意未来月份（`getCheckinCalendar` 本来就按月取整月）。未来月份在副标题加「· 未来月份，仅预览」，格子走 `is-future` 灰显，右栏只显示「还没到这一天」、不给任何按钮。
- **修「是不是本月」的判断**：原来拿 `calendar.month` 比，而服务端会把请求的月份原样回传 —— 翻到 11 月后比出来永远是「本月」。改用 `calendar.today` 截出真·当月（`todayMonthKey`），「回到今天」的禁用态与「未来月份」标记才准确。
- **`points` store 加 `calendarLoading`**：放开后可能连点翻月，用标记把两个翻月按钮锁住，避免后到的响应覆盖先到的。
- 窄屏（≤767px）仍是单列：`grid-template-columns: minmax(0, 1fr)`，格宽随容器走。

---

## [3.0.1] — 2026-10-29 · 签到日历：节日只标正日子、右栏与月历等高居中

- **节日只在「正日子」写名字**（这条替代 3.0.0 的已知取舍）：服务端 `calendarAux.js` 不再把政策日名整段摊到假期每一天 —— 国庆 10-01 写「国庆节」，10-02~10-07 回落节气/农历；春节、清明、端午、中秋由 `festival`（库按农历/节气精确到某一天）承担。
- **修「10 月 10 日也写国庆节」**：10-10 是调休上班日，现在只标「班」角标，不再带节日名。
- **选中某天同时显示节日与节气**：右栏副标题改为「节日/节气在前、农历垫后」，例如「国庆节 · 农历 八月廿一」「寒露 · 农历 八月廿八」。
- **删掉侧栏的规则入口**（`.checkin-side-rule-link` 与其 `openRules()`）：下方 `ui-card checkin-rules` 本身就是入口，两处重复。
- **版式修正**：`.checkin-cal-body` 由 `auto + space-between` 改为 `auto + 320px + justify-content: center + 24px gap` —— 宽屏下日历与侧栏不再被推到两端、中间空一大段；侧栏 `justify-content: space-between` 撑满行高，月历 `align-self: center` 垂直居中，两栏等高。
- 窄屏（≤767px）仍是单列，行为不变。

---

## [3.0.0] — 2026-10-29 · 签到页重构为「签到日历」（农历 / 节气 / 节日 / 休班角标 + 月切换 + 日详情）

- **页面语义变了**：`/user/checkin` 不再只是「本月打勾表」，而是一张真正的月历 —— 每格第二行显示副数据（优先级：法定节假日名 → 传统节日 → 节气 → 农历日），左上角加「休 / 班」角标（法定假日与调休上班）。顶栏下拉入口同步改名「**签到日历**」并换成日历图标（`AppIcon name="calendar"`）。
- **副数据由服务端下发**：新增 `starry-sky-trading-company-server/src/utils/calendarAux.js`（依赖 `chinese-days@1.5.9`），`getCheckinCalendar` 返回的每个 `day` 追加 `lunar / lunarMonth / lunarDay / leap / dayType('holiday'|'workday'|null) / holidayName / festival / solarTerm`。**优先级不下沉到服务端**，只给原始字段，由前端 `resolveDaySubLabel()` 决定显示哪一条，便于各自单测。
- **节日走白名单**：`chinese-days` 的 `getLunarFestivals` 会给出「孔子诞辰」「观音菩萨出家」这类日子，直接显示会让日历变成黄历；`MAJOR_FESTIVALS` 只保留 16 个大众节日（春节/除夕/元宵/清明/端午/七夕/中元/中秋/重阳/腊八/小年…）。
- **新增月切换与「回到今天」**：`‹ / 回到今天 / ›` 三个 36px 按钮，`canGoNext` 在当前月禁用（不看未来）；翻到别的月份时标题与统计都取该月真实数据 —— 服务端 `get_checkin_calendar(p_month)` 本来就按月取整月，不用改。
- **补签从「点格子立即写库」改为「选中 + 右栏确认」**：点格子只 `selectDay()`，写操作统一在右栏详情的主按钮里（`.checkin-side-detail`）。原因：加了副数据后一格里有两个可点语义（看日子 / 补签），直接写库容易误触。
- **右栏从三段变四段**：选中日详情（日期 + 周几 + 农历/节气/节日 + 状态文案 + 动作按钮）→ 每日积分档位 + 进度条 → 连签里程碑 → 本月账本。
- **漏签但补不了时不给按钮**：右栏文案「漏签，但补签次数或积分不足」（`resolveDayStatus()` 的 `canReplenish` 口径与格子虚线一致），避免「格子是实线、右栏却让你补签」的自相矛盾。
- 窄屏（≤767px）隐藏第二行副数据、格高由 72px 降到 52px，只留日期与休/班角标。

### 已知取舍

- 格子里只显示**一条**副数据（用户已确认可接受）。国庆这类连休 7 天在 3.0.0 里会连续 7 格都写「国庆节」，挤掉那几天的农历与节气（**3.0.1 已修**：只有正日子写节日名）。
- `chinese-days` 只覆盖到 2026 年附近的数据；超出范围时副数据自动降级（服务端 `safe()` 兜住，不 500），表现为只有农历、没有休班角标。
- 「待办 / 纪念日」不在本次范围（用户明确取消）。

---

## [2.6.3] — 2026-10-28 · 签到页右栏补齐三段（今日档位进度 / 连签里程碑 / 本月账本）

- **右栏从「一块」变成「三段」**：`.checkin-cal-side` 现在是连续侧栏（同一容器内三个 `.checkin-side-block`，分隔线全宽、段内不缩进）。上一版合并后右栏只有档位一块、约 225px，却占着约 480px 的内容区高度，上下各空约 128px —— 留白没有形状，看起来像内容没加载完。
- **不选「加高卡片」**：卡片高度由 7 × 64px 的日历格决定，单独加高只会让留白更大。填充用的是**本来就有的数据**：① 当前档位 + 到下一档的进度条；② 连签里程碑（三档阶梯，已达成/当前用边框与底色区分，不填实色）；③ 本月账本（已签天数 / 最长连签 / 剩余补签）+ 规则入口。
- **进度条的基准点是「已达成档位的最大天数」**，不是「当前档」：`streak = 0` 时 `currentTier` 已落到第 1 档（days = 1），与 `nextTier` 重合会把进度算成满条（实测踩到，已由 `checkinTierProgress()` + 单测钉死）。
- **规则入口可点**：右栏底部「签到规则与补签说明」是整行按钮（≥44px 触控目标），点击展开下方 `<details>` 并 `scrollIntoView`，省掉「自己找折叠区」。
- 右栏宽度由 `1fr` 改为固定 `calc(var(--space-unit) * 40)`（320px）+ `space-between`：跟着 1fr 拉伸时，超宽屏下三段数字会被摊得很散；窄屏（≤767px）仍转单列。

---

## [2.6.2] — 2026-10-28 · 签到页档位并入月历卡（日期靠左、档位右侧垂直居中）+ 日期筛选

- **版面合并**：删掉独立的 `ui-card checkin-tiers`，把「每日积分档位」并进 `ui-card checkin-calendar`。原因是月历格固定 7 × 64px 宽、居中后左右各留一大块空白；现在日期块靠左，档位栏作为 `.checkin-cal-side` 在右侧**垂直居中**（`.checkin-cal-body` 两列网格 + `align-items: center`），档位由横排三块改为竖排三行（右列只有约 300px，横排每块只剩 60px）。
- **日期筛选（1.1）**：卡片头部右上新增 `SelectField`「全部日期 / 只看已签到 / 只看待签到 / 只看可补签」。**只筛显示、不改统计**——`本月已签 N 天`、`剩余补签 N 次` 始终是整月真值，筛选后副标题追加「筛选命中 N 天」；被筛掉的格子只留小圆点占位，保住网格对齐（`.checkin-grid .checkin-cell.is-filtered-out` 用 0,3,0 特异性压过 `.is-checked/.is-today/.is-future` 的状态底色）。
- 窄屏（≤767px）两列变单列：日历在上、档位在下，筛选器通栏。

---

## [2.6.1] — 2026-10-28 · 按钮 hover 回退、免卡密权益按等级显示、签到按钮翻面与签到页重排

- **主按钮 hover 回退**：2.6.0 把悬停改成「换一对反相底/字」是改错了方向（用户要的是文字与背景别糊在一起，不是换个底色），现回退为「底色恒为 `--ec-button-primary-bg` + `brightness(1.06)` + 更深的投影」，对比度改由字色 `--ec-text-on-action` 兜底；`.ec-btn--primary` 与 `.u-btn-primary` 同一套规则。
- **「会员免卡密」按本等级额度显示**：附注由固定话术改为「可解锁 已用/上限 个卡密工具（还可激活 N 个）」，v7/v8 显示「不限次数，已激活 N 个」，非会员显示引导语；数据来自 `GET /kamiApi/memberQuota`。
- **个人中心签到按钮翻面**：`memberStore.fetchOverview` 新增 `force`（先失效 8 秒短缓存再请求），`Profile` 签到成功后用 `force: true` 重取 —— 修掉「签完按钮还写着立即签到」。
- **`/user/checkin` 页面重排**：今天状态与主按钮独占一栏 → 三档积分阶梯（含「再连签 N 天升到 X 分/天」）→ 本月日历（补星期表头、前导占位、图例，可补签格虚线 + 「补」角标）→ 规则收进折叠面板。

### 已知取舍

- 免卡密附注只在「会员中心」这一处按实时额度渲染；卡密控制台里那套额度文案未改（入口不同、口径相同）。
- 签到页的档位数值（10/15/20）、补签成本（20 积分/次、每月 3 次）仍在页面上写死，与 `sstc.checkin_base_points` / `replenish_cost()` / `replenish_monthly_limit()` 手工对齐 —— 与 2.6.0 之前一致，本轮未新增接口。


## [2.6.0] — 2026-10-28 · 表格对齐、券下拉过滤、永久会员文案与按钮 hover 反相（hover 部分已被 2.6.1 回退）

六项体验修复 + 一个跨端缺陷（买商品不发成长值）。无新路由，按 `2.6.0` 发。

| 位置 | 变更 |
| --- | --- |
| `src/components/MemberLevelLadder.vue` | 三个数值列表头加 `u-mm-ladder-num`：表头「成长值门槛 / 消费折扣 / 积分倍率」由左对齐改为右对齐，与表体数字同向 |
| `src/pages/MemberBenefits.vue` | 等级权益对照表同样处理（`成长值门槛` 表头加 `u-mm-ladder-num`），矩阵列头加 `u-mm-matrix-cell` 居中，与表体一致 |
| `src/assets/styles/ui-kit-member.css` | 新增 `.u-mm-ladder th.u-mm-ladder-num`（右）与 `.u-mm-matrix-table th.u-mm-matrix-cell`（居中）两条选择器 —— 两张表此前**只有 td 有对齐规则、th 全吃 `.u-table th` 的左对齐**。`.u-mm-benefit-next` 的 `margin-top: auto` 改为 `0`：单行附注不再被推到底部拉开与标题的距离 |
| `src/pages/Cart.vue` | 结算卡片的优惠券下拉改由 `checkoutStore.selectableCoupons` 生成（**只列本次可用的券**），并在「选中券已不可用」时自动回退到「不使用优惠券」 |
| `src/pages/Member.vue` | 会员到期日先判 `overview.is_permanent`：永久会员显示「永久会员」+「一次开通，长期有效」（此前因为 `expires_at` 为 `null` 显示「—」）。「会员免卡密」卡的附注改走 `benefitFootText()`，固定为「根据会员等级解锁固定数量的卡密工具」 |
| `src/constants/member.js` | `free_tool` 的 `desc`/`detail` 重写，与卡面附注口径一致 |
| `src/assets/styles/global.css` | `.u-btn-primary:hover` 与 `.ec-btn--primary:hover` 合并为一条**反相**规则：`background: var(--ec-bg-inverse)` + `color: var(--ec-text-inverse)`，`filter: none` 并关掉渐变内高光。原来只靠 `filter: brightness(1.06)`，深色主题下浅紫渐变被提亮后与近白文字撞色 |

**修复**

- **买商品不加成长值**（跨端）：`sstc.complete_order` 在 `2026-10-16-add-invite-and-hero.sql` 整函数重写时丢了 `order_growth_reward` + `append_growth_ledger` 两步，导致完成订单只改状态不发成长值；已由服务端迁移重建（见后端 CHANGELOG）。兑换卡密走 `use_card`，一直正常。
- 深色主题 `.u-btn-primary` hover 时文字与背景几乎同色（见上表 `global.css` 行）。

**取舍**

- 优惠券过滤放在前端、不改库函数 `get_available_coupons()`：券包页与试算仍需要看到已用/过期券及不可用原因，过滤只发生在「结算时选择」这一处。
- hover 用反相令牌对（`--ec-bg-inverse` / `--ec-text-inverse`）而不是新增 hover 专用色：这一对在明暗两套主题里本身就是互补色，实测浅色 15.4:1、深色 15.9:1，省掉两个新令牌和一条主题分叉。
- 历史 7 笔已完成订单的成长值**不补发**（用户确认只修「以后」），避免一次性改动用户成长值与等级。

## [2.5.0] — 2026-10-28 · 会员改为「10 元开卡资格」+ 工具目录全量加载

会员模型重构（**行为变更**：等级不再可购买）+ 工具页能看全 37 个工具；按 `2.5.0` 发。

| 位置 | 变更 |
| --- | --- |
| `src/pages/MemberPlans.vue` | 整页改为「开通会员」：顶部身份卡 + 一张**会员开卡资格**卡（¥10、一次开通永久有效、`已开通` 静态态）+ 「成长值怎么涨」（购买商品 / 兑换卡密两条真实入口）。等级不再出现在套餐卡里，删除按等级分组的 `groups` 与 `DURATION_LABELS` |
| `src/pages/Member.vue` | 文案与入口对齐新模型：`续费会员` → `会员卡`（已开通）／`开通会员`；`去续费` → `查看会员卡`；`会员套餐` → `开通会员`；到期待办的动作文案改「开通永久会员」（2.5.0 起没有续费概念） |
| `src/pages/Tool.vue` | 搜索条件补 `toolTagsOf(tool)`（派生标签）与 `tool_slug`：以前搜「解析」「加密」这类描述词搜不到对应工具 |
| `src/stores/tool.js` | `fetchTools()` 改为**分页聚合**：首页 `limit: 100`，按 `pagination.has_next` 续拉（`TOOL_FETCH_MAX_PAGES = 10`、`TOOL_FETCH_MAX_TOOLS = 1000` 硬上限）；显式传 `page/limit` 时保持原样不聚合。此前只拿服务端默认第一页 20 条，导致左轨分类计数偏小、「分类下没有其他工具」、搜索找不到第 21 个之后的工具 |

**与后端契约的对应**：`/memberApi/getOverview` 新增 `is_permanent`；`/memberApi/getPlans` 由 6 档变 1 条（`kind: 'activation'`、`duration_days: 0`、`price_per_day: null`）。

**取舍**

- 等级不售卖后，`plans[].is_current` 只剩「这一档能不能买」的含义，身份卡等级改从 `overview.level` 取（否则 v3 会员会被显示成 V1）。
- 开卡资格卡用页面级网格 `grid-template-columns: minmax(0, 480px)` 限宽，不用 `max-width` —— 页族宽度契约（`test/componentClasses.test.js`）禁止页面自设 `max-width`。
- 37 个工具一次性拉回（约 20 KB）可接受；目录继续膨胀时应改成服务端搜索，前端聚合有 10 页上限兜底。

## [2.4.0] — 2026-10-28 · 请求合并与短缓存（性能）

只改性能与共享 Apple ID 页布局，无新页面、无破坏性变更；按 `2.4.0` 发。

| 位置 | 变更 |
| --- | --- |
| `src/utils/shortCache.js` | **新增**。8 秒 TTL + 同 key 单飞（并发只发一次），失败不写缓存；供 store / api 层复用 |
| `src/stores/member.js` | `fetchOverview()` 走 `shortCache('member:overview')` |
| `src/stores/favorite.js` | 收藏走 `shortCache('favorite:product|tool:<scope>')`，**key 带账号作用域**；`load(true)` 强制穿透缓存；`toggle()` 成功按类型失效 |
| `src/stores/mail.js` | 未读数走 `shortCache('mail:unread')`，`markRead` 成功后失效 |
| `src/stores/cart.js` | 购物车走 `shortCache('cart:list')`，增删改清空后失效（**不在 `applyPayload` 里失效**，否则读路径自己废掉缓存） |
| `src/stores/user.js` | 登录成功、退出登录各清一次 `shortCache`（换人不能看到上一个人的会员/收藏/购物车/未读） |
| `src/api/ask/shop.js` | 分类与商品列表走 `shortCache`，**key 按键名排序 + 原语归一**（不同调用方传参顺序不同、`true` 与 `'true'` 混用，否则算出两个 key，缓存白做） |
| `src/components/AppleIdSection.vue` | `.ids-grid` 改 `repeat(auto-fit, minmax(min(100%, var(--card-width)), 1fr))` + `justify-content: space-between`：卡片宽度自适应、剩余空间均摊（原固定列宽 + `start` 会在右侧留白） |

**修复**

- 收藏缓存的 key 原先不带账号：同一浏览器切换账号后会读到上一个账号的收藏，`load(true)` 也会被 8 秒缓存挡住。现在 key 带 `user:<id>`/`guest` 作用域、强制刷新穿透缓存。

**取舍**

- 短缓存 TTL 8 秒：写操作一律主动失效，所以正常操作看不到陈旧数据；只有「别人改了、我这边没操作」才会最多延迟 8 秒。
- `shop.js` 的缓存挂在 api 层而不是组件里：首页/分类页/导航会同时挂载并各请求一次，只有共享一层才能真正合并。
- 缓存实例是模块级单例（不是 Pinia state）：store 之间要共享同一份，放进 state 反而会因为是不同实例而各存一份。

---

## [2.3.0] — 2026-10-27 · 我的资产、签到位与页面细节收口

六项体验升级。新增一个受保护路由 `/user/assets`（我的资产），因此按 `2.3.0` 发；
另修掉一个跨端缺陷：**个人中心的 `checkin_available` 一直恒为 false**，导致「立即签到」按钮从未出现过。

### 变更

| 类别 | 内容 |
| --- | --- |
| 主题切换（继续） | 上一版把 VT 时长设成 180ms，观感仍是「闪一下」。子代理用冻结帧取证：把 `::view-transition-old/new(root)` 暂停在 50% 时，暗→亮是**整页一片中灰、正文读不出** —— 交叉淡出的中段必然混色，单纯拉长时长只会让灰更久。因此改为 **320ms + `var(--ec-ease-out)`**（该曲线约 30%≈96ms 已完成过半混合，余下时间收敛到新主题），并给 UA 默认 250ms 的 `::view-transition-group(root)` 显式同拍；`html:active-view-transition body, body *, *::before, *::after { transition: none !important }` 把 descend 上的常驻颜色过渡全部静音（否则新帧被拍成半旧色）；连点改用 `activeViewTransition.skipTransition()` 中止上一次，不再叠加 |
| 我的资产（新增） | 新增 `/user/assets` 页面：①数字商品（订单项里 `goods_type ∈ digital/account/service` 的拍平列表，含形态标签、数量、金额、下单时间、订单号回链）②我的卡密 ③已激活工具（工具名 / 来源 / 有效期 / 状态）。三块独立 loading / error / 刷新。服务端 `listOrderItems` 补 `LEFT JOIN products` 取 `goods_type`（商品已删除时为 null，前端按「形态未知」不下判） |
| 卡密页减法 | 卡密控制台**删掉「已激活工具」整张表**（含 `loadEntitlements`、`getEntitlementToolName`、`getEntitlementSource`），改为一条指路链接「已激活的工具在「我的资产」查看」；成功模板的次级动作从「查看已激活工具」改为「查看我的资产」 |
| 订单页分工 | 订单页顶部加一句「数字商品与卡密已汇总到 我的资产，实物商品的物流信息仍在本页订单里」。**没有**把数字商品从订单列表剔除——订单详情仍需完整订单 |
| 用户菜单 | 用户下拉在「我的收藏」之后新增「我的资产」（`credit-card` 图标），顺序：个人中心 → 我的订单 → 我的收藏 → 我的资产 → 卡密管理 → 每日签到 → 退出 |
| 每日签到 | 个人中心签到卡最右按钮按状态切换：今天没签到 → 主色「立即签到」（就地签到，`pointsStore.doCheckin()` + 刷新会员总览，1000ms 闸门防连点，成功 Toast 带「获得 X 积分（连签 N 天）」）；已签到 → 次级「查看签到日历」跳日历页 |
| 邀请中心 | `.invite-code-card` 改两栏 grid（`minmax(0,.85fr) minmax(0,1.15fr)`、栏距 40px、内距 32px），邀请码与邀请链接各带一个复制按钮，说明行横跨两栏。根因是 `.ui-card` 自带 `flex-direction: column`，旧代码只覆盖了 `display: flex`，于是链接块的 `flex: 1 1 30×space-unit` 被当成**高度**基准 → 1440 下卡片 435px、按钮下方约 150px 死白；改后 198px |
| 共享 Apple ID | 删掉右侧两段 `ui-card tool-aside-card`（使用说明 / 注意事项），页面落单列；`risk-warning` 上移到左轨顶部并压短文案；文案去重为「使用教程 4 条 + 注意事项 5 条」（删「下载软件 / 安装说明 / 重要警告」三条与教程重复的，独有信息折进「账号用途」「双重验证」）；`.ids-grid` 由 `minmax(var(--card-width), 1fr)`（会把卡片拉宽）改为固定 `var(--card-width)` + `justify-content: start`，1440/1199/768 每排 2 张、390 一张；左轨改单滚动容器，锚点跳转仍落在顶栏下方 |
| 结果类图标 | 结果反馈里的 `app-icon` 偏大偏粗，统一按 EC 的 `.ic` 口径收口：`.ec-redeem-result__icon` 24px、`.ec-result__icon` 26px、空态 `.u-empty-icon` 32px（`--empty-icon-size` 64→40、图标取其 0.8）、会员四态图标 32px，**描边统一 1.5**（覆盖 scoped 的 `width: 1em` 与组件默认 `stroke-width: 2.5`）。页头 / 按钮 / 导航的小图标不动——那里的 2.5 是为 16–20px 视觉重量做的补偿 |

### 修复

- **`checkin_available` 恒为 false（跨端）**：`buildMemberOverview` 从 `sstc.get_points_account()` 的返回里读 `checkin_available`，而这个库函数**从来没下发过该键**（`docs/API.md` 一直在按「有」写）。新增迁移 `2026-10-27-checkin-available-fix.sql` 提供 `sstc.has_checked_in_today(user_id)`，`/memberApi/getOverview` 把它作为 `buildMemberOverview` 的第 5 个参数传入；不传时仍退回旧字段，历史调用方行为不变。修好后新账号才第一次看到「立即签到」。

### 已知取舍

- **主题过渡时长仍是字面量**（VT 320ms、回落 240ms）。令牌层没有「主题过渡」这一档，加令牌意味着为一个只有两处使用的时间值扩公共契约，判断为不值得。
- **`goods_type` 目前只驱动「数字商品」这块**：库里 9 个商品的 `goods_type` 全是 `digital`（迁移的默认值），所以牛仔裤、T 恤这类实物也会出现在「数字商品」里。**需要运营在管理后台把实物商品改成 `physical`**，前端不做名称猜测。
- **`.u-mm-state-icon` 的 32px 没有真实页面可验**：会员各页都有数据，四态图标不显示；靠 CSS 断言与构建产物守护。
- **共享 Apple ID 的左侧 rail 在 992–1099px 只容得下一张卡**：右区减去 rail 后宽度不足两张 280px 卡 + 栅距，属几何必然，不是回归。
- **邀请链接文案仍由后端拼**（`/?invite=XXXX`），本轮只改布局没动生成逻辑。

---

## [2.2.0] — 2026-10-27 · 主题过渡、工具访问鉴权与卡密控制台合并

八项体验与正确性升级。**主题切换的实现方式变了**（改用 View Transitions API，旧浏览器回落旧方案），
另外服务端新增 `POST /toolApi/openTool` 作为工具访问的唯一判定点，因此按 `2.2.0` 发。

### 变更

| 类别 | 内容 |
| --- | --- |
| 主题切换 | 换肤主路径改为 `document.startViewTransition(() => apply())`：整页一次性交叉淡出，**渐变（`background-image`）、阴影、描边、图片一起过渡**——旧方案只插值 `background/border/color/fill/stroke`，渐变与阴影是跳变的，这正是「一半渐变、一半跳变」的生硬来源。`::view-transition-old/new(root)` 用 180ms `--ec-ease-out`、`mix-blend-mode: normal`；`html:active-view-transition body { transition: none }` 避免双份动画。不支持 VT 时回落原 `is-theme-switching` 方案并把过渡属性补到 7 项、时长 200ms→240ms；`prefers-reduced-motion` 两条路径都直切。对外 API 与 `ec-theme` 存储键未变 |
| 用户 UID | 个人中心该行的 `.ec-code` **去掉设计系统自带的阴影**（本地 `box-shadow: none`，靠 scoped 特异性覆盖，不用 `!important`）；文案「用户标识」统一改「用户 UID」（`TRADE.profileFields.uuid` 是唯一来源，`aria-label` 同步）；掩码/明文、30s 回掩码、复制逻辑未动 |
| 在线状态 | 删掉头像右下角的游客徽标「游」（身份改由下拉菜单表达）；呼吸灯 9px→**6px**、描边 2px→**1.5px**、扩散终值 6px→**4px**，仍然只动 box-shadow 与 opacity、reduced-motion 下静止 |
| 卡密控制台 | 「激活新卡密」与「会员免卡密激活」**合并成一套表单**：工具下拉 + 一个输入框（占位「粘贴卡密 / 用户 UID」）+ 主按钮。输入 400ms 防抖后按**结构**识别：标准 UUID（5 段）→ 会员通道、`XXXX-XXXX-XXXX`（3 段十六进制）或 12 位紧凑写法 → 卡密通道（自动选中该卡密绑定的工具）；五段形状但 UUID 不合法 → 不认（避免打错一位被兜底成卡密后静默 404）；认不出就不发请求、按钮置灰。提交前再同步判一次，防止防抖窗口内点按钮走错通道。`.console-side` 左下新增**说明框**（四条「怎么用」，把原 `panel-sub` 与会员身份/有效期文案并进去） |
| 防连点 | 新增 `src/utils/rateLimit.js`（`debounce` / `throttle` leading+trailing / `createClickGuard` / `guardAsync`）。接入：加购（600ms 冷却）、下单（1500ms）、收藏开关（只挡「上一次没结束」，冷却 0，避免吞掉取消后立刻再收藏）、打卡补签（800ms）、退出登录（1000ms）、两条卡密激活路径。其中加购/下单/收藏原先**没有**忙碌标记，连点会真的发出两次写请求 |
| 工具标签与形态 | 商品卡在标题前加形态角标（虚拟商品 / 实物 / 服务 / 账号，无值不渲染、不猜成 digital）；商品详情按形态给交付说明，实物商品在有 `weight_kg` / `dimensions` 时带出「约 X kg」「长 × 宽 × 高 cm」 |
| Toast 着色 | 提示条图标按类型着色。根因：EC 的图标约定是 `class="ic"`，而 `AppIcon` 渲染的是 `app-icon`，所以 `.ec-toast--success .ic` 这类规则**从未命中**，成功/失败图标一直是默认灰。改为在 `ToastHost` 里按四型给 `.toast-icon` 上 `--ec-success` / `--ec-danger` / `--ec-warning` / `--ec-info`（不给 `AppIcon` 全局加 `ic`，那会把全站描边 2px→1.5px 一起改掉） |
| 已激活工具 | 卡密控制台右栏新增「已激活工具」表（工具名 / 来源 / 有效期 / 状态），数据来自 `/kamiApi/myEntitlements`——服务端每条授权补了 `tool_name` / `tool_slug`（LEFT JOIN `tools`）。此前用会员额度激活后，`/kamiApi/getUserCards` 只返回卡，列表上完全看不到刚激活的工具 |
| 工具访问鉴权 | 服务端新增 `POST /toolApi/openTool`：按 `access_policy` 四档 + 维护中/已下架判定放行，**只有放行才返回 `url`**，拒绝分支不带 `tool_path` / `tool_slug`（否则「被拒」只是换个姿势读地址）。`/getTools`、`/getTool/:idOrSlug` 对无权限的工具同样脱敏并给 `locked` / `gate`。前端 `useOpenTool` 改为先同步开占位窗口再请求，失败关窗并按错误码提示 |

### 已知取舍

- **View Transitions 只在支持它的浏览器生效**（本机 Chrome 155 实测）。不支持的浏览器走回落路径：颜色与阴影会过渡，但渐变仍是淡入淡出后的跳变，这是能力差距不是缺陷。
- **主题过渡时长用的是字面量**（VT 180ms、回落 240ms）：令牌层只有 `--ec-dur-fast=150` / `--ec-dur-base=250`，180ms 与 `ThemeSwitch` 滑块同拍，240ms 与回落方案的观感对齐。
- **合并后的卡密输入框不再按身份禁用会员通道**：同一个输入框还要服务卡密，无法预判；非会员提交后由服务端 403 `NOT_MEMBER` 接住，错误区给「升级会员」出口。说明框里「UID 可留空」这条在界面上不可达（空输入时按钮已置灰），代码路径保留。
- **`goods_type` 只在详情链路补了 `weight_kg` / `dimensions`**：列表接口 `/getProducts` 的字段集合本就与详情不同（连 `category_id` 都不返回），卡片也不展示重量体积，因此没在列表里复制一份归一化逻辑。
- **形态筛选未加**：分类页本来没有任何排序/筛选控件，加它要新造一套控件与样式，超出本轮范围。
- **`/userBackend` 订单管理确认不再补**：运营查询已在管理后台，见根 README。

---

## [2.1.0] — 2026-10-26 · 全量操作日志、会员免卡密额度与交互细节

八项体验升级。没有删改既有路由，但**导出的日志文件列全变了**（属对外可见的可感知变更），
因此按 `2.1.0` 而不是补丁号发。

### 变更

| 类别 | 内容 |
| --- | --- |
| 操作日志 | `userLogsApi` 从「工具使用记录」升级为**本人全部重要操作**：`user_events`（登录 / 访客登录 / 注册）+ 10 个业务主表 `UNION ALL`（工具使用、下单、卡密兑换、收藏、加购、签到、积分变动、成长值变动、优惠券、会员开通）。CSV 列改为 `时间, 类别, 动作, 对象类型, 对象标识, 说明, 结果`，文件名 `user-activity-<range>-<YYYY-MM-DD>.csv`；卡号在服务端 SQL 里就脱敏，CSV 注入防护与三档时间窗不变 |
| 用户标识 | 个人中心的用户标识把 `<dd class="u-field-value">` **直接换成** `.ec-code`（不是在新结构里再嵌一层），`__label` / `__value` / `__act` 是 `<dd>` 的直接子元素；`.profile-field-value` 成为该列唯一行高与内边距来源，兄弟行仍然统一；眼睛按钮 30s 回掩码、复制明文、`aria-pressed` 全部保留 |
| 在线状态 | 导航栏头像右下角加 9px 呼吸灯：`--ec-success` 圆点 + 2px 表面色描边，`::after` 阴影 2px→6px、2s 循环、**不用 transform**（避免与头像的 hover 位移打架），`prefers-reduced-motion` 下静止。判定用 `hasIdentity`（游客也算在线），不用 `isLoggedIn`（它等于 `user_type === 'registered'`） |
| 用户菜单 | 删除「账号资产」分组标题的可见文字，改为视觉隐藏（`:99-121` 的无障碍断言仍成立），首项补 16px 上间距补回落差 |
| 卡密控制台 | 修 `.panel` 的 `overflow: hidden` 裁掉绝对定位下拉面板（20 个工具全部可见，覆盖到下方会员卡之上）；粘贴卡密后 400ms 防抖请求 `lookupCard`，命中则**自动选中对应工具**并 Toast 提示，过期/已用/无绑定静默；会员免卡密激活卡片常驻，非会员显示开通引导，额度用尽给「升级会员 / 购买卡密」双出口 |
| 主题切换 | 切换瞬间给 `<html>` 挂 `is-theme-switching` 260ms，只过渡 `background-color / border-color / color / fill / stroke` 200ms `--ec-ease-out`；连点先 `clearTimeout` 复位。`ThemeSwitch` 滑块改容器 `::before` + `transform` 180ms，位置读 `<html data-theme-mode>` |
| 工具标签 | 修 `.ec-tool__tags` 的 `align-items: stretch`（标签高 20px 被拉到 28px 按钮上沿，中心差 4px）→ `center`；新增 `src/constants/toolTags.js`，按「工具名 + 描述」关键词派生 2–4 汉字标签、最多 3 个、跳过与平台标签重复者 |
| 会员免卡密额度 | 服务端新增 `get_member_tool_quota()` / `grant_member_tool_entitlement()` 两个库函数与三个端点（`lookupCard` / `memberQuota` / `activateByMember`）；`tool_entitlements.grant_source` 区分卡密与会员来源；额度取 `member_levels.free_tool_quota`（v1–v8 = 1/1/2/3/5/8/不限/不限），会员权益有效期跟随会员到期时间自动收回；发放走 `SELECT … FOR UPDATE` 串行化，避免并发超发 |

### 已知取舍

- **日志用 UNION 而不是双写**：业务动作只在各自主表留有事实，导出时拼起来。好处是历史数据自动覆盖、不会出现两份真值；代价是业务表里的记录被物理删除后，日志里也看不到了。
- **会员额度只在卡密控制台生效**：`/user/kami` 提供「免卡密激活」，工具页仍按 `access_policy` 判断，两者不互相消费。工具页自动识别会员额度需要服务端在 `getTools` 里合并权益视图，本轮未做（已在 server `docs/API.md` §4.35 标注）。
- **游客没有账号历史**：日志按 `user_id` 聚合，游客身份在转注册前产生的操作不会挂到新账号上。
- **`JWT_SECRET` 不随仓库分发**：本地 `.env` 里填的是开发值（原先留空会导致每次重启生成临时密钥、所有会话失效）。部署时必须换成真实密钥。

---

## [2.0.0] — 2026-10-25 · 视觉体系整体换成 EC Design System（破坏性）

全站样式不再自建。视觉语言、组件、令牌、明暗主题全部改为 `ec-design-system`
（面向数字商品电商的业务级设计系统），原样拷贝在 `src/assets/ec/`。

**破坏性**在于：五套可切换风格 + 单项微调被**删除**，主题只剩一维（明 / 暗 / 跟随系统）；
用户既有的 `SSTC_THEME_PREF` 偏好不再生效（初始化时会被清理）。
这不是能力倒退 —— 旧实现把几百个令牌逐条写进 `<html>` 的行内样式，
而行内样式会盖掉 EC 的暗色覆写，两套机制无法共存。

### 变更

| 类别 | 内容 |
| --- | --- |
| 令牌层 | `variables.css` 从「名册 + 取值」改写为**对照表**：200 余个旧令牌名全部指向 `--ec-*` 语义令牌，不持有任何色值。90 个页面与 6 个组件分片因此**零改动**完成换肤 |
| 设计系统 | 新增 `src/assets/ec/`（tokens 四层 + `ec.css` + `ec-business.css`），`main.js` 按「EC → 对照表 → 项目组件层 → 分片」顺序引入 |
| 组件层 | `global.css` 重写为 EC 组件的实现：主按钮改 **`--ec-grad-action` 承字面**（白字最低 5.53:1，旧版把品牌渐变当按钮底，cyan 端只有 1.81:1）、卡片改 12px 圆角 + 1px 描边 + `shadow-xs`、输入框 36px + 3px 焦点环、Toast 改顶部居中、模态框/下拉/标签/分页/进度全部对齐 EC |
| 主题 | 删除 `src/theme/`（presets / compose / color，1732 行）与 `ThemeSwitcher.vue`；`stores/theme.js` 改为只写 `data-theme` + `data-theme-mode` 并持久化到 `ec-theme`；新增 `ThemeSwitch.vue`（EC 的 `.theme-switch` 三档分段控件） |
| 导航栏 | 主题入口换成 `<ThemeSwitch />`；≤767px 顶栏隐藏、搬进移动端抽屉底部（390px 顶栏放不下 80px 的三档控件） |
| 首屏 | `index.html` 新增同步脚本：在 JS 包下载前读同一个键、写同样两个属性，避免「先浅色再闪深色」 |
| 字体 | 正文字体改用 EC 的系统字体栈，Google Fonts 只保留 JetBrains Mono（卡密/代码/数字对齐），少发 3 个字族请求 |
| 图标 | `AppIcon` 显式 `display: inline-block`（EC 基线里的 `svg { display: block }` 会让行内图标错位）；`iconSet` 新增 `sun` / `moon` |
| 色值纪律 | 除 `assets/ec/tokens/` 与工具页的取色器外，任何样式出现 `#hex` / `rgba()` 即失败；`variables.css` 不得覆写 `--ec-*` |
| 测试 | `themeContract.test.js` 整体重写（状态机 / 控件契约 / 令牌唯一来源 / 暗色覆写完整 / **可复算的对比度**）；`designTokens.test.js` 与 `componentClasses.test.js` 把 EC 令牌层与组件库纳入定义源与共享样式清单 |
| 冗余清理 | 删除 2 个 0 消费者的 hook（`useImageLoader` / `useRefreshToken`）、7 个恒为 none/0 的 vestigial 令牌及其声明、4 个 0 消费者的 global 类；**组件套件删掉 9 个整族**（第三批规范的单选/滑块/步骤条/手风琴/面包屑/文件上传/评分/气泡提示/抽屉）+ 表格排序与选择列两个部件 + 若干死修饰类，共 276 条规则、103 个令牌。判据是全站 0 引用（含模板字面量与动态拼接）

### 业务组件落地（EC 组件在本站的接线）

换肤完成后，把 EC 的业务组件真正接到页面上。**组件一律复制 EC 的标记与语义**，
不自建同形异名的类；需要补业务态时只在组件内部追加 `.is-*` 或 `.ec-status--*`。

| 位置 | 组件 | 说明 |
| --- | --- | --- |
| 商品卡 | `.ec-product`（ProductCard） | 封面 → 角标 → 标题 → `.ec-price--md` 三段式 → 元信息 → CTA 行；售罄 `.is-soldout` + CTA 降级为 outline「到货提醒」并禁用加购。**收藏键从封面右上角移到 CTA 行首**，与「加入购物车」图标、主按钮同一行；`add-to-cart` 在商品分类 / 收藏夹 / 搜索结果 / 商品详情四处接线 |
| 工具行 | `.ec-tool`（ToolRow） | 由卡片改为行：图标 40×40 → 名称+描述 → 平台标签 → `.ec-status-*` → 操作。四种 `access_policy` × 会员/非会员共 8 种组合；`member_free` 非会员显示金色「会员免费」标签 + 「获取」跳卡密页，`member_only` 非会员只留「会员专属」标签、不渲染任何按钮 |
| 会员卡 | `.ec-vip`（VipCard） | 新增 `VipCard.vue`：身份 → 权益网格 → 方案选择三层；v1–v3 silver、v4–v6 gold、v7–v8 black；未拥有权益 `opacity:.4` + 灰图标（不出现危险色）；卡上按钮 `slice(0, 3)` 硬上限 |
| 卡密框 | `.ec-code`（CardCodeBox） | 个人中心的用户标识改为**默认脱敏**（四位分组，末段恒掩码），眼睛按钮切换明文、`aria-pressed` 同步，**30s 自动回掩码**（重复点击重置计时），复制的是明文、反馈 1.5s |
| 兑换结果 | `.ec-redeem-result`（RedeemResult） | 卡密激活结果从「单行提示」改为四模板 success / used / expired / notFound；无法归类时退回原内联提示，**不再统一显示「失败」** |
| 交易结果 | `.ec-redeem-result`（复用） | 订单详情页补上「购买商品」一侧：下单成功跳转带 `?created=1`，落地后用 success 模板给一次回执（订单号 + 回订单列表），**只消费一次**（挂载后立刻把参数从地址栏抹掉，刷新不重复弹）；订单不存在改用 notFound 模板（图标灰、不用危险色），并补一个「看看热门商品」出口，原来的 `page-empty` + `u-btn-primary` 写法已删除 |
| 面包屑 | `.ec-breadcrumb` | 新增 `PageBreadcrumb.vue`，接入商品详情 / 商品分类 / 我的订单 / 订单详情 / 会员套餐 / 会员权益 / 成长值**共 7 处**；商品详情页原有自建 `.product-crumb` 一并删除（scoped 特异性会盖掉 EC 配色），成长值页头里的「会员中心」回链也由面包屑取代 |
| 页签 | `.ec-tabs` | 消息中心 / 积分中心 / 支持中心的分区页签改用 `.ec-tabs` + `.ec-tabs__item`：选中态只留 `aria-selected` 一条来源，删掉 `u-tab--active` 类名分支与页面里多余的下划线。个人中心的导出时间范围是胶囊分段选择器（EC 无该变体），继续留在自研套件 |
| 弹窗 | `.ec-overlay` + `.ec-dialog` / `.ec-drawer` | 登录弹窗改 Dialog、帮助弹窗改 Drawer；`global.css` 不再保留 `.u-modal*` 别名（同名单类选择器并存时后注入者胜，会出现「改了没效果」）；关闭键改用图标集的 `x` |
| 提示条 | `.ec-alert` | 新增 `AppAlert.vue`；订单页的支付提示从 `<p class="page-note">` 改为 info 提示条 |
| Toast | `.ec-toast` | 结构性替换：成功 2s / 错误 3s、最多 3 条、**去掉关闭按钮**（EC：Toast 无操作按钮）、移动端贴底铺满 |

配套删除的死令牌：`--z-modal`、`--z-toast`、`--modal-close-size`、`--modal-title-gap`。

### 已知取舍

- `.u-*` / `.ui-*` / `.page-*` 类名保留，作为 EC 组件的**别名**（视觉与 `.ec-*` 同源）。
  全量改名是纯机械动作、零视觉收益，却把回归面从一处放大到九十处；新代码直接用 `ec-*`。
- `.u-btn-secondary` 的字色取 `--ec-action-primary-hover` 而不是 EC 的
  `--ec-button-secondary-fg`：后者在暗色下是 blue-300 压在 `#1E2340` 上实测 3.98:1，
  14px 正文不达 AA。这是对设计系统的一处**有意偏离**，已在 `global.css` 就地注明。
- 首屏默认改为**浅色**（EC 的默认）。旧站是暗色单一风格，习惯暗色的用户需在顶栏切一次。
- 页头字号随 EC 字阶收敛（`--fs-display` 72→32、`--fs-h1` 48→24），Hero 的视觉重量比旧版轻。
- 组件套件从 19 族减到 10 族。删掉的 9 族不是「暂时没人用」，而是**全站 0 引用**；
  需要时按 `variables.css` C 段保留的规范节号（跳号即已删）从设计系统补回，
  并先写页面再落样式 —— 不要再往 `test/kitAllowlist.js` 加豁免。
- **商品卡的收藏键不在封面右上角**：EC 的 `.ec-product__fav` 定义在封面内，本站按需求
  移到 CTA 行首，与加购图标、主按钮同一行。模板与样式里都写了「不要改回去」的注释。
- 会员权益页（`MemberBenefits`）与等级阶梯（`MemberLevelLadder`）**没有**换成 VipCard：
  前者是公共权益清单、没有个人卡槽位（换掉会破坏页内锚点），后者是语义化表格
  （换掉会丢列语义）。VipCard 只用在会员中心身份区与会员方案页的当前等级。
- 工具页**只在 UI 层**按 `access_policy` 分支：36 个工具页仍传 `requires-card`，
  服务端 `tools.tool_slug` 与前端路由名/路径没有映射表，集中解析会靠猜，因此
  页壳的 `accessPolicy` / `hasEntitlement` 目前是可选 props，最终鉴权仍以服务端为准。
- 服务端暂无「维护中 / 已下架」字段，工具行按 `is_maintain` / `is_offline` / `status` 容错探测。
- `.ec-code` 未加 `data-code` 属性（会把明文写进 DOM，与「默认脱敏」的初衷冲突）；
  短于 12 位的标识原样显示（与既有断言兼容）。

---

## [1.7.0] — 2026-10-16 · 顶栏账号下拉重排 + 工具页骨架（开发中）

本阶段不加新端点，改的是前端自身的可用性债：顶栏账号下拉里塞了两个
**与顶栏图标重复**的入口（会员中心 = 皇冠、消息中心 = 信封），
且没有 `role` / 键盘导航，短视口下也滚不到「退出登录」；
同时数据库 `tools` 表里有两条工具的 `tool_path` **没有对应页面**（点「打开工具」必然 404）。

### 变更

| 类别 | 内容 |
| --- | --- |
| 顶栏下拉 | **去掉两个重复入口**（会员中心、消息中心）；组内按使用频率重排为「个人中心 → 我的订单 → 我的收藏 → 卡密管理 → 每日签到」；第一组补上「账号资产」小组标题；每个条目加 `aria-hidden` 的装饰图标（条目的无障碍名仍由文本承担） |
| 交互 | 触发器 `aria-haspopup="menu"` / `aria-controls` / `aria-expanded`，面板 `role="menu"` + 条目 `role="menuitem"`；`↓` 展开并把焦点落到首项、面板内 `↑/↓` 循环、`Home/End` 到首尾、`Esc` 关闭并**把焦点还给触发器** |
| 视觉 | 面板 `max-height: var(--dropdown-max-height)` + `overflow-y: auto`（此前是 `overflow: hidden`，短视口下底部条目永远看不到，也顺带消费了这个一直没人用的令牌）；宽度下限 224px（200px 放不下带图标的长条目）；展开动画 180ms（全局 `--enter-duration` 是**页面进入**的节奏）；767 断点下限制在视口内并把条目放宽到 44px 触控高度 |
| 图标 | `iconSet.js` 新增 `log-in` / `log-out` |
| 工具页公共层 | 新增 `ToolPageShell.vue`（页头 + 返回 + 主区/侧栏 + 「需卡密」标注）与 `ToolResultPane.vue`（**空 / 加载 / 成功 / 失败**四态），以及 `useToolJob` 组合式函数与第六个样式分片 `assets/styles/ui-kit-tool.css` |
| 工具页 | 新增 `/image/compressor`（图片压缩，骨架）与 `/dev/json-formatter`（JSON 格式化，**本期唯一真实实现**）两条路由，**消除两条点开即 404 的死链**；`/video/downloader` 由「开发中说明卡」升级为完整骨架页（解析仍为占位回显）；`/other/2fa` 与 `/other/appleId` 换用统一页壳（**TOTP 逻辑与密钥处理未动**） |
| 文案常量 | `constants/content.js` 新增 `TOOL_PAGES`（键 = 数据库 `tool_path`）与 `TOOL_RESULT`，五个工具页的标题/简介/空态/示例全部集中在此 |
| 测试 | 新增 `test/navbarUserMenu.test.js`（11 例）与 `test/toolPages.test.js`（15 例）；`test/navbarMail.test.js` 里「下拉也有消息中心」改为「下拉**不得**重复消息中心」；`componentClasses.test.js` 的共享样式清单登记新分片 |

### 已知取舍

- 面板沿用全局 `.u-dropdown` 的毛玻璃与条目配色，只在 `Navbar.vue` 内做局部覆盖
  —— 改共享令牌会连带改掉所有页面的进入动画与下拉视觉。
- `Tab` **不拦截**：先把面板卸载掉再让浏览器找下一个可聚焦元素，焦点会落到 `body` 上，
  因此 `Tab` 走浏览器默认顺序，面板由点击外部或 `Esc` 收起。这是有意为之，不是遗漏。
- 头像加载失败仍走 `SmartImage` 的 `fallback-icon="user"` 占位（本轮未改），
  长昵称的省略号来自既有的 `.user-name-text`（`min-width: 0` + ellipsis），改为断言守住。
- **工具页是骨架，不是工具**：图片压缩按档位系数**估算**体积、下载按钮保持禁用；
  视频解析只回显参数；两页都在侧栏如实写明。唯一真实可用的是 JSON 格式化。
- 数据库里 `2FA密钥验证` 这条的 `description` 仍是「在线Markdown编辑器，实时预览」，
  与工具名不符（页面文案取自 `TOOL_PAGES`，不受影响），**建议改库**。

---

## [1.6.0] — 2026-10-16 · 三条 P2 端点接线（前端侧 M8，开发中）

服务端 `1.6.0` 补齐了最后三条 P2 端点（`inviteApi/getSummary`、`inviteApi/getRecords`、
`heroApi/getHeroPersona`），**契约 68 / 已实现 68**。前端这一轮（计划里的 **M8**）把它们接上，
并把 `1.5.0` 只落了服务端的**补签**接出入口。

### 新增

| 类别 | 内容 |
| --- | --- |
| 接口 | `src/api/ask/invite.js`（`getSummary` / `getRecords`）、`src/api/ask/hero.js`（`getHeroPersona`）、`points.js` 增 `replenishCheckin(date)` |
| store | `stores/invite.js`（`useInviteStore`）、`stores/hero.js`（`useHeroStore`） |
| 纯函数 | `utils/checkinDisplay.js`（可补签判定、单元格 title、失败码文案、规则文案） |
| 页面 | 新增 `/invite` 邀请中心（邀请码 / 链接 / 三态计数 / 奖励口径 / 进度 / 榜单 / 记录分页） |
| 入口 | 个人中心新增「邀请有礼」卡；积分中心快捷入口新增「邀请有礼」；顶栏账号菜单的签到入口不变 |
| 测试 | `checkinReplenish` / `stores.invite` / `stores.hero` 三份新测试 + `stores.points` 增补 2 例（共 23 例新增） |

### 变更

- **补签入口**（`/user/checkin`）：日历里「本月的、已过去的、未签到的」日子渲染成按钮（虚线描边 + 手型光标），
  点击即补签；不可补签的日子仍要给出理由（今天直接签到 / 还没到 / 已签到 / 次数用完 / 积分不足），
  理由由 `canReplenishDay()` 统一给出，服务端仍是最终裁决。
  补签成功后**重新拉一次日历** —— 服务端会重算整条连续段，本地改一个格子会与真实 `streak` 分叉。
- **注册支持邀请码**：登录/注册弹窗的注册表单新增「邀请码（选填）」，从邀请链接
  （`/?invite=CODE`）进入时自动预填并统一大写；邀请码**不合法不会让注册失败**（服务端只不建立关系），
  因此前端不做格式校验，只做去空格与大写归一。
- **首页人格位**（`HeroSection.vue`）：视觉面板在服务端下发 `benefits` 时多出一块「会员速览」
  （等级 + 剩余天数 / 积分与折算 / 可用券与即将过期 / 今天签到可得 N 积分）。
  游客与非会员拿到的是 `{}`（L2：**整块缺席代表「没有这个能力」**），因此不渲染速览而不是渲染一堆 0；
  面板里的 `coupons` / `coupon_expiring` / `checkin_available` 同样「有才下发」。
  面板因此去掉了 `aria-hidden="true"` —— 里面现在有可交互的签到链接，整块对读屏隐藏会让用户点不到。
  面板的固定宽高比（4/3）改成 `min-height`，否则速览行数一多会被挤出去。
- `vite.config.js` 的 proxy 表补 `/inviteApi` 与 `/heroApi`（新前缀漏配的后果是 dev 下 404 且返回 index.html）。
- `App.vue` 的账号切换 watch 补 `inviteStore.reset()` 与 `heroStore.reset()`
  （不清会把 A 的邀请码与会员等级显示给 B）。
- `constants/member.js`：积分流水筛选补 `earn_card` / `earn_invite` / `spend_replenish` 三类
  （服务端白名单里早有这三个值，前端筛选少三个选项），并新增 `REPLENISH_COST` / `REPLENISH_MONTHLY_LIMIT`
  两个与服务端常量函数同源的数值。
- `package.json` 版本号仍为 `1.4.0`（`1.5.0` / `1.6.0` 未发布，发布时与后端一起改）。

### 门禁

`npm run lint` 0、`npm test` 974/974、`npm run build` 通过、`npm run verify:dev` 17/17。

---

## [1.5.0] — 2026-10-16 · 契约端点补齐（前端侧 M7，开发中）

服务端 `1.5.0` 把 API.md 里只剩契约的端点全部落地（结算试算、积分商城、补签、任务中心、权益公开页）。
前端这一轮（计划里的 **M7**）把它们接到界面上：**不再有「有接口没人调」的状态**，
三条 P2（`inviteApi` ×2、`heroApi` ×1）顺延 `1.6.0`。

### 新增

| 类别 | 内容 |
| --- | --- |
| 接口 | `src/api/ask/task.js`（`getTasks` / `claim`）、`member.getBenefits()`、`points.getMallItems()` / `points.redeem(itemId)`、`coupon.getAvailable({amount, productIds})` / `coupon.previewUse(payload)` |
| store | `stores/task.js`（`useTaskStore`）、`stores/checkout.js`（`useCheckoutStore`） |
| 纯函数 | `utils/checkout.js`（积分校验、上限换算、明细行、券选项文案）、`utils/taskDisplay.js`（周期文案、进度百分比、按钮四态、库存与不可兑理由） |
| 页面 | `/points` 新增「商城」「任务」两个页签（共四个，值写进 `?tab=`）；购物车结算面板新增选券与积分抵扣区；订单详情新增金额明细 |
| 测试 | `checkoutUtils` / `stores.checkout` / `stores.points` / `stores.task` / `taskDisplay` 五份新测试（共 22 例新增），`pointsPage.test.js` 增补列表行方向断言 |

### 变更

- **权益详解页改读服务端**（`/member/benefits`）：文案、`level_names`、FAQ 优先用 `getBenefits` 的响应，
  **逐字段回落**到内置常量（同一份说明书，不该因为一次网络抖动变成空白页）；
  8×8 矩阵改用 `memberStore.matrixLevels`（服务端 `benefitsPage.levels` → `plans.levels` → `[]`）。
- **结算面不自己算钱**：选中项变化（250ms 防抖）调 `previewUse`，六个数原样展示；
  提交时发的是**试算后的 `points_used`** 而不是输入框里的数字（服务端会把积分下调到上限），
  只带 `coupon_code` / `use_points` 两个「意图」字段；券被服务端拒绝（`COUPON_NOT_AVAILABLE` /
  `COUPON_THRESHOLD`）时**自动取消选择**并说明原因。
- **列表行必须显式横向**：`/points` 的商城、任务、流水三种列表行都同时挂了全局 `.ui-card`
  （它是 `flex-direction: column`），只写 `display: flex` 会被覆盖成「图标在上、按钮在下」的竖排。
  三处都补 `flex-direction: row`，并由 `test/pointsPage.test.js` 读源码钉住。
- `+ .ui-card` 类列表的既有先例（个人中心的签到卡）同理，本次一并核对。
- `vite.config.js` 的 proxy 表补 `/taskApi`（新前缀漏配的后果是 dev 下 404 且返回 index.html）。
- `App.vue` 的账号切换 watch 补 `taskStore.reset()` 与 `checkoutStore.reset()`（不清会把上一个账号的
  任务进度、可用券与额度留给下一个人）。
- 任务按钮文案修正：`claimable` 的口径是「**现在就能领**」，未完成的任务它是 `false` ——
  原来的判据会把它显示成「自动发放」，等于告诉用户未完成的任务不需要操作。
  现在统一走 `utils/taskDisplay.js` 的 `taskButtonLabel()`：已领取 / 自动发放（`reward_points = 0`）/ 未完成 / 领取。
- `package.json` 版本号仍为 `1.4.0`（`1.5.0` 未发布，发布时与后端一起改）。

### 门禁

`npm run lint` 0、`npm test` 951/951、`npm run build` 通过、`npm run verify:dev` 17/17。

---

## [1.4.0] — 2026-10-15 · 会员中心重构与签到独立（已发布）

会员中心从「一个页面塞下所有东西」重构为 **1 个枢纽 + 3 个子页**，权益由 6 项扩为 **8 项**，
并且**逐档数值第一次真正显示出来**（券包金额、积分抵扣上限、免卡密额度、生日礼遇、客服档、身份档）。
签到按用户要求**独立到个人中心**（`/user/checkin`），与会员**结构解绑但保留倍率加成**。

### 新增

| 类别 | 内容 |
| --- | --- |
| 页面 | `/member/benefits`（权益详解：八项规则 + **8×8 数值矩阵** + FAQ，**不要求登录**）、`/member/growth`（成长值，自 `/growth` 迁入并补八档对照表）、`/user/checkin`（每日签到，自 `/checkin` 迁入个人中心） |
| 路由 | 上述三条；`/growth` → `/member/growth`、`/points/history` → `/points`、`/checkin` → `/user/checkin` 三条**旧路由重定向**（删除 `Growth` / `Checkin` / `PointsHistory` 三个路由名） |
| 常量 | `SUPPORT_TIER_LABELS`（标准 / 优先 / 专属客服经理）、`IDENTITY_TIER_LABELS`（会员徽章 / 专属称号 / 限定标识）；`MEMBER_BENEFITS` 扩为 8 项并带 `valueType` |
| 函数 | `formatBenefitValue(value, labels)` / `formatBenefitNext(value, labels)` —— **权益数值的唯一翻译入口**（rate / multiplier / money / percent / quota / tier 六种 type），未知类型返回空串、绝不产出 `undefined` |
| store | `memberStore.hasLevels` getter |
| 测试 | `memberBenefitValue.test.js`（11 例）、`stores.member.test.js`（8 例） |

### 变更

- **权益数值只从服务端来**：`getOverview.benefits[].value = { type, current, next, next_level }`，
  已解锁项才带 `value`（未解锁时**整个键不存在**，不是给 0）；满级项不带 `next` / `next_level`。
  前端 `constants/member.js` 只放规则文案与翻译表，**`detail` 里不写任何折扣 / 倍率 / 金额 / 档位数字** ——
  写死会与 `member_levels` 漂移且两边都不报错
- **8×8 矩阵**取 `getPlans.levels[]` 的六个新列（`coupon_pack_value` / `points_deduct_cap` /
  `free_tool_quota` / `birthday_value` / `support_tier` / `identity_tier`），窄屏降级为「每档一张卡」，
  当前档高亮；矩阵数据是**公开**的，所以这个页面不加 `requiresAuth`
- **签到与会员结构解绑、倍率保留**：`/user/checkin` 只调 `/pointsApi/checkin`（服务端未改），
  但文案与页面归属改为个人中心；服务端 `sstc.checkin` 仍按 `get_member_snapshot` 的
  `points_multiplier` 放大积分（成长值固定 +5），页面因此写「会员等级倍率对签到积分同样生效」
- **积分明细并入积分中心**：`/points` 两个页签（概览 / 流水），`PointsHistory.vue` 删除，
  `/points/history` 重定向过来（旧链接与收藏不失效）
- **窄页族换血**：`Checkin` / `PointsHistory` 退出，`MemberBenefits` / `MemberGrowth` / `UserCheckin`
  加入，仍受 `test/componentClasses.test.js` 的 `NARROW_PAGE_FAMILY` 守卫
- `package.json` 版本号 `1.3.0` → `1.4.0`，与后端保持一致

### 修复

- **首屏空指针**：`Member.vue` 与 `MemberBenefits.vue` 曾写 `if (!memberStore.levels.length)`，
  而 `levels` 的初值是 `null`（不是 `[]`）—— 全新会话首屏必抛 `TypeError` 并打断 `onMounted` 的后续请求。
  lint / build / SSR 渲染**都看不见**（SSR 不跑 `onMounted`）。改为 `memberStore.hasLevels`，
  并由 `stores.member.test.js` 钉住「初值 null、脏值也不抛」
- **权益详解的详情文字被按字符渲染**：`detail` 是**一段字符串**，模板却用 `v-for` 逐项渲染，
  于是「折扣与优惠券」被渲染成「折 / 扣 / 与 / 优 / 惠 / 券」一列竖排。改为 `<p>{{ item.detail }}</p>`，
  并在 `memberConstants.test.js` 里断言 `detail` 必须是字符串（防回归）
- **成长值页对非会员说错话**：非会员曾看到「已是最高等级」，现在按成长值门槛说「按成长值门槛定档、到账即时生效」
- `constants/member.js` 的 `quota` 翻译会因 `Number(null) === 0` 把「未下发」渲染成「0 个」，
  现在先挡 `null` / `undefined` / 空串

### 验收

- `npm run lint` 0 问题；`npm test` **888 例**全部通过（869 → 888，本轮 +19）；`npm run build` 成功
- **真浏览器走查**（桌面 1440 + 移动 390）：游客与 V5 会员两种身份下的 `/member`、`/member/benefits`、
  `/member/growth`、`/points`（两个页签）、`/user/checkin`，以及三条旧路由重定向；
  签到实测 **+35 积分 = 基础 10 × V5 倍率 3.5**、成长值 +5，矩阵与权益卡数值与库内 `member_levels` 逐格一致

---

## [1.3.0] — 2026-10-14 · 消息中心与客服中心（已发布）

站内消息中心 `/mail`、游客可用的客服中心 `/support`，以及顶栏未读角标、页脚与帮助弹窗入口 —— 对应后端新增的 `/mailApi`（6 个端点）与 `/supportApi`（4 个端点）。

### 新增

| 类别 | 内容 |
| --- | --- |
| 页面 | `/mail`（消息中心）：通知 / 通知偏好 / 邮件记录三页签，懒加载后两者；`/support`（客服中心）：提交反馈 + 我的会话（列表 / 详情 / 追问），**游客可用**，支持 `?thread=FB…` 深链 |
| api 模块 | `api/ask/mail.js`（`getMessages` / `getUnreadCount` / `markRead` / `getPreferences` / `updatePreferences` / `getMailLog`）、`api/ask/support.js`（`createThread` / `getThreads` / `getThread` / `reply`） |
| store | `stores/mail.js`、`stores/support.js` |
| 常量 | `constants/mail.js`（通知类型与级别、台账状态、六个偏好开关与兜底函数）、`constants/support.js`（分类 / 状态 / 作者 / 来源 / 长度上限与兜底函数） |
| 入口 | 顶栏信封图标 + 未读数徽标（仅注册用户）、头像下拉「消息中心」、页脚「客服中心」、帮助弹窗「去提交反馈」 |

### 变更

- **游客边界**：`/mail` 与整个 `/mailApi` 只对注册用户开放（站内通知的唯一生产者 `enqueue_notification` 对非注册直接返回 false，游客的站内信箱恒空）；`/support` 与 `/supportApi` **刻意不挂 `requireRegisteredAccount`**，游客能提交反馈并看到自己的会话，唯一的收信地址是提交时填写的邮箱
- **客服开单频次上限**：同一身份 24 小时最多 5 次，超限时页面原样展示服务端的 429 文案；游客必填联系邮箱（并提示「这是游客唯一的收信地址」），注册用户按账号邮箱预填、可改
- **未读角标的数字只来自服务端**：`markRead` 后按服务端回传的 `unread` 覆盖本地；标已读就地改本地 `is_read`、失败不谎报；角标刷新失败静默且**不清零**已有数字
- **偏好只提交差异项**：六个开关（总开关 `email_enabled` + 订单 / 会员 / 积分 / 优惠券 / 客服）保存时只发与本地已知状态不同的键；页面说明写明「站内通知不受偏好影响，偏好只管邮件」
- **换号/登出必须 reset**：`App.vue` 在 `watch(() => userStore.userId)` 里同时重置 cart / favorite / member / mail / support 五个 store，避免上一个账号的未读数与会话闪给下一个人
- **中文文案与枚举归前端**：`test/mailConstants.test.js` 与 `test/supportConstants.test.js` 直接读服务端的迁移 SQL 与 `src/utils/notification.js` 做交叉校验（分类 / 状态 / 作者 / 来源 / 长度上限都有唯一事实源），不在前端抄第二份
- **窄页族扩到八个页面**：`/mail` 与 `/support` 一并进 `page-shell--narrow` 族，受 `test/componentClasses.test.js` 的 `NARROW_PAGE_FAMILY` 守卫（必须有窄壳、基础样式不得自设 `max-width`）
- `package.json` 版本号 `1.2.0` → `1.3.0`，与后端保持一致

### 验收

- `npm run lint` 0 问题；`npm test` **862 例**全部通过（739 → 862，本轮共 +123：消息中心 13 + 28 + 14、客服中心 16 + 24 + 16 + 12）
- `npm run build` 成功；`npm run verify:dev` 的代理断言包含 `/mailApi` 与 `/supportApi`
- 真实浏览器核验：桌面 1440 与移动 390 下 `/mail`（登录态三页签、标已读、未读角标）与 `/support`（游客提交反馈 → 拿到回执号 → 看到自己的会话；登录态列表与详情），游客态看不到信封入口

---

## [1.2.0] — 2026-10-12 · 阶段 P1（已发布）

八档会员等级、卡密按面值兑奖、顶栏会员入口与**成长值展示页** —— 对应后端的 P1 端点 `GET /memberApi/getGrowthHistory`。

### 新增

| 类别 | 内容 |
| --- | --- |
| 页面 | `/growth`（成长值）：汇总三数 + 升级进度条 + 来源说明 + 等级门槛表 + 明细分页 |
| 组件 | `components/MemberLevelLadder.vue` —— 等级阶梯表，套餐页与成长值页**共用一张**（门槛/折扣/倍率只用服务端数字） |
| store | `stores/member.js` 新增成长值切片（`growth` / `growthSummary` / `growthRules` / 分页元数据）+ `fetchGrowthHistory()` |
| api 模块 | `api/ask/member.js` 新增 `getGrowthHistory(params)` |
| 图标 | `utils/iconSet.js` 新增 `crown`（顶栏会员入口；成长值快捷入口复用既有的 `flame`） |

### 变更

- **会员等级 v1–v8**：`constants/member.js` 的 `MEMBER_LEVELS` 改为 `none` + `v1`–`v8`（只登记 id 与展示名，门槛 / 折扣 / 倍率一律用服务端下发的数字，防前端抄第二份）；`MEMBER_BENEFITS` 的 `requiredLevel` 由 `star`×4 / `galaxy`×2 改为 `v1`×4 / `v4`×2
- **折扣文案下沉**：`discountLabel(rate)` 从 `MemberPlans.vue` 提到 `constants/member.js` 并加测试（`0.95`→`95 折`、`0.9`→`9 折`；`<=0` 或 `>=1` 一律 `无折扣`，不渲染成「0 折」）
- **卡密激活支持积分卡**：`useKamiActivation` 不再把「选工具」当前置校验，没选工具时 payload **不带 `tool_id` 键**；`KamiSection.vue` 的按钮只要求卡号，成功后补一句「已发放 N 积分 / N 成长值」（键不存在就不显示）
- **顶栏会员入口**：`crown` 图标 + `/member`，与购物车同一条「有身份就显示」规则（游客也算）；等级徽标 `navbar-member-badge` 只对已开通用户渲染，等级只由 `aria-label` 读出
- **窄页族宽度契约**：新增令牌 `--container-page-narrow: clamp(960px, 72vw, 1180px)`，六个阅读型页面由 `.page-shell--narrow` 统一消费（此前该修饰类只有类名、没有 CSS，六个页面实际按 1320 全宽渲染）；`--container-narrow` 保持定值（它同时是 6 处 `calc()` 的固定基准）
- **成长值口径落定**：开会员赠值、订单按实付 1:1、签到 +5、卡密按面值 ×10；只升不降、不过期，会员倍率不参与
- `package.json` 版本号 `1.1.0` → `1.2.0`，与后端保持一致

### 验收

- `npm run lint` / `npm test`（739 例）/ `npm run build` 全绿；`npm run verify:dev` 的 17 项代理断言包含 `/memberApi`（成长值页依赖它）
- 真实浏览器：桌面 1440 与移动 390 下顶栏入口 40×40 / 36×36 不溢出；成长值页与六个窄页在 1920 / 1440 / 1280 三档宽度实测

---

## [1.1.0] — 2026-10-12 · 阶段 P0（已发布）

会员 / 积分 / 权益优惠券 / 成长 —— **前端的 P0 部分已交付**，
与后端的 8 个 P0 端点（见 `server/docs/API.md` §2.1）一一对应。

### 新增

| 类别 | 内容 |
| --- | --- |
| 页面 | `/member`（会员中心）、`/member/plans`（会员套餐）、`/points`（积分中心）、`/points/history`（积分明细）、`/checkin`（每日签到）、`/coupons`（我的优惠券） |
| store | `stores/member.js`、`stores/points.js`、`stores/coupon.js` |
| api 模块 | `api/ask/member.js`、`points.js`、`coupon.js` |

原计划本阶段落地 13 条路由，实际落地 **6 条**：其余 7 条属于任务 / 邀请 / 消息 /
首页个性化，等对应端点实现后再加（见下「未交付」）。

### 变更

- `Navbar`：用户下拉分两组（账号资产 / 会员权益），昵称右侧徽标显示当前会员等级；
  展开下拉时静默刷新一次会员概览（等级可能因客服确认结算而在会话中途变化）
- `Profile`：页头下方新增会员权益摘要条（等级 / 到期天数 / 成长值 / 积分及其折抵金额 /
  优惠券 / 积分过期提醒）
- `App.vue`：会员概览的拉取时机与 `cart` / `favorite` 一致，统一在这里收口 ——
  `Profile` 与 `Navbar` 两处消费，只能有一个拉取者
- `Legal`：用户协议新增「五、会员与积分」（原「五、免责」顺延为「六」），
  平台规则新增「五、会员与积分规则」；同时修掉行内 `**强调**` / `` `代码` ``
  标记被当作字面量显示的问题（改为分段渲染，**没有用 `v-html`**）
- `api/ask/order.js` 的 `createOrder` 支持 `order_type: 'membership'` + `ref_plan_id`
- `package.json` 版本号 `1.0.0` → `1.1.0-rc.1` → `1.1.0`，与后端保持一致

### 修复

- **`u-card` / `u-btn` 在会员 / 积分 5 个页面里从未有过 CSS 定义**
  （项目真正的卡片外壳是 `global.css` 的 `.ui-card`）：卡片没有背景、描边、圆角、
  阴影与内边距，按钮退化回浏览器默认样式。共 47 处纯类名替换，
  **未新增 CSS、未给 `.ui-card` 起别名**（避免出现第二份卡片外壳定义）
- `.u-tag--muted` 同样缺失（卡密「已禁用」状态静默退化成中性标签），已补进标签族
- `KamiSection` 的分页不再提供 antd 的 `showQuickJumper`（输入页码跳转），
  只能逐页点击 —— 自建表格时的有意简化
- **`vite.config.js` 的 dev 代理漏配 `/memberApi` / `/pointsApi` / `/couponApi`**：
  本地开发下这三个 API 前缀的请求会打到 dev server 自己（拿到 `index.html`，
  前端报成网络错误）。已补三条代理，并跑通 `npm run verify:dev` 的 17 项断言
  （含「vite.config.js 的代理能覆盖全部前端 API 调用路径」这条守卫）——
  判据与回滚见工作区根 `docs/changes/2026-10-12-修复dev代理漏配会员积分券前缀.md`
- **`page-shell--narrow` 从未生效**：会员/积分族七个页面（会员中心、会员套餐、
  积分中心、积分明细、每日签到、我的优惠券、个人中心）从写下第一天就带着这个修饰类，
  但全仓 CSS 里没有它的规则（`--container-narrow: 1000px` 只被 `.page-shell-desc`
  用于限制正文行宽），于是它们一直按 `--container-max: 1320px` 渲染。已补规则，
  这七个阅读型页面收窄到 1000px
- **移动端触控热区达不到 44px，其中用户菜单只有 29×55**（视觉 32×32，比视觉宽度还窄）：
  根因是导航栏右侧图标间距只有 8px，全局 `-12px` 的伪元素环在这里互相重叠、
  命中判定「后绘制者胜」。导航栏内改用单独一套 `-6px` 环并抬高用户菜单的叠放层级，
  实测 29×55 → 45×45（主题 44×47，购物车/汉堡 43×47）。另把 `.user-avatar-btn`
  与 `.history-filter-btn` 补进 44px 名单
- 个人中心权益摘要条的折抵金额显示 `≈ ¥0.1`，与积分中心页的 `¥0.10` 不一致，
  现统一走 `constants/member.js` 的 `formatPointsValue()`

> 最后四条来自 v1.1.0 发布后的**真实浏览器核验轮**（Chrome CDP，桌面 1440×1100 与
> 移动 390×844、12 个页面各一轮，0 控制台错误 / 0 个 4xx/5xx）。因为本版尚未 push，
> 修复直接记在 `[1.1.0]` 段内。判据与回滚见工作区根
> `docs/changes/2026-10-12-移动端触控热区与折抵金额精度.md` 与
> `docs/changes/2026-10-12-v1.1.0发布.md` 的「补记」

### 依赖

前端依赖的契约版本为 **v1.1**（见后端 `docs/API.md`）。
本阶段**未新增任何 npm 依赖**；并于 2026-10-12 **移除两个依赖**：

- `ant-design-vue`（`^4.2.6`）—— 界面全部改用项目自有的 `u-*` 组件类
  （`KamiSection.vue` 的 `<a-table>` → 原生 `table.u-table`，`useKamiDisplay` 的状态色
  从 antd Tag 颜色名改为 `u-tag--*` 变体类名）
- `unplugin-vue-components`（`^28.0.0`）—— `AntDesignVueResolver` 自动引入一并删除；
  现在所有组件都必须显式 `import`

判据与回滚方式见工作区根 `docs/changes/2026-10-12-移除-ant-design-vue.md`。

### 未交付（契约已冻结，实现排在后续版本）

| 类别 | 内容 | 计划版本 |
| --- | --- | --- |
| 页面 / 路由 | 任务中心、邀请、消息中心、首页个性化（`heroApi`） | 1.2.0 / 1.3.0 |
| store | `task` / `invite` / `notify` | 同上 |
| api 模块 | `api/ask/task.js` `invite.js` `notify.js` `hero.js` | 同上 |
| Navbar | 消息铃铛（依赖 `notifyApi`） | 1.3.0 |

服务端这 14 个端点也只有契约（`server/docs/API.md` §4.3 / §4.4 / §4.8 / §4.10 /
§4.11 / §4.13 / §4.15 与 §4.16–§4.22），因此不是前端单方面欠账。

### 测试

718 → **720** 个用例（`node --test`）。新增的两条在 `test/componentClasses.test.js`：
设计系统前缀 `u-` / `ui-` 的类名必须有定义、`STATUS_VARIANT` 映射出的每个
`u-tag--*` 变体必须有 CSS 定义 —— 即上面两条修复的回归守卫。

---

## [1.0.0] — 既有基线

- 22 条路由、5 套可切换主题、711 个测试用例
- 目录 / 交易 / 卡密三条主线的完整闭环
- 线性单色图标体系（`AppIcon` + `utils/iconSet.js`，界面无 emoji）
- 设计令牌体系（`variables.css` + `theme/presets.js`）与 `ui-showcase/` 的 R1–R21 门禁
- 历史变更见工作区根 `docs/changes/`
