<template>
  <section class="hero">
    <!--
      背景「星空」层（4.36.0）

      为什么是星点而不是渐变光斑：站点叫「星辰商行」，旧实现删掉的正是「随机星点 +
      emoji + 大光斑」这一套 —— 被删是因为**用 JS 生成 30 个绝对定位的圆点**，
      每套风格都要重调，还要占 DOM。这里换成两层纯 CSS 点阵：颜色取主题强调色
      （低透明度），靠 transform 极慢平移，不占 DOM、不挑风格，深色主题下自动变成
      夜空、浅色主题下是一层很淡的星尘。
    -->
    <div class="hero-sky" aria-hidden="true">
      <span class="hero-sky-stars"></span>
      <span class="hero-sky-stars hero-sky-stars--far"></span>
      <span class="hero-sky-glow"></span>
    </div>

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

        <ul class="hero-features u-enter" :style="{ '--i': 4 }">
          <li v-for="feature in HERO.features" :key="feature.text" class="hero-feature">
            <AppIcon class="hero-feature-icon" :name="feature.icon" />
            <span>{{ feature.text }}</span>
          </li>
        </ul>

        <!--
          会员速览（1.6.0，契约 §4.22 `GET /heroApi/getHeroPersona`）。
          整块只在服务端下发了 `benefits` 时渲染：游客与非会员都是 `{}`。
          4.36.0 起从「右侧面板里的一列」挪到标题下方的一行胶囊 —— 右侧现在放商品，
          会员事实属于「我」的信息，贴着 CTA 更像提示而不是装饰。
        -->
        <ul v-if="heroStore.hasBenefits" class="hero-members u-enter" :style="{ '--i': 5 }">
          <li class="hero-member">
            <AppIcon name="crown" class="hero-member-icon" />
            <span>
              {{ heroStore.memberLevelName || '会员' }}
              <template v-if="benefits.member_days_left !== undefined">
                · 剩余 {{ benefits.member_days_left }} 天
              </template>
            </span>
          </li>
          <li v-if="benefits.points !== undefined" class="hero-member">
            <AppIcon name="zap" class="hero-member-icon" />
            <span>{{ benefits.points }} 积分</span>
          </li>
          <li v-if="benefits.coupons !== undefined" class="hero-member">
            <AppIcon name="ticket" class="hero-member-icon" />
            <span>{{ benefits.coupons }} 张券</span>
          </li>
          <li v-if="benefits.checkin_available" class="hero-member hero-member--link">
            <AppIcon name="check-circle" class="hero-member-icon" />
            <router-link class="hero-member-link" to="/user/checkin">
              签到 +{{ benefits.checkin_points }}
            </router-link>
          </li>
        </ul>
      </div>

      <!--
        右侧视觉区（4.36.0 全新）：本期招牌商品。

        为什么不是面板/插画：首屏的主要问题是「气质够了，商品没了」——用户第一眼
        想知道「这里卖什么」，而站点里唯一有真实图像的东西就是商品封面。这里取
        列表前三件（服务端已按热度排序），做成「一大两小」的货架：主图 16/10 占满
        上半，两件方形小卡并排在下方，编号 01/02/03 是排版信息（不是排名徽章），
        说明这是「挑选」而不是「列表」。整块可点，直接进商品详情。
      -->
      <div v-if="picks.length" class="hero-visual u-enter" :style="{ '--i': 2 }">
        <p class="hero-visual-eyebrow">{{ HERO.picksEyebrow }}</p>

        <ul class="hero-shelf">
          <li
            v-for="(product, index) in picks"
            :key="product.id"
            class="hero-shelf-item"
            :class="{ 'hero-shelf-item--lead': index === 0 }"
          >
            <button
              type="button"
              class="hero-pick"
              :aria-label="`查看商品 ${productName(product)}`"
              @click="openProduct(product)"
            >
              <span class="hero-pick-cover">
                <SmartImage
                  :src="product.main_image_url || product.image"
                  :alt="productName(product)"
                  fallback-icon="shopping-bag"
                />
                <span class="hero-pick-order" aria-hidden="true">{{ formatOrder(index) }}</span>
              </span>

              <span class="hero-pick-body">
                <span class="hero-pick-name">{{ productName(product) }}</span>
                <span class="hero-pick-price">
                  <span class="hero-pick-price-sym">{{ priceOf(product).prefix }}</span>
                  <span class="hero-pick-price-int">{{ priceOf(product).integer }}</span>
                  <span v-if="priceOf(product).decimals" class="hero-pick-price-dec">
                    .{{ priceOf(product).decimals }}
                  </span>
                </span>
              </span>
            </button>
          </li>
        </ul>

        <router-link class="hero-visual-more" to="/hot">
          {{ HERO.picksAction }}
          <AppIcon name="chevron-right" />
        </router-link>
      </div>
    </div>
  </section>
</template>

<script setup>
/**
 * 首页首屏（4.36.0）
 *
 * 这一版把首屏从「一张品牌名片」改成「一屏货架」，四个动作：
 *
 *  1. **铺满一屏**：`min-height: calc(100svh - var(--navbar-height))`。4.34.0 收到
 *     62vh 换「折线之下露出分类」，结果是 1440×900 上首屏只有 558px，首页第一眼
 *     像目录页；4.35.0 回到 70vh 仍然不是「一屏」。这一版按用户要求吃满，
 *     分类区回到折线之下 —— 代价是首屏看不到分类，这由右侧的招牌商品补偿。
 *  2. **标题再上一档**：`--fs-hero` 上限 60 → 84px（见 variables.css）。
 *     60 是「6 个字一行」的下限式上限，84 只有在版心吃满 1152 时才仍算克制；
 *     1440 上算出 73，1920 上 84，手机上 40。
 *  3. **右侧换成招牌商品**：品牌徽标已按要求移进导航栏（替换 logo-icon），
 *     首屏不再重复放 logo；这块让位给「这里卖什么」。
 *  4. **背景动效**：两层 CSS 星点 + 一层极淡的品牌色辉光，全部只动 transform/opacity，
 *     `prefers-reduced-motion` 下静止（见样式末尾）。
 *
 * 保留的行为：`shop-click` / `learn-more-click` 事件、`#categories-section` 平滑滚动、
 * 会员速览的 `hasBenefits` 契约判断（`!== undefined` 而不是真值比较）。
 */
import { computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

import AppIcon from '@/components/AppIcon.vue'
import SmartImage from '@/components/SmartImage.vue'
import { domUtils, formatUtils } from '@/utils/index.js'
import { HERO } from '@/constants/index.js'
import { useHeroStore } from '@/stores/hero.js'
import { useShopStore } from '@/stores/shop.js'
import { useThemeStore } from '@/stores/theme.js'

const emit = defineEmits(['shop-click', 'learn-more-click'])

const router = useRouter()
const heroStore = useHeroStore()
const shopStore = useShopStore()
const themeStore = useThemeStore()
const { shopInfo } = storeToRefs(shopStore)

const benefits = computed(() => heroStore.benefits || {})

/** 招牌商品：取商品列表前三件（列表本身已按服务端排序） */
const picks = computed(() => (shopInfo.value || []).slice(0, 3))

/** 货币描述来自主题（技术风主题是 `$` 且不带小数），与商品卡同一口径 */
const currency = computed(() => ({
  prefix: themeStore.pricePrefix,
  decimals: themeStore.priceDecimals,
}))

const priceOf = (product) => formatUtils.splitPrice(product?.price, currency.value)

/**
 * 商品名：服务端字段是 `main_title`（商品卡的 h3 也取这个），
 * 兜底 `title` 是历史数据/工具卡片的兼容写法。
 */
const productName = (product) => product?.main_title || product?.title || '商品'

const formatOrder = (index) => String(index + 1).padStart(2, '0')

const openProduct = (product) => {
  const id = Number(product?.id)
  if (!Number.isFinite(id)) return
  router.push({ name: 'ProductDetail', params: { id } })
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
 * .u-btn-secondary（高度、内边距、悬停位移全部由令牌决定）。
 */
.hero {
  position: relative;
  width: 100%;
  overflow: hidden;
}

/* ── 背景：星点两层 + 辉光一层 ──────────────────────────────── */
.hero-sky {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.hero-sky-stars {
  position: absolute;
  inset: -12%;
  /* 点阵用重复的 radial-gradient 画：一个 160px 的格子里放 6 颗不同位置的星点，
     平铺后是均匀但不规则的星野。颜色取主题强调色，深浅两套主题都不需要另写一行；
     透明度按「看得见但不抢字」调过 —— 首屏正文压在上面，星点再亮就会干扰阅读。 */
  background-image:
    radial-gradient(1.6px 1.6px at 18% 22%, color-mix(in srgb, var(--accent) 62%, transparent), transparent),
    radial-gradient(1.2px 1.2px at 62% 14%, color-mix(in srgb, var(--accent) 48%, transparent), transparent),
    radial-gradient(1.6px 1.6px at 78% 68%, color-mix(in srgb, var(--accent) 54%, transparent), transparent),
    radial-gradient(1.2px 1.2px at 34% 74%, color-mix(in srgb, var(--accent) 42%, transparent), transparent),
    radial-gradient(1.2px 1.2px at 92% 34%, color-mix(in srgb, var(--accent) 38%, transparent), transparent),
    radial-gradient(2px 2px at 8% 52%, color-mix(in srgb, var(--accent) 30%, transparent), transparent);
  background-size: 160px 160px;
  background-repeat: repeat;
  animation: sky-drift 130s linear infinite;
}

/* 第二层更疏、更慢、反向：两层不同速度才有深度，同速等于一张静态贴图 */
.hero-sky-stars--far {
  background-size: 320px 320px;
  opacity: 0.7;
  animation: sky-drift-reverse 190s linear infinite;
}

.hero-sky-glow {
  position: absolute;
  top: -18%;
  right: -6%;
  width: 62vw;
  height: 62vw;
  max-width: 900px;
  max-height: 900px;
  background: radial-gradient(
    circle at 50% 50%,
    color-mix(in srgb, var(--accent) 15%, transparent),
    transparent 62%
  );
  animation: sky-pulse 16s ease-in-out infinite;
}

/* 首屏容器：吃满一屏（svh 处理手机地址栏伸缩），内容垂直居中 */
.hero-inner {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.02fr) minmax(0, 0.98fr);
  align-items: center;
  gap: var(--ec-space-12);
  max-width: var(--container-max);
  min-height: calc(100svh - var(--navbar-height));
  margin: 0 auto;
  padding: clamp(48px, 8vh, 112px) var(--container-padding) clamp(40px, 7vh, 96px);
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
  line-height: 1.04;
  color: var(--text-primary);
  margin: 0;
}

.hero-subtitle {
  max-width: 38ch;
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

/* 三条承诺：横向排、发丝竖线分隔（原来是面板里的一节，现在贴在主按钮下方） */
.hero-features {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ec-space-2) var(--ec-space-4);
  margin: var(--ec-space-2) 0 0;
  padding: 0;
  list-style: none;
}

.hero-feature {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--space-unit) * 0.75);
  font-size: var(--fs-sm);
  letter-spacing: var(--tracking-label);
  color: var(--text-secondary);
}

.hero-feature + .hero-feature::before {
  content: '';
  width: var(--stroke-width);
  height: 12px;
  margin-right: var(--ec-space-2);
  background: var(--divider);
}

.hero-feature-icon {
  flex: none;
  font-size: var(--fs-body);
  line-height: 1;
  color: var(--accent);
}

/* ── 会员速览：一行胶囊，只有拿得到 benefits 时才存在 ─────────── */
.hero-members {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ec-space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.hero-member {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--space-unit) * 0.75);
  padding: calc(var(--space-unit) * 0.5) var(--ec-space-3);
  font-size: var(--ec-caption-size);
  color: var(--text-secondary);
  background: var(--bg-surface-2);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-pill);
}

.hero-member-icon {
  flex: none;
  font-size: var(--ec-caption-size);
  color: var(--accent);
}

.hero-member--link {
  border-color: color-mix(in srgb, var(--accent) 34%, var(--border));
}

.hero-member-link {
  color: var(--accent);
  font-weight: var(--fw-label);
}

/* ── 右侧：本期招牌（一大两小） ─────────────────────────────── */
.hero-visual {
  display: flex;
  flex-direction: column;
  gap: var(--ec-space-3);
  min-width: 0;
}

.hero-visual-eyebrow {
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  font-weight: var(--fw-label);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin: 0;
}

.hero-shelf {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--ec-space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.hero-shelf-item--lead {
  grid-column: 1 / -1;
}

.hero-pick {
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow: hidden;
  text-align: left;
  cursor: pointer;
  background: var(--bg-surface);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
  transition: transform var(--transition-interactive), box-shadow var(--transition-interactive),
    border-color var(--transition-interactive);
}

.hero-pick:hover,
.hero-pick:focus-visible {
  transform: translateY(calc(var(--space-unit) * -0.5));
  border-color: color-mix(in srgb, var(--accent) 40%, var(--border));
  box-shadow: var(--shadow-card-hover);
}

.hero-pick-cover {
  position: relative;
  display: block;
  /* 与商品卡的封面同口径（EC 的 16/10）：货架里的图与下面商品列表里的图
     裁切比例一致，同一件商品不会在首屏是一张、在列表里是另一张。
     `max-height` 按视口高度收：首屏是 `100svh` 的定高容器，笔记本 1440×765
     这类矮屏上如果只按宽度算比例，整块货架会把「看全部商品」顶出折线。 */
  aspect-ratio: 16 / 10;
  max-height: min(36vh, 360px);
  overflow: hidden;
  background: var(--ec-grad-brand);
}

.hero-shelf-item:not(.hero-shelf-item--lead) .hero-pick-cover {
  max-height: min(20vh, 200px);
}

.hero-pick-cover :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* 方形商品图（640×640）放进 16/10 的框里，纵向只取偏上的一段：图底常有一行
     说明字，居中裁会把它切成半截贴在边缘上，比偏上裁更像「图片没加载好」。 */
  object-position: center 38%;
}

.hero-pick-order {
  position: absolute;
  top: calc(var(--space-unit) * 1.25);
  left: calc(var(--space-unit) * 1.25);
  padding: calc(var(--space-unit) * 0.25) calc(var(--space-unit) * 0.75);
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  letter-spacing: 0.08em;
  color: var(--text-primary);
  background: var(--bg-surface);
  border-radius: var(--radius-pill);
}

.hero-pick-body {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--ec-space-2);
  padding: calc(var(--space-unit) * 1.5) calc(var(--space-unit) * 1.75);
}

.hero-pick-name {
  min-width: 0;
  overflow: hidden;
  font-size: var(--fs-sm);
  font-weight: var(--fw-label);
  color: var(--text-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 主推那件的名称大一档：它在 540px 宽的卡里，与下方两枚小卡的层级要分开 */
.hero-shelf-item--lead .hero-pick-name {
  font-size: var(--fs-h3);
}

.hero-pick-price {
  flex: none;
  display: inline-flex;
  align-items: baseline;
  color: var(--accent);
}

.hero-pick-price-sym {
  font-size: var(--ec-caption-size);
}

.hero-pick-price-int {
  font-family: var(--ec-font-num);
  font-size: var(--fs-h3);
  font-variant-numeric: tabular-nums;
  font-weight: var(--fw-heading);
}

.hero-shelf-item--lead .hero-pick-price-int {
  font-size: var(--fs-h2);
}

.hero-pick-price-dec {
  font-family: var(--ec-font-num);
  font-size: var(--ec-caption-size);
  font-variant-numeric: tabular-nums;
}

.hero-visual-more {
  display: inline-flex;
  align-items: center;
  align-self: flex-end;
  gap: var(--ec-space-1);
  padding: var(--ec-space-1) var(--ec-space-2);
  font-size: var(--fs-sm);
  font-weight: var(--fw-label);
  color: var(--ec-text-link);
  text-decoration: none;
  border-radius: var(--radius-pill);
}

.hero-visual-more:hover {
  text-decoration: underline;
}

.hero-visual-more:focus-visible {
  outline: none;
  box-shadow: var(--ec-ring);
}

/* ── 背景动效 ──────────────────────────────────────────────── */
@keyframes sky-drift {
  to {
    transform: translate3d(-90px, -70px, 0);
  }
}

@keyframes sky-drift-reverse {
  to {
    transform: translate3d(60px, 46px, 0);
  }
}

@keyframes sky-pulse {
  0%,
  100% {
    opacity: 0.55;
    transform: scale(1);
  }
  50% {
    opacity: 0.9;
    transform: scale(1.06);
  }
}

/* 系统开了「减弱动态效果」：星野静止，辉光保持恒定亮度 */
@media (prefers-reduced-motion: reduce) {
  .hero-sky-stars,
  .hero-sky-stars--far,
  .hero-sky-glow {
    animation: none;
  }
}

/* ── 响应式：断点统一 1199 / 991 / 767 / 575 ────────────────── */
@media (max-width: 1199px) {
  .hero-inner {
    gap: var(--ec-space-8);
  }
}

/* 单列：文字在上、货架在下，首屏仍然吃满一屏 */
@media (max-width: 991px) {
  .hero-inner {
    grid-template-columns: minmax(0, 1fr);
    /* 单列也吃满一屏：标题、CTA、三张招牌排完之后，下方露出的才是分类区 */
    min-height: calc(100svh - var(--navbar-height));
    gap: var(--ec-space-6);
  }

  .hero-subtitle {
    max-width: 46ch;
  }

  /*
   * 单列时「一大两小」会变成一张 704×440 的巨图压在文字下面，
   * 首屏立刻被推到第二屏 —— 平板与手机改成三张等宽横排，一屏读得完。
   */
  .hero-shelf {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .hero-shelf-item--lead {
    grid-column: auto;
  }
}

/* 移动端：两侧内边距 ×--mobile-padding-scale、上下留白收一档 */
@media (max-width: 767px) {
  .hero-inner {
    min-height: calc(100svh - var(--navbar-height));
    padding: calc(var(--space-unit) * 5) calc(var(--container-padding) * var(--mobile-padding-scale))
      calc(var(--space-unit) * 6);
  }

  .hero-title {
    line-height: 1.1;
  }

  .hero-features {
    gap: var(--ec-space-2) var(--ec-space-3);
  }
}

/*
 * 手机端：只留一件招牌商品。
 *
 * 390 宽下「一大两小」会把货架拉到 320px 高，加上标题与 CTA 就顶出首屏 ——
 * 而首屏此刻的任务只有一个：让人相信这里真的在卖东西。一件主图 + 名称 + 价格
 * 足够承担这个任务，两件以上就变成列表了，列表在下面。
 */
@media (max-width: 575px) {
  .hero-shelf {
    grid-template-columns: minmax(0, 1fr);
  }

  .hero-shelf-item:not(.hero-shelf-item--lead) {
    display: none;
  }

  .hero-pick-cover {
    aspect-ratio: 16 / 10;
  }

  .hero-actions {
    flex-direction: column;
    align-items: stretch;
  }

  /*
   * 手机上主次 CTA 必须读得出主次：两条同样高的满宽按钮会变成「两个主按钮」。
   * 「了解更多」退成文字链，让主按钮是唯一实心块。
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

  .hero-visual-eyebrow {
    display: none;
  }
}
</style>
