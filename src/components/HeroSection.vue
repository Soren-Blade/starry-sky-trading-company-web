<template>
  <section class="hero">
    <!--
      背景「星野」层（4.37.0）

      为什么还是 CSS 点阵：站点叫「星辰商行」，星野是品牌语义的一部分。4.36.0 的
      第一版只有两层极慢漂移（130s 走 90px ≈ 0.7px/s），肉眼等于静止 —— 用户直接
      反馈「没看到动态」。这一版把动态拆成四件事，各自负责一种「活」：
        1. 近层星点：52s 漂 120px（≈2.3px/s），能看出在走；
        2. 远层星点：96s 反向，制造视差；
        3. 闪烁层：更大的稀疏星点，7s / 11s 交替明暗；
        4. 两枚流星：14s / 23s 一次，只在上半屏掠过 —— 这是「这一屏是活的」的
           唯一明确信号，太频繁就俗，所以周期远大于一次可见时长。
      全部只动 transform / opacity，不触发重排；`prefers-reduced-motion` 下全停。
    -->
    <div class="hero-sky" aria-hidden="true">
      <span class="hero-sky-stars"></span>
      <span class="hero-sky-stars hero-sky-stars--far"></span>
      <span class="hero-sky-twinkle"></span>
      <span class="hero-sky-glow"></span>
      <span class="hero-sky-meteor hero-sky-meteor--one"></span>
      <span class="hero-sky-meteor hero-sky-meteor--two"></span>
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
          会员速览（契约 §4.22 `GET /heroApi/getHeroPersona`）。
          只在服务端下发了 `benefits` 时渲染：游客与非会员都是 `{}`。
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
        右侧「本期招牌」展台（4.37.0 重做）

        4.36.0 是「一大两小」的货架：三张卡平铺，读起来像列表的缩略版，而且最上面
        那张永远占掉大半高度。这一版换成**展台**：左边一张 4/5 的竖幅主图，右边一
        列缩略图当换页器 —— 同一时刻只有一件商品是主角，另外两件是「可切换的证据」。
        竖幅比 16/10 更接近商品页的主图比例，也更像橱窗而不是列表。

        自动轮播 7s 一次，四条停止条件：悬停、键盘聚焦、页面不可见、系统减弱动效。
        没有进度条动画就没有「还要多久」的焦虑 —— 用 01 / 03 的计数代替。
      -->
      <div
        v-if="picks.length"
        class="hero-stage u-enter"
        :style="{ '--i': 2 }"
        @mouseenter="paused = true"
        @mouseleave="paused = false"
        @focusin="paused = true"
        @focusout="paused = false"
      >
        <div class="hero-stage-head">
          <p class="hero-stage-eyebrow">{{ HERO.picksEyebrow }}</p>
          <p class="hero-stage-count">
            <span class="hero-stage-count-current">{{ formatOrder(activeIndex) }}</span>
            <span class="hero-stage-count-total">/ {{ formatOrder(picks.length - 1) }}</span>
          </p>
        </div>

        <div class="hero-stage-body">
          <button
            type="button"
            class="hero-stage-frame"
            :aria-label="`查看商品 ${productName(activePick)}`"
            @click="openProduct(activePick)"
          >
            <span class="hero-stage-cover">
              <SmartImage
                :key="activePick.id"
                :src="activePick.main_image_url || activePick.image"
                :alt="productName(activePick)"
                fallback-icon="shopping-bag"
              />
            </span>

            <span class="hero-stage-caption">
              <span class="hero-stage-name">{{ productName(activePick) }}</span>
              <span class="hero-stage-price">
                <span class="hero-stage-price-sym">{{ priceOf(activePick).prefix }}</span>
                <span class="hero-stage-price-int">{{ priceOf(activePick).integer }}</span>
                <span v-if="priceOf(activePick).decimals" class="hero-stage-price-dec">
                  .{{ priceOf(activePick).decimals }}
                </span>
              </span>
            </span>

            <span class="hero-stage-hint" aria-hidden="true">
              查看商品
              <AppIcon name="chevron-right" />
            </span>
          </button>

          <ol class="hero-stage-rail">
            <li v-for="(product, index) in picks" :key="product.id" class="hero-stage-rail-item">
              <button
                type="button"
                class="hero-stage-thumb"
                :class="{ 'is-active': index === activeIndex }"
                :aria-label="`切换到第 ${index + 1} 件招牌商品：${productName(product)}`"
                :aria-current="index === activeIndex ? 'true' : undefined"
                @click="select(index)"
              >
                <span class="hero-stage-thumb-cover">
                  <SmartImage
                    :src="product.main_image_url || product.image"
                    alt=""
                    fallback-icon="shopping-bag"
                  />
                </span>
                <span class="hero-stage-thumb-index">{{ formatOrder(index) }}</span>
              </button>
            </li>
          </ol>
        </div>

        <div class="hero-stage-foot">
          <ol class="hero-stage-dots" aria-hidden="true">
            <li
              v-for="(product, index) in picks"
              :key="product.id"
              class="hero-stage-dot"
              :class="{ 'is-active': index === activeIndex }"
            ></li>
          </ol>

          <router-link class="hero-stage-more" to="/hot">
            {{ HERO.picksAction }}
            <AppIcon name="chevron-right" />
          </router-link>
        </div>
      </div>

      <!--
        数据未到时的占位：商品接口慢于首帧时右侧会空出一大块，看起来像首屏做坏了。
        用一个与展台同结构的骨架撑住版面；只在「确实在加载」时出现 —— 加载失败
        （error）时宁可不显示，也不要留一个永远不消失的灰块。
      -->
      <div v-else-if="shopLoading" class="hero-stage hero-stage--skeleton" aria-hidden="true">
        <div class="hero-stage-head">
          <p class="hero-stage-eyebrow">{{ HERO.picksEyebrow }}</p>
        </div>

        <div class="hero-stage-body">
          <span class="hero-stage-skeleton-cover u-skeleton"></span>

          <ol class="hero-stage-rail">
            <li v-for="index in 3" :key="index" class="hero-stage-rail-item">
              <span class="hero-stage-skeleton-thumb u-skeleton"></span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
/**
 * 首页首屏（4.37.0）
 *
 * 这一版只做三件事，其余沿用 4.36.0 的结论：
 *
 *  1. **右侧换成展台**：一大（竖幅 4/5）+ 一列缩略图换页器，同一时刻只有一件商品
 *     是主角。自动轮播 7s，悬停 / 聚焦 / 页面不可见 / 减弱动效时停。
 *  2. **星野真的动起来**：两层漂移（52s / 96s 反向）+ 一层闪烁 + 两枚流星，
 *     全部 transform / opacity。
 *  3. **手机端整套重排**：`.hero-content { display: contents }` 让文字块直接成为
 *     首屏栅格的子项，于是「标题 → 展台 → 导语 → CTA」这种移动端顺序可以只靠
 *     `order` 表达，不用复制一份模板。
 *
 * 保留的行为：`shop-click` / `learn-more-click` 事件、会员速览的 `hasBenefits`
 * 契约判断（`!== undefined`）、`--i` 入场序号。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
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

const ROTATE_MS = 7000

const router = useRouter()
const heroStore = useHeroStore()
const shopStore = useShopStore()
const themeStore = useThemeStore()
const { shopInfo } = storeToRefs(shopStore)
const shopLoading = computed(() => shopStore.loading)

const benefits = computed(() => heroStore.benefits || {})

/** 招牌商品：取商品列表前三件（列表本身已按服务端排序） */
const picks = computed(() => (shopInfo.value || []).slice(0, 3))

const activeIndex = ref(0)
const paused = ref(false)

const activePick = computed(() => picks.value[activeIndex.value] || picks.value[0] || {})

/** 商品数量变化（首屏数据晚于渲染到达）时把索引收回范围内 */
watch(picks, (list) => {
  if (activeIndex.value > list.length - 1) activeIndex.value = 0
})

/* ── 自动轮播：四条停止条件 ─────────────────────────────────────
 * 定时器只在「有 2 件以上、没暂停、没减弱动效」时跑；用 watch 管暂停状态，
 * 避免在 setInterval 里每秒判断一次。
 */
let rotateTimer = null
let reduceMotion = false

const stopRotate = () => {
  if (rotateTimer) {
    clearInterval(rotateTimer)
    rotateTimer = null
  }
}

const startRotate = () => {
  stopRotate()
  if (reduceMotion || paused.value || picks.value.length < 2) return
  rotateTimer = setInterval(() => {
    if (document.hidden) return
    activeIndex.value = (activeIndex.value + 1) % picks.value.length
  }, ROTATE_MS)
}

watch([paused, picks], startRotate)

const select = (index) => {
  activeIndex.value = index
  // 手选之后重新计时：否则刚点的这张可能只剩 1s 就被换走
  startRotate()
}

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

const handleVisibility = () => {
  if (document.hidden) stopRotate()
  else startRotate()
}

onMounted(() => {
  // 失败也不打扰用户：面板拿不到数据时只是不长出「速览」这一块
  heroStore.fetchPersona({ silent: true })

  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.addEventListener('visibilitychange', handleVisibility)
  startRotate()
})

onBeforeUnmount(() => {
  stopRotate()
  document.removeEventListener('visibilitychange', handleVisibility)
})

const handleShopNow = () => {
  emit('shop-click')
}

const handleLearnMore = () => {
  emit('learn-more-click')
  // 分类区在 4.37.0 从首页移除（导航栏已有入口），「了解更多」改为落到商品区
  domUtils.smoothScroll('#hot-products-section')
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

/* ── 背景：两层漂移星点 + 闪烁层 + 辉光 + 流星 ────────────────── */
.hero-sky {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.hero-sky-stars {
  position: absolute;
  inset: -15%;
  /* 一个 120px 的格子里放 6 颗星点，平铺后是均匀但不规则的星野。
     颜色取主题强调色，深浅两套主题都不用另写一行 —— 亮色下是星尘，暗色下是夜空。 */
  background-image:
    radial-gradient(1.6px 1.6px at 18% 22%, color-mix(in srgb, var(--accent) 62%, transparent), transparent),
    radial-gradient(1.2px 1.2px at 62% 14%, color-mix(in srgb, var(--accent) 48%, transparent), transparent),
    radial-gradient(1.6px 1.6px at 78% 68%, color-mix(in srgb, var(--accent) 54%, transparent), transparent),
    radial-gradient(1.2px 1.2px at 34% 74%, color-mix(in srgb, var(--accent) 42%, transparent), transparent),
    radial-gradient(1.2px 1.2px at 92% 34%, color-mix(in srgb, var(--accent) 38%, transparent), transparent),
    radial-gradient(2px 2px at 8% 52%, color-mix(in srgb, var(--accent) 30%, transparent), transparent);
  background-size: 120px 120px;
  background-repeat: repeat;
  animation: sky-drift 52s linear infinite;
}

/* 第二层更疏、更慢、反向：两层不同速度才有深度，同速等于一张静态贴图 */
.hero-sky-stars--far {
  background-size: 300px 300px;
  opacity: 0.7;
  animation: sky-drift-reverse 96s linear infinite;
}

/* 闪烁层：更亮的稀疏星点，只做明暗，不做位移 —— 位移交给上面两层 */
.hero-sky-twinkle {
  position: absolute;
  inset: -15%;
  background-image:
    radial-gradient(2.4px 2.4px at 22% 36%, color-mix(in srgb, var(--accent) 70%, transparent), transparent),
    radial-gradient(2px 2px at 68% 58%, color-mix(in srgb, var(--accent) 60%, transparent), transparent),
    radial-gradient(2.6px 2.6px at 44% 84%, color-mix(in srgb, var(--accent) 52%, transparent), transparent);
  background-size: 240px 240px;
  background-repeat: repeat;
  animation: sky-twinkle 7s ease-in-out infinite;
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
  animation: sky-glow 18s ease-in-out infinite;
}

/* 流星：一条 200px 的渐变细线，斜向下掠过上半屏。周期远大于可见时长，
   所以大多数时刻屏幕是安静的，偶尔才有一道。 */
.hero-sky-meteor {
  position: absolute;
  width: 200px;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in srgb, var(--accent) 70%, transparent),
    transparent
  );
  opacity: 0;
  transform: rotate(-16deg);
}

.hero-sky-meteor--one {
  top: 16%;
  left: 6%;
  animation: sky-meteor 14s linear infinite;
}

.hero-sky-meteor--two {
  top: 8%;
  left: 46%;
  width: 140px;
  animation: sky-meteor 23s linear 7s infinite;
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

/* 三条承诺：横向排、发丝竖线分隔 */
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

/* ── 右侧展台 ───────────────────────────────────────────────── */
.hero-stage {
  display: flex;
  flex-direction: column;
  gap: var(--ec-space-3);
  min-width: 0;
}

.hero-stage-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--ec-space-3);
}

.hero-stage-eyebrow {
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  font-weight: var(--fw-label);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin: 0;
}

/* 计数用等宽数字：01 → 02 → 03 切换时不抖列宽 */
.hero-stage-count {
  display: inline-flex;
  align-items: baseline;
  gap: calc(var(--space-unit) * 0.5);
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
}

.hero-stage-count-current {
  color: var(--accent);
  font-weight: var(--fw-label);
}

.hero-stage-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 84px;
  gap: var(--ec-space-3);
  align-items: start;
}

/* 主图：竖幅 4/5，比 16/10 更像橱窗；max-height 按视口收，矮屏不把页脚顶出折线 */
.hero-stage-frame {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0;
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

.hero-stage-frame:hover,
.hero-stage-frame:focus-visible {
  transform: translateY(calc(var(--space-unit) * -0.5));
  border-color: color-mix(in srgb, var(--accent) 40%, var(--border));
  box-shadow: var(--shadow-card-hover);
}

.hero-stage-cover {
  position: relative;
  display: block;
  aspect-ratio: 4 / 5;
  max-height: min(46vh, 460px);
  overflow: hidden;
  background: var(--ec-grad-brand);
}

.hero-stage-cover :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* 方形商品图（640×640）放进竖幅框，纵向偏上取景：图底常有一行说明字，
     居中裁会把它切成半截贴在边缘上，比偏上裁更像「图片没加载好」。 */
  object-position: center 38%;
}

.hero-stage-caption {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--ec-space-2);
  padding: calc(var(--space-unit) * 1.5) calc(var(--space-unit) * 1.75) calc(var(--space-unit) * 0.5);
}

.hero-stage-name {
  min-width: 0;
  overflow: hidden;
  font-size: var(--fs-h3);
  font-weight: var(--fw-label);
  color: var(--text-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero-stage-price {
  flex: none;
  display: inline-flex;
  align-items: baseline;
  color: var(--accent);
}

.hero-stage-price-sym {
  font-size: var(--ec-caption-size);
}

.hero-stage-price-int {
  font-family: var(--ec-font-num);
  font-size: var(--fs-h2);
  font-variant-numeric: tabular-nums;
  font-weight: var(--fw-heading);
}

.hero-stage-price-dec {
  font-family: var(--ec-font-num);
  font-size: var(--ec-caption-size);
  font-variant-numeric: tabular-nums;
}

/* 「查看商品」是提示而不是第二个按钮：小字 + 箭头，贴在说明栏下方 */
.hero-stage-hint {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--space-unit) * 0.5);
  padding: 0 calc(var(--space-unit) * 1.75) calc(var(--space-unit) * 1.5);
  font-size: var(--ec-caption-size);
  font-weight: var(--fw-label);
  color: var(--ec-text-link);
}

.hero-stage-rail {
  display: flex;
  flex-direction: column;
  gap: var(--ec-space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* 骨架：形状与真展台一致（大图 + 三枚缩略图），数据到达时不会跳版 */
.hero-stage-skeleton-cover {
  display: block;
  aspect-ratio: 4 / 5;
  max-height: min(46vh, 460px);
  border-radius: var(--radius-card);
}

.hero-stage-skeleton-thumb {
  display: block;
  width: 84px;
  aspect-ratio: 1 / 1;
  border-radius: var(--radius-media);
}

.hero-stage-thumb {
  position: relative;
  display: block;
  width: 84px;
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  background: var(--bg-surface-2);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-media);
  transition: border-color var(--transition-interactive), opacity var(--transition-interactive);
  opacity: 0.66;
}

.hero-stage-thumb:hover,
.hero-stage-thumb:focus-visible {
  opacity: 1;
}

/* 当前项：实心描边走强调色 + 完全不透明，其余降到 66% —— 只靠明度区分，
   不加阴影不加放大，缩略图排得太挤时放大反而会互相压边。 */
.hero-stage-thumb.is-active {
  opacity: 1;
  border-color: var(--accent);
  box-shadow: 0 0 0 var(--stroke-width) var(--accent);
}

.hero-stage-thumb-cover {
  display: block;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background: var(--ec-grad-brand);
}

.hero-stage-thumb-cover :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 38%;
}

/* 编号只挂当前项：三枚缩略图各带一块白标签会把 84px 的图压成碎片，
   而「现在是第几张」由上方计数 + 当前项描边已经说明，编号在这里是冗余的装饰 */
.hero-stage-thumb-index {
  position: absolute;
  bottom: calc(var(--space-unit) * 0.5);
  left: calc(var(--space-unit) * 0.75);
  display: none;
  padding: 0 calc(var(--space-unit) * 0.5);
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  color: var(--text-primary);
  background: var(--bg-surface);
  border-radius: var(--radius-pill);
}

.hero-stage-thumb.is-active .hero-stage-thumb-index {
  display: inline-block;
}

.hero-stage-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ec-space-3);
}

/* 小圆点只做「第几张」的冗余提示（屏幕阅读器走 aria-current，这里 aria-hidden） */
.hero-stage-dots {
  display: flex;
  gap: calc(var(--space-unit) * 0.75);
  margin: 0;
  padding: 0;
  list-style: none;
}

.hero-stage-dot {
  width: 5px;
  height: 5px;
  background: var(--divider);
  border-radius: var(--radius-pill);
  transition: background-color var(--transition-interactive), width var(--transition-interactive);
}

.hero-stage-dot.is-active {
  width: 16px;
  background: var(--accent);
}

.hero-stage-more {
  display: inline-flex;
  align-items: center;
  gap: var(--ec-space-1);
  padding: var(--ec-space-1) var(--ec-space-2);
  font-size: var(--fs-sm);
  font-weight: var(--fw-label);
  color: var(--ec-text-link);
  text-decoration: none;
  border-radius: var(--radius-pill);
}

.hero-stage-more:hover {
  text-decoration: underline;
}

.hero-stage-more:focus-visible {
  outline: none;
  box-shadow: var(--ec-ring);
}

/* ── 背景动效 ──────────────────────────────────────────────── */
@keyframes sky-drift {
  to {
    transform: translate3d(-120px, -90px, 0);
  }
}

@keyframes sky-drift-reverse {
  to {
    transform: translate3d(80px, 60px, 0);
  }
}

@keyframes sky-twinkle {
  0%,
  100% {
    opacity: 0.35;
  }
  45% {
    opacity: 0.95;
  }
  70% {
    opacity: 0.55;
  }
}

@keyframes sky-glow {
  0%,
  100% {
    opacity: 0.55;
    transform: scale(1);
  }
  50% {
    opacity: 0.92;
    transform: scale(1.06);
  }
}

/* 流星：前 70% 时间不可见，之后 12% 内划过并淡出，剩余时间停在屏外 */
@keyframes sky-meteor {
  0%,
  62% {
    opacity: 0;
    transform: translate3d(0, 0, 0) rotate(-16deg);
  }
  68% {
    opacity: 0.9;
  }
  78% {
    opacity: 0;
    transform: translate3d(320px, 130px, 0) rotate(-16deg);
  }
  100% {
    opacity: 0;
    transform: translate3d(320px, 130px, 0) rotate(-16deg);
  }
}

/* 系统开了「减弱动态效果」：星野、流星、辉光全部静止 */
@media (prefers-reduced-motion: reduce) {
  .hero-sky-stars,
  .hero-sky-stars--far,
  .hero-sky-twinkle,
  .hero-sky-glow,
  .hero-sky-meteor {
    animation: none;
  }
}

/* ── 响应式：断点统一 1199 / 991 / 767 / 575 ────────────────── */
@media (max-width: 1199px) {
  .hero-inner {
    gap: var(--ec-space-8);
  }

  .hero-stage-body {
    grid-template-columns: minmax(0, 1fr) 72px;
  }

  .hero-stage-thumb {
    width: 72px;
  }
}

/* 740–991：单列，展台在文字下方，横向 3 个缩略图 */
@media (max-width: 991px) {
  .hero-inner {
    grid-template-columns: minmax(0, 1fr);
    min-height: calc(100svh - var(--navbar-height));
    gap: var(--ec-space-6);
  }

  .hero-subtitle {
    max-width: 46ch;
  }

  .hero-stage-body {
    grid-template-columns: minmax(0, 1fr) 96px;
  }

  .hero-stage-cover {
    aspect-ratio: 16 / 10;
    max-height: min(32vh, 320px);
  }

  .hero-stage-thumb {
    width: 96px;
  }
}

/*
 * 手机端（≤767）：按手机用户的重排 —— 标题之后立刻给商品，导语与 CTAA 退到后面。
 *
 * `.hero-content { display: contents }` 让文字块不再是盒子，它的子项直接成为
 * 首屏栅格的子项，所以这里可以用 order 把「标题 → 展台 → 导语 → CTA → 承诺」
 * 排出来，而不用复制一份移动端模板。
 */
@media (max-width: 767px) {
  .hero-inner {
    display: flex;
    flex-direction: column;
    /* 内容比一屏短时上下均分留白；比一屏长时从顶部开始排，不会把标题推出屏幕 */
    justify-content: center;
    align-items: stretch;
    gap: var(--ec-space-2);
    /* 手机首屏的「一屏」要扣掉底部固定导航：否则最后一条内容会被压进导航条下面 */
    min-height: calc(100svh - var(--navbar-height) - var(--bottom-nav-height));
    padding: calc(var(--space-unit) * 3) calc(var(--container-padding) * var(--mobile-padding-scale))
      calc(var(--space-unit) * 2);
  }

  .hero-content {
    display: contents;
  }

  .hero-eyebrow {
    order: 1;
  }

  .hero-title {
    order: 2;
    font-size: var(--fs-hero);
    line-height: 1.08;
  }

  .hero-stage {
    order: 3;
    margin-block: calc(var(--space-unit) * 0.5);
  }

  .hero-subtitle {
    order: 4;
    max-width: none;
    font-size: var(--fs-body);
    line-height: 1.65;
  }

  .hero-actions {
    order: 5;
    margin-top: 0;
  }

  .hero-features {
    order: 6;
    margin-top: 0;
    gap: calc(var(--space-unit) * 0.5) var(--ec-space-3);
    font-size: var(--ec-caption-size);
  }

  /* 手机上三条承诺压成一行小字：它们的作用是「让第一次来的人放心」，
     不需要各占一块胶囊；同时把每个 chip 的内边距与边框去掉，省下 ≈12px 高度。 */
  .hero-feature {
    gap: calc(var(--space-unit) * 0.5);
    font-size: var(--ec-caption-size);
  }

  .hero-feature + .hero-feature::before {
    margin-right: var(--ec-space-1);
  }

  .hero-members {
    order: 7;
  }

  /* 手机上展台不再并排缩略图：主图在上，三个圆角小图并排在下方（点击换页） */
  .hero-stage-body {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ec-space-2);
  }

  .hero-stage-rail {
    flex-direction: row;
    justify-content: flex-start;
    gap: var(--ec-space-2);
  }

  .hero-stage-thumb {
    width: calc(var(--space-unit) * 5.5);
  }

  /* 主图在手机上取 16/10：竖幅会把首屏下半屏全吃掉，商品却只看得到一小段；
     同一屏还要放下标题、导语、CTA 与三条承诺，所以宁可看图宽一些 */
  .hero-stage-cover {
    aspect-ratio: 16 / 10;
    max-height: min(28vh, 240px);
  }

  .hero-stage-caption {
    padding: calc(var(--space-unit) * 1.25) calc(var(--space-unit) * 1.5)
      calc(var(--space-unit) * 0.25);
  }

  .hero-stage-name {
    font-size: var(--fs-sm);
  }

  .hero-stage-price-int {
    font-size: var(--fs-h3);
  }

  .hero-stage-hint {
    display: none;
  }

  .hero-stage-eyebrow {
    letter-spacing: 0.1em;
  }

  /* 手机上缩略图本身就是「第几张」的指示器，圆点与「看全部商品」都在下一屏有替代入口，
     这一行整条去掉，把 ≈34px 还给承诺那行 */
  .hero-stage-foot {
    display: none;
  }
}

/*
 * 窄手机（≤575）：CTA 主次分明 —— 主按钮满宽，次按钮退成文字链；
 * 承诺压成一行滚动小胶囊，不再占三行。
 */
@media (max-width: 575px) {
  .hero-actions {
    flex-direction: column;
    align-items: stretch;
  }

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

  .hero-features {
    flex-wrap: wrap;
    gap: calc(var(--space-unit) * 0.5) var(--ec-space-2);
    padding-bottom: 0;
  }

  /* 一行小字时不再用竖线分隔：横排挤在一起，线会像断开的边框 */
  .hero-feature + .hero-feature::before {
    content: none;
  }

  .hero-feature {
    flex: none;
    padding: 0;
    font-size: var(--ec-micro-size);
    background: transparent;
    border: 0;
    border-radius: 0;
  }

  .hero-title {
    font-size: clamp(30px, 9vw, 40px);
  }
}
</style>
