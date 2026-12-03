/**
 * 线性单色图标集
 *
 * 为什么自绘而不用图标库：项目没有引入任何图标依赖，ant-design-vue 自带的是
 * 组件库图标（风格与本站的线性描边不一致，且会多出一个运行时依赖）。
 * 这里只存 SVG 的几何数据，渲染交给 components/AppIcon.vue。
 *
 * 约定：
 *   - 一律 24×24 viewBox、`fill: none`、`stroke: currentColor`
 *   - **不写任何颜色**：颜色由 currentColor 决定，因此天然跟随主题的
 *     --text-secondary / --accent 等令牌变化（这是「颜色随主题变化」的实现方式）
 *   - **只用圆头圆角的线性描边**：AppIcon 里 stroke-linecap / linejoin 都是 round，
 *     折角与外端都是圆的，不出现尖角
 *   - 只用最基本的 path / circle / rect，保持风格统一
 *
 * 几何数据取自通用线性图标（Feather 风格）的公开形状。
 */
import { lookup } from './safeLookup.js'

/**
 * 线宽：24 网格上的值。
 *
 * 取 2.5 而不是 Feather 默认的 2 —— 本站的图标大多落在 16–20px
 * （--ec-button-icon-size 18px、--icon-btn-icon-size 18px），缩到这个尺寸后
 * 2 会显得纤细发虚；2.5 缩下来约 1.7–2px，与项目里 1px 的描边体系同量级。
 *
 * 「圆滑」由 AppIcon 的 stroke-linecap / stroke-linejoin 都用 round 保证，
 * 不在这里体现。 */
export const ICON_STROKE_WIDTH = 2.5

/**
 * name → { paths?: string[], circles?: [cx, cy, r][] }
 * `paths` 是 SVG 的 d 属性；需要圆形的图标（放大镜、时钟等）用 circles。
 */
export const ICONS = {
    // ── 功能 ──────────────────────────────────────────────
    home: {
        paths: ['M3 10.5 12 3l9 7.5', 'M5 9.5V21h14V9.5', 'M9.5 21v-6.5h5V21'],
    },
    search: {
        circles: [[11, 11, 8]],
        paths: ['m21 21-4.35-4.35'],
    },
    'shopping-cart': {
        circles: [
            [9, 21, 1],
            [20, 21, 1],
        ],
        paths: ['M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6'],
    },
    'shopping-bag': {
        paths: ['M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z', 'M3 6h18', 'M16 10a4 4 0 0 1-8 0'],
    },
    // ── 商品分类（服装服饰 / 家居生活）───────────────────────
    // 这两枚是给「分类」用的：数据库里衣服与家居共用同一个 💬，
    // 光靠 emoji 映射永远分不开，只能按语义各给一枚专属图标。
    shirt: {
        paths: ['M9 3 4 5.2 3 9.2l3.2 1.4.8-1V21h10V9.6l.8 1L21 9.2l-1-4L15 3', 'M9 3a3 3 0 0 0 6 0'],
    },
    sofa: {
        paths: [
            'M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3',
            'M2 13a2 2 0 0 1 4 0v3h12v-3a2 2 0 0 1 4 0v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z',
            'M6 19v2',
            'M18 19v2',
        ],
    },
    user: {
        circles: [[12, 7, 4]],
        paths: ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'],
    },
    palette: {
        // 调色盘：一个圆盘 + 四个色格。没有用真彩填充，仍是线性描边
        circles: [
            [12, 12, 10],
            [8.5, 9.5, 1.2],
            [12, 7.5, 1.2],
            [15.5, 9.5, 1.2],
            [7.5, 13.5, 1.2],
        ],
    },
    heart: {
        paths: [
            'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
        ],
    },
    package: {
        paths: [
            'm7.5 4.27 9 5.15',
            'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z',
            'm3.3 7 8.7 5 8.7-5',
            'M12 22V12',
        ],
    },
    clipboard: {
        paths: [
            'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2',
            'M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z',
        ],
    },
    key: {
        paths: [
            'm21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3',
        ],
    },
    'book-open': {
        paths: ['M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z', 'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'],
    },
    'alert-triangle': {
        paths: ['m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z', 'M12 9v4', 'M12 17h.01'],
    },
    phone: {
        paths: [
            'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z',
        ],
    },
    mail: {
        paths: ['m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'],
        rects: [[2, 4, 20, 16, 2]],
    },
    clock: {
        circles: [[12, 12, 10]],
        paths: ['M12 6v6l4 2'],
    },
    'map-pin': {
        circles: [[12, 10, 3]],
        paths: ['M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z'],
    },
    'refresh-cw': {
        paths: [
            'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8',
            'M21 3v5h-5',
            'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16',
            'M8 16H3v5',
        ],
    },
    zap: {
        paths: ['M13 2 3 14h9l-1 8 10-12h-9l1-8z'],
    },
    wrench: {
        paths: [
            'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
        ],
    },
    star: {
        paths: ['m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'],
    },
    /*
     * 皇冠：会员入口的图标。
     *
     * 两条路径 —— 冠带（一条横线）与冠体（两个谷 + 中央高峰的五尖轮廓）。
     * 不在尖上点宝珠：站点图标实际落在 16–20px，直径 2 的小圆在那里会糊成
     * 一个墨点，反而看不出是皇冠。冠带与冠体两端都收在 x=4 / x=20，圆头描边
     * 会把两条线接成一顶完整的冠（这正是线端/折角都用 round 的收益）。
     */
    crown: {
        paths: ['M4 19h16', 'M4 19 3 8 8.5 12.5 12 5 15.5 12.5 21 8 20 19'],
    },
    eye: {
        circles: [[12, 12, 3]],
        paths: ['M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z'],
    },
    'eye-off': {
        paths: [
            'M9.88 9.88a3 3 0 1 0 4.24 4.24',
            'M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68',
            'M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61',
            'm2 2 20 20',
        ],
    },
    // ── 工具页专用图标（2026-10-18 扩展工具页补齐，几何取自 Feather 公开形状）──
    calculator: {
        rects: [[4, 2, 16, 20, 2]],
        paths: ['M8 6h8', 'M16 10h.01', 'M12 10h.01', 'M8 10h.01', 'M16 14h.01', 'M12 14h.01', 'M8 14h.01', 'M12 18h.01', 'M8 18h.01'],
    },
    code: {
        paths: ['m16 18 6-6-6-6', 'm8 6-6 6 6 6'],
    },
    lock: {
        rects: [[3, 11, 18, 11, 2]],
        paths: ['M7 11V7a5 5 0 0 1 10 0v4'],
    },
    shuffle: {
        paths: ['M16 3h5v5', 'M4 20 21 3', 'M21 16v5h-5', 'm15 15 6 6', 'M4 4l5 5'],
    },
    cpu: {
        rects: [
            [4, 4, 16, 16, 2],
            [9, 9, 6, 6, 1],
        ],
        paths: ['M9 1v3', 'M15 1v3', 'M9 20v3', 'M15 20v3', 'M20 9h3', 'M20 14h3', 'M1 9h3', 'M1 14h3'],
    },
    'arrow-left-right': {
        paths: ['M8 3 4 7l4 4', 'M4 7h16', 'm16 21 4-4-4-4', 'M20 17H4'],
    },
    gamepad: {
        rects: [[2, 6, 20, 12, 4]],
        circles: [
            [16, 11, 1],
            [18, 13, 1],
        ],
        paths: ['M6 12h4', 'M8 10v4'],
    },
    fingerprint: {
        paths: [
            'M12 11a1 1 0 0 1 1 1v3',
            'M12 5a7 7 0 0 1 7 7v2',
            'M5 12v-1a7 7 0 0 1 3-5.7',
            'M9 13v3',
            'M12 17v2',
            'M15 13v2',
            'M3 15.5a3 3 0 0 1 2-2.8',
        ],
    },
    highlighter: {
        paths: ['m9 11-6 6v3h9l3-3', 'm22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4z'],
    },
    film: {
        rects: [[2, 2, 20, 20, 2]],
        paths: ['M7 2v20', 'M17 2v20', 'M2 12h20', 'M2 7h5', 'M2 17h5', 'M17 7h5', 'M17 17h5'],
    },
    database: {
        paths: [
            'M21 5c0 1.66-4.03 3-9 3S3 6.66 3 5s4.03-3 9-3 9 1.34 9 3z',
            'M21 12c0 1.66-4.03 3-9 3s-9-1.34-9-3',
            'M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5',
        ],
    },
    globe: {
        circles: [[12, 12, 10]],
        paths: ['M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'],
    },
    hash: {
        paths: ['M4 9h16', 'M4 15h16', 'M10 3 8 21', 'M16 3l-2 18'],
    },
    files: {
        paths: [
            'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6z',
            'M14 2v4h4',
            'M18 6h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4',
        ],
    },
    upload: {
        paths: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm17 8-5-5-5 5', 'M12 3v12'],
    },
    'file-text': {
        paths: [
            'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z',
            'M14 2v6h6',
            'M16 13H8',
            'M16 17H8',
            'M10 9H8',
        ],
    },
    qrcode: {
        rects: [
            [3, 3, 7, 7, 0],
            [14, 3, 7, 7, 0],
            [3, 14, 7, 7, 0],
        ],
        paths: ['M14 14h3v3', 'M21 14v7h-7'],
    },
    square: {
        rects: [[3, 3, 18, 18, 2]],
    },
    share: {
        circles: [
            [18, 5, 3],
            [6, 12, 3],
            [18, 19, 3],
        ],
        paths: ['m8.59 13.51 6.83 3.98', 'm15.41 6.51-6.82 3.98'],
    },
    link: {
        paths: [
            'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71',
            'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
        ],
    },
    table: {
        rects: [[3, 3, 18, 18, 2]],
        paths: ['M3 9h18', 'M3 15h18', 'M9 3v18', 'M15 3v18'],
    },
    presentation: {
        paths: [
            'M2 3h20',
            'M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3',
            'm7 21 5-5 5 5',
        ],
    },
    scale: {
        paths: ['M12 3v18', 'M3 8h18', 'M6 8l-3 6a3 3 0 0 0 6 0z', 'M18 8l-3 6a3 3 0 0 0 6 0z'],
    },
    'layout-grid': {
        rects: [
            [3, 3, 7, 7, 1],
            [14, 3, 7, 7, 1],
            [14, 14, 7, 7, 1],
            [3, 14, 7, 7, 1],
        ],
    },
    // ── 后端数据里的图标（sstc.tools.icon / 分类 icon_url 存的是 emoji）──
    video: {
        rects: [[2, 6, 14, 12, 2]],
        paths: ['m22 8-6 4 6 4V8Z'],
    },
    file: {
        paths: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6'],
    },
    // ── 由界面 emoji 改造而来（2026-10-05「emoji → 线性图标」那次）──
    gift: {
        paths: ['M20 12v10H4V12', 'M2 7h20v5H2z', 'M12 22V7', 'M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z', 'M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z'],
    },
    'credit-card': {
        rects: [[2, 5, 20, 14, 2]],
        paths: ['M2 10h20'],
    },
    /** 银行：柱廊立面 */
    landmark: {
        paths: ['M3 22h18', 'M6 18v-7', 'M10 18v-7', 'M14 18v-7', 'M18 18v-7', 'm12 2 9 5H3z'],
    },
    smartphone: {
        rects: [[6, 2, 12, 20, 2]],
        paths: ['M12 18h.01'],
    },
    flame: {
        paths: [
            'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z',
        ],
    },
    /** 票券：卡密（一张带缺口的凭据） */
    ticket: {
        paths: [
            'M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z',
            'M13 5v14',
        ],
    },
    image: {
        rects: [[3, 3, 18, 18, 2]],
        circles: [[9, 9, 2]],
        paths: ['m21 15-4.35-4.35a2 2 0 0 0-2.83 0L4 20'],
    },
    monitor: {
        rects: [[2, 3, 20, 14, 2]],
        paths: ['M8 21h8', 'M12 17v4'],
    },
    /**
     * 太阳 / 月亮：EC theme-switch 的两档图标。
     * 几何与 ec-design-system/js/icons.js 的 i-sun / i-moon 一致 ——
     * 两处图形相同，用户在设计系统文档站与本站看到的是同一套形状。
     */
    sun: {
        circles: [[12, 12, 4]],
        paths: [
            'M12 2v2',
            'M12 20v2',
            'M2 12h2',
            'M20 12h2',
            'M4.9 4.9l1.4 1.4',
            'M17.7 17.7l1.4 1.4',
            'M19.1 4.9l-1.4 1.4',
            'M6.3 17.7l-1.4 1.4',
        ],
    },
    moon: {
        paths: ['M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z'],
    },
    music: {
        paths: ['M9 18V5l12-2v13'],
        circles: [
            [6, 18, 3],
            [18, 16, 3],
        ],
    },
    keyboard: {
        rects: [[2, 6, 20, 12, 2]],
        paths: ['M6 10h.01', 'M10 10h.01', 'M14 10h.01', 'M18 10h.01', 'M8 14h8'],
    },
    'check-circle': {
        circles: [[12, 12, 10]],
        paths: ['m9 12 2 2 4-4'],
    },
    /**
     * 日历：3.0.0 顶栏「签到日历」入口与签到页月历头部共用。
     * 画法是 Feather「calendar」的骨架 —— 两个装订环 + 表头线 + 外框，
     * 外框用一条闭合 path 而不是 rect，这样圆角与描边接缝都跟其余图标一致。
     */
    calendar: {
        paths: [
            'M8 2v4',
            'M16 2v4',
            'M3 10h18',
            'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
        ],
    },
    /** 禁止：圈 + 斜杠（用于错误提示） */
    ban: {
        circles: [[12, 12, 10]],
        paths: ['m4.9 4.9 14.2 14.2'],
    },
    info: {
        circles: [[12, 12, 10]],
        paths: ['M12 16v-4', 'M12 8h.01'],
    },
    /** 关闭：两笔交叉线。设计系统的 `.ec-icon-btn` 需要图标而不是 ✕ 字形，
     *  否则字号一变就会与按钮尺寸脱钩 */
    x: {
        paths: ['M18 6 6 18', 'm6 6 12 12'],
    },
    'chevron-right': {
        paths: ['m9 18 6-6-6-6'],
    },
    /** 左折角：分页「上一页」（与 chevron-right 镜像） */
    'chevron-left': {
        paths: ['m15 18-6-6 6-6'],
    },
    /** 下折角：下拉触发器（与 chevron-right 转 90°） */
    'chevron-down': {
        paths: ['m6 9 6 6 6-6'],
    },
    /** 闪光：装饰性强调（不画五角星，与 star 区分） */
    sparkles: {
        paths: [
            'm12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z',
            'M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z',
        ],
    },
    'arrow-up': {
        paths: ['M12 19V5', 'm5 12 7-7 7 7'],
    },
    /** 对话气泡：社媒/客服类分类（库里 icon_url 实际存的就是 💬） */
    'message-circle': {
        paths: ['M7.9 20A9 9 0 1 0 4 16.1L2 22z'],
    },
    /** 价签：会员「专属折扣」权益。动态绑定用（:name），门禁查不到字面量 */
    tag: {
        paths: ['M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z'],
        circles: [[7, 7, 1]],
    },
    /** 耳机：会员「专属客服」权益 */
    headset: {
        paths: [
            'M3 18v-6a9 9 0 0 1 18 0v6',
            'M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z',
            'M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z',
        ],
    },
    /** 人群：多人共用的数据源（共享 Apple ID） */
    users: {
        paths: [
            'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
            'M22 21v-2a4 4 0 0 0-3-3.87',
            'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
            'M17 3.13a4 4 0 0 1 0 7.75',
        ],
    },
    /** 盾牌告警：高风险提示（比 alert-triangle 更「防风险」的语义） */
    'shield-alert': {
        paths: [
            'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
            'M12 8v4',
            'M12 16h.01',
        ],
    },
    /** 登入：游客面板里的「登录 / 注册」条目 */
    'log-in': {
        paths: ['M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4', 'm10 17 5-5-5-5', 'M15 12H3'],
    },
    /** 登出：用户面板底部的「退出登录 / 退出游客身份」条目 */
    'log-out': {
        paths: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'm16 17 5-5-5-5', 'M21 12H9'],
    },
}

/**
 * emoji → 图标名。
 *
 * 后端 `sstc.tools.icon` 与分类的 `icon_url` 存的是 emoji（🎬 / 📝 / 📦 …），
 * 那是**数据**不是代码，改起来要动数据库与后台录入习惯。因此在渲染端做一层
 * 映射：数据不动，界面统一成线性单色图标。
 *
 * 映射不到时调用方应回退成「原样显示这个 emoji」—— 数据里随时可能冒出新的
 * emoji（运营自己录一个 🚀），不能因为不在表里就渲染成空白。
 */
export const EMOJI_TO_ICON = {
    // 工具与商品
    '🎬': 'video',
    // 「工具卡密」分类用的票券图标：map 里没有就会回落成彩色 emoji，破坏线性单色体系
    '🎫': 'ticket',
    '📺': 'video',
    '🎥': 'video',
    '📝': 'file',
    '📄': 'file',
    '📦': 'package',
    '🛠️': 'wrench',
    '🔧': 'wrench',
    '🧰': 'wrench',
    '📖': 'book-open',
    '📋': 'clipboard',
    // 状态与提示
    '⭐': 'star',
    '🌟': 'star',
    '✨': 'sparkles',
    '✦': 'sparkles',
    '⚡': 'zap',
    '🔥': 'flame',
    '✅': 'check-circle',
    '☑️': 'check-circle',
    '✔️': 'check-circle',
    '⛔': 'ban',
    '❌': 'ban',
    '🚫': 'ban',
    'ℹ️': 'info',
    '⚠️': 'alert-triangle',
    '⚠': 'alert-triangle',
    '🔄': 'refresh-cw',
    '▶': 'chevron-right',
    '▶️': 'chevron-right',
    '↑': 'arrow-up',
    // 账号与安全
    '🔑': 'key',
    '🔐': 'key',
    '🔒': 'key',
    '❤️': 'heart',
    '🤍': 'heart',
    '👤': 'user',
    '👥': 'users',
    '👁️': 'eye',
    '🙈': 'eye-off',
    '🎴': 'ticket',
    // 交易
    '🛒': 'shopping-cart',
    '🛍️': 'shopping-bag',
    '💳': 'credit-card',
    '🏦': 'landmark',
    '🎁': 'gift',
    // 分类与媒体
    '🔍': 'search',
    '🎨': 'palette',
    '🖼️': 'image',
    '💻': 'monitor',
    '🖥️': 'monitor',
    '⌨️': 'keyboard',
    '🎵': 'music',
    '🎶': 'music',
    // 联系方式
    '📞': 'phone',
    '✉️': 'mail',
    '📧': 'mail',
    '📨': 'mail',
    '📩': 'mail',
    '🕐': 'clock',
    '📍': 'map-pin',
    '📌': 'map-pin',
    '📱': 'smartphone',
    // 社媒与对话（分类 icon_url 里实际出现过 💬）
    '💬': 'message-circle',
    '🗨️': 'message-circle',
    '💭': 'message-circle',
    '📢': 'message-circle',
    // 扩展工具（2026-10-18 批量上架）：一页一个语义，尽量选不重复的 emoji，
    // 免得同一个图标在工具列表里出现两次、用户分不清是两个工具还是一个。
    '📃': 'file-text',
    '🔀': 'arrow-left-right',
    '🔢': 'hash',
    '🎯': 'search',
    '🧬': 'code',
    '🖍️': 'highlighter',
    '🎞️': 'image',
    '🎧': 'film',
    '📕': 'file',
    '🔁': 'files',
    '📊': 'table',
    '📽️': 'presentation',
    '🌈': 'palette',
    '🔷': 'square',
    '🧱': 'layout-grid',
    '📐': 'scale',
    '⏱️': 'clock',
    '🧮': 'calculator',
    '🛡️': 'shield-alert',
    '🧾': 'fingerprint',
    '🪪': 'key',
    '⏰': 'clock',
    '🧹': 'shuffle',
    '🗄️': 'database',
    '🧪': 'sparkles',
    '🪄': 'zap',
    '🌐': 'globe',
    '🔳': 'qrcode',
    '📤': 'share',
    '🌙': 'clock',
    '🎲': 'gamepad',
}

/**
 * 查一个 emoji 对应的图标名；查不到返回空串。
 *
 * ⚠ **必须走 `lookup` 而不是 `EMOJI_TO_ICON[x]`。**
 * 键来自**外部数据**（数据库里的 `tools.icon` / `categories.icon_url`），
 * 而普通对象的 `obj[key]` 会沿原型链查找 —— `EMOJI_TO_ICON['toString']`
 * 会取到 `Object.prototype.toString` 那个**函数**并原样返回，
 * 随后 AppIcon 找不到该名字，渲染成空 svg（不报错，只是图标没了）。
 * 同一个根因在本仓库已经出现过一次，见 utils/safeLookup.js 的说明。
 */
export function emojiToIconName(emoji) {
    if (typeof emoji !== 'string') return ''
    return lookup(EMOJI_TO_ICON, emoji.trim(), '')
}

/**
 * 分类图标的语义规则（按 slug 或中文名匹配）。
 *
 * 为什么需要这一层：分类的 `icon_url` 是运营在后台录的 emoji，而**同一批分类里
 * 三项都录成了 💬**（跨境社媒 / 服装服饰 / 家居生活）。照抄 emoji 的结果是三张卡
 * 长得一模一样，用户分不清「这是服装还是家居」。
 *
 * 顺序即优先级：slug（稳定、英文）→ 中文名关键词 → emoji → 兜底池。
 */
export const CATEGORY_ICON_RULES = [
    { match: /clothing|apparel|fashion/i, icon: 'shirt' },
    { match: /服装|服饰|衣|鞋|帽|箱包/, icon: 'shirt' },
    { match: /home-living|household|furniture/i, icon: 'sofa' },
    { match: /家居|家纺|家具|厨房|卧室|日用/, icon: 'sofa' },
    { match: /tool-cards?|card/i, icon: 'key' },
    { match: /卡密|激活|授权|密钥/, icon: 'key' },
    { match: /social|media/i, icon: 'globe' },
    { match: /社媒|社交|媒体|账号/, icon: 'globe' },
    { match: /digital|electronic/i, icon: 'smartphone' },
    { match: /数码|电子|手机|电脑/i, icon: 'smartphone' },
    { match: /beauty|cosmetic/i, icon: 'sparkles' },
    { match: /美妆|个护|护肤|香氛/, icon: 'sparkles' },
    { match: /game|gamepad|entertainment/i, icon: 'gamepad' },
    { match: /游戏|娱乐|影音|音乐/, icon: 'gamepad' },
    { match: /food|snack/i, icon: 'gift' },
    { match: /食品|零食|咖啡|茶饮/, icon: 'gift' },
]

/**
 * 兜底图标池：语义规则与 emoji 都没命中时，按序号从这里取。
 *
 * 池里的图标刻意都是「泛类」语义，任意分类用上都不会撒谎；
 * 靠序号而不是随机，保证同一次渲染里不会重复、刷新也不跳。
 */
export const CATEGORY_ICON_FALLBACKS = [
    'layout-grid',
    'package',
    'tag',
    'star',
    'hash',
    'square',
    'files',
    'clipboard',
]

/**
 * 判断一个值是不是 iconSet 里真的存在的图标名。
 *
 * 用 `lookup` 而不是 `ICONS[name]`：`icon_url` 来自数据库，普通下标会让
 * `'toString'` / `'constructor'` 这类值顺着原型链取到函数，随后被当成图标名
 * 传进 AppIcon（渲染成空 svg，不报错）。
 */
export function isIconName(value) {
    if (typeof value !== 'string') return false
    return Boolean(lookup(ICONS, value.trim(), null))
}

/**
 * 给一个分类解析图标名（不保证全列表唯一，唯一性由 `assignCategoryIcons` 负责）。
 *
 * 优先级（4.36.0 起改口径，见 docs/migrations/2026-12-02-category-icon-tokens.sql）：
 *   1. `icon_url` 本身就是图标名 —— 后台现在存的是 `globe` / `shirt` / `sofa`，
 *      这是**唯一不会撞车**的一层：运营想给哪个分类哪枚图标，就写哪个名字。
 *   2. slug 语义规则 → 3. 中文名语义规则 —— 兼容还没迁移的旧行（存的是 emoji）。
 *   4. emoji 映射 —— 只对老数据生效，例如历史录入的 🎬 / 🔑。
 *   5. 空串，交给 `assignCategoryIcons` 从兜底池里取。
 *
 * 语义规则排在 emoji 前面是有原因的：三行都录成 💬 时，只能靠名字把它们分开。
 *
 * @param {{ slug?: string, category_slug?: string, category_name?: string, name?: string, icon_url?: string }} category
 * @returns {string} 图标名；解析不出来返回空串（调用方回退占位）
 */
export function resolveCategoryIcon(category) {
    const slug = String(category?.slug || category?.category_slug || '').trim()
    const name = String(category?.category_name || category?.name || '').trim()
    const raw = typeof category?.icon_url === 'string' ? category.icon_url.trim() : ''

    if (isIconName(raw)) return raw

    for (const rule of CATEGORY_ICON_RULES) {
        if (slug && rule.match.test(slug)) return rule.icon
    }
    for (const rule of CATEGORY_ICON_RULES) {
        if (name && rule.match.test(name)) return rule.icon
    }

    return emojiToIconName(raw)
}

/**
 * 批量分配分类图标，保证**每个分类都能拿到一枚图标**。
 *
 * 4.36.0 起唯一性的口径收窄了：后台把图标名直接写进 `icon_url`，同名是
 * 运营的**明确意图**（「服装服饰」与「男士服装」都该是 shirt），这里不能
 * 自作主张把它改成别的图标。只有**没解析出图标**的分类才会从兜底池里按
 * 序号取一枚、并跳过同一次渲染里已经用过的，避免兜底项之间撞车。
 *
 * @param {Array<object>} categories
 * @returns {Map<number|string, string>} id → 图标名
 */
export function assignCategoryIcons(categories) {
    const used = new Set()
    const result = new Map()

    ;(Array.isArray(categories) ? categories : []).forEach((category, index) => {
        let icon = resolveCategoryIcon(category)

        if (!icon) {
            icon =
                CATEGORY_ICON_FALLBACKS.find((name) => !used.has(name)) ||
                CATEGORY_ICON_FALLBACKS[index % CATEGORY_ICON_FALLBACKS.length]
        }

        used.add(icon)
        result.set(category?.id, icon)
    })

    return result
}
