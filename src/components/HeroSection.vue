<template>
  <section class="hero">
    <!--
      背景「星野」层（4.39.0）

      为什么还是 CSS 点阵：站点叫「星辰商行」，星野是品牌语义的一部分。

      4.37.0 的两个 bug 与根因（4.38.0 已修，此处留档避免回退）：
        1. **「动画后会突然一闪」**：`sky-drift` 把平铺纹理位移了 (-120px, -90px)，
           而格子是 120×120 —— 水平 120 是整数倍（无缝），垂直 90 不是，所以每 52s
           一轮结束时垂直方向会瞬间跳回 0（跳 30px），整片星野跟着闪一下。
           **平铺纹理的位移必须是对应格子尺寸的整数倍**，否则永远有接缝跳变。
        2. **「突然一个亮线滑下来」**：那是流星。一个与内容无关、只能被解释成
           「装饰」的动效，违反「动效只解释变化，不表演」（总纲 9）。已整层删除。

      4.39.0 的加法都是「纵深」，不是「事件」：
        1. 近层星点：52s 漂一格 120×120（左上斜移，无缝循环）；
        2. 中层星点：78s 反向漂一格 200×200，尺寸介于远近之间 —— 三层才有真视差；
        3. 远层星点：96s 反向漂一格 300×300，几乎不动；
        4. 闪烁层：26s 明暗 0.40 ↔ 0.58（幅度压在噪声级，不再是「一闪」）；
        5. 星云：两团 accent / 紫的低透明度柔光，74s / 92s 缓慢漂移；
        6. 滚动视差：整层按 `scrollY * 0.14` 滞后上移（JS 只写一个 CSS 变量）；
        7. 辉光：34s 呼吸 0.50 ↔ 0.62。
      全部只动 transform / opacity，不触发重排；`prefers-reduced-motion` 下全停。
    -->
    <div ref="skyRef" class="hero-sky" aria-hidden="true">
      <span class="hero-sky-stars"></span>
      <span class="hero-sky-stars hero-sky-stars--mid"></span>
      <span class="hero-sky-stars hero-sky-stars--far"></span>
      <span class="hero-sky-stars hero-sky-stars--dust"></span>
      <span class="hero-sky-twinkle"></span>
      <span class="hero-sky-twinkle hero-sky-twinkle--fast"></span>
      <span class="hero-sky-nebula hero-sky-nebula--one"></span>
      <span class="hero-sky-nebula hero-sky-nebula--two"></span>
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
        右栏「橱窗」（4.39.0 全新设计 —— 不再是一个卡片）

        前两版都在「卡片」里做文章：主图 + 缩略图 rail、主图 + 环 + 节点。三次看下来
        只记住「一个框里放了张图」，说明问题不在框里怎么排，而在「框」本身：卡片是
        一件被框起来的物品，它天然把商品缩成一个控件；而首屏真正要卖的是东西本身。

        这一版把容器拆掉，换成一扇开向夜空的门：
          · 三面不闭合 —— 上、下贴着首屏的两条边，右侧伸出视口边缘（越界裁切），
            只留左侧一条发丝线与文案栏对齐；它读作「版面的一道竖栏」，而不是
            「浮在页面上的盒子」；
          · 商品图铺满整栏（cover，纵向偏上取景），左下角压商品名与价格，字压在
            自下而上的薄纱上 —— 深色商品底与浅色商品底都能读；
          · 换页器贴右缘竖排：01 / 02 / 03，当前项拉出一条 accent 竖线（刻度，不是圆点）；
          · 右下角一条「看全部商品 ›」引线，压在栏内。

        自动轮播 7s 一次，四条停止条件：悬停、键盘聚焦、页面不可见、系统减弱动效。
      -->
      <div v-if="picks.length" class="hero-window u-enter" :style="{ '--i': 2 }">
        <button
          type="button"
          class="hero-window-frame"
          :aria-label="`查看商品 ${productName(activePick)}`"
          @click="openProduct(activePick)"
          @mouseenter="paused = true"
          @mouseleave="paused = false"
          @focusin="paused = true"
          @focusout="paused = false"
        >
          <Transition name="hero-window-swap" mode="out-in">
            <span :key="activePick.id" class="hero-window-art">
              <SmartImage
                :src="activePick.main_image_url || activePick.image"
                :alt="productName(activePick)"
                fallback-icon="shopping-bag"
              />
            </span>
          </Transition>

          <span class="hero-window-scrim" aria-hidden="true"></span>

          <span class="hero-window-copy">
            <span class="hero-window-eyebrow">{{ HERO.picksEyebrow }}</span>
            <span class="hero-window-name">{{ productName(activePick) }}</span>
            <span class="hero-window-price">
              <span class="hero-window-price-sym">{{ priceOf(activePick).prefix }}</span>
              <span class="hero-window-price-int">{{ priceOf(activePick).integer }}</span>
              <span v-if="priceOf(activePick).decimals" class="hero-window-price-dec">
                .{{ priceOf(activePick).decimals }}
              </span>
            </span>
          </span>
        </button>

        <ol class="hero-window-ruler" aria-label="招牌商品换页">
          <li v-for="(product, index) in picks" :key="product.id">
            <button
              type="button"
              class="hero-window-tick"
              :class="{ 'is-active': index === activeIndex }"
              :aria-label="`切换到第 ${index + 1} 件招牌商品：${productName(product)}`"
              :aria-current="index === activeIndex ? 'true' : undefined"
              @click="select(index)"
            >
              {{ formatOrder(index) }}
            </button>
          </li>
        </ol>

        <router-link class="hero-window-more" to="/hot">
          {{ HERO.picksAction }}
          <AppIcon name="chevron-right" />
        </router-link>
      </div>

      <!--
        数据未到时的占位：与橱窗同尺寸同位置（不跳版），只在「确实在加载」时出现 ——
        加载失败（error）时宁可不显示，也不要留一个永远不消失的灰块。
      -->
      <div v-else-if="shopLoading" class="hero-window hero-window--skeleton" aria-hidden="true">
        <span class="hero-window-skeleton-art u-skeleton"></span>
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

/* ── 星野滚动视差 ────────────────────────────────────────────────
 * 首屏往下滚时，星野比内容「慢半拍」（等效于整体下移一点），这点错位就是纵深。
 * 只写一个 CSS 变量、只在 rAF 里写，所以不会随滚动频率触发样式重算；
 * 系统开了「减弱动态效果」时整段不接。
 */
const skyRef = ref(null)
let skyRaf = 0

const applySkyShift = () => {
  skyRaf = 0
  const el = skyRef.value
  if (!el) return
  // 只在一屏之内生效：滚过一屏后星野早已出画，再算就是白烧帧
  const shift = Math.min(window.scrollY || 0, window.innerHeight) * 0.14
  el.style.setProperty('--sky-shift', `${shift.toFixed(1)}px`)
}

const scheduleSkyShift = () => {
  if (reduceMotion || skyRaf) return
  skyRaf = requestAnimationFrame(applySkyShift)
}

onMounted(() => {
  // 失败也不打扰用户：面板拿不到数据时只是不长出「速览」这一块
  heroStore.fetchPersona({ silent: true })

  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.addEventListener('visibilitychange', handleVisibility)

  if (!reduceMotion) {
    window.addEventListener('scroll', scheduleSkyShift, { passive: true })
    scheduleSkyShift()
  }

  startRotate()
})

onBeforeUnmount(() => {
  stopRotate()
  document.removeEventListener('visibilitychange', handleVisibility)
  window.removeEventListener('scroll', scheduleSkyShift)
  if (skyRaf) cancelAnimationFrame(skyRaf)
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

/* ── 背景：四层无缝漂移星点 + 两层错峰闪烁 + 星云 + 辉光 ────────── */
.hero-sky {
  position: absolute;
  /* 四边各外扩一圈：视差与漂移都在推它，贴着边裁会露白 */
  inset: -6%;
  overflow: hidden;
  pointer-events: none;
  /* 滚动视差：JS 只更新这一个变量，位移留在合成层完成 */
  transform: translate3d(0, var(--sky-shift, 0px), 0);
  will-change: transform;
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

/* 第二层（中层）：更疏、更慢、反向，尺寸介于远近之间 —— 三层不同速度才有纵深 */
.hero-sky-stars--mid {
  background-image:
    radial-gradient(1.8px 1.8px at 14% 44%, color-mix(in srgb, var(--accent) 46%, transparent), transparent),
    radial-gradient(1.4px 1.4px at 58% 78%, color-mix(in srgb, var(--accent) 40%, transparent), transparent),
    radial-gradient(1.8px 1.8px at 86% 18%, color-mix(in srgb, var(--accent) 36%, transparent), transparent);
  background-size: 200px 200px;
  opacity: 0.85;
  animation: sky-drift-mid 78s linear infinite reverse;
}

/* 第三层（远层）：最疏、最慢，几乎不动，只提供「无限远」的底 */
.hero-sky-stars--far {
  background-size: 300px 300px;
  opacity: 0.7;
  animation: sky-drift-reverse 96s linear infinite;
}

/* 第四层（尘埃层）：0.9~1.1px 的细密小点，比其它层都密但仍不抢眼。
   作用是填掉「大星点之间的空黑」，让星野有颗粒感而不是几颗孤立的光点 */
.hero-sky-stars--dust {
  inset: -10%;
  background-image:
    radial-gradient(0.9px 0.9px at 12% 8%, color-mix(in srgb, var(--accent) 26%, transparent), transparent),
    radial-gradient(1.1px 1.1px at 37% 61%, color-mix(in srgb, var(--accent) 22%, transparent), transparent),
    radial-gradient(0.9px 0.9px at 71% 27%, color-mix(in srgb, var(--accent) 24%, transparent), transparent),
    radial-gradient(1.1px 1.1px at 88% 79%, color-mix(in srgb, var(--accent) 20%, transparent), transparent),
    radial-gradient(0.9px 0.9px at 54% 91%, color-mix(in srgb, var(--accent) 18%, transparent), transparent);
  background-size: 150px 150px;
  opacity: 0.55;
  animation: sky-drift-dust 140s linear infinite;
}

/* 星空在天空里是「上密下疏」：越靠近地平线越稀。用遮罩做这一步，
   比再画一层渐变更省合成资源，也不会在文字背后压出灰块 */
.hero-sky-stars,
.hero-sky-stars--mid,
.hero-sky-stars--far,
.hero-sky-stars--dust,
.hero-sky-twinkle,
.hero-sky-twinkle--fast {
  mask-image: linear-gradient(to top, transparent 2%, black 34%, black 100%);
}

/* 星云：两团低透明度柔光。全屏均匀的点阵读起来像噪点，有疏有密才像天空。
   只做极慢漂移与呼吸，不产生可注意的事件 */
.hero-sky-nebula {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.hero-sky-nebula--one {
  top: -14%;
  right: 2%;
  width: 58vw;
  height: 48vw;
  max-width: 860px;
  max-height: 700px;
  background: radial-gradient(
    ellipse at 50% 50%,
    color-mix(in srgb, var(--accent) 17%, transparent),
    transparent 66%
  );
  animation: sky-nebula 74s ease-in-out infinite;
}

.hero-sky-nebula--two {
  bottom: -20%;
  left: -8%;
  width: 46vw;
  height: 40vw;
  max-width: 660px;
  max-height: 580px;
  background: radial-gradient(
    ellipse at 50% 50%,
    color-mix(in srgb, var(--ec-violet-500) 12%, transparent),
    transparent 68%
  );
  animation: sky-nebula 92s ease-in-out infinite reverse;
}

/* 闪烁层：更亮的稀疏星点，只做明暗，不做位移 —— 位移交给上面几层。
   两层用不同周期（26s / 9s）与不同星位，错开之后不会整片一起明灭 */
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

.hero-sky-twinkle--fast {
  background-image:
    radial-gradient(2px 2px at 33% 18%, color-mix(in srgb, var(--accent) 58%, transparent), transparent),
    radial-gradient(2.2px 2.2px at 84% 46%, color-mix(in srgb, var(--accent) 52%, transparent), transparent),
    radial-gradient(1.8px 1.8px at 8% 66%, color-mix(in srgb, var(--accent) 46%, transparent), transparent);
  background-size: 190px 190px;
  animation-duration: 9s;
  animation-delay: -3s;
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

/* 首屏容器：吃满一屏（svh 处理手机地址栏伸缩）
 *
 * 与 4.38.0 的差别：**右侧不再吃容器内边距**。
 * 橱窗要伸出视口右缘才读作「版面的一道竖栏」，所以容器宽度放满、只在左侧留出版心
 * 的对齐线（`max(container-padding, (100% - container-max)/2)`）；竖直方向的呼吸
 * 交给文案块自己（`.hero-content` 的 padding-block）—— 这样橱窗才能从容器顶端贯通
 * 到底端，而不是被上下内边距压成一个带留白的盒子。
 */
.hero-inner {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, min(42vw, 760px));
  align-items: stretch;
  gap: clamp(var(--ec-space-4), 3vw, var(--ec-space-12));
  min-height: calc(100svh - var(--navbar-height));
  padding-left: max(var(--container-padding), calc((100% - var(--container-max)) / 2));
  padding-right: 0;
}

.hero-content {
  display: flex;
  flex-direction: column;
  align-self: center;
  gap: var(--ec-space-4);
  min-width: 0;
  padding-block: clamp(48px, 8vh, 112px) clamp(40px, 7vh, 96px);
  padding-right: var(--ec-space-2);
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

/* ── 右侧「橱窗」 ─────────────────────────────────────────────
 * 四件事让它不像卡片：
 *   1) 没有圆角、没有四边框（只有左侧一条发丝线）、没有阴影；
 *   2) 上下贴住首屏的两条边、右缘伸到视口外 —— 三面越界，读作版面竖栏；
 *   3) 名称 / 价格 / 刻度都压在图上，而不是排在框下面；
 *   4) 换页器是右缘的竖排刻度，不是一排圆点或缩略图。
 */
.hero-window {
  position: relative;
  align-self: stretch;
  min-width: 0;
  min-height: 100%;
}

.hero-window-frame {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  text-align: left;
  background: var(--ec-neutral-950);
  border: 0;
  border-left: var(--stroke-width) solid var(--divider);
}

.hero-window-frame:focus-visible {
  outline: none;
  box-shadow: var(--ec-ring);
}

.hero-window-art {
  position: absolute;
  inset: 0;
  display: block;
  overflow: hidden;
  /* 图的下缘自己「化进」夜底：示例素材的底部有一行自带说明字，
     给它压一层半透明薄纱只能把它压灰，压不掉；让它随图一起淡出才彻底。
     淡出用关键字 black/transparent，不写色值（EC L-01）。
     14% 处就压到 0 —— 15% 高度正是商品名那一带，再高一点图上文字就会透出来。 */
  mask-image: linear-gradient(to top, transparent 0%, transparent 17%, black 33%);
}

.hero-window-art :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* 方形商品图（640×640）铺进竖栏：纵向偏上取景，把主体留在画面上半部 */
  object-position: center 40%;
}

/* 双层薄纱：竖直一层把下半压到近实底（图上自带的文字与图形到这儿要消失），
   水平一层保左下角 —— 商品图左上、右下都可能很亮，只压竖直方向盖不住左缘。
   两层叠加后，图的上半部仍保持原样 */
.hero-window-scrim {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      to top,
      color-mix(in srgb, var(--ec-neutral-950) 88%, transparent) 0%,
      color-mix(in srgb, var(--ec-neutral-950) 54%, transparent) 30%,
      transparent 58%
    ),
    linear-gradient(
      to right,
      color-mix(in srgb, var(--ec-neutral-950) 46%, transparent) 0%,
      transparent 52%
    );
}

.hero-window-copy {
  position: absolute;
  right: clamp(var(--ec-space-6), 5vw, calc(var(--space-unit) * 9));
  bottom: clamp(var(--ec-space-6), 6vh, calc(var(--space-unit) * 10));
  left: clamp(var(--ec-space-5), 4vw, calc(var(--space-unit) * 8));
  display: grid;
  gap: var(--ec-space-3);
  color: var(--ec-white);
}

/* 标签本身不承载信息（右侧刻度已说明这是三件里的一件），
   它只负责把「这是精选」这件事说出口，所以压到最小、最淡 */
.hero-window-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: var(--ec-space-2);
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  font-weight: var(--fw-label);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--ec-white) 66%, transparent);
}

.hero-window-eyebrow::before {
  content: '';
  width: var(--ec-space-4);
  height: var(--stroke-width);
  background: var(--ec-white);
}

/* 名称最多两行：图上的字是标题，不是商品描述 */
.hero-window-name {
  display: -webkit-box;
  overflow: hidden;
  font-family: var(--font-display);
  font-size: clamp(var(--fs-h2), 2.1vw, calc(var(--space-unit) * 5));
  font-weight: var(--fw-display);
  letter-spacing: var(--tracking-display);
  line-height: 1.16;
  color: var(--ec-white);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.hero-window-price {
  display: inline-flex;
  align-items: baseline;
  gap: 2px;
  color: var(--ec-white);
}

.hero-window-price-sym {
  font-size: var(--ec-caption-size);
}

.hero-window-price-int {
  font-family: var(--ec-font-num);
  font-size: clamp(var(--fs-h2), 2vw, calc(var(--space-unit) * 4.5));
  font-variant-numeric: tabular-nums;
  font-weight: var(--fw-heading);
}

.hero-window-price-dec {
  font-family: var(--ec-font-num);
  font-size: var(--ec-caption-size);
  font-variant-numeric: tabular-nums;
}

/* 右缘刻度：竖排 01/02/03，当前项在左侧拉出一条 accent 竖线 */
.hero-window-ruler {
  position: absolute;
  top: 50%;
  right: clamp(var(--ec-space-3), 2.2vw, var(--ec-space-6));
  display: flex;
  flex-direction: column;
  gap: var(--ec-space-2);
  margin: 0;
  padding: 0;
  list-style: none;
  translate: 0 -50%;
}

.hero-window-tick {
  position: relative;
  display: grid;
  place-items: center;
  width: calc(var(--space-unit) * 3.5);
  height: calc(var(--space-unit) * 3);
  padding: 0;
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  font-variant-numeric: tabular-nums;
  color: color-mix(in srgb, var(--ec-white) 62%, transparent);
  background: transparent;
  border: 0;
  border-radius: var(--radius-pill);
  transition: color var(--transition-interactive);
}

.hero-window-tick:hover,
.hero-window-tick:focus-visible {
  color: var(--ec-white);
  outline: none;
  box-shadow: var(--ec-ring);
}

.hero-window-tick.is-active {
  color: var(--ec-white);
}

.hero-window-tick.is-active::before {
  content: '';
  position: absolute;
  top: 50%;
  left: calc(var(--space-unit) * -1.25);
  width: 2px;
  height: calc(var(--space-unit) * 2.5);
  background: var(--accent);
  translate: 0 -50%;
}

.hero-window-more {
  position: absolute;
  right: clamp(var(--ec-space-4), 3vw, var(--ec-space-8));
  bottom: clamp(var(--ec-space-3), 4vh, var(--ec-space-6));
  display: inline-flex;
  align-items: center;
  gap: var(--ec-space-1);
  padding: var(--ec-space-1) var(--ec-space-2);
  font-size: var(--fs-sm);
  font-weight: var(--fw-label);
  color: var(--ec-white);
  text-decoration: none;
  border-radius: var(--radius-pill);
}

.hero-window-more:hover {
  text-decoration: underline;
}

.hero-window-more:focus-visible {
  outline: none;
  box-shadow: var(--ec-ring);
}

/* 换页：交叉淡入，没有位移 —— 商品是「显影」而不是「滑过」 */
.hero-window-swap-enter-active,
.hero-window-swap-leave-active {
  transition: opacity var(--ec-dur-base) var(--ec-ease-out);
}

.hero-window-swap-enter-from,
.hero-window-swap-leave-to {
  opacity: 0;
}

/* 骨架：与橱窗同位同尺寸，数据到达时不跳版 */
.hero-window--skeleton {
  min-height: 100%;
}

.hero-window-skeleton-art {
  display: block;
  width: 100%;
  height: 100%;
  min-height: inherit;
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

/* 中层格子 200×200：位移同样必须是格子的整数倍 */
@keyframes sky-drift-mid {
  to {
    transform: translate3d(200px, -200px, 0);
  }
}

/* 尘埃层格子 150×150：同样取整数倍 */
@keyframes sky-drift-dust {
  to {
    transform: translate3d(-150px, 150px, 0);
  }
}

/* 星云：只做极小的位移与缩放，幅度小于「可被注意」的阈值，但足够让画面不僵 */
@keyframes sky-nebula {
  0%,
  100% {
    opacity: 0.55;
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    opacity: 0.72;
    transform: translate3d(2%, -3%, 0) scale(1.05);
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

/* 系统开了「减弱动态效果」：星野、星云与辉光全部静止，换页只留淡入淡出 */
@media (prefers-reduced-motion: reduce) {
  .hero-sky-stars,
  .hero-sky-stars--mid,
  .hero-sky-stars--far,
  .hero-sky-stars--dust,
  .hero-sky-twinkle,
  .hero-sky-twinkle--fast,
  .hero-sky-nebula,
  .hero-sky-glow {
    animation: none;
  }

  .hero-sky {
    transform: none;
  }
}

/* ── 响应式：断点统一 1199 / 991 / 767 / 575 ────────────────── */
@media (max-width: 1199px) {
  .hero-inner {
    /* 版心收窄时橱窗跟着收，否则文案栏会被挤到只剩 300px */
    grid-template-columns: minmax(0, 1fr) minmax(0, min(46vw, 560px));
    gap: var(--ec-space-6);
  }
}

/* 740–991：单列。橱窗不再占半屏，改成一条横带（左右也出血） */
@media (max-width: 991px) {
  .hero-inner {
    /* 单列时改用 flex：橱窗要从文字块底部一路撑到首屏底边，
       用 grid 的 align-content 只能把剩余高度摊成空白，撑不开横带 */
    display: flex;
    flex-direction: column;
    min-height: calc(100svh - var(--navbar-height));
    gap: var(--ec-space-5);
    padding-inline: var(--container-padding);
  }

  .hero-content {
    padding-block: clamp(32px, 5vh, 64px) 0;
    padding-right: 0;
  }

  .hero-subtitle {
    max-width: 46ch;
  }

  .hero-window {
    /* flex:1 吃掉首屏剩余高度，横带的底边正好压在折线上 */
    flex: 1 1 auto;
    height: auto;
    min-height: min(44svh, 380px);
    margin-inline: calc(var(--container-padding) * -1);
  }

  /* 横带里刻度改横排，落在右下角 */
  .hero-window-ruler {
    top: auto;
    right: clamp(var(--ec-space-4), 3vw, var(--ec-space-6));
    bottom: clamp(var(--ec-space-4), 4vh, var(--ec-space-6));
    flex-direction: row;
    translate: none;
  }

  .hero-window-tick.is-active::before {
    top: auto;
    bottom: calc(var(--space-unit) * -0.5);
    left: 50%;
    width: calc(var(--space-unit) * 1.5);
    height: 2px;
    translate: -50% 0;
  }

  /* 区块头已经有「查看全部商品」，带内不再重复一次出口 */
  .hero-window-more {
    display: none;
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

  .hero-window {
    order: 3;
    height: min(40svh, 320px);
    margin-block: calc(var(--space-unit) * 0.5);
    /* 手机上橱窗左右都出血：贴着屏幕两边，视觉上是「一条横贯的夜空」 */
    margin-inline: calc(var(--container-padding) * var(--mobile-padding-scale) * -1);
  }

  .hero-window-copy {
    right: calc(var(--space-unit) * 10);
    bottom: calc(var(--space-unit) * 3.5);
    left: calc(var(--space-unit) * 2.5);
    gap: var(--ec-space-1);
  }

  .hero-window-name {
    font-size: var(--fs-h3);
  }

  .hero-window-price-int {
    font-size: var(--fs-h2);
  }

  .hero-window-ruler {
    top: calc(var(--space-unit) * 2);
    right: calc(var(--space-unit) * 2);
    bottom: auto;
    gap: var(--ec-space-1);
  }

  .hero-window-tick {
    width: calc(var(--space-unit) * 3);
    height: calc(var(--space-unit) * 2.5);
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
