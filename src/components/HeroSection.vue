<template>
  <section ref="heroRef" class="hero">
    <!-- 星野：程序化星点（不做平铺）+ 三颗流星 + 三团星云 + 一团辉光，全部 aria-hidden -->
    <div class="hero-sky" aria-hidden="true">
      <svg class="hero-sky-field" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="hero-star-blur" x="-150%" y="-150%" width="400%" height="400%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>
        <g class="hero-sky-layer hero-sky-layer--dust">
          <circle
            v-for="star in skyDust"
            :key="star.id"
            class="hero-star hero-star--dust"
            :cx="star.x"
            :cy="star.y"
            :r="star.r"
            :style="star.style"
          />
        </g>
        <g class="hero-sky-layer hero-sky-layer--far">
          <circle
            v-for="star in skyFar"
            :key="star.id"
            class="hero-star hero-star--far"
            :cx="star.x"
            :cy="star.y"
            :r="star.r"
            :style="star.style"
          />
        </g>
        <g class="hero-sky-layer hero-sky-layer--mid">
          <circle
            v-for="star in skyMid"
            :key="star.id"
            class="hero-star hero-star--mid"
            :cx="star.x"
            :cy="star.y"
            :r="star.r"
            :style="star.style"
          />
        </g>
        <g class="hero-sky-layer hero-sky-layer--near">
          <circle
            v-for="star in skyNear"
            :key="star.id"
            class="hero-star hero-star--near"
            :cx="star.x"
            :cy="star.y"
            :r="star.r"
            :style="star.style"
          />
        </g>
        <g class="hero-sky-layer hero-sky-layer--bright">
          <g v-for="star in skyBright" :key="star.id">
            <circle
              class="hero-star hero-star--halo"
              :cx="star.x"
              :cy="star.y"
              :r="star.r * 2.1"
              :style="star.style"
              filter="url(#hero-star-blur)"
            />
            <circle
              class="hero-star hero-star--bright"
              :cx="star.x"
              :cy="star.y"
              :r="star.r"
              :style="star.style"
            />
          </g>
        </g>
      </svg>

      <span
        v-for="meteor in skyMeteors"
        :key="meteor.id"
        class="hero-sky-meteor"
        :style="meteor.style"
      ></span>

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
          <span class="hero-eyebrow-rule" aria-hidden="true"></span>
        </p>

        <h1 class="hero-title u-enter" :style="{ '--i': 1 }">
          {{ titleParts.pre }}<span v-if="titleParts.em" class="hero-title-em">{{ titleParts.em }}</span>{{ titleParts.post }}
        </h1>

        <p class="hero-lead u-enter" :style="{ '--i': 2 }" aria-live="polite">
          <span class="hero-lead-text">{{ typedLine }}</span><span
            v-if="typing"
            class="hero-lead-caret"
            aria-hidden="true"
          ></span>
        </p>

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

        <ul class="hero-specs u-enter" :style="{ '--i': 4 }">
          <li v-for="feature in HERO.features" :key="feature.text" class="hero-spec">
            <AppIcon :name="feature.icon" class="hero-spec-icon" />
            <span>{{ feature.text }}</span>
          </li>
        </ul>

        <p class="hero-stamp u-enter" :style="{ '--i': 5 }">{{ HERO.stamp }}</p>

        <ul v-if="heroStore.hasBenefits" class="hero-members u-enter" :style="{ '--i': 5 }">
          <li class="hero-member">
            <AppIcon name="crown" class="hero-member-icon" />
            <span>
              {{ heroStore.memberLevelName || translate('hero.members.levelFallback', '会员') }}
              <template v-if="benefits.member_days_left !== undefined">
                · {{ translate('hero.members.daysLeft', '剩余 {n} 天', { n: benefits.member_days_left }) }}
              </template>
            </span>
          </li>
          <li v-if="benefits.points !== undefined" class="hero-member">
            <AppIcon name="zap" class="hero-member-icon" />
            <span>{{ translate('hero.members.points', '{n} 积分', { n: benefits.points }) }}</span>
          </li>
          <li v-if="benefits.coupons !== undefined" class="hero-member">
            <AppIcon name="ticket" class="hero-member-icon" />
            <span>{{ translate('hero.members.coupons', '{n} 张券', { n: benefits.coupons }) }}</span>
          </li>
          <li v-if="benefits.checkin_available" class="hero-member hero-member--link">
            <AppIcon name="check-circle" class="hero-member-icon" />
            <router-link class="hero-member-link" to="/user/checkin">
              {{ translate('hero.members.checkin', '签到 +{n}', { n: benefits.checkin_points }) }}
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
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import api from '@/api/index.js'
import AppIcon from '@/components/AppIcon.vue'
import { formatNumber, translate } from '@/i18n/index.js'
import { domUtils } from '@/utils/index.js'
import { HERO } from '@/constants/index.js'
import { useHeroStore } from '@/stores/hero.js'
import { useShopStore } from '@/stores/shop.js'
import { useUserStore } from '@/stores/user.js'

const emit = defineEmits(['shop-click', 'learn-more-click'])

/* ── 星野：一次性生成，不做平铺 ──────────────────────────────────
 * 4.47 之前星点是四层 `background-image` 平铺出来的：格子只有 120–460px，
 * 百分比坐标又都在稀疏的整数位上，1440 下会看出「行列」，像被摆放过的。
 *
 * 这一版改用按时间取种的伪随机：每次进入重排，同一次浏览内保持不动。
 * 只在组件初始化时算一次（两百多颗），不进渲染循环；位移交给 CSS 的
 * `ease-in-out alternate`，来回都平滑，不需要「位移等于格子整数倍」那套约束。
 */
const mulberry32 = (seed) => {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SKY_W = 1440
const SKY_H = 900

const buildStars = (count, seed, minR, maxR) => {
  const rand = mulberry32(seed)
  return Array.from({ length: count }, (_, index) => {
    const radius = minR + rand() * (maxR - minR)
    const style = {
      '--tw': `${(13 + rand() * 17).toFixed(1)}s`,
      '--dl': `${(-rand() * 24).toFixed(1)}s`,
      '--amp': `${(38 + rand() * 34).toFixed(0)}%`,
    }
    return {
      id: `s${seed}-${index}`,
      x: +(rand() * SKY_W).toFixed(1),
      y: +(rand() * SKY_H).toFixed(1),
      r: +radius.toFixed(2),
      style,
    }
  })
}

/* 每次进入换一套星：种子取当前时间与随机数，同一会话内不再变，
 * 所以刷新/重新进入时星位与亮星都会重排，但不至于每帧抖动。 */
const skySeed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0

const skyDust = buildStars(150, skySeed, 0.22, 0.46)
const skyFar = buildStars(110, (skySeed ^ 0x9e3779b9) >>> 0, 0.42, 0.72)
const skyMid = buildStars(72, (skySeed ^ 0x85ebca6b) >>> 0, 0.6, 1.05)
const skyNear = buildStars(34, (skySeed ^ 0xc2b2ae35) >>> 0, 0.95, 1.5)
const skyBright = buildStars(7, (skySeed ^ 0x27d4eb2f) >>> 0, 1.5, 2.1)

/* 流星：三条，都从左上的天区起、朝右下俯冲。
 * 起点贴左上（x 4–18%、y -4–4%），沿 55° 轴走 86–116vmin，整段轨迹横穿首屏上半，
 * 不会像 4.50 那样一起步就滑出右边界（那版起点在 78–94%，一出场就飞出去了，
 * 加上负延迟，多数时间在屏幕外，看起来像「流星不见了」）。 */
const skyMeteors = Array.from({ length: 4 }, (_, index) => {
  const rand = mulberry32((skySeed ^ (0x3c6ef372 + index * 0x9e3779b9)) >>> 0)
  const duration = 7 + rand() * 5
  return {
    id: `m${index}`,
    style: {
      '--mx': `${(4 + rand() * 14).toFixed(1)}%`,
      '--my': `${(-4 + rand() * 8).toFixed(1)}%`,
      '--md': `${duration.toFixed(2)}s`,
      /* 负延迟：进场时就已经在飞行途中，不是三颗一起从 0 秒等起 */
      '--mdl': `${(-rand() * duration).toFixed(2)}s`,
      '--ma': '55deg',
      '--mt': `${(86 + rand() * 30).toFixed(0)}vmin`,
    },
  }
})

const heroStore = useHeroStore()
const shopStore = useShopStore()
const userStore = useUserStore()

/* 问候语里的名字：游客账号的 nickname 为空，正好走「欢迎您」那一支 */
const userName = computed(() => (userStore.isLoggedIn ? (userStore.nickname || '') : ''))
const clipName = (name) => (name.length > 14 ? `${name.slice(0, 14)}…` : name)

const benefits = computed(() => heroStore.benefits || {})

/* ── 首屏那一行「此刻」 ─────────────────────────────────────
 * 4.53 只有一句短文案，居中之后两侧空得厉害；4.54 改成「多段事实」：
 * 服务端只给片段（period / season / categories / shelf / hours / member / points），
 * 前端按**当前语言**把它拼成一句：`晚上好，4 个品类 · 11 件在架 · 营业到 22:00`。
 * 拼装在客户端，所以切换语言时这一行会立即重拼（并重新打字），不用重新请求。
 * 天气维度在 4.54 移除：没有可靠天气源，留着只会永远是空位。
 */
const typedLine = ref('')
const typing = ref(false)
const heroLine = ref({ parts: [], params: {} })
let typeTimer = null

/* 片段 → 词条。服务端只说「讲哪几件事」，措辞与语言都在词条表里 */
const fragmentOf = (part, params) => {
  switch (part) {
    case 'period':
      /* 问候语带名字：登录用户「晚上好，Alps」，游客「晚上好，欢迎您」。
       * 名字过长会把这行撑到两行，按 14 字截断——首屏一行是版式底线。 */
      return userName.value
        ? translate('hero.line.greeting', '{greeting}，{name}', {
          greeting: translate(`hero.line.period.${params.period}`, ''),
          name: clipName(userName.value),
        })
        : translate('hero.line.greetingGuest', '{greeting}，欢迎您', {
          greeting: translate(`hero.line.period.${params.period}`, ''),
        })
    case 'season':
      return translate(`hero.line.season.${params.season}`, '')
    case 'categories':
      return translate('hero.line.categories', '{n} 个品类', { n: formatNumber(params.categories) })
    case 'shelf':
      return translate('hero.line.shelf', '{n} 件在架', { n: formatNumber(params.shelf) })
    case 'hours':
      return params.open
        ? translate('hero.line.hoursOpen', '营业到 {h}', { h: params.closeHour })
        : translate('hero.line.hoursClosed', '{h} 开门', { h: params.openHour })
    case 'member':
      return translate('hero.line.member', '会员')
    case 'points':
      return translate('hero.line.points', '{n} 积分', { n: formatNumber(params.points) })
    case 'hello':
      return translate('hero.line.hello', '欢迎来星辰商行，慢慢看')
    default:
      return ''
  }
}

/* 拼一句：问候语里已经带了逗号，所以后面一律用「 · 」；没有问候语时第一段后接「，」 */
const composeLine = ({ parts = [], params = {} }) => {
  const fragments = parts.map((part) => fragmentOf(part, params)).filter(Boolean)
  if (!fragments.length) return ''
  return fragments.reduce((acc, fragment, index) => {
    if (!index) return fragment
    const joiner = index === 1 && parts[0] !== 'period'
      ? translate('hero.line.gap', '，')
      : translate('hero.line.sep', ' · ')
    return acc + joiner + fragment
  }, '')
}

const lineText = computed(() => composeLine(heroLine.value))

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const typeOut = (text) => {
  if (typeTimer) clearTimeout(typeTimer)
  if (prefersReducedMotion()) {
    typedLine.value = text
    typing.value = false
    return
  }
  typedLine.value = ''
  typing.value = true
  let index = 0
  const step = () => {
    index += 1
    typedLine.value = text.slice(0, index)
    if (index < text.length) {
      typeTimer = setTimeout(step, 45)
    } else {
      typing.value = false
      typeTimer = setTimeout(() => { typeTimer = null }, 0)
    }
  }
  typeTimer = setTimeout(step, 200)
}

/* 文案或语言变了就重新敲一遍：切英文时这一行不能还停在中文 */
watch(lineText, (value) => {
  if (value) typeOut(value)
})

/* 本地兜底：接口没回来 / 失败时先顶上，保证首帧有字（同样走词条，切语言会跟着变） */
const fallbackLine = computed(() => {
  const hour = new Date().getHours()
  const period = hour < 5 ? 'night' : hour < 11 ? 'morning' : hour < 13 ? 'noon' : hour < 18 ? 'afternoon' : 'evening'
  const shelf = shopStore.shopInfo?.length || 0
  const categories = shopStore.shopClass?.length || 0
  const parts = ['period']
  if (shelf) parts.push('shelf')
  if (categories) parts.push('categories')
  return composeLine({
    parts,
    params: {
      period,
      shelf,
      categories,
      open: hour >= 9 && hour < 22,
      openHour: '09:00',
      closeHour: '22:00',
    },
  })
})

const fetchHeroLines = async () => {
  const query = {
    categories: shopStore.shopClass?.length || 0,
    shelf: shopStore.shopInfo?.length || 0,
    member: heroStore.hasBenefits ? 1 : 0,
    points: benefits.value.points || 0,
  }
  try {
    const result = await api.getHeroLine(query)
    const data = result?.data || {}
    return { lines: data.lines || [], params: data.params || {} }
  } catch {
    /* 失败就用兜底句，不弹提示：首屏不该为一句文案打扰用户 */
    return { lines: [], params: {} }
  }
}

/* 只有一条欢迎语（说明商品数据还没到）就算「弱结果」，等商品就绪再取一次；
 * 但**只打字一次**：弱结果先静态显示，最终那句才走打字机，避免 1 秒内敲两遍。 */
const startHeroLine = async () => {
  let data = await fetchHeroLines()
  const weak = !data.lines.length || data.lines.every((line) => line.id === 'hello')
  if (weak && !(shopStore.shopClass?.length && shopStore.shopInfo?.length)) {
    await shopStore.init?.().catch(() => {})
    const retry = await fetchHeroLines()
    if (retry.lines.length) data = retry
  }
  const pick = data.lines.length
    ? data.lines[Math.floor(Math.random() * data.lines.length)]
    : { parts: ['hello'], params: {} }
  heroLine.value = { parts: pick.parts || [], params: { ...data.params, ...(pick.params || {}) } }
}

/* 只给「星辰」两个字上强调色：按字面拆，不按词拆 —— 英文标题没有这两个字，整句照旧 */
const titleParts = computed(() => {
  const title = HERO.title || ''
  const at = title.indexOf('星辰')
  if (at < 0) return { pre: title, em: '', post: '' }
  return { pre: title.slice(0, at), em: '星辰', post: title.slice(at + 2) }
})

/* 星野与滚动无关：4.50 的「随滚轮下移」是把 scrollY 写进 --sky-shift 做视差，
 * 视觉上像背景被页面挤下去，已整段删除。星点只做 CSS 自身的缓慢漂移。 */
onMounted(async () => {
  // 失败也不打扰用户：面板拿不到数据时只是不长出「速览」这一块
  heroStore.fetchPersona({ silent: true })
  // 先上兜底句，首帧不留空白；接口回来自会换成个性文案
  typedLine.value = fallbackLine.value
  // 不 await 商品初始化：先取一次（弱的先静态显示），商品就绪后再取一次并打字
  startHeroLine()
})

onBeforeUnmount(() => {
  if (typeTimer) clearTimeout(typeTimer)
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
/* 首屏跟随主题（4.47.0）：五个局部变量都指向主题令牌，面板底色由
   `--bg-page` 与强调色合成 —— 深色是夜空、浅色是白昼的观星台。
   组件样式里没有任何 `data-theme` 分叉，换主题只换令牌的值。 */
.hero {
  --hero-ink: var(--text-primary);
  /* 副文与页脚小字要过 AA：次级色在白底上只有 3.9，往主色方向再压一档 */
  --hero-muted: color-mix(in srgb, var(--text-secondary) 55%, var(--text-primary));
  --hero-faint: color-mix(in srgb, var(--text-secondary) 80%, var(--text-primary));
  --hero-accent: var(--ec-text-link);
  --hero-rule: var(--divider);
  position: relative;
  width: 100%;
  overflow: hidden;
  isolation: isolate;
  background:
    radial-gradient(
      120% 78% at 50% 0%,
      color-mix(in srgb, var(--accent) 12%, var(--bg-page)) 0%,
      color-mix(in srgb, var(--accent) 4%, var(--bg-page)) 46%,
      var(--bg-page) 74%
    );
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

/* 星点画在 SVG 里：位置由组件生成，CSS 只负责颜色、闪烁与位移。
   `inset: -10%` 让旋转/位移后的四边不露空；`slice` 保证宽屏不变形。 */
.hero-sky-field {
  position: absolute;
  inset: -10%;
  width: 120%;
  height: 120%;
  color: var(--hero-ink);
}

.hero-sky-layer {
  transform-origin: 50% 46%;
  animation: sky-float-a 64s ease-in-out infinite alternate;
}

.hero-sky-layer--far {
  animation-name: sky-float-b;
  animation-duration: 96s;
}

.hero-sky-layer--mid {
  animation-name: sky-float-c;
  animation-duration: 78s;
}

.hero-sky-layer--near {
  animation-name: sky-float-d;
  animation-duration: 48s;
}

.hero-sky-layer--bright {
  animation-name: sky-float-b;
  animation-duration: 110s;
}

/* 星点颜色：远层用墨色，近层用强调色；浅色下是蓝紫墨点，深色下是冷白 */
.hero-star {
  fill: currentColor;
  animation: star-blink var(--tw, 18s) ease-in-out infinite;
  animation-delay: var(--dl, 0s);
}

.hero-star--dust {
  fill: var(--hero-ink);
  opacity: 0.22;
}

.hero-star--far {
  fill: var(--hero-ink);
  opacity: 0.42;
}

.hero-star--mid {
  fill: var(--hero-accent);
  opacity: 0.66;
}

.hero-star--near {
  fill: var(--hero-accent);
  opacity: 0.9;
}

.hero-star--bright {
  fill: var(--hero-accent);
  animation-duration: 7s;
}

.hero-star--halo {
  fill: var(--hero-accent);
  opacity: 0.1;
  animation-duration: 11s;
}

/* 流星：一条渐隐的尾巴 + 一个头点。
 * 关键在「转与走用同一个角度」：整条线段先绕右端 rotate(--ma)，再把位移写在
 * transform 里沿自身轴向 translateX —— 否则 translate 走屏幕坐标系，会和尾巴
 * 的方向脱开，看起来就是「斜着飘」。55° 也更接近真实流星的俯冲角。 */
.hero-sky-meteor {
  position: absolute;
  top: var(--my, 12%);
  left: var(--mx, 40%);
  width: clamp(120px, 12vw, 200px);
  height: 2px;
  opacity: 0;
  border-radius: var(--radius-pill);
  background: linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in srgb, var(--hero-accent) 14%, transparent) 46%,
    color-mix(in srgb, var(--hero-accent) 78%, transparent) 86%,
    color-mix(in srgb, var(--hero-ink) 96%, transparent) 100%
  );
  transform: rotate(var(--ma, 55deg)) translateX(0);
  transform-origin: 100% 50%;
  filter: drop-shadow(0 0 6px color-mix(in srgb, var(--hero-accent) 55%, transparent));
  animation: meteor-fall var(--md, 12s) linear infinite;
  animation-delay: var(--mdl, 0s);
}

/* 流星头：亮的那个端点在 +X（右上），运动方向也朝 +X，所以是头在前 */
.hero-sky-meteor::after {
  content: "";
  position: absolute;
  right: -1px;
  top: 50%;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--hero-ink);
  box-shadow: 0 0 8px 2px color-mix(in srgb, var(--hero-accent) 75%, transparent);
  transform: translateY(-50%);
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

/* ── 压暗层：文字居中，只在版面中心压一层底色，四周留给星野 ───────── */
.hero-scrim {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: radial-gradient(
    52% 42% at 50% 50%,
    color-mix(in srgb, var(--bg-page) 88%, transparent) 0%,
    color-mix(in srgb, var(--bg-page) 62%, transparent) 46%,
    transparent 78%
  );
  pointer-events: none;
}

/* ── 内容：单栏居中，压在星野里 ──────────────────────────────── */
.hero-inner {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: var(--container-max);
  min-height: calc(100svh - var(--navbar-height));
  margin: 0 auto;
  padding: clamp(48px, 7vh, 104px) var(--container-padding) clamp(56px, 8vh, 108px);
}

.hero-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  /* 不给宽度时这一列会缩到最宽子项的尺寸，副文 100% 又反过来被这个窄框限死，
     768 下就会出现「明明放得下却折成两行」。占满版心后子项再各自收窄。 */
  width: 100%;
  /* 44rem = 704px，1920 下 6 个汉字 ×120px ≈ 720px 会被挤成两行；56rem 给到 896px，
     2560 也一样（字号上限 120 后不再随视口变宽）。 */
  max-width: min(100%, 56rem);
  margin: 0 auto;
  gap: 0;
  text-align: center;
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ec-space-3);
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--ec-caption-size);
  letter-spacing: var(--tracking-label);
  text-transform: var(--label-transform);
  color: var(--hero-accent);
  margin-bottom: var(--ec-space-3);
}

/* 两侧各一条等长细线：居中版面里，它替代了原来左侧那条单边线；
   1440 以上拉长到 8 个单元，把版面的横向尺度交代出来 */
.hero-eyebrow-rule {
  width: calc(var(--space-unit) * 3.5);
  height: var(--stroke-width);
  background: color-mix(in srgb, var(--hero-accent) 48%, transparent);
}

/* 全幅首屏的标题可以比版心内更放开：上限 112px，112 是「六个汉字」在 1152 内的安全线 */
.hero-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(52px, 8vw, 120px);
  font-weight: var(--fw-body);
  line-height: 1.04;
  letter-spacing: -0.02em;
  color: var(--hero-ink);
  text-wrap: balance;
  margin-bottom: clamp(18px, 2.4vh, 28px);
}

/* 六个字靠字重分主次：探索 / 之美 用正文重量，「星辰」用显示重量 + 强调色 */
.hero-title-em {
  font-weight: var(--fw-display);
  color: var(--hero-accent);
  text-shadow: 0 0 0.18em color-mix(in srgb, var(--accent) 26%, transparent);
}

/* 只有一行：机器读出来的「此刻」，所以用等宽字 + 打字机，
   让它看起来像仪表在报数，而不是又一句广告语。 */
.hero-lead {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 2px;
  min-height: 1.7em;
  margin-bottom: clamp(24px, 3.4vh, 36px);
  font-family: var(--font-body);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.01em;
  font-size: var(--fs-hero-lead);
  line-height: 1.7;
  color: var(--hero-muted);
}

.hero-lead-text {
  /* 一句话最多约 30 字；窄屏允许换行，但不许把光标挤到第二行开头 */
  max-width: 34em;
  text-wrap: pretty;
}

.hero-lead-caret {
  display: inline-block;
  width: 0.5em;
  height: 1.05em;
  margin-left: 2px;
  background: var(--hero-accent);
  border-radius: 1px;
  transform: translateY(0.12em);
  animation: hero-caret 1s steps(2, end) infinite;
}

@keyframes hero-caret {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--ec-space-3);
}

/* 三条承诺做成一条「规格带」：细边框胶囊 + 发丝线分隔，
 * 与上面的按钮、下面的会员胶囊各差一档（按钮实心、规格带描边、胶囊浅底），
 * 原来三个带图标的小字平铺在按钮下面，和会员胶囊挤在同一层，读起来像两行碎注。 */
.hero-specs {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: stretch;
  justify-content: center;
  margin: clamp(24px, 3vh, 34px) 0 0;
  padding: 0;
  border: var(--stroke-width) solid var(--hero-rule);
  border-radius: var(--radius-pill);
  list-style: none;
  overflow: hidden;
}

.hero-spec {
  display: inline-flex;
  align-items: center;
  gap: var(--ec-space-2);
  padding: calc(var(--space-unit) * 1.25) calc(var(--space-unit) * 2.25);
  font-size: var(--ec-caption-size);
  letter-spacing: 0.06em;
  color: var(--hero-muted);
  white-space: nowrap;
}

.hero-spec + .hero-spec {
  border-left: var(--stroke-width) solid var(--hero-rule);
}

.hero-spec-icon {
  font-size: var(--fs-body);
  color: var(--hero-accent);
}

/* 页脚一行小字：不跟着正文堆在中间，而是落到首屏底边，
   与顶部的 eyebrow 上下对称，也把「地平线」那一块留白用起来 */
.hero-stamp {
  position: absolute;
  right: 0;
  bottom: clamp(20px, 3.6vh, 44px);
  left: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ec-space-2);
  margin: 0;
  padding: 0 var(--container-padding);
  font-family: var(--font-mono);
  font-size: var(--ec-micro-size);
  letter-spacing: 0.14em;
  text-align: center;
  color: var(--hero-faint);
}

.hero-stamp::before {
  content: "";
  width: calc(var(--space-unit) * 3);
  height: var(--stroke-width);
  background: color-mix(in srgb, var(--hero-faint) 46%, transparent);
}

/* 次按钮在夜空面板上要「消失成一条线」，不能用主题里的浅底浅边 */
.hero .u-btn-secondary {
  border-color: var(--hero-rule);
  background: transparent;
  color: var(--hero-ink);
}

.hero .u-btn-secondary:hover {
  background: color-mix(in srgb, var(--text-primary) 8%, transparent);
  border-color: color-mix(in srgb, var(--text-primary) 28%, transparent);
}

.hero-members {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--ec-space-2);
  margin: clamp(16px, 2.2vh, 24px) 0 0;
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
  background: color-mix(in srgb, var(--text-primary) 6%, transparent);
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
 * 星层用 `alternate` 来回，所以不需要「位移等于格子整数倍」那套约束：
 * 每一层只是缓慢地走一段椭圆轨迹再走回来，边界处速度为零，看不出接缝。
 */
@keyframes sky-float-a {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  100% {
    transform: translate3d(-26px, -18px, 0) scale(1.015);
  }
}

@keyframes sky-float-b {
  0% {
    transform: translate3d(0, 0, 0);
  }
  100% {
    transform: translate3d(22px, -14px, 0);
  }
}

@keyframes sky-float-c {
  0% {
    transform: translate3d(0, 0, 0);
  }
  100% {
    transform: translate3d(-16px, 12px, 0);
  }
}

@keyframes sky-float-d {
  0% {
    transform: translate3d(0, 0, 0);
  }
  100% {
    transform: translate3d(12px, 16px, 0);
  }
}

/* 单颗星的明暗：振幅压在小范围内，错峰由每颗自己的 `--dl` 决定 */
@keyframes star-blink {
  0%,
  100% {
    opacity: 0.5;
  }
  50% {
    opacity: 1;
  }
}

/* 流星：沿自身 55° 轴俯冲，55% 之后隐去，留一段空档等下一轮 */
@keyframes meteor-fall {
  0% {
    opacity: 0;
    transform: rotate(var(--ma, 55deg)) translateX(0);
  }
  5% {
    opacity: 1;
    transform: rotate(var(--ma, 55deg)) translateX(calc(var(--mt, 90vmin) * 0.1));
  }
  56% {
    opacity: 0.95;
    transform: rotate(var(--ma, 55deg)) translateX(calc(var(--mt, 90vmin) * 0.9));
  }
  62% {
    opacity: 0;
    transform: rotate(var(--ma, 55deg)) translateX(var(--mt, 90vmin));
  }
  100% {
    opacity: 0;
    transform: rotate(var(--ma, 55deg)) translateX(var(--mt, 90vmin));
  }
}

@keyframes sky-nebula {
  0%,
  100% {
    opacity: 0.72;
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    opacity: 0.72;
    transform: translate3d(2%, -3%, 0) scale(1.05);
  }
}

@keyframes sky-bright {
  0%, 100% {
    opacity: 0.72;
  }

  50% {
    opacity: 1;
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

/* 系统开了「减弱动态效果」：星层不飘、星不闪、流星不落，星云与辉光也停住 */
@media (prefers-reduced-motion: reduce) {
  .hero-sky-layer,
  .hero-star,
  .hero-sky-meteor,
  .hero-sky-nebula,
  .hero-sky-glow {
    animation: none;
  }

  .hero-sky-meteor {
    opacity: 0;
  }
}

/* ── 响应式：断点统一 1199 / 991 / 767 / 575 ────────────────── */
/* 大屏：把居中版面的横向尺度交代清楚 —— eyebrow 两侧的线拉长到 8 个单元 */
@media (min-width: 1200px) {
  .hero-eyebrow-rule {
    width: calc(var(--space-unit) * 8);
  }
}

@media (max-width: 1199px) {
  .hero-content {
    /* 40rem 才放得下导语一行（1024 下 34 字 ≈ 582px），34rem 会把它挤成两行 */
    max-width: 40rem;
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

  .hero-lead-text {
    max-width: none;
  }

  /* 单栏后文字占满宽度，压暗层改成纵向的椭圆压底：只压住文字带，
     上下两头留给星野。用 `--bg-page` 而不是固定的深色，才能在浅色主题里不糊成一块。 */
  .hero-scrim {
    background: radial-gradient(
      76% 32% at 50% 50%,
      color-mix(in srgb, var(--bg-page) 90%, transparent) 0%,
      color-mix(in srgb, var(--bg-page) 66%, transparent) 52%,
      transparent 84%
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

  .hero-lead {
    font-size: var(--fs-body);
    text-align: center;
  }

  .hero-lead-text {
    text-wrap: balance;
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

  /* 手机上规格带改成无边框的三段等宽格，会员胶囊单独一行 */
  .hero-specs {
    width: 100%;
    justify-content: stretch;
    border: 0;
    border-radius: 0;
    overflow: visible;
    gap: 0;
  }

  .hero-spec {
    flex: 1 1 0;
    flex-direction: column;
    gap: var(--ec-space-1);
    padding: var(--ec-space-2) var(--ec-space-1);
    font-size: var(--ec-micro-size);
    letter-spacing: 0.04em;
  }

  .hero-spec + .hero-spec {
    border-left: var(--stroke-width) solid var(--hero-rule);
  }

.hero-horizon {
    bottom: -46vh;
  }
}

@media (max-width: 575px) {
  .hero-title {
    font-size: clamp(34px, 10.4vw, 46px);
  }

  .hero-spec-icon {
    font-size: var(--fs-body);
  }
}
</style>
