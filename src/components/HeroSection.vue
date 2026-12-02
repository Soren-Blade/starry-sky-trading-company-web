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
        右侧面板 = 「可核验的承诺 + 会员事实」，不再是纯品牌标记。

        旧版左栏放标题/导语/CTA/三条承诺，右栏只放星标 + 店名 + 一句口号，
        于是同一块 844px 高的首屏里：左栏文字挤到一行，右栏 365×208 的白卡
        装着一句顶栏已经说过的品牌名 —— 面板看似「留白」，实际是**没内容**。
        现在承诺条搬进面板承担信息，左栏只负责「这是哪家店 + 下一步做什么」，
        一屏一个动作、一屏一个主张。
      -->
      <div class="hero-visual u-enter" :style="{ '--i': 2 }">
        <div class="hero-panel">
          <div class="hero-panel-head">
            <AppIcon class="hero-panel-mark" :name="SITE.logo" />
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
 * 首屏高度与字号（4.34.0）：
 *   - 高度从 `100vh - navbar` 改成 clamp(440px, 62vh, 620px)。整屏高度的首屏
 *     在 1440×900 上会吃掉 844px，把「商品分类」推到折线以下、把「热门商品」
 *     推到第二屏 —— 一个目录型首页最不该发生的事。62vh 让首屏仍然占主体，
 *     但留出 1~2 行分类卡的位置。
 *   - 标题从 32px（= --fs-display，全站最大档）提到 --fs-hero（桌面 48）。
 *     首屏标题是全站唯一允许超过 display 的地方，否则「探索星辰之美」和
 *     区块标题「商品分类」只差 12px，层级读不出来。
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
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  align-items: center;
  gap: var(--ec-space-12);
  max-width: var(--container-max);
  /* 见 <script> 顶部说明：首屏占 62vh，上下各留 40–96 的呼吸区，
   * 但不再吃满视口 —— 折线之下要能露出分类区。 */
  min-height: clamp(440px, 62vh, 620px);
  margin: 0 auto;
  padding: clamp(40px, 6vh, 96px) var(--container-padding);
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

/* ── 右侧面板：承诺 + 会员事实，一块表面，不含装饰性渐变 ────────── */
.hero-visual {
  display: flex;
  justify-content: center;
  min-width: 0;
}

.hero-panel {
  display: flex;
  flex-direction: column;
  gap: var(--ec-space-4);
  width: 100%;
  max-width: 340px;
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
  gap: var(--ec-space-3);
  min-width: 0;
}

.hero-panel-mark {
  flex: none;
  font-size: var(--fs-h1);
  line-height: 1;
  color: var(--accent);
}

.hero-panel-brand {
  min-width: 0;
}

.hero-panel-text {
  font-family: var(--font-display);
  font-size: var(--fs-h3);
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

/* 三条承诺：面板内的行式列表（图标 + 短语），承担「凭什么信你」 */
.hero-features {
  display: flex;
  flex-direction: column;
  gap: var(--ec-space-3);
  margin: 0;
  padding: var(--ec-space-4) 0 0;
  border-top: var(--stroke-width) solid var(--divider);
  list-style: none;
}

.hero-feature {
  display: flex;
  align-items: center;
  gap: var(--ec-space-3);
  font-size: var(--fs-sm);
  color: var(--text-secondary);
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

  /* 单栏时面板不再需要限宽，让两条承诺与会员行横向排开，少占 1/3 高度 */
  .hero-panel {
    max-width: none;
  }

  .hero-features {
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--ec-space-4);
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
    padding: var(--ec-space-4) var(--ec-space-5);
    gap: var(--ec-space-3);
  }

  /* 手机上承诺条必须一行三条竖排才读得动，横排会挤成两行半 */
  .hero-features {
    flex-direction: column;
    gap: var(--ec-space-2);
    padding-top: var(--ec-space-3);
  }

  .hero-panel-stats {
    flex-direction: column;
    gap: var(--ec-space-2);
  }
}

@media (max-width: 575px) {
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
