/**
 * 常量与站点文案
 *
 * 两个原则：
 *   1. **不在这里写死任何设计数值** —— 颜色、字号、圆角全部来自 EC 设计系统的
 *      语义令牌（`assets/ec/tokens/`），本文件不持有任何色值。
 *      历史上这里有一份 `COLORS` / `TAG_COLORS` 硬编码色表，既无人使用，
 *      又与令牌形成两份事实来源，已删除。
 *   2. **全站文案集中在此** —— 改文案只碰这一个文件，不用在组件里四处搜。
 *      价格格式化见 `utils/index.js` 的 `formatUtils.formatPrice`；
 *      货币口径由 `stores/theme.js` 的 `pricePrefix` / `priceDecimals` 提供
 *      （EC 只有一套人民币口径：¥ + 两位小数）。
 */

// 扩展工具页（28 个）的文案单独成文件，避免这里继续膨胀到读不动。
// import 必须放在文件顶部：以前它写在第 623 行、夹在两组常量中间，
// 靠 `Object.assign(TOOL_PAGES, ...)` 事后变异，谁先谁后取决于求值顺序，
// 现在改成在定义处一次性展开合并，`TOOL_PAGES` 从声明起就是完整的。
import { localizeNamespace } from '../i18n/content.js'
import { translate } from '../i18n/index.js'
import { TOOL_PAGES_EXTRA } from './tool-pages.js'

/** 品牌信息 */
const SITE_RAW = {
  name: '星辰商行',
  nameEn: 'Starry Sky Trading Co.',
  /** AppIcon 的图标名（此前是 emoji ⭐，颜色不随主题变化） */
  logo: 'star',
  tagline: '精选商品 · 品质生活',
}

/** 导航菜单 */
const NAV_MENU_RAW = [
  { id: 1, label: '首页', path: '/home' },
  { id: 2, label: '商品分类', path: '/categories' },
  { id: 3, label: '热门推荐', path: '/hot' },
  { id: 4, label: '工具分享', path: '/tool' },
  { id: 5, label: '关于我们', path: '/about' },
]

/**
 * 联系方式（单一来源）
 *
 * 抽出来的原因：这些值此前只写在 `About.vue` 的模板里，
 * 而现在「忘记密码」「下单说明」「页脚」都要展示同一份联系方式 ——
 * 抄四遍就会出现四个不一致的客服邮箱。
 */
const CONTACT_RAW = {
  address: '中国 北京市 朝阳区',
  phone: '400-800-8888',
  email: 'service@starrysky.com',
  hours: '9:00 - 22:00',
  /** tel: / mailto: 链接要去掉展示用的连字符与空格 */
  telHref: 'tel:4008008888',
  mailtoHref: 'mailto:service@starrysky.com',
}

/** 首页首屏 */
const HERO_RAW = {
  eyebrow: '2026 精选商城',
  title: '探索星辰之美',
  subtitle: '从数码到家居，从服饰到工具 —— 把日常挑成想要的样子。',
  primaryCta: '立即购物',
  secondaryCta: '了解更多',
  /** 首屏页脚的一行小字：与顶部 eyebrow 一上一下，把版面收住 */
  stamp: 'SINCE 2026 · 每日 9:00 – 22:00',
  features: [
    { icon: 'gift', text: '品质保证' },
    { icon: 'zap', text: '快速配送' },
    { icon: 'credit-card', text: '安全支付' },
  ],
  /**
   * 首屏右侧「刊头」（4.42.0 起）
   *
   * 前五版依次是：货架 → 展台 → 轨道陈列 → 通顶橱窗 → 星图。它们都在「陈列与导引」
   * 的语汇里（商品卡、轮播、带链接的图形）。用户这一版的判词是「换一种风格，
   * 不要商品也不要目录」—— 于是右栏改成一页刊头：竖排店名 + 两条边注 + 一行承诺。
   * 它不承接任何点击，只承接气质。
   */
  posterMetaTop: 'SINCE 2026',
  posterMetaBottom: '每日 9:00 – 22:00',
  posterRail: 'SELECTED GOODS',
  posterPromisesLabel: '我们对商品的承诺',
  // 4.45.0 首屏右栏：星辰坐标（横轴数量 / 纵轴价格）
  stageKicker: 'STAR COORDINATES',
  stageReadUnit: '件在架',
  stageAxis: '横轴 货量  ·  纵轴 价格  ·  按住可加速',
}

/**
 * 区块头文案（供 SectionHeader 使用）
 *
 * 这里的 `icon` 是 **AppIcon 的图标名**，不是 emoji ——
 * emoji 不受 CSS `color` 影响，因此没法跟随主题变色，与
 * 「线性单色图标 + 颜色随主题」的目标冲突。
 */
const SECTIONS_RAW = {
  categories: {
    icon: 'shopping-bag',
    title: '商品分类',
    description: '探索丰富多彩的商品世界，发现适合你的完美选择',
    empty: '暂无商品分类',
    /** 区块出口。首页只展示前几张，长列表的完整版在 /categories */
    viewAll: '查看全部分类',
  },
  hot: {
    icon: 'flame',
    title: '热门商品',
    description: '精选热销商品，享受优质生活',
    viewAll: '查看全部商品',
  },
  hotTools: {
    icon: 'wrench',
    title: '热门工具',
    description: '按收藏数排行的实用工具',
    viewAll: '查看全部工具',
  },
  tools: {
    icon: 'wrench',
    title: '工具分享',
    description: '按分类浏览实用工具，收藏常用的那几个',
  },
  kami: {
    icon: 'ticket',
    title: '卡密管理',
    description: '查看并激活你的卡密',
  },
}

/**
 * 各页面的开场文案
 *
 * 主页以外的页面**不再使用统一的页头组件**（`PageHeader` 已删除）——
 * 每个页面按自己的信息结构设计开场：索引页用「编号 + 大字标题 + 计数」，
 * 榜单页用「横向标题带」，工作台用「左侧竖排标题」，编辑页用「首行眉标」。
 * 这里只提供文案，版式由各页面自己的 scoped 样式决定。
 *
 * 字段约定：
 *   eyebrow     眉标（短、大写友好，等宽字体呈现）
 *   title       标题
 *   description 一句说明
 *   meta        右侧/次要的计数或提示（可选）
 */
const PAGES_RAW = {
  categories: {
    eyebrow: 'INDEX',
    title: '商品分类',
    description: '浏览所有分类，找到你需要的那一类',
  },
  hot: {
    eyebrow: 'RANKING',
    title: '热卖榜',
    description: '按销量与浏览量排序的精选商品',
    onBoard: '件在榜',
    totalAria: '共 {count} 件商品在榜',
  },
  tools: {
    eyebrow: 'WORKSPACE',
    title: '工具工作台',
    description: '按分类筛选、搜索并收藏常用工具',
  },
  appleId: {
    eyebrow: 'DIRECTORY',
    title: '共享苹果 ID',
    description: '按线路整理的账号目录，复制即可使用',
  },
  about: {
    eyebrow: 'ABOUT',
    title: '关于我们',
    description: '星辰商行的由来、做事方式与联系方式',
    navAria: '本页目录',
    visionTitle: '我们的愿景',
    visionBody:
      '星辰商行致力于为用户带来精选商品和优质服务。我们相信，每一件商品都承载着独特的故事和品质，我们的使命是让消费者在享受便利购物的同时，感受到生活的美好。',
    valuesTitle: '我们的核心价值',
    values: [
      { title: '品质优先', text: '每一件商品都经过严格筛选，确保品质与美学的完美结合' },
      { title: '高效服务', text: '快速配送、贴心售后，让您的购物体验更加轻松' },
      { title: '创新体验', text: '不断创新购物方式，为用户提供更好的体验' },
      { title: '用户至上', text: '以用户需求为中心，打造温暖的购物社区' },
    ],
    contactTitle: '联系我们',
    addressLabel: '地址',
    phoneLabel: '电话',
    emailLabel: '邮箱',
    hoursLabel: '服务时间',
  },
  kami: {
    eyebrow: 'CONSOLE',
    title: '卡密控制台',
    description: '激活新卡密或查看已有卡密',
  },
  notFound: {
    eyebrow: 'ERROR',
    title: '页面未找到',
    description: '抱歉，您访问的页面不存在或已被删除',
    backHome: '返回首页',
    suggestionsTitle: '您可能想查看',
    suggestionsAria: '建议访问的页面',
  },
  product: {
    eyebrow: 'PRODUCT',
    title: '商品详情',
    description: '查看商品信息并下单',
  },
  category: {
    eyebrow: 'CATEGORY',
    title: '分类商品',
    description: '该分类下的全部商品',
  },
  cart: {
    eyebrow: 'CART',
    title: '购物车',
    description: '确认数量与金额后提交订单',
  },
  profile: {
    eyebrow: 'ACCOUNT',
    title: '个人中心',
    description: '查看账号信息并修改个人资料',
    statusLoggedIn: '已登录',
    statusGuest: '游客',
    statusRegisteredDays: '注册 {days} 天',
    guestName: '游客',
    guestHeroName: '未登录',
    identityAria: '账号概览',
    editCta: '编辑资料',
    closeEditor: '关闭',
    goLogin: '去登录',
    servicesAria: '我的服务',
    serviceOrders: '我的订单',
    serviceOrdersDesc: '查看订单状态与售后',
    serviceKami: '我的卡密',
    serviceKamiDesc: '查看已兑换的卡密',
    serviceFavorites: '我的收藏',
    serviceFavoritesDesc: '收藏的商品与工具',
    serviceCoupons: '我的优惠券',
    serviceCouponsDesc: '查看可用券与领券',
    memberAria: '会员权益摘要',
    retry: '重试',
    notMember: '还不是会员',
    memberDaysLeft: '有效期剩余 {days} 天',
    memberUpgradeNote: '开通会员可享消费折扣与积分倍率',
    growth: '成长值',
    growthToNext: '距 {level} 还差 {points}',
    maxLevelNote: '已达最高等级',
    points: '积分',
    coupons: '优惠券',
    couponsEmpty: '暂无可用券 · 去领券',
    memberCenter: '会员中心',
    planCompare: '套餐对比',
    pointsExpiring: '{points} 积分将于 {date} 过期',
    checkinAria: '每日签到',
    checkinTitle: '每日签到',
    checkinAvailable: '今天还没签到，连签 7 天以上每天得 20 积分',
    checkinDone: '今天已签到，明天再来',
    checkinPending: '签到中…',
    checkinNow: '立即签到',
    checkinCalendar: '查看签到日历',
    inviteAria: '邀请有礼',
    inviteTitle: '邀请有礼',
    inviteDesc: '好友通过你的链接注册并完成首单，双方各得积分奖励',
    inviteCta: '去邀请',
    accountAria: '账号信息',
    accountExpand: '更多账号信息',
    accountCollapse: '收起账号信息',
    guestNote: '登录后可绑定邮箱与手机号，订单、卡密、收藏与优惠券也会同步到这里。',
    accountAvatar: '用户头像',
    accountNoNickname: '未设置昵称',
    accountSince: '注册于 {date}',
    securityEntry: '账号与安全',
    contactSupport: '联系客服',
    securityHelp: '改绑与二次验证：',
    lastLoginDaysAgo: '{days} 天前',
    lastLoginToday: '今天',
    emailHint: '用于登录与通知',
    phonePrefix: '+86',
    phonePlaceholder: '11 位手机号',
    phoneHint: '11 位大陆手机号，未绑定时可填写',
    phoneCountryLabel: '国家或地区',
    phoneCountrySearch: '搜索国家或地区、区号',
    phoneCountryEmpty: '没有匹配的国家或地区',
    phoneCountryComingSoon: '即将支持',
    phoneCountryNote: '目前仅支持中国大陆手机号保存',
    phonePrefixChange: '切换国家或地区代码',
    emailRequired: '邮箱不能为空',
    phoneRequired: '手机号不能为空',
    emailInvalid: '邮箱格式不正确',
    phoneInvalid: '手机号格式不正确，应为 11 位大陆手机号',
    fieldSaveFailed: '资料保存失败，请按提示修改后重试',
    avatarAdvanced: '高级：使用外部图片地址',
    avatarExternalLabel: '改用外链',
    avatarFromUploadNote: '当前头像由上传设置，更换请使用上方上传按钮；如需改用外链，在下方填写。',
    uidPlain: '明文',
    uidMasked: '已脱敏',
    uidShow: '显示用户 UID',
    uidHide: '隐藏用户 UID',
    uidCopy: '复制用户 UID',
    uidCopiedAria: '已复制用户 UID',
    uidCopied: '已复制',
    uidCopyShort: '复制',
    editAria: '修改资料',
    saving: '保存中…',
    logsAria: '操作日志',
    logsTitle: '操作日志',
    logsDesc: '按时间倒序记录登录、下单、签到、积分与成长值变动等操作，只保留最近一年。',
    logsEmpty: '这段时间还没有操作记录',
    logsLoadFailed: '日志加载失败，请稍后重试',
    logsRetry: '重新加载',
    logsPreviewNote: '默认只展示最近几条，展开或导出可查看完整记录。',
    logsExpandedNote: '按日期分组，每页 8 条；导出可获取完整记录。',
    logsPagerAria: '日志分页',
    logsPagePrev: '上一页',
    logsPageNext: '下一页',
    logsPageInfo: '第 {page} 页 · 每页 {size} 条',
    logsFiltersLabel: '筛选',
    logsFilterCategory: '类型',
    logsFilterOutcome: '结果',
    logsFilterAll: '全部',
    logsFilterClear: '清除筛选',
    logCatAuth: '账号会话',
    logCatTrade: '交易',
    logCatCard: '卡密',
    logCatTool: '工具',
    logCatCheckin: '签到',
    logCatPoints: '积分',
    logCatMember: '会员',
    logsOutcomeSuccess: '成功',
    logsOutcomeFailure: '失败',
    logsOutcomePending: '待处理',
    logsExpand: '查看全部记录',
    logsCollapse: '收起记录',
    logsExporting: '导出中…',
    logsDownload: '下载日志',
    logsRangeAria: '时间范围',
    logsFootnote: '日志记录「你做了什么、对象是什么、成功与否」，不包含你在输入框里填写的内容，卡密卡号在服务端就已脱敏；游客身份没有账号历史。',
    logRange30: '近一个月',
    logRange180: '近半年',
    logRange365: '近一年',
    unset: '未设置',
    unbound: '未绑定',
    registeredUser: '注册用户',
    guestUser: '游客',
    nicknameRequired: '昵称不能为空',
    nicknameTooShort: '昵称至少 2 个字符',
    nicknameWhitespace: '昵称不能只有空格',
    nicknameSaveFailed: '昵称保存失败，请按提示修改后重试',
    unsavedConfirm: '你有未保存的修改，确定离开吗？',
    accountBannedTitle: '账号已被禁用',
    accountBannedBody: '该账号当前无法下单、兑换或签到。如需申诉，请联系客服处理。',
    accountDeletedTitle: '账号已注销',
    accountDeletedBody: '该账号已注销，无法继续使用。如需恢复或咨询，请联系客服。',
    checkinAlready: '今天已经签过到了',
    checkinSuccess: '签到成功，获得 {awarded} 积分（连签 {streak} 天）',
    checkinFailed: '签到失败，请稍后重试',
    selectedImage: '已选择图片',
    pickedCompressed: '，压缩后 {size}',
    copyFailed: '复制失败，请手动选择文本复制',
    exportFailed: '导出失败，请稍后重试',
    exportStarted: '日志已开始下载',
  },
  favorites: {
    eyebrow: 'SAVED',
    title: '我的收藏',
    description: '收藏的商品与工具',
  },
  orders: {
    eyebrow: 'ORDERS',
    title: '订单管理',
    description: '查看订单状态、取消或确认完成',
  },
  orderDetail: {
    eyebrow: 'ORDER',
    title: '订单详情',
    description: '订单商品明细与状态',
  },
  assets: {
    eyebrow: 'ASSETS',
    title: '我的资产',
    description: '购买的数字商品、卡密与已激活工具；实物商品的订单仍在「订单管理」查看',
  },
  /**
   * 全站搜索（Ctrl / Cmd + K）
   *
   * 顶栏只留一枚放大镜，真正的搜索是覆盖全站的命令面板：
   * 页面 / 商品 / 工具三类结果同屏，键盘可以一路走完。
   */
  searchGlobal: {
    title: '全站搜索',
    placeholder: '搜索商品、工具或页面',
    hint: '输入关键词搜索商品、工具与站内页面。',
    close: '关闭搜索',
    cancel: '取消',
    clearInput: '清空输入',
    recent: '最近搜索',
    clearRecent: '清除',
    empty: '没有找到匹配结果',
    emptyHint: '换个关键词再试一次。',
    pages: '页面',
    products: '商品',
    tools: '工具',
    quick: '快捷入口',
    viewAll: '在搜索结果页查看全部',
    loading: '正在搜索…',
    failed: '搜索失败，请稍后重试',
    retry: '重新搜索',
    navHome: '首页',
    navCategories: '商品分类',
    navHot: '热门推荐',
    navTools: '工具分享',
    navMember: '会员中心',
    navOrders: '我的订单',
    navKami: '我的卡密',
    navFavorites: '我的收藏',
    navCoupons: '我的优惠券',
    navCheckin: '每日签到',
    navProfile: '个人中心',
    navMail: '消息中心',
    arrowHint: '选择',
    enterHint: '打开',
    escHint: '关闭',
  },
}

/** 商品网格 */
const PRODUCT_GRID_RAW = {
  loading: '正在加载商品…',
  empty: '暂无商品可展示',
  errorPrefix: '商品加载失败：',
  /**
   * 失败态的标题 / 说明（4.28.0）。
   *
   * `errorPrefix` 留给「把后端原文接在冒号后面」的旧位置；新面板改用
   * `errorTitle + errorHint`：标题讲人话（不带 500、不带 URL），
   * 原文折进「查看技术信息」。说明也不再说「请检查网络」——那是把
   * 我们的服务问题说成用户的网络问题（design-partner §6.3「不责怪用户」）。
   */
  errorTitle: '商品加载失败',
  errorHint: '我们这边没能连上服务，稍后再试一次。',
  errorDetailLabel: '查看技术信息',
  errorSupport: '联系客服',
  /** 错误态里的文字按钮与它的进行中文案 */
  retry: '重新请求',
  retrying: '正在重新请求…',
  /** 搜索图标按钮的无障碍名（图标型按钮必须有 aria-label） */
  searchLabel: '搜索',
  searchPlaceholder: '搜索商品或工具',
  // 曾有一条 searchEmpty（「没有找到与『x』相关的商品」）：那时首页栅格会按
  // 导航栏的关键词做客户端过滤。搜索改为 `/search` 页的服务端查询后，
  // 首页不再有「按关键词过滤」这种状态，该文案没有使用者，已删除。
  // 搜索无结果的文案在 SEARCH_PAGE.productEmpty / toolEmpty。
  soldOut: '缺货',
  soldOutAria: '已售罄，不可加入购物车',
  viewsLabel: '浏览',
  salesLabel: '销量',
  stockLabel: '库存',
  defaultSeller: '星辰商行',
  addToCart: '加入购物车',
  buyNow: '立即购买',
  /** 点下「立即购买」后到跳转订单页之间，按钮要自己说明在忙 */
  buying: '正在下单…',
  addedToCart: '已加入购物车',
  addedToFavorites: '已收藏',
  removedFromFavorites: '已取消收藏',
  favoriteNeedLogin: '登录后即可收藏商品',
  cartNeedLogin: '请先登录账号后再加入购物车',
  orderNeedLogin: '请先登录账号后再下单',
  detailBack: '返回上一页',
  detailMissing: '商品不存在或已下架',
  detailLoading: '正在加载商品详情…',
  fallbackHot: '去看热门推荐',
  quantity: '数量',
  decreaseQty: '减少数量',
  increaseQty: '增加数量',
  stockLine: '库存 {stock} 件，单笔最多 {max} 件',
  favorite: '收藏 {title}',
  unfavorite: '取消收藏 {title}',
  loginHint: '加入购物车与下单需要登录账号；游客可以先浏览商品。',
  descriptionTitle: '商品详情',
  relatedTitle: '同类商品',
  /**
   * 支付说明的**兜底值**。
   *
   * 3.3.0 起真正的文案由服务端下发：`GET /orderApi/getOrders` 等响应里带
   * `payment_notice`，按「是否配置了支付通道」现算（在线支付 / 线下结算两句）。
   * 这一句只在服务端没给（老接口、请求失败）时兜底，仍然是唯一副本 ——
   * 组件里不许再抄一遍，守卫测试盯着这件事。
   */
  paymentNotice:
    '本平台支付通道尚未接入，下单后请联系客服完成结算；确认收到商品后可标记订单完成。',
}

/**
 * 商品形态文案（`products.goods_type`）
 *
 * 取值由后端迁移 `products_goods_type_check` 固定为 digital / physical /
 * service / account。前端**不做兜底推断**：拿不到合法值就不渲染角标与交付说明，
 * 免得把还没分类的商品猜成「虚拟商品」误导用户下单（见 utils/goodsType.js）。
 */
const GOODS_TYPE_RAW = {
  /** 合法枚举；顺序即展示顺序，判断合法性也只认这份名单 */
  values: ['digital', 'physical', 'service', 'account'],
  /** 商品卡角标用的短标签 */
  labels: {
    digital: '虚拟商品',
    physical: '实物',
    service: '服务',
    account: '账号',
  },
  /** 详情页的交付说明；实物商品的重量/体积由 buildDeliveryNote 追加 */
  delivery: {
    digital: '虚拟商品 · 下单后立即可用，卡密在订单详情查看',
    physical: '实物商品 · 需物流配送',
    service: '服务类商品 · 下单后联系客服安排',
    account: '账号类商品 · 发货后请及时修改密码并绑定自己的信息',
  },
  /** 实物商品的重量补充说明；只在 weight_kg 是正数时使用 */
  weight: (value) => translate('goodsType.weight', `约 ${value} kg`, { value }),
  /** 交付说明里拼接各段的分隔符，与正文里已有的「 · 」保持一致 */
  separator: ' · ',
}

/**
 * 卡密商品（`products.is_card_product`）的政策文案
 *
 * 卡密是即时交付的商品：付款成功的那一刻服务端就发卡并把订单置为已完成
 * （见 server `docs/migrations/2026-11-01-auto-complete-card-orders.sql`），
 * 之后没有任何可撤回的交付物，因此「不可退货退款」必须**在付款前后各说一次**：
 * 付款前是知情同意（避免付完才说不能退），付款后是状态解释
 * （订单为什么直接「已完成」、为什么没有「确认完成」按钮）。
 *
 * 三份文案分开写而不是拼一段：三个位置的语气与长度都不一样。
 */
const CARD_PRODUCT_RAW = {
  /** 商品详情页（购买前）：与交付说明并列显示 */
  noticeBefore: '虚拟卡密商品 · 付款成功后自动发卡并自动完成订单 · 卡密一经发出不支持退货退款',
  /** 订单详情：未付款时预告流程 */
  noticePending: '卡密商品付款成功后会自动发卡并自动完成订单，卡密一经发出不支持退货退款。',
  /** 订单详情：已发卡后的确认文案 */
  noticeAfter: '本单为卡密商品，卡密已自动发放、订单已自动完成，不支持退货退款。',
}

/**
 * 商品档案页文案
 *
 * 4.62.0 起商品详情改用「星图档案」版式：图版 / 读数 / 规格 / 流程 / 订单确认
 * 各有自己的词条。与 PRODUCT_GRID 分开的原因同上：这里改的是详情页叙事，
 * 不是商品卡。
 */
const PRODUCT_ATLAS_RAW = {
  eyebrow: 'PRODUCT ARCHIVE',
  title: '商品档案',
  description: '图版、读数、规格与到手方式，一件商品的全部记录',
  plateLabel: 'PLATE 01',
  vertical: 'STAR ATLAS · SPECIMEN',
  noLabel: 'NO.',
  fileLabel: '档案编号',
  priceLabel: '当前标价',
  originalLabel: '原价',
  saveLabel: '立省 {amount}',
  quantity: '数量',
  decreaseQty: '减少数量',
  increaseQty: '增加数量',
  addToCart: '加入购物车',
  buyNow: '立即购买',
  favorite: '收藏 {title}',
  unfavorite: '取消收藏 {title}',
  addedTitle: '已加入购物车',
  addedHint: '购物车里现有 {count} 件商品',
  goCart: '去购物车结算',
  continueShopping: '继续浏览',
  readouts: {
    stock: '库存',
    sales: '销量',
    views: '浏览',
  },
  stockUnit: '件',
  unitPlaceholder: '—',
  perOrder: '单笔最多 {max} 件',
  deliveryLabel: '交付方式',
  deliveryCard: '虚拟商品 · 自动发卡',
  deliveryPhysical: '实物商品 · 物流配送',
  plateNote: '图版为示意，实物以交付为准。',
  specsEyebrow: 'SPECIFICATIONS',
  specsTitle: '规格摘录',
  specCode: '商品编号',
  specCategory: '品类',
  specType: '形态',
  specStock: '库存',
  specWeight: '重量',
  specDimensions: '尺寸',
  specListed: '上架日期',
  descriptionEyebrow: 'DESCRIPTION',
  descriptionTitle: '档案正文',
  detailTitle: '详细说明',
  detailDescTitle: '商品说明',
  detailSpecTitle: '完整规格',
  flowEyebrow: 'FROM PLATE TO PARCEL',
  flowTitle: '从浏览到收货',
  flowDesc: '四次确认，一条路径；每一步都留在同一页里。',
  flowDone: '已完成',
  flowProgress: '第 {stage} 步，共 {total} 步',
  flow: [
    { title: '浏览档案', desc: '价格、库存、交付方式与规格都在这一页。' },
    { title: '确认购买', desc: '加入购物车，或直接进入订单确认。' },
    { title: '核对订单', desc: '确认数量、联系方式与实付金额。' },
    { title: '支付与交付', desc: '订单创建后进入订单详情：已开通在线支付可直接付款，未开通则按页面提示线下结算。' },
  ],
  checkoutEyebrow: 'ORDER REVIEW',
  checkoutTitle: '订单确认',
  checkoutDesc: '核对数量与金额后创建订单，下一步完成支付。',
  checkoutItem: '商品',
  checkoutQty: '数量',
  checkoutTotal: '应付金额',
  checkoutBase: '商品原价',
  checkoutFee: '支付手续费（{percent}%）',
  checkoutDue: '应付合计',
  checkoutFeeNote:
    '支付手续费按商品应付金额的 {percent}% 四舍五入到分，本单手续费 {fee}，已计入应付合计；收银台显示的就是应付合计。',
  checkoutFeeZero: '本单金额较小，手续费按分取整后为 ¥0.00，支付通道仍按 {percent}% 计费。',
  checkoutTotalFormula: '商品原价 {base} + 手续费 {fee}',
  checkoutTotalFormulaDiscount: '折后 {payable} + 手续费 {fee}',
  checkoutDiscounts: '优惠与抵扣',
  checkoutCoupon: '优惠券',
  checkoutCouponNone: '不使用优惠券',
  checkoutCouponEmpty: '暂无可用优惠券',
  checkoutPoints: '积分抵扣',
  checkoutPointsHint: '100 积分抵 ¥1；本单最多可抵 ¥{amount}（约 {points} 积分）',
  checkoutUseAllPoints: '全部使用',
  checkoutPointsClear: '清除',
  checkoutMemberDiscount: '会员价优惠',
  checkoutCouponDiscount: '优惠券抵扣',
  checkoutPointsDiscount: '积分抵扣',
  checkoutDiscountTotal: '优惠合计',
  checkoutPayable: '折后应付',
  checkoutQuoteLoading: '正在重算金额…',
  checkoutQuoteRetry: '重新试算',
  checkoutQuoteFailed: '优惠试算失败，请重试或取消优惠',
  checkoutNoDiscount: '本单暂无可用优惠',
  checkoutTotalFeeNote: '已含手续费 {fee}',
  checkoutPayCta: '提交订单，去支付',
  checkoutOfflineNote:
    '支付通道暂不可用：提交后订单仍会保留，请刷新或联系客服，未付款不能确认完成。',
  contactLabel: '联系方式（选填）',
  contactPlaceholder: '手机号或邮箱，便于客服联系',
  remarkLabel: '订单备注（选填）',
  remarkPlaceholder: '例如发货时间、账号要求',
  submitOrder: '提交订单',
  submitting: '正在创建订单…',
  cancel: '取消',
  orderFailed: '订单创建失败，请稍后重试',
  loginAction: '去登录',
  untitled: '未命名商品',
  checkoutPayNote:
    '创建订单后进入订单详情，点「立即支付」完成付款；支付成功才交付，未付款不能确认完成。',
  loginHint: '加入购物车、收藏与下单需要登录账号；游客可以先浏览完整档案。',
  trust: [
    { icon: 'check-circle', title: '品质保证', desc: '上架前人工核对' },
    { icon: 'package', title: '快速配送', desc: '按商品形态交付' },
    { icon: 'lock', title: '安全支付', desc: '支付状态以订单为准' },
  ],
  relatedEyebrow: 'SAME CONSTELLATION',
  relatedTitle: '同类商品',
  relatedLink: '查看全部',
  missing: '商品不存在或已下架',
  loading: '正在展开商品档案…',
  back: '返回上一页',
  fallbackHot: '去看热门推荐',
  discountStamp: '-{percent}%',
  emptySpecs: '这件商品暂未提供规格摘录。',
}

/**
 * 交易页文案（购物车 / 订单 / 下单）
 *
 * 与 PRODUCT_GRID 分开：那里是商品卡片的文案，这里是交易流程的文案，
 * 混在一起会让「改下单提示」时在一堆商品文案里找。
 */
const TRADE_RAW = {
  cartEmpty: '购物车是空的',
  cartEmptyHint: '去商品分类看看，把想要的加进来',
  cartUnavailable: '不可下单',
  cartRemove: '移除',
  cartClear: '清空购物车',
  cartClearConfirm: '确定清空购物车？',
  cartTotal: '合计',
  cartSelected: '已选',
  cartCheckout: '提交订单',
  cartLoginFirst: '请先登录账号后再使用购物车',
  cartUnavailableNote: '标为「不可下单」的商品不会计入金额，也不会被提交',
  cartItemsUnit: '{count} 件',
  cartLoginCta: '登录 / 注册',
  cartBrowseFirst: '先去逛逛',
  cartLoading: '正在加载购物车…',
  cartBrowseCategories: '浏览商品分类',
  cartViewHot: '看热门推荐',
  cartSelectAll: '全选',
  cartItemsAria: '购物车条目',
  cartSelectItem: '选择 {name}',
  cartViewItem: '查看 {name}',
  cartRemoveItem: '移除 {name}',
  cartDefaultProduct: '商品',
  cartDelisted: '商品已下架',
  cartPriceChanged: '（现价 {price}）',
  cartDecrease: '减少数量',
  cartIncrease: '增加数量',
  cartSummaryAria: '结算',
  cartSummaryTitle: '结算',
  cartSelectedUnit: '件',
  cartSelectCoupon: '选择优惠券',
  cartNoCoupon: '不使用优惠券',
  cartPointsLabel: '积分抵扣',
  cartUseAll: '全部可用',
  cartPointsHint: '100 积分抵 ¥1 · 本单最多可抵 {max} 积分',
  cartDetailAria: '结算明细',
  cartQuoting: '正在试算…',
  cartSubmitting: '提交中…',
  checkoutRemark: '订单备注',
  checkoutRemarkPlaceholder: '选填，例如希望的发货时间',
  checkoutContact: '联系方式',
  checkoutContactPlaceholder: '选填，手机号或微信号，便于客服联系你',
  checkoutSuccess: '下单成功',
  checkoutViewOrder: '查看订单',
  ordersEmpty: '还没有订单',
  ordersEmptyHint: '下单后可以在这里查看状态',
  ordersCount: '{count} 笔',
  ordersFilterAria: '订单状态',
  ordersSearchLabel: '搜索订单号或商品名',
  ordersLoading: '正在加载订单…',
  ordersBrowseHot: '去看热门推荐',
  ordersAssetsBefore: '数字商品与卡密已汇总到',
  ordersAssetsLink: '我的资产',
  ordersAssetsAfter: '，实物商品的物流信息仍在本页订单里。',
  orderPay: '去支付',
  ordersPaginationAria: '订单分页',
  ordersPrev: '上一页',
  ordersNext: '下一页',
  orderCancel: '取消订单',
  orderCancelConfirm: '取消后库存会退回，确定取消这笔订单吗？',
  orderComplete: '确认完成',
  /** 列表卡片上的取消/确认是就地请求，期间按钮要转圈并改文案，否则用户会连点 */
  orderProcessing: '处理中…',
  orderCompleteConfirm: '确认已收到商品？完成后订单不可取消。',
  orderDetail: '订单详情',
  orderLoading: '正在加载订单…',
  orderMissingHint: '订单可能已被删除，或链接里的订单号有误。可以回到订单列表再找一次。',
  orderCreatedHint: '订单号 {orderNo}，可在「我的订单」查看进度与卡密。',
  orderViewItem: '查看 {title}',
  orderItemCount: '商品件数',
  orderContactTitle: '联系与备注',
  orderPaymentTitle: '在线支付',
  orderTimelineTitle: '状态流转',
  orderTimelineCreated: '下单',
  orderTimelinePaid: '已支付',
  orderTimelineCompleted: '已完成',
  orderTimelineCancelled: '已取消',
  orderTimelineRefunded: '已退款',
  orderRefundBefore: '如需退款，请',
  orderRefundLink: '联系客服',
  orderRefundAfter: '提交售后工单，核对后由人工原路退回（会员权益同步撤销）。',
  orderTotalLabel: '实付',
  ordersBreadcrumb: '我的订单',
  settlementOriginal: '商品原价',
  settlementMember: '会员价优惠',
  settlementCoupon: '优惠券抵扣',
  settlementPoints: '积分抵扣',
  settlementPointsWith: '积分抵扣（{points} 积分）',
  settlementPayable: '应付',
  orderPendingUnpaid: '等待付款：下单后 24 小时内未支付将自动关闭',
  orderPendingOffline: '支付通道暂不可用，未付款不能确认完成；请刷新或联系客服',
  orderPayNow: '立即支付',
  orderPendingPaid: '等待交付，收到商品后点「确认完成」',
  orderPaySuccess: '支付成功，订单已进入待交付状态',
  orderCancelled: '订单已取消',
  orderCancelFailed: '取消失败',
  orderCompleted: '订单已完成',
  orderActionFailed: '操作失败',
  orderBackToList: '返回订单列表',
  orderViewAll: '查看我的订单',
  orderGoShopping: '看看热门商品',
  orderItems: '商品明细',
  orderAmount: '订单金额',
  orderCreatedAt: '下单时间',
  orderPaidAt: '支付时间',
  orderPayDeadline: '支付截止',
  orderNo: '订单号',
  orderCopyNo: '复制订单号',
  orderCopied: '订单号已复制',
  /**
   * 卡密类商品的交付区（3.5.0）。
   *
   * 文案强调「随订单发放、可随时回来查看」：卡密是一次性交付物，
   * 用户最怕的是「关掉页面就再也找不回来」，所以要明确告诉他这里一直都在。
   */
  orderCards: '卡密',
  orderCardsHint: '卡密已随本订单发放，随时可以回到这个页面查看。',
  orderCardCopy: '复制卡密',
  orderCardCopied: '卡密已复制',
  orderCardsPending: '正在发放卡密，稍后刷新本页即可看到。',
  /** 卡号默认脱敏，两个按钮文案是一对：显示明文 / 收起明文 */
  orderCardReveal: '显示完整卡密',
  orderCardHide: '隐藏完整卡密',
  /** 订单退款后卡密会被撤销：卡号仍留作凭证，但明确告知已不可用 */
  orderCardRevoked: '已随退款撤销，不再可用',
  orderFilterAll: '全部',
  orderNotFound: '订单不存在或无权查看',
  ordersLoginFirst: '请先登录账号后再查看订单',
  favoritesEmpty: '还没有收藏',
  favoritesEmptyHint: '在商品详情页或工具页点收藏，就会出现在这里',
  favoritesProductTab: '收藏的商品',
  favoritesToolTab: '收藏的工具',
  favoritesRemoved: '已取消收藏',
  favoritesMissing: '该内容已被删除',
  favoritesLoginFirst: '请先登录账号后再查看收藏',
  favoritesCount: '商品 {products} · 工具 {tools}',
  favoritesTabsAria: '收藏类型',
  favoritesLoading: '正在加载收藏…',
  favoritesRemove: '取消收藏',
  favoritesRemoveMissing: '从收藏中移除',
  favoritesBrowseHot: '去看热门推荐',
  favoritesBrowseTools: '去工具工作台',
  profileSaved: '资料已保存',
  profileBasic: '账号信息',
  profileEdit: '修改资料',
  profileNickname: '昵称',
  profileNicknamePlaceholder: '2 - 32 个字符',
  profileAvatar: '头像',
  /**
   * 上传按钮的可访问名 / 悬停提示。
   *
   * 按钮已收成纯图标（见 Profile.vue），可见文字没有了 —— 因此这个名字是
   * 读屏用户与鼠标用户唯一能知道它做什么的地方。用「上传头像」而不是
   * 「选择图片」：点击后确实先弹文件选择器，但用户预期的动作是「上传」，
   * 而且选完即自动上传、不需要再点第二次。
   */
  profileAvatarUpload: '上传头像',
  profileAvatarUploading: '正在上传头像…',
  profileAvatarProcessing: '正在处理图片…',
  profileAvatarHint: '支持 JPG / PNG / WebP，最大 5 MB。会先在本地压缩到 256px 再上传。',
  profileAvatarUploaded: '头像已更新',
  profileAvatarUrl: '使用外部图片地址（可选）',
  profileAvatarUrlHint: '填写以 https:// 开头的图片地址，保存后生效；留空则保留当前头像。',
  profileAvatarPlaceholder: 'https:// 开头的图片链接',
  profileGender: '性别',
  profileGenderUnset: '未设置',
  profileGenderMale: '男',
  profileGenderFemale: '女',
  profileGenderUnknown: '保密',
  profileBirthday: '生日',
  profileSave: '保存修改',
  profileReset: '重置',
  profileReadonlyNote: '用户名是登录凭据，不能自助修改；邮箱、手机号可以直接修改，暂不做短信验证。',
  profileGuestNote: '当前是游客身份，登录后即可保存个人资料。',
  /** 各字段的展示标签（账号信息只读区用） */
  profileFields: {
    // 用户要求把「用户标识」改称「用户 UID」：值仍是 users.uuid
    uuid: '用户 UID',
    username: '用户名',
    email: '邮箱',
    phone: '手机号',
    userType: '账号类型',
    status: '账号状态',
    createdAt: '注册时间',
    lastLoginAt: '最后登录',
  },
}

/** 商品分类页 / 分类详情页 */
const CATEGORY_PAGE_RAW = {
  notFound: '分类不存在或已停用',
  empty: '该分类下暂无商品',
  /**
   * 本分类为空、展示的是子分类商品时的说明。
   * 必须说清商品来自子分类，否则用户会以为商品挂错了分类。
   */
  emptyFallback: '该分类下暂无直接上架的商品，以下为它各个子分类的商品。',
  subCategories: '子分类',
  backToIndex: '返回分类索引',
  countLabel: (n) => translate('categoryPage.countLabel', `${n} 件商品`, { n }),
  countUnit: '个分类',
}

/**
 * 首屏启动遮罩与路由进度
 *
 * 遮罩只覆盖「身份 + 首次路由就位」这段真正渲染不出来的时间。
 * 商品 / 工具这些**有骨架屏**的数据不算在内 —— 让遮罩等它们
 * 会把「边看边加载」变成「更久的白屏」，那是退步。
 */
const BOOT_RAW = {
  /** 遮罩上的说明文字 */
  text: '正在准备你的工作台…',
  /** 顶部路由进度条的无障碍名 */
  routeLoading: '页面加载中',
  /** 顶栏身份占位骨架的无障碍名（身份解析期间） */
  identityPending: '正在确认登录状态',
}

/**
 * 登录弹窗与身份文案
 *
 * `guest*` 一组是**游客态**的文案。游客是这个应用的默认身份（后端按 IP 自动建档，
 * 好让需要鉴权的只读接口能跑），因此顶栏必须如实地把「你是谁」告诉用户，
 * 而不是把他当成未登录 —— 否则用户既看不到自己的头像，也找不到退出的入口。
 */
const AUTH_RAW = {
  rememberMe: '记住我',
  rememberHint: '勾选后关掉浏览器再打开仍是登录态，有效期 7 天；不勾选则只在本次浏览器会话内有效。',
  forgotPassword: '忘记密码',
  forgotTitle: '找回密码',
  forgotIntro:
    '当前版本尚未接入邮件与短信服务，无法自助重置密码。请通过下面的方式联系客服，核验账号后由人工重置。',
  forgotSteps: [
    '用注册时填写的邮箱或手机号联系客服，说明需要重置密码',
    '提供账号标识（用户名或手机号）以便客服定位账号',
    '客服核验通过后会发放临时密码，登录后请尽快自行修改',
  ],
  contactTitle: '联系客服',
  contactIntro: '以下方式都可以找到我们：',
  agreePrefix: '我同意',
  and: '和',
  login: '登录',
  register: '注册',
  loginLoading: '登录中...',
  submitting: '提交中...',
  closeDialog: '关闭弹窗',
  username: '用户名',
  usernameEnter: '请输入用户名',
  usernamePlaceholder: '请输入用户名/邮箱/手机号',
  email: '邮箱',
  emailPlaceholder: '请输入邮箱地址',
  password: '密码',
  passwordPlaceholder: '请输入密码',
  confirmPassword: '确认密码',
  confirmPlaceholder: '请再次输入密码',
  inviteCode: '邀请码（选填）',
  invitePlaceholder: '好友的邀请码，没有可留空',
  inviteHint: '通过邀请链接打开时会自动填入；好友在你完成第一笔商品订单后获得奖励',
  or: '或者',
  wechatLogin: '微信登录',
  qqLogin: 'QQ登录',
  thirdPartyNote: '第三方登录尚未接入。需要协助请',
  contactSupport: '联系客服',
  userAgreement: '用户协议',
  privacyPolicy: '隐私政策',

  loginCta: '登录 / 注册',
  guestBadge: '游客',
  /** 游客身份的说明。必须与真实能力一致：游客只能浏览公开内容 */
  guestNote: '当前是游客身份，仅能浏览公开内容。登录 / 注册后可下单、管理卡密与收藏。',
  guestSince: '游客身份创建于',
  registeredSince: '注册于',
  guestLogout: '退出游客身份',
  logout: '退出登录',
  /** 退出后落回无身份状态时的提示 */
  loggedOutGuest: '已退出游客身份',
  loggedOut: '已退出登录',
  /** 需要身份才能看的页面（工具 / 共享 Apple ID）在无身份时的引导 */
  needIdentityTitle: '登录后即可查看',
  needIdentityHint: '这部分内容需要身份才能读取。可以直接登录 / 注册，或刷新页面获取一个游客身份。',
}

/** 工具页 */
const TOOL_PAGE_RAW = {
  searchPlaceholder: '搜索工具…',
  usageLabel: '使用方式',
  categoryLabel: '分类',
  filtersAria: '工具筛选',
  totalLabel: '共 {count} 个工具',
  loading: '正在加载工具…',
  errorPrefix: '工具加载失败：',
  empty: '该分类下暂无工具',
  favorites: '已收藏',
  openTool: '打开工具',
  addedFavorite: '已收藏',
  removedFavorite: '已取消收藏',
  missingPath: '该工具暂未配置跳转地址',
  invalidPath: '工具地址无效',
  popupBlocked: '浏览器拦截了新窗口，请允许本站弹出窗口',
  // 受控打开被服务端拒绝时的文案（按错误码一一对应，见 POST /toolApi/openTool）
  accessCardRequired: '该工具需要卡密激活，请先到卡密控制台激活',
  accessCardOrMember: '该工具需要卡密激活或开通会员',
  accessMemberOnly: '该工具仅限会员使用，可先开通会员',
  accessUnavailable: '该工具当前不可用',
  // ── 使用方式两个分类（与「分类」是两根轴：这里说的是要不要卡密）──
  accessCard: '卡密激活',
  accessFree: '免费工具',
  // 卡片上的标注与按钮
  needCardTag: '需卡密激活',
  activatedTag: '已激活',
  needCardHint: '此工具需激活卡密后才能使用',
  activatedHint: '可直接使用',
  activateNow: '立即激活',
  // ── 工具页骨架的辅助信息标题（五个工具页共用同一对标题）──
  usageTitle: '使用说明',
  noticeTitle: '注意事项',
}

/**
 * 视频工具的对外文案
 *
 * 在线解析（抖音 / 快手 / B站 直链）需要服务端代理与平台授权，候选服务是会员制接口，
 * 且文档给的地址实测 404 —— 因此这个工具不做在线下载，改为**本地视频分析**：
 * 读时长、分辨率、体积并按时间点抽一帧导出 PNG，全程不出浏览器。
 * `status` / `body` 是骨架期占位页的文案，页面已不再渲染，保留供旧测试与回滚参照。
 */
const VIDEO_TOOL_RAW = {
  title: '视频信息与抽帧',
  description: '本地读取视频的时长、分辨率与体积，并可导出任意时间点的一帧 PNG。',
  status: '功能开发中',
  body:
    '在线解析第三方平台直链需要服务端代理与平台授权，本工具不做这件事；' +
    '它只在你自己的浏览器里分析本地视频文件，转码、压缩、提取音轨同样不提供。',
  backToTools: '返回工具页',
  myCards: '查看我的卡密',
}

/**
 * 工具页骨架的共享文案
 *
 * 五个工具页的结果区都由 `ToolResultPane` 渲染，四个状态（空/加载/成功/失败）
 * 的兜底文案放在这里 —— 页面只覆盖需要改的那一条，不必各写一份。
 */
const TOOL_RESULT_RAW = {
  loading: '正在处理…',
  emptyTitle: '还没有结果',
  emptyDesc: '在上面填好内容后开始。',
  errorTitle: '处理失败',
  retry: '重试',
  copy: '复制结果',
  copied: '已复制',
  copyFailed: '复制失败，请手动选择文本',
  // 结果区的「指标名」在几个工具页之间是同一套（链接 / 清晰度 / 体积…），
  // 放在这里是为了让「原始体积」这四个字在图片页与视频页不会写成两种说法。
  meta: {
    link: '链接',
    quality: '清晰度',
    format: '输出格式',
    originalSize: '原始体积',
    outputSize: '输出体积',
    saved: '预计减少',
    chars: '字符数',
    lines: '行数',
  },
}

/**
 * 工具页清单（键 = 数据库 `tools.tool_path`）
 *
 * 工具页的标准结构是「页头 → 输入区 → 操作区 → 结果区四态 → 辅助信息」，
 * 这一份常量提供页头与骨架阶段的文案，页面自己只负责接线。
 *
 * **现状**：`/dev/json-formatter` 与 `/image/compressor` 已接真实逻辑（本地解析/压缩），
 * `/video/downloader` 改为**本地视频分析**（读时长、分辨率、体积并抽一帧 PNG），
 * 不做第三方平台在线解析与转码 —— 这两件事需要服务端代理与编码器，页面里已写明。
 * 其余占位条目（清晰度/输出格式等）是骨架期留下的字段，页面已不再读取，
 * 保留是为了不动数据库里的 `tool_path` 契约。
 */
const TOOL_PAGES_BASE = {
  '/video/downloader': {
    eyebrow: '视频工具',
    title: VIDEO_TOOL_RAW.title,
    description: VIDEO_TOOL_RAW.description,
    icon: 'video',
    // 该工具在数据库里 requires_card = true
    requiresCard: true,
    inputTitle: '粘贴分享链接',
    resultTitle: '解析结果',
    linkLabel: '视频分享链接',
    linkPlaceholder: '粘贴抖音 / 快手 / B站 的分享链接…',
    linkHint: '需要是以 http:// 或 https:// 开头的完整链接。',
    qualityLabel: '清晰度',
    qualityOptions: [
      { label: '1080P', value: '1080p' },
      { label: '720P', value: '720p' },
      { label: '480P', value: '480p' },
    ],
    formatLabel: '输出格式',
    formatOptions: [
      { label: 'MP4 视频', value: 'mp4' },
      { label: 'MP3 音频', value: 'mp3' },
    ],
    submit: '解析链接',
    reset: '清空',
    download: '下载视频',
    sample: '填入示例',
    sampleLink: 'https://www.example.com/video/123456',
    emptyTitle: '选择视频后开始分析',
    emptyDesc: '选一个本地视频，读取真实时长、分辨率与体积，并可导出任意时间点的 PNG 帧。',
    invalidLink: '请填入以 http:// 或 https:// 开头的完整链接。',
    resultNote: '骨架阶段的结果为占位数据，解析服务接通后会替换为真实解析结果。',
    asideNotice: VIDEO_TOOL_RAW.body,
    asideItems: [
      '链接必须是可以直接打开的分享链接，短链也可以。',
      '解析完成后会出现下载入口；本工具需要卡密激活。',
      '如果已有卡密但还没激活，先在「卡密管理」里绑定账号。',
    ],
  },
  '/image/compressor': {
    eyebrow: '图片处理',
    title: '图片压缩工具',
    description: '在浏览器本地压缩图片，减小体积后再下载。',
    icon: 'image',
    requiresCard: false,
    inputTitle: '选择图片',
    resultTitle: '压缩结果',
    needFile: '请先选择要压缩的图片。',
    dropTitle: '点击选择图片，或把图片拖到这里',
    dropHint: '支持 JPG / PNG / WebP，单张不超过 5MB。',
    qualityLabel: '压缩档位',
    qualityOptions: [
      { label: '高质量（约 80%）', value: 'high' },
      { label: '均衡（约 60%）', value: 'medium' },
      { label: '高压缩（约 40%）', value: 'low' },
    ],
    formatLabel: '输出格式',
    formatOptions: [
      { label: '保持原格式', value: 'keep' },
      { label: 'JPG', value: 'jpeg' },
      { label: 'PNG', value: 'png' },
    ],
    submit: '开始压缩',
    reset: '移除图片',
    download: '下载压缩结果',
    sample: '换一张',
    emptyTitle: '选择一张图片开始',
    emptyDesc: '图片只在你的浏览器里处理，不会上传到服务器。',
    invalidType: '只支持 JPG / PNG / WebP 格式的图片。',
    invalidSize: '图片不能超过 5MB，请先裁剪或换一张。',
    resultNote: '压缩体积按档位系数估算；真实编码接入后替换为实际字节数。',
    asideNotice: '本页面不会上传图片：读取、压缩预览都在浏览器本地完成。',
    asideItems: [
      '压缩档位越高，体积下降越少、画质损失越小。',
      '转成 PNG 会重新编码，体积可能不降反升。',
      '当前为骨架阶段：压缩结果按档位系数估算，下载按钮尚未开放。',
    ],
  },
  '/dev/json-formatter': {
    eyebrow: '开发工具',
    title: 'JSON 格式化工具',
    description: '在线格式化与校验 JSON 数据，全部在浏览器本地完成。',
    icon: 'monitor',
    requiresCard: false,
    inputTitle: '粘贴 JSON',
    resultTitle: '格式化结果',
    sourceLabel: 'JSON 内容',
    sourcePlaceholder: '在这里粘贴 JSON…',
    sourceHint: '支持对象与数组；解析失败会给出具体报错位置。',
    indentLabel: '缩进',
    indentOptions: [
      { label: '2 空格', value: '2' },
      { label: '4 空格', value: '4' },
      { label: 'Tab', value: 'tab' },
    ],
    minifyLabel: '压缩为单行',
    minifyHint: '开启后忽略缩进设置，输出去掉所有换行。',
    submit: '格式化',
    reset: '清空',
    sample: '填入示例',
    sampleJson: '{"name":"星辰商行","tools":[{"id":1,"name":"JSON 格式化"}],"active":true}',
    emptyTitle: '粘贴 JSON 后格式化',
    emptyDesc: '格式化与校验都在本地执行，内容不会上传。',
    invalidEmpty: '请先填入要格式化的 JSON 内容。',
    resultNote: '格式化在浏览器本地完成：JSON.parse + JSON.stringify，不上传内容。',
    asideNotice: '本页是本期唯一真实可用的工具，其余工具页为骨架。',
    asideItems: [
      '解析失败时会给出 SyntaxError 的原始描述，便于定位。',
      '勾选「压缩为单行」会去掉所有缩进与换行。',
      '格式化结果可以一键复制。',
    ],
  },
  '/other/2fa': {
    eyebrow: '其他工具',
    title: '2FA 密钥验证',
    description: '校验 TOTP 动态口令，或按密钥生成当前验证码。',
    icon: 'shield-alert',
    requiresCard: false,
    submit: '开始验证',
    reset: '重新开始',
    emptyTitle: '填入密钥或验证码',
    emptyDesc: '可以校验一个 6 位动态口令，也可以按密钥算出当前口令。',
    resultNote: '动态口令按 30 秒一个窗口滚动，剩余时间在结果区显示。',
    asideNotice: '验证过程在浏览器本地完成，密钥不会上传。',
    asideItems: [
      '需要 WebCrypto 支持（https 或 localhost）。',
      '口令每 30 秒更新一次，注意剩余时间。',
      '本页沿用既有 TOTP 实现，只统一了页头与结果区版式。',
    ],
  },
  '/other/appleId': {
    eyebrow: '其他工具',
    title: '共享 Apple ID',
    description: '选一个账号，复制后到 App Store 登录。只登 App Store，不要登 iCloud。',
    icon: 'users',
    // 4.33.0 起卡密制：工具中心据此显示「立即激活」，页面内由服务端 403 门禁兜底
    requiresCard: true,
    accessPolicy: 'card',
    submit: '刷新列表',
    reset: '清空筛选',
    emptyTitle: '暂时没有可领取的账号',
    emptyDesc: '账号会不定时补充，稍后再来看看。',
    resultNote: '账号由服务端下发，使用后请及时退出登录。',
    asideNotice: '共享账号仅用于下载已购应用，请勿修改密码或绑定支付方式。',
    asideItems: [
      '列表按来源分组，可切换来源查看。',
      '账号状态可能随时变化，以列表上的标注为准。',
      '登录 App Store 时如遇双重验证，请换一个账号。',
    ],
  },
}

/** 工具页全量清单：先列 3 个原有页，再并入 28 个扩展页 */
const TOOL_PAGES_RAW = { ...TOOL_PAGES_BASE, ...TOOL_PAGES_EXTRA }

/**
 * 搜索结果页
 *
 * 一个关键词**同时**搜商品与工具，两个分区各有自己的加载/错误/空态。
 * `limit` 放在这里而不是页面里，是为了让「每类最多几条」只有一个出处。
 */
const SEARCH_PAGE_RAW = {
  eyebrow: 'SEARCH',
  title: '搜索',
  titleWith: (keyword) =>
    translate('searchPage.titleWith', `「${keyword}」的搜索结果`, { keyword }),
  description: '同时搜索商品与工具。',
  productSection: '商品',
  toolSection: '工具',
  countLabel: (n) => translate('searchPage.countLabel', `${n} 条`, { n }),
  limit: 12,
  // 空关键词不请求，直接引导
  emptyKeywordTitle: '想找什么？',
  emptyKeywordHint: '在上方搜索框输入关键词，商品和工具会一起搜。',
  goHot: '看热门推荐',
  goTools: '逛工具页',
  // 两个分区各自的三态文案
  productErrorPrefix: '商品加载失败：',
  toolErrorPrefix: '工具加载失败：',
  productEmpty: (keyword) =>
    translate('searchPage.productEmpty', `没有找到与「${keyword}」相关的商品`, { keyword }),
  toolEmpty: (keyword) =>
    translate('searchPage.toolEmpty', `没有找到与「${keyword}」相关的工具`, { keyword }),
  toolNeedIdentity: '登录后即可搜索工具。',
  toolLoading: '正在加载工具…',
}

/**
 * 客服中心（`/support`）
 *
 * 页面文案集中在这里，理由与其它页面相同：改一句提示不必碰组件。
 * 三条口径（与 `constants/support.js` 顶部注释一致，写文案时不要越界）：
 *
 * 1. **不承诺时效**：后台没有 SLA，也没有「工单」概念，只说「会尽快回复」；
 * 2. **不承诺邮件**：注册用户的邮件取决于通知偏好，游客只有反馈回执 ——
 *    说「我们会邮件通知你」在偏好关掉时就是假话；
 * 3. **客服入口不是密码找回通道**：平台没有邮件/短信服务，重置密码仍需人工核验。
 */
const SUPPORT_RAW = {
  eyebrow: '支持',
  title: '客服中心',
  desc: '提交问题、查看客服回复。游客也可以提问 —— 填一个能收到信的邮箱就行。',
  tabsAria: '支持中心分区',
  loading: '正在加载',
  paginationAria: '会话分页',
  pageOf: '第 {page} / {total} 页',
  prevPage: '上一页',
  nextPage: '下一页',
  newReply: '有新回复',
  viewThreadItem: '查看',
  tabSubmit: '提交反馈',
  tabThreads: '我的会话',
  categories: {
    order: '订单问题',
    member: '会员问题',
    points: '积分问题',
    coupon: '优惠券问题',
    account: '账号问题',
    other: '其他问题',
  },
  statuses: {
    open: '待客服回复',
    pending: '客服已回复',
    resolved: '已解决',
    closed: '已关闭',
  },
  authors: { user: '我', staff: '客服', system: '系统' },
  sources: { web: '网页', admin: '运营后台', email: '邮件', system: '系统' },
  guestNote:
    '你当前是游客身份：没有账号邮箱，回执与客服回复只会发到你填写的那一个邮箱，请务必记下回执号。',

  categoryLabel: '问题分类',
  subjectLabel: '问题标题',
  subjectPlaceholder: '一句话说明问题，例如「订单 2026… 一直没收到」',
  bodyLabel: '详细描述',
  bodyPlaceholder: '把订单号、卡密、时间点和已经试过的操作写清楚，能省一轮往返',
  emailLabel: '联系邮箱',
  emailPlaceholder: 'name@example.com',
  emailHintRegistered: '已按账号邮箱预填，可以改成别的',
  emailHintMissing: '账号还没有填邮箱，请手动填一个',
  emailHintGuest: '必填 —— 这是游客唯一的收信地址',
  submit: '提交反馈',
  submitting: '正在提交…',
  formNote:
    '同一身份 24 小时内最多提交 5 次。提交后可以继续在会话里追问，不必重复开新会话。',

  /* 语言反馈（4.19.0）：从语言切换抽屉的「反馈语言问题」进来时，
   * 用预设把分类、标题、正文骨架填好，用户只补细节 ——
   * 分类仍只有服务端 CHECK 允许的 order/member/points/coupon/account/other 六种，
   * 所以这里统一落到 other，预设只决定标题与正文本。 */
  languageTopicsLabel: '语言问题类型',
  languageTopicsHint: '选一个，标题和正文会先填好，你只需补充细节。',
  /* 4.20.0：抽屉的反馈链接会带 `?from=<locale>` 过来，
   * 这一行把它写成骨架的首行，客服不必再问「你当时用的哪个语言」。
   * 这里只放前缀：值由页面拼在后面 —— 文案层走 i18n 的 `{}` 插值，
   * 写成 `界面语言：{language}` 会在取词时就被吃掉占位符。 */
  languageLocalePrefix: '界面语言：',
  languagePresets: {
    missing: '没有我的语言',
    wrong: '翻译意思不对',
    layout: '文字显示异常',
  },
  languageSubjects: {
    missing: '希望新增界面语言',
    wrong: '翻译意思不准确',
    layout: '界面文字显示异常',
  },
  languageBodies: {
    missing: '我使用的语言：\n希望增加的界面语言：\n',
    wrong: '出错的位置（页面 / 按钮）：\n原文是：\n更合适的说法：\n',
    layout: '哪里显示异常（页面 / 按钮）：\n具体情况（截断、重叠、乱码）：\n',
  },

  receiptTitle: '已受理，请记下回执号',
  receiptHint: '凭回执号可以在客服中心找回这条会话；登录态丢失时也只能靠它人工查询。',
  receiptMailHint: '回执已经发往你填写的邮箱；注册用户还会在消息中心收到一条通知。',
  copyReceipt: '复制回执号',
  copiedReceipt: '已复制',
  viewThread: '查看这条会话',
  submitAnother: '再提一条',
  copyFailed: '复制失败，请手动选中回执号',

  listTitle: '我的会话',
  refresh: '刷新',
  listEmptyTitle: '还没有提交过反馈',
  listEmptyDesc: '在「提交反馈」里填一条，客服回复会出现在这里。',
  listCount: (total) => translate('support.listCount', `共 ${total} 条会话`, { total }),
  messageCount: (count) => translate('support.messageCount', `${count} 条消息`, { count }),
  backToList: '返回会话列表',
  detailTitle: '消息记录',
  noMessages: '这条会话里还没有消息',
  factsReceiptNo: '回执号',
  factsCategory: '分类',
  factsEmail: '联系邮箱',
  factsCreatedAt: '提交于',
  factsLastMessage: '最后消息',

  replyLabel: '继续追问',
  replyPlaceholder: '补充信息或追问；发送后状态会回到「待客服回复」',
  reply: '发送',
  replying: '正在发送…',
  replySent: '已发送',
  replyNote: '追问不会重复发一封回执，但运营侧的会话列表会把它标成待回复。',
  replyEmpty: '请先写点内容再发送',

  threadNotFoundHint: '回执号抄错一位就会找不到，请对照邮件或截图再试一次。',
}

/** 页脚 */const FOOTER_RAW = {
  about:
    '星辰商行致力于为用户带来精选商品和优质服务。每一件商品都经过严格筛选，确保品质与美学的完美结合。',
  /**
   * 联系方式行
   *
   * 这里原本是四个社交图标（微信/QQ/微博/抖音），但每个都指向 `href="#"` ——
   * 点了什么都不发生。平台并没有这些官方账号，编四个假链接比留死链更糟，
   * 因此换成**真实可用**的电话与邮箱入口（`tel:` / `mailto:` 在手机上可直接唤起）。
   * 联系方式的取值来自 CONTACT，与「忘记密码」弹窗共用一份。
   */
  contacts: [
    { key: 'phone', label: '客服电话', icon: 'phone', href: CONTACT_RAW.telHref },
    { key: 'email', label: '客服邮箱', icon: 'mail', href: CONTACT_RAW.mailtoHref },
  ],
  hoursLabel: '服务时间',
  paymentLabel: '结算方式',
  /** AppIcon 的图标名（此前是 emoji，颜色不随主题变化） */
  paymentIcons: ['credit-card', 'landmark', 'smartphone'],
  copyright: '© 2024 星辰商行. All rights reserved.',
  /** 法务链接指向真实页面（Legal.vue），不再是 `#` */
  legalLinks: [
    { label: '用户协议', to: '/terms' },
    { label: '隐私政策', to: '/privacy' },
  ],
  bottomLinks: [
    { label: '客服中心', to: '/support' },
    { label: '平台规则', to: '/rules' },
    { label: '关于我们', to: '/about' },
    { label: '联系我们', to: '/about#about-contact' },
  ],
}

/**
 * 法务页面
 *
 * 三页共用一个 `Legal.vue`，由路由的 `meta.legalKey` 选出对应条目。
 * 内容刻意对齐**代码实际做的事**（写了哪些字段、用了哪些 localStorage key、
 * 有没有支付通道），而不是抄一份模板条款 —— 与实现对不上的隐私政策比没有更糟。
 */
const LEGAL_RAW = {
  ui: {
    updatedAt: '最后更新：{date}',
    tocAria: '页内目录',
    tocTitle: '目录',
    footnote:
      '本文档描述的是本站当前的实际行为。若你发现文档与实现不符，请通过页脚的联系方式告知我们 —— 那属于缺陷，我们会修正。',
    docs: {
      terms: '用户协议',
      privacy: '隐私政策',
      rules: '平台规则',
    },
  },
  terms: {
    title: '用户协议',
    updatedAt: '2026-10-12',
    sections: [
      {
        heading: '一、服务内容',
        paragraphs: [
          '星辰商行提供数字商品与工具导航服务：前者包含商品浏览、购物车、下单与订单管理；后者包含工具目录、2FA 验证码生成与共享 Apple ID 列表。',
          '平台**尚未接入支付通道**。下单会产生一笔「待处理」订单，买卖双方线下结算后由买家在订单页确认完成。',
        ],
      },
      {
        heading: '二、账号',
        paragraphs: [
          '首次访问会自动创建一个游客身份（不要求你提供任何信息）。游客可以浏览商品与工具、生成 2FA 验证码。',
          '购物车、下单、订单管理与商品收藏需要注册账号。注册需要用户名、邮箱与密码；密码经 bcrypt 哈希后存储，平台不保存明文。',
        ],
      },
      {
        heading: '三、订单与取消',
        paragraphs: [
          '提交订单时，服务端按商品的当前价格重新计算金额，客户端提交的金额不会被采用。',
          '「待处理」的订单可以取消，取消后占用的库存会退回。已确认完成的订单不能取消。',
        ],
      },
      {
        heading: '四、禁止行为',
        paragraphs: [
          '不得利用本服务从事任何违反所在地法律法规的活动，包括但不限于批量注册、恶意刷量、尝试越权访问他人数据。',
          '共享 Apple ID 类内容来自第三方数据源，仅供学习与测试使用，请勿用于商业用途。',
        ],
      },
      {
        heading: '五、会员与积分',
        paragraphs: [
          '会员是**有效期内的增值服务**：按等级提供消费折扣、积分倍率与相应权益，具体以「会员中心」展示的当前等级为准。等级由累计成长值决定，成长值达到门槛即升级。',
          '平台支持在线支付，可用方式以结算页实际展示的为准。未开通在线支付的场景仍按下单后联系客服完成结算的流程处理，客服确认后会员生效。退款请通过客服申请：审核通过后原路退回，**退款成功的会员单会同时撤销该笔开通的会员权益**，已发放且在有效期内的券包不追回。',
          '再次购买同档或更高档位的套餐时，时长**叠加**到原到期时间上，不覆盖剩余天数。',
          '积分与优惠券是平台内的虚拟权益，**不可提现、不可转让**。100 积分可折抵 ¥1；积分与优惠券都有有效期，过期即失效，请留意「会员中心」的到期提醒。',
        ],
      },
      {
        heading: '六、免责',
        paragraphs: [
          '第三方数据源（Apple ID 列表）由外部提供，平台不保证其可用性与时效性。',
          '因不可抗力、上游服务故障或你的设备/网络问题造成的损失，平台不承担责任。',
        ],
      },
    ],
  },

  privacy: {
    title: '隐私政策',
    updatedAt: '2026-10-05',
    sections: [
      {
        heading: '一、我们收集什么',
        paragraphs: [
          '**账号信息**：注册时填写的用户名、邮箱，以及系统随机生成的昵称、头像、性别与生日。密码只以 bcrypt 哈希形式保存。',
          '**身份标识**：每位用户（含游客）都有一个随机 UUID，服务端用它识别请求方；登录令牌里只带这个 UUID，不带邮箱或手机号。',
          '**网络信息**：请求 IP 与 User-Agent。游客身份按 IP 复用（同一出口会共用同一个游客账号），登录时会更新最后登录时间。',
          '**你主动提供的内容**：修改个人资料时填写的昵称、头像链接、性别、生日；下单时可选填写的联系方式与备注。',
          '**行为数据**：登录失败次数与来源（用于防暴力破解，15 分钟后过期），商品浏览量、销量与库存。',
        ],
      },
      {
        heading: '二、存在你设备上的数据',
        paragraphs: [
          '平台不使用第三方追踪脚本或广告 Cookie。以下几项数据保存在浏览器的本地存储（localStorage / sessionStorage）中，清除浏览器数据即会消失：',
        ],
        list: [
          '`ACCESS_TOKEN`：访问令牌（有效期 3 分钟）',
          '`REFRESH_TOKEN`：刷新令牌（7 天）。**默认只存在 sessionStorage**，关掉浏览器即失效；登录时勾选「记住我」才会同时写入 localStorage，使登录态跨浏览器重启保留',
          '`SSTC_REMEMBER_ME`：上次是否勾选了「记住我」（只影响复选框默认值）',
          '`SSTC_LAST_IDENTIFIER`：上次成功登录用的账号（用户名 / 邮箱 / 手机号）与密码**无关**，仅在勾选「记住我」时保存，用于下次打开登录框时带出账号',
          '`SSTC_THEME_PREF`：你选择的界面风格与单项微调',
          '`SSTC_TOOL_FAVORITES`：**游客**身份下的工具收藏（登录后收藏会上传到服务端）',
        ],
      },
      {
        heading: '三、我们如何使用',
        paragraphs: [
          '数据仅用于提供上述服务本身：识别你的身份、显示你的购物车与订单、防止账号被盗用、排查故障。',
          '我们不向第三方出售或共享你的个人信息。第三方 Apple ID 数据源是**读取**方向的数据（平台去拉取列表），不涉及把你的数据发出去。',
        ],
      },
      {
        heading: '四、日志',
        paragraphs: [
          '服务端日志经过脱敏：字段名命中禁止清单（密码、令牌、卡密号、邮箱、手机号等）的值不会写入日志，未声明的字段只记录摘要。',
        ],
      },
      {
        heading: '五、你的权利',
        paragraphs: [
          '你可以在「个人中心」查看并修改昵称、头像、性别与生日。',
          '如需删除账号或导出数据，请通过页脚的联系方式与我们联系。',
        ],
      },
    ],
  },

  rules: {
    title: '平台规则',
    updatedAt: '2026-10-12',
    sections: [
      {
        heading: '一、交易规则',
        paragraphs: [
          '商品价格、库存与上下架状态以服务端数据为准。下单时若库存不足或商品已下架，订单会被拒绝并说明原因。',
          '购物车中的商品若在结算前下架或库存不足，会在购物车中被标记为「不可下单」，且不计入合计金额。',
        ],
      },
      {
        heading: '二、卡密规则',
        paragraphs: [
          '卡密一经激活即与本账号绑定，不可转移。请在激活前确认卡密对应的工具。',
          '卡密有有效期，过期后无法激活。若卡密显示已被使用但你并未使用过，请联系客服核查使用记录。',
        ],
      },
      {
        heading: '三、工具与共享账号',
        paragraphs: [
          '工具目录中的外部链接指向第三方站点，其内容与可用性由第三方负责。',
          '共享 Apple ID 请勿修改密码或绑定自己的手机号 —— 那会让其他人无法使用。',
        ],
      },
      {
        heading: '四、诚信与违规处理',
        paragraphs: [
          '平台对批量注册、恶意刷量、尝试越权访问他人数据等行为保留封禁账号的权利。账号状态被置为禁用后，已签发的令牌会立即失效。',
          '若你认为处理有误，可通过页脚联系方式申诉。',
        ],
      },
      {
        heading: '五、会员与积分规则',
        paragraphs: [
          '会员折扣与积分倍率按你**下单当时**的等级计算，金额与积分一律由服务端按当前价重算，客户端提交的金额不会被采用。',
          '**积分**：下单、每日签到、任务奖励与开通会员赠送都会产生积分流水；100 积分折抵 ¥1。正数积分带有效期，过期按**先后顺序**核销（先得到的先用完），过期部分不再可用。',
          '**优惠券**：来自会员券包、领券中心、积分兑换或人工发放；有使用门槛与有效期，过期作废，一笔订单只能使用一张。',
          '积分与优惠券不可提现、不可转让。通过刷单、批量注册、恶意刷量等方式获取的积分与优惠券，平台有权扣回并视情节处理账号。',
        ],
      },
    ],
  },
}

/**
 * 明暗切换（EC theme-switch）
 *
 * EC 的主题只有三档，控件是一个 segmented 组：浅色 / 深色 / 跟随系统。
 * 顺序即按钮顺序 —— 从「最亮」到「最暗」再到「交给系统」，符合直觉。
 *
 * 图标名对应 `utils/iconSet.js`；颜色由 currentColor 决定，因此跟随令牌。
 */
const THEME_SWITCH_RAW = {
  label: '明暗模式',
  modes: [
    { mode: 'light', label: '浅色', icon: 'sun' },
    { mode: 'dark', label: '深色', icon: 'moon' },
    { mode: 'auto', label: '跟随系统', icon: 'monitor' },
  ],
}


// ── 对外导出的「本地化视图」────────────────────────────────────────────
// 原常量保留为 *_RAW，导出层按当前 locale 惰性取值；模板无需知道 i18n 存在。
export const SITE = localizeNamespace('site', SITE_RAW)
export const NAV_MENU = localizeNamespace('nav', NAV_MENU_RAW)
export const CONTACT = localizeNamespace('contact', CONTACT_RAW)
export const HERO = localizeNamespace('hero', HERO_RAW)
export const SECTIONS = localizeNamespace('sections', SECTIONS_RAW)
export const PAGES = localizeNamespace('pages', PAGES_RAW)
export const PRODUCT_GRID = localizeNamespace('productGrid', PRODUCT_GRID_RAW)
export const GOODS_TYPE = localizeNamespace('goodsType', GOODS_TYPE_RAW)
export const CARD_PRODUCT = localizeNamespace('cardProduct', CARD_PRODUCT_RAW)
export const PRODUCT_ATLAS = localizeNamespace('productAtlas', PRODUCT_ATLAS_RAW)
export const TRADE = localizeNamespace('trade', TRADE_RAW)
export const CATEGORY_PAGE = localizeNamespace('categoryPage', CATEGORY_PAGE_RAW)
export const BOOT = localizeNamespace('boot', BOOT_RAW)
export const AUTH = localizeNamespace('auth', AUTH_RAW)
export const TOOL_PAGE = localizeNamespace('toolPage', TOOL_PAGE_RAW)
export const VIDEO_TOOL = localizeNamespace('videoTool', VIDEO_TOOL_RAW)
export const TOOL_RESULT = localizeNamespace('toolResult', TOOL_RESULT_RAW)
export const TOOL_PAGES = localizeNamespace('toolPages', TOOL_PAGES_RAW)
export const SEARCH_PAGE = localizeNamespace('searchPage', SEARCH_PAGE_RAW)
export const SUPPORT = localizeNamespace('support', SUPPORT_RAW)
export const FOOTER = localizeNamespace('footer', FOOTER_RAW)
export const LEGAL = localizeNamespace('legal', LEGAL_RAW)
export const THEME_SWITCH = localizeNamespace('themeSwitch', THEME_SWITCH_RAW)
