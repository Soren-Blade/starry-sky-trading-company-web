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
        右栏「目录」（4.40.0 —— 首屏不再放商品）

        前三版都把右栏做成了商品的容器：主图 + 缩略图 → 主图 + 环 + 节点 → 通顶橱窗。
        三次都在换「怎么摆商品」，而问题从来不在摆法：**首屏一旦以商品为主体，
        它就是一张会动的商品卡**，再大的字、再少的边距也只是更大的卡片。

        这一版不再放图。右栏换成一份四行索引：编号、名称、一行说明、一个箭头，
        行与行之间只有发丝线。它回答的是首屏真正该回答的两件事 ——
        「这里是什么」和「从哪开始」；商品陈列交给下面的「热门商品」。

        排版上的克制：没有底色块、没有圆角、没有图标方块。唯一的「动作」是悬停时
        行左浮出一条 accent 发丝线与箭头右移 4px —— 提示这一行可以点，不表演。
      -->
      <nav class="hero-index u-enter" :style="{ '--i': 2 }" :aria-label="HERO.indexLabel">
        <p class="hero-index-label">
          <span>{{ HERO.indexLabel }}</span>
          <span class="hero-index-hint">{{ HERO.indexHint }}</span>
        </p>

        <ol class="hero-index-list">
          <li v-for="item in indexItems" :key="item.to" class="hero-index-item">
            <router-link class="hero-index-row" :to="item.to">
              <span class="hero-index-no">{{ item.no }}</span>
              <span class="hero-index-body">
                <span class="hero-index-title">{{ item.title }}</span>
                <span class="hero-index-desc">{{ item.desc }}</span>
              </span>
              <span class="hero-index-leader" aria-hidden="true"></span>
              <AppIcon class="hero-index-arrow" name="chevron-right" />
            </router-link>
          </li>
        </ol>
      </nav>
    </div>
  </section>
</template>

<script setup>
/**
 * 首页首屏（4.40.0）
 *
 * 与前几版的关系：
 *  1. **右栏不再是商品**：换成一列四行的站点索引（分类 / 工具 / 会员 / 关于）。
 *     理由见模板里那段注释 —— 只要首屏以商品为主体，它就还是商品卡。
 *  2. **星野沿用 4.39 的四层 + 视差**：位移是平铺格子的整数倍，没有接缝跳变；
 *     没有流星；`prefers-reduced-motion` 下全停。
 *  3. **手机端顺序**：`.hero-content { display: contents }` 让文字块直接成为首屏
 *     弹性子项，「标题 → 导语 → CTA → 目录 → 承诺」只靠 `order` 表达。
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
const shopStore = useShopStore()
const { shopClass } = storeToRefs(shopStore)

const benefits = computed(() => heroStore.benefits || {})

/**
 * 索引第一项（商品分类）的说明行用真实分类名拼，避免写死一份会和后台脱节的名录；
 * 分类还没到时给一句不承诺具体类目的兜底。
 */
const categoryLine = computed(() => {
  const names = (shopClass.value || []).map((item) => item.category_name).filter(Boolean)
  return names.length ? names.slice(0, 4).join(' · ') : '从数码到生活，四类精选'
})

const indexItems = computed(() =>
  (HERO.index || []).map((item) => ({ ...item, desc: item.desc || categoryLine.value }))
)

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
  if (!reduceMotion) {
    window.addEventListener('scroll', scheduleSkyShift, { passive: true })
    scheduleSkyShift()
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', scheduleSkyShift)
  if (skyRaf) cancelAnimationFrame(skyRaf)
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

/* 首屏容器：吃满一屏（svh 处理手机地址栏伸缩）。
   两栏回到版心内 —— 右栏是文本索引，不需要像橱窗那样出血。 */
.hero-inner {
  position: relative;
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

/* ── 右栏「目录」 ─────────────────────────────────────────────
 * 只有两种元素：文字与发丝线。没有底色块、圆角、图标方块 —— 一旦有，
 * 它又会变成一个「卡片列表」，只是从商品卡换成了入口卡。
 */
.hero-index {
  display: grid;
  gap: var(--ec-space-2);
  min-width: 0;
}

.hero-index-label {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--ec-space-3);
  margin: 0;
  padding-bottom: var(--ec-space-2);
  border-bottom: var(--stroke-width) solid var(--divider);
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  font-weight: var(--fw-label);
  letter-spacing: var(--tracking-label);
  text-transform: var(--label-transform);
  color: var(--accent);
}

.hero-index-hint {
  color: var(--text-muted);
  letter-spacing: normal;
  text-transform: none;
}

.hero-index-list {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
  /* 收口的那条线：目录要「合上」，否则最后一行像被截断 */
  border-bottom: var(--stroke-width) solid var(--divider);
}

/* 行与行之间只隔一条发丝线：这是「目录」与「卡片列表」在视觉上的分界 */
.hero-index-item + .hero-index-item {
  border-top: var(--stroke-width) solid var(--divider);
}

/*
 * 一行 = 编号 / 名称+说明 / 引线 / 箭头。
 * 引线（点状）是「目录」最省字的一种排版：它把左侧条目与右侧箭头连起来，
 * 既填掉中间的空白，又不用加底色块或边框。
 */
.hero-index-row {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, max-content) minmax(var(--ec-space-4), 1fr) auto;
  grid-template-rows: auto auto;
  align-items: center;
  gap: 0 var(--ec-space-3);
  padding: clamp(14px, 2.1vh, 22px) 0;
  color: var(--text-primary);
  text-decoration: none;
  transition: color var(--transition-interactive);
}

/* 悬停时行左浮出一条 accent 发丝线：提示可点，不移动文字、不铺底色 */
.hero-index-row::before {
  content: '';
  position: absolute;
  left: calc(var(--ec-space-3) * -1);
  top: 0;
  bottom: 0;
  width: var(--stroke-width);
  background: var(--accent);
  opacity: 0;
  transition: opacity var(--transition-interactive);
}

.hero-index-row:hover::before,
.hero-index-row:focus-visible::before {
  opacity: 1;
}

.hero-index-row:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 4px;
}

.hero-index-no {
  grid-row: 1 / span 2;
  align-self: start;
  padding-top: 0.5em;
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  letter-spacing: var(--tracking-label);
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  transition: color var(--transition-interactive);
}

.hero-index-row:hover .hero-index-no,
.hero-index-row:focus-visible .hero-index-no {
  color: var(--accent);
}

.hero-index-body {
  grid-column: 2;
  grid-row: 1 / span 2;
  display: grid;
  gap: calc(var(--space-unit) * 0.5);
  min-width: 0;
}

/* 引线：与名称同一行、竖向居中，安静地连到箭头。
   用 dashed 而不是 dotted —— 1px 的点在高分屏上会被抹成灰雾，读不出「引线」。 */
.hero-index-leader {
  grid-column: 3;
  grid-row: 1;
  height: 0;
  border-bottom: var(--stroke-width) dashed var(--border);
}

.hero-index-title {
  font-family: var(--font-display);
  font-size: clamp(20px, 1.5vw, 26px);
  font-weight: var(--fw-heading);
  letter-spacing: var(--tracking-display);
  line-height: 1.2;
}

.hero-index-desc {
  overflow: hidden;
  font-size: var(--fs-sm);
  line-height: 1.4;
  color: var(--text-secondary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero-index-arrow {
  grid-column: 4;
  grid-row: 1 / span 2;
  flex: none;
  font-size: var(--fs-h3);
  color: var(--text-muted);
  transition:
    transform var(--transition-interactive),
    color var(--transition-interactive);
}

.hero-index-row:hover .hero-index-arrow,
.hero-index-row:focus-visible .hero-index-arrow {
  color: var(--accent);
  transform: translateX(4px);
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

/* 992 以下单列：索引落在文案下面，宽度收到 34rem 以内（整行太宽不好扫读） */
@media (max-width: 991px) {
  .hero-inner {
    grid-template-columns: minmax(0, 1fr);
    align-content: center;
    gap: var(--ec-space-8);
    padding-block: clamp(40px, 6vh, 72px);
  }

  .hero-index {
    width: 100%;
    max-width: none;
  }

  .hero-subtitle {
    max-width: 46ch;
  }
}

/* 767 以下：`.hero-content{display:contents}` 把文字块摊平，用 order 排手机端顺序。
   手机上索引放在 CTA 之后、承诺之前 —— 先给人「能去哪」，再给「凭什么信」 */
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

  .hero-subtitle {
    order: 3;
    font-size: var(--fs-body);
  }

  .hero-actions {
    order: 4;
    margin-top: 0;
  }

  .hero-index {
    order: 5;
    max-width: none;
    margin-top: var(--ec-space-2);
  }

  .hero-features {
    order: 6;
    margin-top: 0;
  }

  .hero-members {
    order: 7;
  }

  .hero-index-row {
    padding: calc(var(--space-unit) * 1.5) 0;
  }

  .hero-index-title {
    font-size: var(--fs-h2);
  }

  .hero-index-desc {
    font-size: var(--ec-caption-size);
  }

  .hero-index-arrow {
    font-size: var(--fs-body);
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

  .hero-features {
    gap: var(--ec-space-1) var(--ec-space-3);
    font-size: var(--ec-caption-size);
  }

  .hero-index-label {
    font-size: calc(var(--ec-micro-size) * 0.92);
  }

  .hero-index-title {
    font-size: var(--fs-h3);
  }
}
</style>
