<template>
  <section class="hero">
    <!--
      背景「星野」层

      为什么还是 CSS 点阵：站点叫「星辰商行」，星野是品牌语义的一部分。

      4.37 的两个 bug 与根因（4.38 已修，此处留档避免回退）：
        1. **「动画后会突然一闪」**：`sky-drift` 把平铺纹理位移了 (-120px, -90px)，
           而格子是 120×120 —— 水平 120 是整数倍（无缝），垂直 90 不是，所以每 52s
           一轮结束时垂直方向会瞬间跳回 0（跳 30px），整片星野跟着闪一下。
           **平铺纹理的位移必须是对应格子尺寸的整数倍**，否则永远有接缝跳变。
        2. **「突然一个亮线滑下来」**：那是流星。一个与内容无关、只能被解释成
           「装饰」的动效，违反「动效只解释变化，不表演」（总纲 9）。已整层删除。

      4.39 的加法都是「纵深」，不是「事件」：
        近 120px/52s、中 200px/78s 反向、远 300px/96s、尘埃 150px/140s，
        两层错峰闪烁（26s / 9s）、两团星云（74s / 92s）、滚动视差（0.14 倍）。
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
      <!-- 4.42.0：第三团光放在右栏文字后面，很淡 —— 竖排店名背后有一层光，字才不会浮在纯底色上 -->
      <span class="hero-sky-nebula hero-sky-nebula--three"></span>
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

        <!-- 三条承诺挪到右栏的刊头下沿（4.42.0）：左栏只留「说什么」，右栏承担「信什么」 -->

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
        右栏「星辰坐标」（4.45.0）

        右栏此前是货架、展台、轨道陈列、通顶橱窗、目录、星图、竖排刊头、斜切大字、星辰钟。
        用户的判词始终是「继续换」。这一版不再「摆东西」，也不只是「排字」：
        它画的是两张轴 —— 横轴是店里的商品数量，纵轴是价格。右侧三件在架商品按价格落在轴上，
        先点到的那束十字亮起，其余点暗下去，底部的扫掠条把这一屏的「电量」走完再换下一个点。

        它不卖东西、没有链接，但每一格都是真数据：坐标是这一屏唯一一件不会说谎的东西。
      -->
      <div
        ref="stageRef"
        class="hero-stage u-enter"
        :style="{ '--i': 2, '--stage-energy': stageEnergy }"
        role="img"
        :aria-label="stageLabel"
        tabindex="0"
        @pointerdown="startStage"
        @pointerup="stopStage"
        @pointerleave="stopStage"
        @pointercancel="stopStage"
        @keydown.right.prevent="nudgeShot(1)"
        @keydown.left.prevent="nudgeShot(-1)"
      >
        <div class="hero-stage-head">
          <p class="hero-stage-kicker">{{ HERO.stageKicker }}</p>
          <p class="hero-stage-read">
            <span class="hero-stage-read-num">{{ stageReadNo }}</span>
            <span>{{ HERO.stageReadUnit }}</span>
          </p>
        </div>

        <div class="hero-stage-plot" :style="{ '--active-x': stageFocus.left, '--active-y': stageFocus.top }">
          <span class="hero-stage-grid" aria-hidden="true"></span>
          <span class="hero-stage-cross" aria-hidden="true"></span>
          <span class="hero-stage-sweep" aria-hidden="true"></span>

          <span
            v-for="(tick, index) in stageYTicks"
            :key="`y-${index}`"
            class="hero-stage-tick hero-stage-tick--y"
            :style="{ top: tick.top }"
            aria-hidden="true"
          ></span>

          <span
            v-for="(tick, index) in stageXTicks"
            :key="`x-${index}`"
            class="hero-stage-tick hero-stage-tick--x"
            :style="{ left: tick.left }"
            aria-hidden="true"
          ></span>

          <button
            v-for="(shot, index) in shots"
            :key="shot.id"
            type="button"
            class="hero-stage-point"
            :class="{ 'is-active': index === activeShot, 'is-flush': index === shots.length - 1 }"
            :style="{ '--x': shot.left, '--y': shot.top }"
            @focus="focusShot(index)"
            @click="focusShot(index)"
          >
            <span class="hero-stage-dot" aria-hidden="true"></span>
            <span class="hero-stage-label">
              <span class="hero-stage-label-name">{{ shot.title }}</span>
              <span class="hero-stage-label-price">{{ shot.price }}</span>
            </span>
          </button>
        </div>

        <p class="hero-stage-axis">{{ HERO.stageAxis }}</p>
      </div>
    </div>
  </section>
</template>

<script setup>
/**
 * 首页首屏（4.41.0）
 *
 * 与前几版的关系：
 *  1. **右栏是星图**：品牌徽标居中，四条辐线放射到四个入口。不是商品、不是列表、
 *     也不是卡片 —— 理由见模板里那段注释。
 *  2. **星野沿用四层 + 视差**：位移是平铺格子的整数倍（不会跳），没有流星；
 *     `prefers-reduced-motion` 下全停。4.41 只改了它和页面下方的衔接（见样式里
 *     `--sky-fade` 与 `.hero::after`）。
 *  3. **手机端顺序**：`.hero-content { display: contents }` 让文字块直接成为首屏
 *     弹性子项，「标题 → 星图 → 导语 → CTA → 承诺」只靠 `order` 表达。
 *
 * 保留的行为：`shop-click` / `learn-more-click` 事件、会员速览的 `hasBenefits`
 * 契约判断（`!== undefined`）、`--i` 入场序号。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'

import AppIcon from '@/components/AppIcon.vue'
import { domUtils } from '@/utils/index.js'
import { HERO } from '@/constants/index.js'
import { useHeroStore } from '@/stores/hero.js'
import { useShopStore } from '@/stores/shop.js'

const emit = defineEmits(['shop-click', 'learn-more-click'])

const heroStore = useHeroStore()

const benefits = computed(() => heroStore.benefits || {})

/* ── 星辰坐标 ──────────────────────────────────────────────────
 * 横轴 = 店里的商品数量（点越靠右，排在越后面），纵轴 = 价格（贵者居上）。
 * 三件在架商品按价格排布，先点到的那束十字亮起；按住（或键盘左右）可以让扫掠条加速，
 * 走完一格就换下一个点。它不是动效：扫掠条走的是「当前读数还差多少」。
 */
const { shopInfo } = storeToRefs(useShopStore())


const shots = computed(() => {
  const priced = (shopInfo.value || [])
    .filter((item) => Number(item.price) > 0)
    .sort((left, right) => Number(right.price) - Number(left.price))
    .slice(0, 3)

  const prices = priced.map((item) => Number(item.price))
  const max = Math.max(...prices, 1)
  const min = Math.min(...prices)
  const spread = max - min || 1

  return priced.map((item, index) => {
    const price = Number(item.price)
    // 纵轴留 8% 内边距，避免点贴到框线上；只有一件时落在中线
    const top = priced.length > 1 ? 8 + ((max - price) / spread) * 84 : 50
    // 横轴同样是「数据坐标」：按序号铺开，不往左边堆卡片
    const left = priced.length > 1 ? 18 + (index / (priced.length - 1)) * 74 : 50

    return {
      id: item.id,
      title: item.main_title || item.title || '',
      price: `¥${price >= 1000 ? price.toLocaleString('zh-CN') : price}`,
      top: `${top.toFixed(1)}%`,
      left: `${left.toFixed(1)}%`,
    }
  })
})

const activeShot = ref(0)
const stageEnergy = ref(0)
const stageRef = ref(null)
let stageTimer = 0

const STAGE_STEP = 0.12
const STAGE_TICK = 1200
const STAGE_HOLD_TICK = 260

const currentShot = computed(() => shots.value[activeShot.value] || null)
const stageReadNo = computed(() => String(shots.value.length).padStart(2, '0'))
/* 十字游标落在当前点上；没有商品时退回画面中心 */
const stageFocus = computed(() => currentShot.value || { left: '50%', top: '50%' })
const stageLabel = computed(() => {
  const head = `星辰坐标：在架 ${shots.value.length} 件商品，按价格从高到低排在纵轴上`
  return currentShot.value ? `${head}，当前 ${currentShot.value.title}，${currentShot.value.price}` : head
})

const stageYTicks = computed(() => {
  const prices = shots.value.map((shot) => Number(String(shot.price).replace(/[^\d.]/g, '')))
  const max = Math.max(...prices, 1)
  const tick = (value) => `¥${value >= 1000 ? value.toLocaleString('zh-CN') : value}`
  return [
    { top: '8%', label: tick(max) },
    { top: '50%', label: tick(Math.round(max / 2)) },
    { top: '92%', label: '0' },
  ]
})

const stageXTicks = [0, 25, 50, 75, 100].map((left) => ({ left: `${left}%` }))

const advanceStage = () => {
  stageEnergy.value = Math.min(1, stageEnergy.value + STAGE_STEP)
  if (stageEnergy.value >= 1) {
    stageEnergy.value = 0
    activeShot.value = (activeShot.value + 1) % Math.max(shots.value.length, 1)
  }
}

/* 默认慢走（一格 10s），按住加速到 2.6s —— 长按是「我要快点看下一件」，不是装饰 */
const startStage = (event) => {
  if (event && event.type === 'pointerdown' && event.button !== 0) return
  stopStage()
  const holding = Boolean(event && event.type === 'pointerdown')
  stageTimer = window.setInterval(advanceStage, holding ? STAGE_HOLD_TICK : STAGE_TICK)
}

const stopStage = () => {
  if (stageTimer) {
    window.clearInterval(stageTimer)
    stageTimer = 0
  }
}

const focusShot = (index) => {
  activeShot.value = index
  stageEnergy.value = 0
}

const nudgeShot = (delta) => {
  const total = shots.value.length
  if (!total) return
  activeShot.value = (activeShot.value + delta + total) % total
  stageEnergy.value = 0
}

/* ── 星野滚动视差 ────────────────────────────────────────────────
 * 首屏往下滚时，星野比内容「慢半拍」（等效于整体下移一点），这点错位就是纵深。
 * 只写一个 CSS 变量、只在 rAF 里写，所以不会随滚动频率触发样式重算；
 * 系统开了「减弱动态效果」时整段不接。
 */
const skyRef = ref(null)
let skyRaf = 0
let reduceMotion = false

const applySkyShift = () => {
  skyRaf = 0
  const el = skyRef.value
  if (!el) return
  // 只在一屏之内生效：滚过一屏后星野早已出画，再算就是白烧帧
  const shift = Math.min(window.scrollY || 0, window.innerHeight * 1.5) * 0.22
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
  if (!reduceMotion) {
    window.addEventListener('scroll', scheduleSkyShift, { passive: true })
    scheduleSkyShift()
  }

  // 慢走起步：读数是「这一屏还差多少」，不是轮播；按住才加速
  startStage()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', scheduleSkyShift)
  if (skyRaf) cancelAnimationFrame(skyRaf)
  stopStage()
})

const handleShopNow = () => {
  emit('shop-click')
}

const handleLearnMore = () => {
  emit('learn-more-click')
  // 分类区在 4.37.0 从首页移除（导航栏与首屏目录都有入口），「了解更多」落到商品区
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

/* 4.41.0：首屏底部的「接缝治理」。
   天空自己已经淡出，这一层再把最后 ~14vh 收成页面底色 ——
   于是首屏结束时两侧是同一个颜色，滚动时不会出现一条看得见的边界。 */
.hero::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  z-index: 0;
  height: clamp(96px, 14vh, 180px);
  background: linear-gradient(to bottom, transparent, var(--bg-page));
  pointer-events: none;
}

/* ── 背景：四层无缝漂移星点 + 两层错峰闪烁 + 星云 + 辉光 ────────── */
.hero-sky {
  position: absolute;
  /* 四边各外扩一圈：分层视差里最快的尘埃层要移 1.45 倍位移，贴着边裁会露白 */
  inset: -12%;
  overflow: hidden;
  pointer-events: none;
  /* 4.42.0：视差从「整片一起移」改成「每层按自己的系数移」。
     整片同移只有平移、没有纵深；分层之后近层快、远层慢，滚动时能看到视差。
     系数写在每一层自己的 translate 上，这里不再接 transform。 */
  /* 4.41.0：整片天空在首屏下三分之一处开始退场。
     之前天空是「到边为止」，滚动时那条边就是一道看得见的地平线，
     读起来像从一个页面翻到另一个页面。淡出之后，天空是慢慢散掉的。 */
  mask-image: linear-gradient(to bottom, black 56%, transparent 96%);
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
  translate: 0 calc(var(--sky-shift, 0px) * 0.55);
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
  translate: 0 calc(var(--sky-shift, 0px) * 0.78);
}

/* 第三层（远层）：最疏、最慢，几乎不动，只提供「无限远」的底 */
.hero-sky-stars--far {
  background-size: 300px 300px;
  opacity: 0.7;
  animation: sky-drift-reverse 96s linear infinite;
  translate: 0 calc(var(--sky-shift, 0px) * 1);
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
  translate: 0 calc(var(--sky-shift, 0px) * 1.45);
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
  /* 4.41.0 从 17% 收到 13%：这团光原本是全屏最亮的一块，
     和下面素净的商品区放在一起，会显得首屏是「另一个页面」 */
  background: radial-gradient(
    ellipse at 50% 50%,
    color-mix(in srgb, var(--accent) 13%, transparent),
    transparent 66%
  );
  animation: sky-nebula 74s ease-in-out infinite;
  translate: 0 calc(var(--sky-shift, 0px) * 0.28);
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
  translate: 0 calc(var(--sky-shift, 0px) * 0.42);
}

/* 第三团：4.42.0 新增，压在右栏文字背后。强度只有 7% —— 它不该被认出来是「一团光」，
   只该让竖排的字底下不是一块死底色。周期 58s，与另外两团错开，三团不会一起明灭 */
.hero-sky-nebula--three {
  top: 34%;
  right: 6%;
  width: 30vw;
  height: 26vw;
  max-width: 440px;
  max-height: 380px;
  background: radial-gradient(
    ellipse at 50% 50%,
    color-mix(in srgb, var(--accent) 7%, transparent),
    transparent 70%
  );
  animation: sky-nebula 58s ease-in-out infinite;
  translate: 0 calc(var(--sky-shift, 0px) * 0.6);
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
  translate: 0 calc(var(--sky-shift, 0px) * 1.2);
}

.hero-sky-twinkle--fast {
  background-image:
    radial-gradient(2px 2px at 33% 18%, color-mix(in srgb, var(--accent) 58%, transparent), transparent),
    radial-gradient(2.2px 2.2px at 84% 46%, color-mix(in srgb, var(--accent) 52%, transparent), transparent),
    radial-gradient(1.8px 1.8px at 8% 66%, color-mix(in srgb, var(--accent) 46%, transparent), transparent);
  background-size: 190px 190px;
  animation-duration: 9s;
  translate: 0 calc(var(--sky-shift, 0px) * 1.35);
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
  translate: 0 calc(var(--sky-shift, 0px) * 0.22);
}

/* 首屏容器：吃满一屏（svh 处理手机地址栏伸缩）。
   两栏回到版心内 —— 右栏是星图，不需要出血。 */
.hero-inner {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, min(34rem, 42%));
  align-items: center;
  gap: clamp(var(--ec-space-8), 6vw, var(--ec-space-16));
  max-width: var(--container-max);
  margin: 0 auto;
  min-height: calc(100svh - var(--navbar-height));
  padding: clamp(48px, 8vh, 112px) var(--container-padding);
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

/* ── 右栏「星辰钟」 ───────────────────────────────────────────
 * 一张 24 小时的表盘：刻度 15° 一格、营业时段 9:00–22:00 用 accent 弧标出、
 * 指针走「一天过了多少」、中心是此刻与营业状态。没有链接，也不卖东西。
 */
/* ── 右栏：星辰坐标（4.45.0）──────────────────────────────── */
.hero-stage {
  /* 扫掠进度 0–1，模板每 1.2s 递增一次；CSS 只负责把它画成一条竖条 */
  --stage-energy: 0;
  --active-x: 50%;
  --active-y: 50%;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--ec-space-4);
  min-width: 0;
  outline: none;
}

.hero-stage:focus-visible .hero-stage-plot {
  box-shadow: var(--ec-ring);
}

.hero-stage-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--ec-space-4);
}

.hero-stage-kicker {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  letter-spacing: var(--tracking-label);
  text-transform: var(--label-transform);
  color: var(--text-muted);
  white-space: nowrap;
}

.hero-stage-read {
  display: flex;
  align-items: baseline;
  gap: var(--ec-space-2);
  margin: 0;
  font-size: var(--ec-caption-size);
  color: var(--text-secondary);
}

.hero-stage-read-num {
  font-family: var(--font-mono);
  font-size: var(--fs-h3);
  line-height: 1;
  color: var(--accent);
  font-variant-numeric: tabular-nums;
}

.hero-stage-plot {
  position: relative;
  aspect-ratio: 1.24;
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-panel);
  /* 极淡的 4×4 网格：坐标要有底，但不能抢点 */
  background-image:
    linear-gradient(to right, color-mix(in srgb, var(--divider) 85%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in srgb, var(--divider) 85%, transparent) 1px, transparent 1px);
  background-size: 25% 25%;
  overflow: hidden;
  cursor: crosshair;
  touch-action: manipulation;
}

.hero-stage-grid {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at 50% 50%,
    color-mix(in srgb, var(--accent) 5%, transparent),
    transparent 68%
  );
  pointer-events: none;
}

/* 十字：从当前点拉出横竖两条发丝线，读起来像示波器上的游标 */
.hero-stage-cross::before,
.hero-stage-cross::after {
  content: '';
  position: absolute;
  background: color-mix(in srgb, var(--accent) 38%, transparent);
}

.hero-stage-cross::before {
  left: 0;
  right: 0;
  top: var(--active-y);
  height: var(--stroke-width);
}

.hero-stage-cross::after {
  top: 0;
  bottom: 0;
  left: var(--active-x);
  width: var(--stroke-width);
}

/* 扫掠条：读数的「电量」，走满一格换下一个点 */
.hero-stage-sweep {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: calc(var(--stage-energy) * 100%);
  background: linear-gradient(
    to top,
    color-mix(in srgb, var(--accent) 14%, transparent),
    transparent
  );
  pointer-events: none;
}

.hero-stage-tick {
  position: absolute;
  background: var(--divider);
}

.hero-stage-tick--y {
  left: 0;
  width: calc(var(--space-unit) * 0.75);
  height: var(--stroke-width);
}

.hero-stage-tick--y .hero-stage-tick-label {
  position: absolute;
  left: calc(var(--space-unit) * 1.5);
  top: 50%;
  transform: translateY(-50%);
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  line-height: 1;
  color: var(--text-muted);
  white-space: nowrap;
}

.hero-stage-tick--x {
  bottom: 0;
  width: var(--stroke-width);
  height: calc(var(--space-unit) * 0.75);
}

.hero-stage-point {
  position: absolute;
  left: var(--x);
  top: var(--y);
  display: flex;
  align-items: center;
  gap: var(--ec-space-2);
  padding: 0;
  border: 0;
  background: none;
  transform: translate(0, -50%);
  text-align: left;
  opacity: 0.5;
  transition: opacity var(--ec-dur-base) var(--ec-ease-out);
}

.hero-stage-point.is-active {
  z-index: 2;
  opacity: 1;
}

/* 最右一列点：标签翻到点的左边，否则会被框裁掉半截 */
.hero-stage-point.is-flush {
  flex-direction: row-reverse;
  transform: translate(-100%, -50%);
  text-align: right;
}

.hero-stage-point.is-flush .hero-stage-label {
  justify-items: end;
}

.hero-stage-dot {
  flex: none;
  width: calc(var(--space-unit) * 1);
  height: calc(var(--space-unit) * 1);
  border: var(--stroke-width) solid var(--accent);
  border-radius: 50%;
  background: var(--bg-surface);
}

.hero-stage-point.is-active .hero-stage-dot {
  background: var(--accent);
  box-shadow: 0 0 0 calc(var(--space-unit) * 0.5) color-mix(in srgb, var(--accent) 18%, transparent);
}

.hero-stage-label {
  display: grid;
  gap: 2px;
}

.hero-stage-label-name {
  max-width: 16ch;
  overflow: hidden;
  font-size: var(--ec-caption-size);
  line-height: 1.3;
  color: var(--text-secondary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero-stage-point.is-active .hero-stage-label-name {
  /* 当前点的名字不截断：它是这一屏唯一一句「完整的话」 */
  max-width: 22ch;
  font-size: var(--fs-body);
  color: var(--text-primary);
}

.hero-stage-label-price {
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  line-height: 1.2;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.hero-stage-point.is-active .hero-stage-label-price {
  color: var(--accent);
}

.hero-stage-axis {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  letter-spacing: var(--tracking-label);
  color: var(--text-muted);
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

/* 系统开了「减弱动态效果」：星野、星云与辉光全部静止 */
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
    /* 版心收窄时右栏跟着收，否则文案栏会被挤到只剩 300px */
    grid-template-columns: minmax(0, 1fr) minmax(0, min(28rem, 44%));
    gap: var(--ec-space-8);
  }
}

/* 992 以下单列：星辰钟落到文案下面并居中 —— 此时它是这一屏的收尾，不再需要右缘的构图 */
@media (max-width: 991px) {
  .hero-inner {
    grid-template-columns: minmax(0, 1fr);
    align-content: center;
    gap: var(--ec-space-8);
    padding-block: clamp(40px, 6vh, 72px);
  }

  .hero-stage {
    width: 100%;
    gap: var(--ec-space-3);
  }
  .hero-subtitle {
    max-width: 46ch;
  }
}

/* 767 以下：`.hero-content{display:contents}` 把文字块摊平，用 order 排手机端顺序。
   星辰坐标排在 CTA 之后，作为屏尾的一枚读数 */
@media (max-width: 767px) {
  .hero-inner {
    display: flex;
    flex-direction: column;
    justify-content: center;
    /* 基础规则里为两栏栅格写了 align-items: center；切成 flex 后它会让每个子项
       缩成内容宽（按钮变成一小块），这里必须拉回 stretch */
    align-items: stretch;
    gap: var(--ec-space-4);
    padding: calc(var(--space-unit) * 4) calc(var(--container-padding) * var(--mobile-padding-scale));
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
    order: 6;
    gap: var(--ec-space-3);
    margin-top: var(--ec-space-1);
  }

  .hero-stage-plot {
    aspect-ratio: 1.5;
  }

  .hero-stage-kicker {
    white-space: normal;
  }

  .hero-subtitle {
    order: 4;
    font-size: var(--fs-body);
  }

  .hero-actions {
    order: 5;
    margin-top: 0;
  }

  .hero-members {
    order: 7;
  }
}

@media (max-width: 575px) {
  .hero-actions {
    flex-direction: column;
    align-items: stretch;
  }

  /* 手机上两个等重满宽按钮会互相抵消：次级动作退成文字链 */
  .hero-actions .u-btn-secondary {
    height: auto;
    padding: var(--ec-space-2) 0;
    justify-content: flex-start;
    background: transparent;
    border-color: transparent;
    font-size: var(--fs-sm);
    color: var(--accent);
  }

  .hero-actions .u-btn-secondary:hover {
    background: transparent;
    text-decoration: underline;
    transform: none;
  }

  /* 手机上只留当前点的名字：三个被截断的名字比一个完整的更乱 */
  .hero-stage-point:not(.is-active) .hero-stage-label {
    display: none;
  }

  .hero-stage-label-name {
    max-width: 12ch;
    font-size: var(--ec-micro-size);
  }

  .hero-stage-point.is-active .hero-stage-label-name {
    font-size: var(--ec-caption-size);
  }

  .hero-stage-tick--y .hero-stage-tick-label {
    font-size: var(--ec-micro-size);
  }
}
</style>
