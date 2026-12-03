<template>
  <section class="hero">
    <!--
      背景「星野」层（4.38.0 修正）

      为什么还是 CSS 点阵：站点叫「星辰商行」，星野是品牌语义的一部分。

      4.37.0 的两个 bug 与根因：
        1. **「动画后会突然一闪」**：`sky-drift` 把平铺纹理位移了 (-120px, -90px)，
           而格子是 120×120 —— 水平 120 是整数倍（无缝），垂直 90 不是，所以每 52s
           一轮结束时垂直方向会瞬间跳回 0（跳 30px），整片星野跟着闪一下。
           **平铺纹理的位移必须是对应格子尺寸的整数倍**，否则永远有接缝跳变。
        2. **「突然一个亮线滑下来」**：那是流星。一个与内容无关、只能被解释成
           「装饰」的动效，违反「动效只解释变化，不表演」（总纲 9）。已整层删除。
      现在的动效只剩「缓慢的视差」与「极小幅度的明暗」，两者都没有可注意的事件：
        1. 近层星点：52s 漂一格 120×120（左上斜移，无缝循环）；
        2. 远层星点：96s 反向漂一格 300×300（视差）；
        3. 闪烁层：26s 明暗 0.40 ↔ 0.58（幅度刻意压在噪声级，不再是「一闪」）；
        4. 辉光：34s 呼吸 0.50 ↔ 0.62。
      全部只动 transform / opacity，不触发重排；`prefers-reduced-motion` 下全停。
    -->
    <div class="hero-sky" aria-hidden="true">
      <span class="hero-sky-stars"></span>
      <span class="hero-sky-stars hero-sky-stars--far"></span>
      <span class="hero-sky-twinkle"></span>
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
        右栏「轨道陈列」（4.38.0 全新设计）

        上一版是「主图 + 一列缩略图」，读起来像电商后台的图集控件：缩略图既是导航
        又要承载商品信息，一块 84px 的方块里挤着封面、编号和描边，信息密度与体量
        都不成立。这一版换一个构图：

          · 商品**立在轨道中心**，两条极淡的椭圆环从左右两侧切过画面 —— 与品牌
            徽标（行星 + 光环）同一套视觉语言，记忆点是「被星环抱着的商品」；
          · 换页器不再是缩略图，而是**轨道上的三个节点**：等宽数字 01/02/03，当前
            节点落成实心强调色。缩略图的信息（长什么样）由主图承担，节点只回答
            「第几件」，两者不再互相兼职；
          · 换页用交叉淡入（280ms），没有横向位移 —— 商品是「显影」而不是「滑过」。

        自动轮播 7s 一次，四条停止条件：悬停、键盘聚焦、页面不可见、系统减弱动效。
        没有进度条就没有「还要多久」的焦虑，进度由节点与等宽计数共同表达。
      -->
      <div
        v-if="picks.length"
        class="hero-orbit u-enter"
        :style="{ '--i': 2 }"
        @mouseenter="paused = true"
        @mouseleave="paused = false"
        @focusin="paused = true"
        @focusout="paused = false"
      >
        <p class="hero-orbit-eyebrow">{{ HERO.picksEyebrow }}</p>

        <div class="hero-orbit-canvas">
          <span class="hero-orbit-ring hero-orbit-ring--outer" aria-hidden="true"></span>
          <span class="hero-orbit-ring hero-orbit-ring--inner" aria-hidden="true"></span>

          <button
            type="button"
            class="hero-orbit-frame"
            :aria-label="`查看商品 ${productName(activePick)}`"
            @click="openProduct(activePick)"
          >
            <Transition name="hero-orbit-swap" mode="out-in">
              <span :key="activePick.id" class="hero-orbit-cover">
                <SmartImage
                  :src="activePick.main_image_url || activePick.image"
                  :alt="productName(activePick)"
                  fallback-icon="shopping-bag"
                />
              </span>
            </Transition>
          </button>
        </div>

        <div class="hero-orbit-meta">
          <span class="hero-orbit-name">{{ productName(activePick) }}</span>
          <span class="hero-orbit-price">
            <span class="hero-orbit-price-sym">{{ priceOf(activePick).prefix }}</span>
            <span class="hero-orbit-price-int">{{ priceOf(activePick).integer }}</span>
            <span v-if="priceOf(activePick).decimals" class="hero-orbit-price-dec">
              .{{ priceOf(activePick).decimals }}
            </span>
          </span>
        </div>

        <div class="hero-orbit-nav">
          <ol class="hero-orbit-nodes">
            <li v-for="(product, index) in picks" :key="product.id">
              <button
                type="button"
                class="hero-orbit-node"
                :class="{ 'is-active': index === activeIndex }"
                :aria-label="`切换到第 ${index + 1} 件招牌商品：${productName(product)}`"
                :aria-current="index === activeIndex ? 'true' : undefined"
                @click="select(index)"
              >
                {{ formatOrder(index) }}
              </button>
            </li>
          </ol>

          <router-link class="hero-orbit-more" to="/hot">
            {{ HERO.picksAction }}
            <AppIcon name="chevron-right" />
          </router-link>
        </div>
      </div>

      <!--
        数据未到时的占位：商品接口慢于首帧时右侧会空出一大块，看起来像首屏做坏了。
        用一个与轨道陈列同结构的骨架撑住版面；只在「确实在加载」时出现 —— 加载失败
        （error）时宁可不显示，也不要留一个永远不消失的灰块。
      -->
      <div v-else-if="shopLoading" class="hero-orbit hero-orbit--skeleton" aria-hidden="true">
        <p class="hero-orbit-eyebrow">{{ HERO.picksEyebrow }}</p>

        <div class="hero-orbit-canvas">
          <span class="hero-orbit-skeleton-cover u-skeleton"></span>
        </div>

        <div class="hero-orbit-nav">
          <ol class="hero-orbit-nodes">
            <li v-for="index in 3" :key="index">
              <span class="hero-orbit-skeleton-node u-skeleton"></span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
/**
 * 首页首屏（4.38.0）
 *
 * 这一版只动右侧与背景，左侧文案、会员速览与手机端 order 重排都沿用前几轮的结论：
 *
 *  1. **右栏换成「轨道陈列」**：商品立在两条极淡的椭圆环中心，换页器是环上的三个
 *     等宽数字节点（不再是缩略图）。自动轮播 7s，悬停 / 聚焦 / 页面不可见 /
 *     减弱动效时停。
 *  2. **星野修掉两处「故障感」**：平铺纹理的位移改成格子尺寸的整数倍（原来垂直
 *     90px 对 120px 格子，一轮结束时跳 30px，看起来就是「突然一闪」）；流星整层
 *     删除 —— 一个与内容无关、只能被读成装饰的动效，不如没有。
 *  3. **手机端顺序不变**：`.hero-content { display: contents }` 让文字块直接成为
 *     首屏栅格的子项，「标题 → 陈列 → 导语 → CTA → 承诺」只靠 `order` 表达。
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

/* ── 背景：两层无缝漂移星点 + 极轻闪烁 + 辉光 ─────────────────── */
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
  animation: sky-twinkle 26s ease-in-out infinite;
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
  animation: sky-glow 34s ease-in-out infinite;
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

/* ── 右侧「轨道陈列」 ─────────────────────────────────────── */
.hero-orbit {
  display: grid;
  justify-items: center;
  gap: var(--ec-space-4);
  min-width: 0;
}

.hero-orbit-eyebrow {
  justify-self: stretch;
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  font-weight: var(--fw-label);
  letter-spacing: 0.14em;
  text-align: center;
  text-transform: uppercase;
  color: var(--text-muted);
}

.hero-orbit-canvas {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  /* 环要切出画面左右，上下留出余量，否则会被父级的裁切压成一条弧 */
  padding-block: calc(var(--space-unit) * 2.5);
}

/* 两条轨道环：外虚内实，只负责「把商品围起来」。透明度一旦高过主图，
   商品就变成环的插图 —— 所以压到强调色的 26% / 16% */
.hero-orbit-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  border-radius: 50%;
  pointer-events: none;
  translate: -50% -50%;
}

.hero-orbit-ring--outer {
  width: calc(100% + var(--space-unit) * 10);
  height: calc(100% - var(--space-unit) * 2);
  border: var(--stroke-width) dashed color-mix(in srgb, var(--accent) 38%, transparent);
}

.hero-orbit-ring--inner {
  width: calc(100% + var(--space-unit) * 3);
  height: calc(100% - var(--space-unit) * 8);
  border: var(--stroke-width) solid color-mix(in srgb, var(--accent) 24%, transparent);
}

.hero-orbit-frame {
  position: relative;
  display: block;
  width: min(100%, 380px);
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  background: var(--bg-surface);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-panel);
  box-shadow: var(--shadow-card);
  transition: transform var(--transition-interactive), box-shadow var(--transition-interactive),
    border-color var(--transition-interactive);
}

.hero-orbit-frame:hover,
.hero-orbit-frame:focus-visible {
  transform: translateY(calc(var(--space-unit) * -0.5));
  border-color: color-mix(in srgb, var(--accent) 40%, var(--border));
  box-shadow: var(--shadow-card-hover);
}

/* 竖幅 4/5 比 16/10 更接近商品页主图，也更像橱窗。
   宽度跟随外框（100%），高度由比例推出来 —— 上一版给 max-height 收口，
   结果竖幅被压矮、宽度不跟着收，右侧漏出一条白边 */
.hero-orbit-cover {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 5;
  /* 矮屏（如 1424×715）上 4/5 竖幅会把节点与「看全部商品」推出折线；
     收高度而不是收宽度 —— 收宽度会再次漏出白边 */
  max-height: min(58svh, 480px);
  overflow: hidden;
  background: var(--ec-grad-brand);
}

.hero-orbit-cover :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* 方形商品图（640×640）放进竖幅框，纵向偏上取景：图底常有一行说明字，
     居中裁会把它切成半截贴在边缘上，比偏上裁更像「图片没加载好」 */
  object-position: center 38%;
}

/* 换页：两帧之间交叉淡入，没有横向位移 —— 商品是「显影」而不是「滑过」 */
.hero-orbit-swap-enter-active,
.hero-orbit-swap-leave-active {
  transition: opacity var(--ec-dur-base) var(--ec-ease-out),
    transform var(--ec-dur-base) var(--ec-ease-out);
}

.hero-orbit-swap-enter-from {
  opacity: 0;
  transform: scale(1.015);
}

.hero-orbit-swap-leave-to {
  opacity: 0;
  transform: scale(0.99);
}

.hero-orbit-meta {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--ec-space-3);
  width: min(100%, 380px);
  margin: 0;
}

.hero-orbit-name {
  min-width: 0;
  overflow: hidden;
  font-size: var(--fs-h3);
  font-weight: var(--fw-label);
  color: var(--text-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero-orbit-price {
  flex: none;
  display: inline-flex;
  align-items: baseline;
  color: var(--accent);
}

.hero-orbit-price-sym {
  font-size: var(--ec-caption-size);
}

.hero-orbit-price-int {
  font-family: var(--ec-font-num);
  font-size: var(--fs-h2);
  font-variant-numeric: tabular-nums;
  font-weight: var(--fw-heading);
}

.hero-orbit-price-dec {
  font-family: var(--ec-font-num);
  font-size: var(--ec-caption-size);
  font-variant-numeric: tabular-nums;
}

/* 节点行被一条发丝线穿过：读作「轨道的那根弦」，节点是挂在弦上的刻度 */
.hero-orbit-nav {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ec-space-3);
  width: 100%;
}

.hero-orbit-nav::before {
  content: '';
  position: absolute;
  top: 50%;
  right: 0;
  left: 0;
  height: var(--stroke-width);
  background: var(--divider);
}

.hero-orbit-nodes {
  position: relative;
  display: flex;
  gap: var(--ec-space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* 节点只回答「第几件」：等宽数字 + 40×32 命中区，当前项落成实心强调色。
   商品长什么样由主图承担，两者不再互相兼职 */
.hero-orbit-node {
  display: grid;
  place-items: center;
  width: calc(var(--space-unit) * 5);
  height: calc(var(--space-unit) * 4);
  padding: 0;
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
  background: var(--bg-surface);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-pill);
  transition: color var(--transition-interactive), background-color var(--transition-interactive),
    border-color var(--transition-interactive);
}

.hero-orbit-node:hover,
.hero-orbit-node:focus-visible {
  border-color: color-mix(in srgb, var(--accent) 45%, var(--border));
  color: var(--text-primary);
}

.hero-orbit-node.is-active {
  color: var(--text-on-accent);
  background: var(--accent);
  border-color: var(--accent);
}

.hero-orbit-more {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--ec-space-1);
  padding: var(--ec-space-1) var(--ec-space-2);
  font-size: var(--fs-sm);
  font-weight: var(--fw-label);
  color: var(--ec-text-link);
  text-decoration: none;
  background: var(--bg-surface);
  border-radius: var(--radius-pill);
}

.hero-orbit-more:hover {
  text-decoration: underline;
}

.hero-orbit-more:focus-visible {
  outline: none;
  box-shadow: var(--ec-ring);
}

/* 骨架：形状与真陈列一致（竖幅主图 + 三个节点），数据到达时不会跳版 */
.hero-orbit-skeleton-cover {
  display: block;
  width: min(100%, 380px);
  aspect-ratio: 4 / 5;
  border-radius: var(--radius-panel);
}

.hero-orbit-skeleton-node {
  display: block;
  width: calc(var(--space-unit) * 5);
  height: calc(var(--space-unit) * 4);
  border-radius: var(--radius-pill);
}

/* ── 背景动效 ──────────────────────────────────────────────── */
/* 位移严格等于平铺格子的整数倍：120×120 的格子就漂 -120,-120；
   300×300 的格子就漂 +300,+300。任何「非整数倍」都会在循环回到起点时跳一下。 */
@keyframes sky-drift {
  to {
    transform: translate3d(-120px, -120px, 0);
  }
}

@keyframes sky-drift-reverse {
  to {
    transform: translate3d(300px, 300px, 0);
  }
}

/* 明暗幅度 ±8%：低于「可被注意」的阈值，只留一点呼吸 */
@keyframes sky-twinkle {
  0%,
  100% {
    opacity: 0.42;
  }
  50% {
    opacity: 0.5;
  }
}

@keyframes sky-glow {
  0%,
  100% {
    opacity: 0.5;
    transform: scale(1);
  }
  50% {
    opacity: 0.62;
    transform: scale(1.02);
  }
}

/* 系统开了「减弱动态效果」：星野与辉光全部静止，换页交叉淡入也取消位移 */
@media (prefers-reduced-motion: reduce) {
  .hero-sky-stars,
  .hero-sky-stars--far,
  .hero-sky-twinkle,
  .hero-sky-glow {
    animation: none;
  }

  .hero-orbit-swap-enter-from,
  .hero-orbit-swap-leave-to {
    transform: none;
  }
}

/* ── 响应式：断点统一 1199 / 991 / 767 / 575 ────────────────── */
@media (max-width: 1199px) {
  .hero-inner {
    gap: var(--ec-space-8);
  }

  .hero-orbit-frame {
    width: min(100%, 340px);
  }
}

/* 740–991：单列，陈列在文字下方，轨道环横向拉平一些 */
@media (max-width: 991px) {
  .hero-inner {
    /* align-content 默认 stretch 会把剩余高度摊进行间，看起来像「文字与陈列之间空一大条」 */
    grid-template-columns: minmax(0, 1fr);
    align-content: center;
    min-height: calc(100svh - var(--navbar-height));
    gap: var(--ec-space-6);
  }

  .hero-subtitle {
    max-width: 46ch;
  }

  .hero-orbit-frame {
    width: min(100%, 320px);
  }

  .hero-orbit-cover {
    aspect-ratio: 16 / 10;
    max-height: min(32vh, 320px);
  }
  .hero-orbit-ring--outer {
    width: calc(100% - var(--space-unit) * 2);
    height: calc(100% - var(--space-unit) * 6);
  }

  .hero-orbit-ring--inner {
    width: calc(100% - var(--space-unit) * 12);
    height: calc(100% - var(--space-unit) * 12);
  }
}

/*
 * 手机端（≤767）：按手机用户的重排 —— 标题之后立刻给商品，导语与 CTAA 退到后面。
 *
 * `.hero-content { display: contents }` 让文字块不再是盒子，它的子项直接成为
 * 首屏栅格的子项，所以这里可以用 order 把「标题 → 陈列 → 导语 → CTA → 承诺」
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

  .hero-orbit {
    order: 3;
    margin-block: calc(var(--space-unit) * 0.5);
    gap: var(--ec-space-2);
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

  /* 手机上不再有「并排缩略图」，节点本身就是换页器：
     它们在主图下方一行，环被压扁到几乎看不见，省下的高度还给承诺那行 */
  .hero-orbit-canvas {
    padding-block: calc(var(--space-unit) * 1.5);
  }

  .hero-orbit-ring--outer {
    width: calc(100% + var(--space-unit) * 5);
    height: calc(100% - var(--space-unit) * 1);
  }

  .hero-orbit-ring--inner {
    width: calc(100% + var(--space-unit) * 1.5);
    height: calc(100% - var(--space-unit) * 4);
  }

  /* 主图在手机上取 16/10：竖幅会把首屏下半屏全吃掉，商品却只看得到一小段；
     同一屏还要放下标题、导语、CTA 与三条承诺，所以宁可看图宽一些 */
  .hero-orbit-cover {
    aspect-ratio: 16 / 10;
    max-height: min(28vh, 240px);
  }

  .hero-orbit-meta {
    gap: var(--ec-space-2);
  }

  .hero-orbit-name {
    font-size: var(--fs-sm);
  }

  .hero-orbit-price-int {
    font-size: var(--fs-h3);
  }

  .hero-orbit-node {
    width: calc(var(--space-unit) * 4.5);
    height: calc(var(--space-unit) * 3.5);
  }

  .hero-orbit-more {
    font-size: var(--ec-caption-size);
  }

  /* 手机上画布就是那张 16/10 的封面，横跨整行的环会被屏幕两侧切断；
     改成「略宽但更高」的椭圆，环的上下弧从封面外露出来，读作轨道而不是被裁掉的圆 */
  .hero-orbit-ring--outer {
    width: calc(100% + var(--space-unit) * 2);
    height: calc(100% + var(--space-unit) * 8);
  }

  .hero-orbit-ring--inner {
    width: calc(100% + var(--space-unit) * 0.5);
    height: calc(100% + var(--space-unit) * 4);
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
