<template>
  <section class="hero">
    <div class="hero-inner">
      <div class="hero-content">
        <p class="hero-eyebrow u-enter" :style="{ '--i': 0 }">{{ HERO.eyebrow }}</p>

        <h1 class="hero-title u-enter" :style="{ '--i': 1 }">{{ HERO.title }}</h1>

        <p class="hero-subtitle u-enter" :style="{ '--i': 2 }">{{ HERO.subtitle }}</p>

        <div class="hero-actions u-enter" :style="{ '--i': 3 }">
          <button type="button" class="u-btn-primary" @click="handleShopNow">
            <span>{{ HERO.primaryCta }}</span>
            <span aria-hidden="true">→</span>
          </button>
          <button type="button" class="u-btn-secondary" @click="handleLearnMore">
            <span>{{ HERO.secondaryCta }}</span>
            <span aria-hidden="true">↓</span>
          </button>
        </div>
      </div>

      <!--
        右侧视觉区 = 「品牌徽标 + 可核验的承诺 + 会员事实」。

        4.34.0 这里是一个 340 宽的白卡，卡头一枚线性星标 + 店名 + 一句口号，下方三行承诺。
        两个问题：徽标是**通用图标**（顶栏也在用同一个 star），而且 96px 的字形图标
        撑不起一屏的右侧重量 —— 屏幕右边看着像一张空白名片。

        4.35.0 换成「徽标盘」：真·品牌徽标（`/favicon.ico` 的分辨率是 256×256，
        显示 64–96 都够清晰）放进一枚浅底圆盘，盘外一道虚线轨道环 —— 徽标本身就是
        行星 + 光环，轨道环是它的图形延续，不是另加一层装饰。承诺条从竖排改成三栏
        「齿孔分隔」，让面板读起来像一张规格标签，而不是一列 feature list。
      -->
      <div class="hero-visual u-enter" :style="{ '--i': 2 }">
        <div class="hero-panel">
          <div class="hero-panel-head">
            <span class="hero-emblem" aria-hidden="true">
              <img
                class="hero-emblem-img"
                src="/favicon.ico"
                alt=""
                width="96"
                height="96"
                decoding="async"
              />
            </span>
            <div class="hero-panel-brand">
              <p class="hero-panel-text">{{ SITE.name }}</p>
              <p class="hero-panel-tagline">{{ SITE.tagline }}</p>
            </div>
          </div>

          <ul class="hero-features">
            <li v-for="feature in HERO.features" :key="feature.text" class="hero-feature">
              <AppIcon class="hero-feature-icon" :name="feature.icon" />
              <span>{{ feature.text }}</span>
            </li>
          </ul>

          <!--
            会员速览（1.6.0，契约 §4.22 `GET /heroApi/getHeroPersona`）。
            整块只在服务端下发了 `benefits` 时渲染：游客与**非会员**都是 `{}`
            （L2 纪律 —— 缺席代表「没有这个能力」，不是错误也不是 0）。
            因此这里用 `hasBenefits` 判断，而不是拿字段逐个 `|| 0`。
            数值里 `coupons` / `coupon_expiring` / `checkin_available` 同样是
            「有才下发」，所以模板用 `!== undefined` 判断而不是真值/0 比较。
          -->
          <ul v-if="heroStore.hasBenefits" class="hero-panel-stats">
            <li class="hero-panel-stat">
              <AppIcon name="crown" class="hero-panel-stat-icon" />
              <span class="hero-panel-stat-label">
                {{ heroStore.memberLevelName || '会员' }}
                <template v-if="benefits.member_days_left !== undefined">
                  · 剩余 {{ benefits.member_days_left }} 天
                </template>
              </span>
            </li>
            <li v-if="benefits.points !== undefined" class="hero-panel-stat">
              <AppIcon name="zap" class="hero-panel-stat-icon" />
              <span class="hero-panel-stat-label">
                {{ benefits.points }} 积分
                <template v-if="benefits.points_value !== undefined">
                  （约 ¥{{ money(benefits.points_value) }}）
                </template>
              </span>
            </li>
            <li v-if="benefits.coupons !== undefined" class="hero-panel-stat">
              <AppIcon name="ticket" class="hero-panel-stat-icon" />
              <span class="hero-panel-stat-label">
                {{ benefits.coupons }} 张可用券
                <template v-if="benefits.coupon_expiring !== undefined">
                  · {{ benefits.coupon_expiring }} 张即将过期
                </template>
              </span>
            </li>
            <li v-if="benefits.checkin_available" class="hero-panel-stat">
              <AppIcon name="check-circle" class="hero-panel-stat-icon" />
              <router-link class="hero-panel-stat-link" to="/user/checkin">
                今天签到可得 {{ benefits.checkin_points }} 积分
              </router-link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
/**
 * 首页首屏
 *
 * 相比旧实现删掉了三块内容：
 *   - 30 个随机星点（JS 随机生成 + 常驻闪烁动画）
 *   - 4 个浮动 emoji 与一个 blur(40px) 的光斑
 *   - 标题的彩色渐变文字
 * 这些都属于规范明确排除的「装饰性渐变 / 多余光效 / 夸张动画」，
 * 且每套风格都要重新适配一次。现在视觉重量由排版、间距与一个表面面板承担。
 *
 * 首屏高度与字号（4.35.0）：
 *   - 高度 clamp(520px, 74vh, 760px)。4.34.0 曾收到 62vh 换取「折线之下露出分类」，
 *     代价是 1440×900 上首屏只剩 558px —— 首页第一眼变成目录页，气势全无。
 *     这一版吃回 74vh（1440 上 666、1920 上 760），仍然留得住折线之下一排分类卡：
 *     760 + 56(navbar) + 32(区间距) 之后，分类标题落在 1920×1080 的 848 处，
 *     第一排卡在 924 —— 依旧在首屏内。
 *   - 标题 --fs-hero 提到 clamp(34px, 2.4vw + 18px, 60px)：60 是 6 个汉字在
 *     1152 版心上仍能一行放下的上限，也是这套无衬线在当前亮度下仍显厚重的上限。
 *   - 右侧视觉区从「白卡 + 星标」换成「徽标盘 + 承诺三栏」（见模板注释）：
 *     徽标用真实 favicon（256×256），外圈虚线轨道环延续 logo 自身的行星光环，
 *     三条承诺从竖排 feature list 改成三栏齿孔，让面板读起来像规格标签。
 */
import { computed, onMounted } from 'vue'

import AppIcon from '@/components/AppIcon.vue'
import { domUtils } from '@/utils/index.js'
import { HERO, SITE } from '@/constants/index.js'
import { useHeroStore } from '@/stores/hero.js'

const emit = defineEmits(['shop-click', 'learn-more-click'])

/**
 * 会员速览（1.6.0）
 *
 * 面板原来的 `aria-hidden="true"` 去掉了：现在里面除了品牌标记还可能有
 * 「今天签到可得 N 积分」这种**可交互且有信息量**的内容，整块 aria-hidden
 * 会让读屏用户完全听不到它、也点不到那个链接。品牌标记与图标本身仍各自 aria-hidden。
 */
const heroStore = useHeroStore()
const benefits = computed(() => heroStore.benefits || {})

/** 服务端给的是 number（如 0.65），这里只做两位小数的展示格式化 */
function money(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n.toFixed(2) : '0.00'
}

onMounted(() => {
  // 失败也不打扰用户：面板拿不到数据时只是不长出「速览」这一块
  heroStore.fetchPersona({ silent: true })
})

const handleShopNow = () => {
  emit('shop-click')
}

const handleLearnMore = () => {
  emit('learn-more-click')
  domUtils.smoothScroll('#categories-section')
}
</script>

<style scoped>
/*
 * 首屏
 *
 * 组件只负责布局与排版节奏：两个 CTA 走 global.css 的 .u-btn-primary /
 * .u-btn-secondary（高度、内边距、悬停位移全部由令牌决定，各风格天然不同），
 * 视觉面板的底/描边/圆角/阴影/内边距同样只消费令牌。
 */
.hero {
  width: 100%;
  background: transparent;
}

.hero-inner {
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
  align-items: center;
  gap: var(--ec-space-12);
  max-width: var(--container-max);
  /* 见 <script> 顶部说明：首屏占 74vh，仍留得出折线之下一排分类卡的位置，
   * 但不再是 4.34.0 那种「比正文大一倍的留白」。 */
  min-height: clamp(500px, 70vh, 740px);
  margin: 0 auto;
  padding: clamp(40px, 7vh, 104px) var(--container-padding) clamp(36px, 6vh, 88px);
}

.hero-content {
  display: flex;
  flex-direction: column;
  gap: var(--ec-space-4);
  min-width: 0;
}

.hero-eyebrow {
  font-family: var(--font-mono);
  font-size: var(--fs-label);
  font-weight: var(--fw-label);
  letter-spacing: var(--tracking-label);
  text-transform: var(--label-transform);
  color: var(--accent);
  margin: 0;
}

.hero-title {
  font-family: var(--font-display);
  font-size: var(--fs-hero);
  font-weight: var(--fw-display);
  letter-spacing: var(--tracking-display);
  text-transform: var(--heading-transform);
  line-height: 1.12;
  color: var(--text-primary);
  margin: 0;
}

.hero-subtitle {
  max-width: 42ch;
  font-size: var(--fs-hero-lead);
  line-height: 1.6;
  color: var(--text-secondary);
  margin: 0;
}

/* 两个 CTA 的排布；间距与高度交给共享按钮类 */
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ec-space-4);
  margin-top: var(--ec-space-2);
}

/* ── 右侧视觉区：徽标盘 + 承诺栏 + 会员事实 ─────────────────────── */
.hero-visual {
  display: flex;
  /* 徽标盘贴齐版心右缘：左文右物的两栏里，让卡片与容器边界取同一条线，
   * 比居中多出来的 80px 空白更有构图意图（居中会读成「没排满」）。 */
  justify-content: flex-end;
  min-width: 0;
}

.hero-panel {
  display: flex;
  flex-direction: column;
  gap: var(--ec-space-5);
  width: 100%;
  max-width: 360px;
  padding: var(--card-padding-lg);
  text-align: left;
  background: var(--bg-surface);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-panel);
  box-shadow: var(--shadow-card);
}

.hero-panel-head {
  display: flex;
  align-items: center;
  gap: var(--ec-space-4);
  min-width: 0;
}

/*
 * 徽标盘：圆底 + 虚线轨道。
 *
 * 环用 dashed 而不是实线：徽标本身是「行星 + 光环」，实线环会读成第二个圆，
 * 虚线才读成「轨道」。环不占用布局尺寸（::after 绝对定位于 -6px），
 * 因此 96 的盘在 360 宽面板里不会顶到边。
 */
.hero-emblem {
  position: relative;
  display: grid;
  place-items: center;
  flex: none;
  width: calc(var(--space-unit) * 12);
  height: calc(var(--space-unit) * 12);
  /* 徽标盘始终是「亮盘」：logo 本身是深藏青行星，放在深色主题的 --bg-surface-2 上
   * 会糊成一团（实测 #2A2D7A 在 #12161F 上约 1.6:1）。品牌牌在深色界面上用白底
   * 是常见做法（和 favicon 在浏览器标签上的呈现一致），所以这里取恒定白色，
   * 只让外圈描边跟随主题。 */
  background: var(--ec-neutral-0);
  border: var(--stroke-width) solid var(--border);
  border-radius: 50%;
}

.hero-emblem::after {
  content: '';
  position: absolute;
  inset: calc(var(--space-unit) * -0.75);
  border: var(--stroke-width) dashed var(--divider);
  border-radius: 50%;
  pointer-events: none;
}

.hero-emblem-img {
  width: calc(var(--space-unit) * 8.5);
  height: calc(var(--space-unit) * 8.5);
  object-fit: contain;
}

.hero-panel-brand {
  min-width: 0;
}

.hero-panel-text {
  font-family: var(--font-display);
  font-size: var(--fs-h2);
  font-weight: var(--fw-heading);
  letter-spacing: var(--tracking-display);
  text-transform: var(--heading-transform);
  color: var(--text-primary);
  margin: 0;
}

.hero-panel-tagline {
  font-size: var(--fs-label);
  letter-spacing: var(--tracking-label);
  color: var(--text-muted);
  margin: 0;
}

/*
 * 三条承诺：三栏「齿孔」分隔。
 *
 * 竖排三行在面板里读起来像一条被截断的 feature list；三栏并置后它变成
 * 「规格标签」（图标在上、短语在下），宽度刚好用满面板，也不再浪费行高。
 * 分隔线只加在相邻项上（+ 选择器），第一栏不留左侧空线。
 */
.hero-features {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0;
  padding: var(--ec-space-4) 0 0;
  border-top: var(--stroke-width) solid var(--divider);
  list-style: none;
}

.hero-feature {
  display: flex;
  flex-direction: column;
  gap: var(--ec-space-2);
  font-size: var(--fs-label);
  letter-spacing: var(--tracking-label);
  color: var(--text-secondary);
}

.hero-feature + .hero-feature {
  padding-left: var(--ec-space-4);
  border-left: var(--stroke-width) solid var(--divider);
}

.hero-feature-icon {
  flex: none;
  font-size: var(--fs-h3);
  line-height: 1;
  color: var(--accent);
}

/* ── 会员速览（1.6.0）：面板内的一个列表，数值全部来自服务端 ────── */
.hero-panel-stats {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 0.75);
  width: 100%;
  margin: 0;
  padding: var(--ec-space-4) 0 0;
  border-top: var(--stroke-width) solid var(--divider);
  list-style: none;
}
.hero-panel-stat {
  display: flex;
  align-items: center;
  gap: calc(var(--space-unit));
  font-size: var(--fs-sm);
  color: var(--text-secondary);
}
.hero-panel-stat-icon {
  font-size: var(--fs-body);
  color: var(--accent);
}
.hero-panel-stat-label {
  min-width: 0;
}
.hero-panel-stat-link {
  color: var(--accent);
}
.hero-panel-stat-link:hover {
  text-decoration: underline;
}

/* ── 响应式：断点统一 1199 / 991 / 767 / 575 ────────────────── */
@media (max-width: 991px) {
  .hero-inner {
    grid-template-columns: minmax(0, 1fr);
    min-height: auto;
    gap: var(--ec-space-8);
  }

  /* 单栏时面板不再需要限宽；承诺三栏本来就撑得开 */
  .hero-panel {
    max-width: none;
  }

  .hero-panel-stats {
    flex-direction: row;
    flex-wrap: wrap;
    gap: var(--ec-space-3) var(--ec-space-6);
  }
}

/* 移动端：区块留白 ×--mobile-section-scale，两侧 ×--mobile-padding-scale */
@media (max-width: 767px) {
  .hero-inner {
    gap: var(--ec-space-6);
    padding: calc(var(--space-unit) * 4)
      calc(var(--container-padding) * var(--mobile-padding-scale));
  }

  .hero-panel {
    padding: var(--ec-space-5);
    gap: var(--ec-space-4);
  }

  .hero-emblem {
    width: calc(var(--space-unit) * 9);
    height: calc(var(--space-unit) * 9);
  }

  .hero-emblem-img {
    width: calc(var(--space-unit) * 6.5);
    height: calc(var(--space-unit) * 6.5);
  }

  .hero-panel-stats {
    flex-direction: column;
    gap: var(--ec-space-2);
  }
}

/*
 * 手机端：面板「去卡片化」成一个品牌条。
 *
 * 390 宽下卡片会把 185px 高度、一圈描边与 20px 内边距全花在「店名 + 三条极短短语」上，
 * 而它下面是同样重要的分类入口。这里去掉表面（背景/描边/阴影/内边距），只留
 * 「徽标 + 店名 / 三条承诺」两行 —— 视觉上从「第二张卡」变成首屏的落款，
 * 高度约 110，把 60–80px 让给下一屏。
 */
@media (max-width: 575px) {
  .hero-panel {
    gap: var(--ec-space-3);
    padding: 0;
    background: transparent;
    border: 0;
    box-shadow: none;
  }

  .hero-panel-head {
    gap: var(--ec-space-3);
  }

  .hero-emblem {
    width: calc(var(--space-unit) * 5.5);
    height: calc(var(--space-unit) * 5.5);
  }

  .hero-emblem::after {
    inset: calc(var(--space-unit) * -0.5);
  }

  .hero-emblem-img {
    width: calc(var(--space-unit) * 4);
    height: calc(var(--space-unit) * 4);
  }

  .hero-panel-text {
    font-size: var(--fs-h3);
  }

  .hero-features {
    padding-top: var(--ec-space-3);
  }

  .hero-feature {
    gap: calc(var(--space-unit) * 0.75);
    font-size: var(--ec-caption-size);
  }

  .hero-feature + .hero-feature {
    padding-left: var(--ec-space-3);
  }

  .hero-actions {
    flex-direction: column;
    align-items: stretch;
  }

  /*
   * 手机上主次 CTA 必须读得出主次。
   *
   * 两条同样高的满宽按钮（一条实心、一条描边）在 390 宽下看起来是「两个并列的
   * 主按钮」，用户要在两个等重的东西里做选择 —— 而「了解更多」本来只是
   * 「继续往下看」的弱动作。这里把它退成文字链：主按钮留在原位并且是唯一的
   * 实心块，次动作靠颜色与下划线表达可点。
   */
  .hero-actions .u-btn-secondary {
    height: auto;
    padding: var(--ec-space-1) 0;
    border-color: transparent;
    background: transparent;
    justify-content: flex-start;
    font-size: var(--fs-sm);
    color: var(--accent);
  }

  .hero-actions .u-btn-secondary:hover:not(:disabled) {
    background: transparent;
    text-decoration: underline;
  }
}
</style>
