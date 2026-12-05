<template>
  <section ref="heroRef" class="hero">
    <!-- 星野：四层星点 + 两层闪烁 + 三团星云 + 一团辉光，全部 aria-hidden -->
    <div ref="skyRef" class="hero-sky" aria-hidden="true">
      <span class="hero-sky-stars"></span>
      <span class="hero-sky-stars--mid"></span>
      <span class="hero-sky-stars--far"></span>
      <span class="hero-sky-stars--dust"></span>
      <span class="hero-sky-twinkle"></span>
      <span class="hero-sky-twinkle--fast"></span>
      <span class="hero-sky-nebula hero-sky-nebula--one"></span>
      <span class="hero-sky-nebula hero-sky-nebula--two"></span>
      <span class="hero-sky-nebula hero-sky-nebula--three"></span>
      <span class="hero-sky-glow"></span>
    </div>

    <!--
      全幅首屏（4.46.0）

      第十二版之前，首屏一直是「左边一段文案 + 右边一个东西」：货架、展台、轨道陈列、
      通顶橱窗、目录、星图、竖排刊头、斜切大字、星辰钟、坐标轴 —— 换了十件东西，
      两栏的结构没动过，所以每一版都像「右栏在表演」。

      这一版把右栏删掉：星野铺满整屏，文字压在星野里。版面只剩一件事 ——
      一句话、两行解释、两个按钮、三条承诺，其余全部是天空。
      下半屏压着一道极淡的行星地平线（不是装饰：它给了「摄影位置」，让星野有上下之分）。
    -->
    <span class="hero-scrim" aria-hidden="true"></span>
    <span class="hero-horizon" aria-hidden="true"></span>

    <div class="hero-inner">
      <div class="hero-content">
        <p class="hero-eyebrow u-enter" :style="{ '--i': 0 }">
          <span class="hero-eyebrow-rule" aria-hidden="true"></span>
          {{ HERO.eyebrow }}
        </p>

        <h1 class="hero-title u-enter" :style="{ '--i': 1 }">{{ HERO.title }}</h1>

        <p class="hero-subtitle u-enter" :style="{ '--i': 2 }">{{ HERO.subtitle }}</p>

        <div class="hero-actions u-enter" :style="{ '--i': 3 }">
          <button type="button" class="u-btn-primary" @click="handleShopNow">
            {{ HERO.primaryCta }}
            <AppIcon name="chevron-right" />
          </button>
          <button type="button" class="u-btn-secondary" @click="handleLearnMore">
            {{ HERO.secondaryCta }}
            <AppIcon name="chevron-down" />
          </button>
        </div>

        <ul class="hero-features u-enter" :style="{ '--i': 4 }">
          <li v-for="feature in HERO.features" :key="feature.text" class="hero-feature">
            <AppIcon :name="feature.icon" class="hero-feature-icon" />
            <span>{{ feature.text }}</span>
          </li>
        </ul>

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
    </div>
  </section>
</template>

<script setup>
/**
 * 首页首屏（4.46.0）
 *
 * 这一版把「左文案 + 右一栏」的两栏结构拆了：首屏只剩一栏文字压在星野上。
 * 十一次改版的教训是 —— 只要还留着右栏，用户就会一直看到「那里在表演」。
 *
 * 保留的行为：`shop-click` / `learn-more-click` 事件、会员速览的 `hasBenefits`
 * 契约判断（`!== undefined`）、`--i` 入场序号、星野滚动视差。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import AppIcon from '@/components/AppIcon.vue'
import { domUtils } from '@/utils/index.js'
import { HERO } from '@/constants/index.js'
import { useHeroStore } from '@/stores/hero.js'

const emit = defineEmits(['shop-click', 'learn-more-click'])

const heroStore = useHeroStore()

const benefits = computed(() => heroStore.benefits || {})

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
  // 上限放到一屏半：滚到首屏底部时星野仍在动，而不是早早定住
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
/* ── 首屏容器 ──────────────────────────────────────────────── */
/* 首屏是一块「夜空面板」，不随主题变 —— 星点画在白底上不叫星空。
   面板内部所有前景色都由这里的一组局部变量给出，主题切换只影响面板下方的页面。 */
.hero {
  --hero-ink: var(--ec-neutral-0);
  --hero-muted: color-mix(in srgb, var(--ec-neutral-0) 68%, transparent);
  --hero-faint: color-mix(in srgb, var(--ec-neutral-0) 46%, transparent);
  --hero-accent: var(--ec-blue-300);
  --hero-rule: color-mix(in srgb, var(--ec-neutral-0) 16%, transparent);
  position: relative;
  width: 100%;
  overflow: hidden;
  isolation: isolate;
  background: var(--ec-neutral-950);
  color: var(--hero-ink);
}

/* 首屏底边化进页面底色：滚动到第二屏时不会出现一条硬接缝 */
.hero::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2;
  height: clamp(96px, 14vh, 180px);
  background: linear-gradient(to bottom, transparent, var(--bg-page));
  pointer-events: none;
}

/* ── 星野 ──────────────────────────────────────────────────── */
.hero-sky {
  position: absolute;
  inset: -12%;
  z-index: 0;
  pointer-events: none;
  /* 尘埃层要移 1.45 倍位移；遮罩让星点在下半屏自然退场 */
  mask-image: linear-gradient(to bottom, black 56%, transparent 96%);
}

/* 近层：120×120 的格子，位移必须是格子的整数倍，否则循环回到起点会跳一下 */
.hero-sky-stars,
.hero-sky-stars--mid,
.hero-sky-stars--far,
.hero-sky-stars--dust {
  position: absolute;
  inset: 0;
  background-repeat: repeat;
}

.hero-sky-stars {
  background-image:
    radial-gradient(2px 2px at 12% 18%, var(--accent), transparent 62%),
    radial-gradient(1.7px 1.7px at 48% 32%, color-mix(in srgb, var(--text-primary) 62%, transparent), transparent 62%),
    radial-gradient(2.2px 2.2px at 76% 12%, color-mix(in srgb, var(--accent) 80%, transparent), transparent 62%),
    radial-gradient(1.5px 1.5px at 24% 62%, color-mix(in srgb, var(--text-primary) 50%, transparent), transparent 62%),
    radial-gradient(1.9px 1.9px at 88% 48%, color-mix(in srgb, var(--accent) 70%, transparent), transparent 62%),
    radial-gradient(1.4px 1.4px at 64% 78%, color-mix(in srgb, var(--text-primary) 44%, transparent), transparent 62%),
    radial-gradient(1.2px 1.2px at 34% 88%, color-mix(in srgb, var(--accent) 55%, transparent), transparent 62%),
    radial-gradient(1px 1px at 92% 84%, color-mix(in srgb, var(--text-primary) 40%, transparent), transparent 62%),
    radial-gradient(1.1px 1.1px at 8% 44%, color-mix(in srgb, var(--accent) 46%, transparent), transparent 62%);
  background-size: 120px 120px;
  opacity: 0.85;
  animation: sky-drift 52s linear infinite;
  translate: 0 calc(var(--sky-shift, 0px) * 0.55);
}

.hero-sky-stars--mid {
  background-image:
    radial-gradient(1.2px 1.2px at 30% 26%, color-mix(in srgb, var(--text-primary) 42%, transparent), transparent 60%),
    radial-gradient(1.4px 1.4px at 70% 44%, color-mix(in srgb, var(--accent) 50%, transparent), transparent 60%),
    radial-gradient(1px 1px at 16% 74%, color-mix(in srgb, var(--text-primary) 30%, transparent), transparent 60%);
  background-size: 200px 200px;
  animation: sky-drift-mid 78s linear infinite;
  translate: 0 calc(var(--sky-shift, 0px) * 0.78);
}

.hero-sky-stars--far {
  background-image:
    radial-gradient(1px 1px at 22% 40%, color-mix(in srgb, var(--text-primary) 30%, transparent), transparent 60%),
    radial-gradient(1.2px 1.2px at 62% 18%, color-mix(in srgb, var(--accent) 40%, transparent), transparent 60%),
    radial-gradient(0.9px 0.9px at 82% 66%, color-mix(in srgb, var(--text-primary) 24%, transparent), transparent 60%);
  background-size: 300px 300px;
  animation: sky-drift-reverse 96s linear infinite;
  translate: 0 calc(var(--sky-shift, 0px) * 1);
}

/* 尘埃层：最小的点、最快的位移，给近处一点颗粒感 */
.hero-sky-stars--dust {
  background-image:
    radial-gradient(0.8px 0.8px at 8% 12%, color-mix(in srgb, var(--text-primary) 22%, transparent), transparent 60%),
    radial-gradient(0.8px 0.8px at 54% 58%, color-mix(in srgb, var(--accent) 26%, transparent), transparent 60%),
    radial-gradient(0.9px 0.9px at 92% 86%, color-mix(in srgb, var(--text-primary) 18%, transparent), transparent 60%);
  background-size: 150px 150px;
  animation: sky-drift-dust 140s linear infinite;
  translate: 0 calc(var(--sky-shift, 0px) * 1.45);
}

/* 闪烁：明暗幅度压在 ±8% 以内，可被注意但不刺眼；两层错峰，避免整片一起亮 */
.hero-sky-twinkle,
.hero-sky-twinkle--fast {
  position: absolute;
  inset: 0;
  background-repeat: repeat;
  background-size: 240px 240px;
  animation: sky-twinkle 26s ease-in-out infinite;
  translate: 0 calc(var(--sky-shift, 0px) * 1.2);
}

.hero-sky-twinkle {
  background-image:
    radial-gradient(1.6px 1.6px at 18% 30%, color-mix(in srgb, var(--accent) 70%, transparent), transparent 62%),
    radial-gradient(1.4px 1.4px at 72% 64%, color-mix(in srgb, var(--text-primary) 50%, transparent), transparent 62%);
}

.hero-sky-twinkle--fast {
  background-image:
    radial-gradient(1.4px 1.4px at 44% 12%, color-mix(in srgb, var(--text-primary) 56%, transparent), transparent 62%),
    radial-gradient(1.8px 1.8px at 86% 38%, color-mix(in srgb, var(--accent) 62%, transparent), transparent 62%);
  animation-duration: 17s;
  animation-delay: -6s;
  translate: 0 calc(var(--sky-shift, 0px) * 1.35);
}

/* 星云：三团不同色温的大椭圆，压在文字背后的一团最亮 */
.hero-sky-nebula {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(
    circle at 50% 50%,
    color-mix(in srgb, var(--accent) 16%, transparent),
    transparent 68%
  );
  filter: blur(28px);
  animation: sky-nebula 54s ease-in-out infinite;
}

.hero-sky-nebula--one {
  top: -14%;
  left: -6%;
  width: 52vw;
  height: 46vw;
  translate: 0 calc(var(--sky-shift, 0px) * 0.28);
}

.hero-sky-nebula--two {
  top: 26%;
  right: -14%;
  width: 46vw;
  height: 42vw;
  background: radial-gradient(
    circle at 50% 50%,
    color-mix(in srgb, var(--accent) 20%, transparent),
    transparent 66%
  );
  animation-duration: 72s;
  animation-delay: -18s;
  translate: 0 calc(var(--sky-shift, 0px) * 0.42);
}

.hero-sky-nebula--three {
  bottom: -18%;
  left: 18%;
  width: 58vw;
  height: 40vw;
  background: radial-gradient(
    circle at 50% 50%,
    color-mix(in srgb, var(--accent) 12%, transparent),
    transparent 70%
  );
  animation-duration: 92s;
  animation-delay: -40s;
  translate: 0 calc(var(--sky-shift, 0px) * 0.6);
}

.hero-sky-glow {
  position: absolute;
  left: 50%;
  top: 46%;
  width: 120vw;
  height: 90vh;
  translate: -50% -50%;
  background: radial-gradient(
    ellipse at center,
    color-mix(in srgb, var(--accent) 9%, transparent),
    transparent 62%
  );
  filter: blur(36px);
  animation: sky-glow 34s ease-in-out infinite;
}

/* ── 地平线：底部一道极淡的行星弧，给星野一个「摄影位置」 ────────── */

.hero-horizon {
  position: absolute;
  left: -25%;
  right: -25%;
  bottom: -58vh;
  z-index: 0;
  height: 78vh;
  border-radius: 50%;
  background: radial-gradient(
    ellipse at 50% 0%,
    color-mix(in srgb, var(--accent) 10%, transparent),
    transparent 62%
  );
  box-shadow: 0 -1px 0 0 color-mix(in srgb, var(--accent) 26%, transparent);
  pointer-events: none;
}

/* ── 压暗层：文字落在左侧，左侧压一层背景色，右侧留给星野 ───────── */
.hero-scrim {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(
    104deg,
    color-mix(in srgb, var(--ec-neutral-950) 92%, transparent) 0%,
    color-mix(in srgb, var(--ec-neutral-950) 66%, transparent) 38%,
    color-mix(in srgb, var(--ec-neutral-950) 24%, transparent) 66%,
    transparent 88%
  );
  pointer-events: none;
}

/* ── 内容：单栏，压在星野里 ──────────────────────────────────── */
.hero-inner {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  max-width: var(--container-max);
  min-height: calc(100svh - var(--navbar-height));
  margin: 0 auto;
  padding: clamp(56px, 9vh, 128px) var(--container-padding) clamp(64px, 11vh, 148px);
}

.hero-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ec-space-5);
  max-width: 40rem;
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: var(--ec-space-2);
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--ec-caption-size);
  letter-spacing: var(--tracking-label);
  text-transform: var(--label-transform);
  color: var(--hero-accent);
}

.hero-eyebrow-rule {
  width: calc(var(--space-unit) * 4);
  height: var(--stroke-width);
  background: color-mix(in srgb, var(--ec-blue-300) 55%, transparent);
}

/* 全幅首屏的标题可以比版心内更放开：上限 112px，112 是「六个汉字」在 1152 内的安全线 */
.hero-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(48px, 7.2vw, 100px);
  font-weight: var(--fw-display);
  line-height: 1.02;
  letter-spacing: -0.02em;
  color: var(--hero-ink);
  text-wrap: balance;
}

.hero-subtitle {
  max-width: 31em;
  margin: 0;
  font-size: var(--fs-hero-lead);
  line-height: 1.7;
  color: var(--hero-muted);
  text-wrap: balance;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ec-space-3);
  margin-top: var(--ec-space-2);
}

.hero-features {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  max-width: 30rem;
  gap: var(--ec-space-4);
  margin: var(--ec-space-3) 0 0;
  padding: var(--ec-space-4) 0 0;
  border-top: var(--stroke-width) solid var(--hero-rule);
  list-style: none;
}

.hero-feature {
  display: flex;
  align-items: center;
  gap: var(--ec-space-1);
  font-size: var(--ec-caption-size);
  letter-spacing: 0.08em;
  color: var(--hero-muted);
}

.hero-feature-icon {
  font-size: var(--fs-h3);
  color: var(--hero-accent);
}

/* 次按钮在夜空面板上要「消失成一条线」，不能用主题里的浅底浅边 */
.hero .u-btn-secondary {
  border-color: var(--hero-rule);
  background: transparent;
  color: var(--hero-ink);
}

.hero .u-btn-secondary:hover {
  background: color-mix(in srgb, var(--ec-neutral-0) 8%, transparent);
  border-color: color-mix(in srgb, var(--ec-neutral-0) 30%, transparent);
}

.hero-members {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ec-space-2);
  margin: var(--ec-space-1) 0 0;
  padding: 0;
  list-style: none;
}

.hero-member {
  display: inline-flex;
  align-items: center;
  gap: var(--ec-space-1);
  padding: calc(var(--space-unit) * 0.5) var(--ec-space-3);
  border: var(--stroke-width) solid var(--hero-rule);
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--ec-neutral-0) 6%, transparent);
  font-size: var(--ec-caption-size);
  color: var(--hero-muted);
}

.hero-member-icon {
  color: var(--hero-accent);
}

.hero-member-link {
  color: var(--hero-accent);
  text-decoration: none;
}

.hero-member-link:hover {
  text-decoration: underline;
}

/* ── 背景动效关键帧 ──────────────────────────────────────────
 * 漂移位移严格等于平铺格子的整数倍：120×120 就 -120,-120；200×200 就 200,-200；
 * 300×300 就 300,300；150×150 就 -150,150。任何非整数倍都会在循环回到起点时跳一下。
 */
@keyframes sky-drift {
  to {
    transform: translate3d(-120px, -120px, 0);
  }
}

@keyframes sky-drift-mid {
  to {
    transform: translate3d(200px, -200px, 0);
  }
}

@keyframes sky-drift-reverse {
  to {
    transform: translate3d(300px, 300px, 0);
  }
}

@keyframes sky-drift-dust {
  to {
    transform: translate3d(-150px, 150px, 0);
  }
}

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
}

/* ── 响应式：断点统一 1199 / 991 / 767 / 575 ────────────────── */
@media (max-width: 1199px) {
  .hero-content {
    max-width: 34rem;
  }

  .hero-title {
    font-size: clamp(44px, 6.6vw, 88px);
  }
}

@media (max-width: 991px) {
  .hero-inner {
    align-items: center;
    padding-bottom: clamp(96px, 15vh, 180px);
  }

  .hero-content {
    max-width: 100%;
    gap: var(--ec-space-4);
  }

  .hero-subtitle {
    max-width: 44ch;
  }

  /* 单栏后文字要占满宽度，压暗层改成纵向，否则右侧的星野会把字吞掉 */
  .hero-scrim {
    background: linear-gradient(
      to bottom,
      color-mix(in srgb, var(--ec-neutral-950) 24%, transparent) 0%,
      color-mix(in srgb, var(--ec-neutral-950) 78%, transparent) 42%,
      color-mix(in srgb, var(--ec-neutral-950) 96%, transparent) 78%
    );
  }
}

@media (max-width: 767px) {
  .hero-inner {
    min-height: calc(100svh - var(--navbar-height) - var(--bottom-nav-height));
    padding: calc(var(--space-unit) * 5) calc(var(--container-padding) * var(--mobile-padding-scale))
      calc(var(--space-unit) * 18);
  }

  .hero-title {
    font-size: clamp(38px, 11vw, 56px);
    line-height: 1.06;
  }

  .hero-subtitle {
    max-width: 100%;
    font-size: var(--fs-body);
    line-height: 1.65;
  }

  .hero-actions {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
    gap: var(--ec-space-2);
  }

  .hero-actions .u-btn-secondary {
    justify-content: center;
    background: transparent;
    border-color: transparent;
    color: var(--hero-accent);
  }

  .hero-features {
    gap: var(--ec-space-3);
    row-gap: var(--ec-space-2);
  }

  
.hero-horizon {
    bottom: -46vh;
  }
}

@media (max-width: 575px) {
  .hero-title {
    font-size: clamp(34px, 10.4vw, 46px);
  }

  .hero-feature {
    font-size: var(--ec-micro-size);
  }
}
</style>
