<template>
  <section
    id="hot-products-section"
    class="hot-section"
    :class="{ 'hot-section--board': isBoard }"
  >
    <div class="section-inner">
      <!-- 榜单页的标题由页面开场的标题带承担，区块不再重复一遍 -->
      <SectionHeader v-if="!isBoard" v-bind="SECTIONS.hot">
        <template #action>
          <router-link class="section-action-link" to="/hot">
            {{ SECTIONS.hot.viewAll }}
            <AppIcon name="chevron-right" />
          </router-link>
        </template>
      </SectionHeader>

      <!-- 这里曾有一条「『关键词』共 N 件商品」的状态行。搜索改为
           `/search` 页的服务端查询后，本区块不再有任何关键词来源，
           该行永远不满足条件，故连样式一并删除。 -->

      <ul class="products-grid">
        <!-- 骨架屏：占位块与实际卡片的图文结构同高同形，避免加载完成时页面跳动 -->
        <template v-if="loading">
          <li
            v-for="n in SKELETON_COUNT"
            :key="`skeleton-${n}`"
            class="products-cell"
            :class="{ 'products-cell--featured': n === 1 }"
            aria-hidden="true"
          >
            <span class="products-skeleton u-skeleton"></span>
          </li>
          <li class="u-loading-block" role="status">
            <span class="u-spinner u-spinner--lg" aria-hidden="true"></span>
            <span>{{ PRODUCT_GRID.loading }}</span>
          </li>
        </template>

        <template v-else>
          <!-- 第一件商品放主推位：--card-width-lg 大卡 + 双列跨度 -->
          <li
            v-for="(product, index) in products"
            :key="product.id || index"
            class="products-cell"
            :class="{ 'products-cell--featured': index === 0 }"
          >
            <ProductCard
              :product="product"
              :featured="index === 0"
              :rank="isBoard ? index + 1 : 0"
              :style="{ '--i': index }"
              @go-detail="goDetail"
              @add-to-cart="addToCart"
            />
          </li>

          <!--
            错误态：统一走 InlineErrorNote（标题讲人话、技术细节折进 <details>、
            出口是「重新请求」+「联系客服」）。
            见 src/components/InlineErrorNote.vue 顶部注释：为什么不再把后端原文当标题。
          -->
          <li v-if="error" class="products-note products-note--error-cell">
            <InlineErrorNote
              :title="PRODUCT_GRID.errorTitle"
              :hint="PRODUCT_GRID.errorHint"
              :detail="errorDetail"
              :detail-label="PRODUCT_GRID.errorDetailLabel"
              :retry-label="PRODUCT_GRID.retry"
              :retrying-label="PRODUCT_GRID.retrying"
              :support-label="PRODUCT_GRID.errorSupport"
              support-href="/support"
              :loading="loading"
              @retry="retry"
            />
          </li>
          <li v-else-if="!products.length" class="products-note">
            {{ PRODUCT_GRID.empty }}
          </li>
        </template>
      </ul>
    </div>
  </section>
</template>

<script setup>
/**
 * 热门商品区块
 *
 * 列表来自 `shopStore.shopInfo`（首页/热卖榜展示的就是 store 里那一份）。
 * 这里**不做**任何关键词过滤 —— 搜索是 `/search` 页的服务端查询
 * （见 pages/SearchResults.vue）。曾经这里读过 `filteredProducts`，
 * 而导航栏把关键词写进同一个 store，导致「搜完再回首页，商品列表还是
 * 搜索后的结果」（用户报的 bug）。那个 getter 已随根因一并删除。
 *
 * 两个变体只差「要不要区块头」与「要不要上榜序号」，栅格完全一致：
 *   - `section`（默认，主页用）—— 带区块头；
 *   - `board`（榜单页用）—— 不带区块头，每张卡带上榜名次。
 */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useShopStore } from '@/stores/shop'
import InlineErrorNote from '@/components/InlineErrorNote.vue'
import AppIcon from '@/components/AppIcon.vue'
import ProductCard from '@/components/ProductCard.vue'
import SectionHeader from '@/components/SectionHeader.vue'
import { useProductActions } from '@/hooks/useProductActions'
import { PRODUCT_GRID, SECTIONS } from '@/constants/index.js'

const props = defineProps({
  /**
   * 区块变体：
   *   'section' 带区块头的常规区块（主页）
   *   'board'   榜单（无区块头 + 卡片序号）
   */
  variant: { type: String, default: 'section' },
})

const shopStore = useShopStore()
const { shopInfo, loading, error } = storeToRefs(shopStore)

// 「看详情」与「加入购物车」的完整逻辑（未登录时拉起登录弹窗等）在 composable 里，
// 与商品详情页、分类详情页共用同一份，避免三处各写一遍。
const { goDetail, addToCart } = useProductActions()

/** 加载态占位块数量：与桌面端一屏可见的列数一致 */
const SKELETON_COUNT = 4

/**
 * 首页只露 8 件（2 行 × 4 列）。
 *
 * 为什么是 8 不是 12：首页是**目录位**，不是商品墙。栅格是 4 列（≥1200）/ 2 列（≤767），
 * 8 件在这两档都恰好排满整行；12 件只在 4 列下排满，而当前在架商品只有 11 件，
 * 取 12 会露一个空格子 —— 空格子比少露 3 件更难解释。
 * 榜单变体（`variant="board"`）不受影响，那里本来就是「全部」。
 */
const HOME_PREVIEW_LIMIT = 8

const products = computed(() => {
  const list = shopInfo.value || []
  return props.variant === 'board' ? list : list.slice(0, HOME_PREVIEW_LIMIT)
})
const isBoard = computed(() => props.variant === 'board')

/**
 * 失败原文只作为「技术信息」折叠展示（供报障复制），不进标题。
 * 空字符串时组件不渲染 <details>，避免出现一个没有内容的折叠条。
 */
const errorDetail = computed(() => String(error.value || '').trim())

/**
 * 重新请求。
 *
 * 复用 `shopStore.init()` 而不是只重取商品：`error` 是 categories 与 products
 * **共用**的一个字段，失败原因可能是分类接口而不是商品接口，只重取商品会让
 * 分类失败时按钮永远点不好。`init()` 会先把 `error` 清空、`loading` 置真，
 * 因此按钮本身也进入了「请求中…」的禁用态，无需在组件里另存一份 loading。
 */
const retry = () => {
  if (loading.value) return
  shopStore.init()
}
</script>

<style scoped>
/*
 * 热门商品区块
 *
 * 栅格按卡片宽度自动分列（--card-width 随风格变化：260 / 280 / 300），
 * 卡片外壳与图片区高度由 global.css 的 .ui-card / .ui-card-media 负责，
 * 这里只负责栅格；.u-skeleton 提供底色与 shimmer 动效。
 */
.hot-section {
  width: 100%;
  padding: calc(var(--section-gap) * 0.5) 0;
  background: transparent;
  /* 首屏「立即购物 / 了解更多」滚到这里：导航栏是 sticky 且参与文档流，
     直接 scrollIntoView 会把区块头顶到导航条底下（标题被盖住），留出导航高度 */
  scroll-margin-top: calc(var(--navbar-height) + var(--ec-space-4));
}

/* 榜单版：顶部留白由页面的标题带承担，区块只留一点呼吸位（底部不变，页脚前仍需留白） */
.hot-section--board {
  padding-top: calc(var(--section-gap) * 0.3);
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--card-width), 1fr));
  gap: var(--grid-gap);
  margin: 0;
  padding: 0;
}

/*
 * 3 列 → 4 列。
 *
 * auto-fill + minmax(280px) 的算式是「floor(内容宽 / (280 + 24))」：
 * 首页内容宽 1152，4×280 + 3×24 = 1192 > 1152，于是永远只排 3 列，
 * 每张卡被拉到 368 宽 —— 图片 16:10 撑成 368×230，横幅感强、扫读变慢。
 * 1200 以上直接把列数钉成 4：(1152 − 72) / 4 = 270，与 --card-width 只差 10px；
 * 一行多放一张，11 件商品从 4 行变 3 行。768–1199 仍走 auto-fill，
 * 那是平板宽度下的合理中间态。
 *
 * 位置必须在 .products-grid 基础规则**之后**：两者优先级相同，
 * 媒体查询写在前面会被后面的基础规则覆盖（试过，依然是 3 列）。
 */
@media (min-width: 1200px) {
  .products-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

/* 每个格子自己是一个 flex 容器：卡片高度撑满，主推位加宽时同行卡片不受影响 */
.products-cell {
  display: flex;
  min-width: 0;
}

/*
 * 主推位：**明暗两套主题都只跨一列**。
 *
 * 这里曾经有一条按主题分叉的规则 `:root[data-theme='bento-editorial']
 * .products-cell--featured { grid-column: span 2 }`，理由是「只有 bento 的规范
 * 定义了大卡片 400px」。那个 400px 已经随「尺寸统一」并入了 280px（见
 * EC 的尺寸令牌（assets/ec/tokens/semantic.css）），理由消失、规则却留着 —— 后果是真机实测出来的：
 * 1199px 与 991px 下九个商品从 3 行变 4 行，整页高比单一列时
 * 多 475px（4942 vs 4467），正是「切主题让窗口变大」。
 *
 * 现在跨两列反而会变成一张 620×200 的横幅：图片被拉成 3:1、正文留出大片空白。
 * 主题差异只能走令牌，不得在组件里按 data-theme 分叉 —— 这条由
 * test/themeContract.test.js 的「组件样式不得按主题分叉」守住。
 */
.products-cell--featured {
  grid-column: span 1;
}

/* 骨架屏：高度按「卡片内边距 ×2 + 图片区 + 正文留白」拼出来，与真实卡片同形 */
.products-skeleton {
  display: block;
  width: 100%;
  height: calc(
    var(--card-padding) * 2 + var(--card-image-height) + var(--space-unit) * 4
  );
}

/* 空态与错误态：上下留白仍走间距令牌，左右借用标签档内边距 */
.products-note {
  grid-column: 1 / -1;
  padding: calc(var(--space-unit) * 5) var(--tag-padding-x);
  font-size: var(--fs-body);
  text-align: center;
  color: var(--text-muted);
  background: var(--bg-surface-2);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-card);
}

/*
 * 错误态格子只负责「占满整行」。
 *
 * 面板本体（图标 / 标题 / 说明 / 技术信息 / 两个出口）都交给 InlineErrorNote，
 * 这样首页、分类页、搜索页、订单页、工具页共用同一套失败观感 —— 之前每处
 * 各写一份 `page-note--error`，文案与退出路径各不相同。
 */
.products-note--error-cell {
  grid-column: 1 / -1;
  padding: 0;
  background: none;
  border: 0;
  text-align: left;
}

/* ── 响应式：断点统一 1199 / 991 / 767 / 575 ────────────────── */
/* 移动端（规范第十四节）：区块留白 ×0.6、两侧内边距 ×0.8、商品卡片 2 列 */
@media (max-width: 767px) {
  .hot-section {
    padding: calc(var(--section-gap) * 0.5 * var(--mobile-section-scale)) 0
      calc(var(--section-gap) * 0.5 * var(--mobile-section-scale));
  }

  .hot-section--board {
    padding-top: calc(var(--section-gap) * 0.3 * var(--mobile-section-scale));
  }

  .section-inner {
    padding: 0 calc(var(--container-padding) * var(--mobile-padding-scale));
  }

  /*
   * 单列 → 2 列。
   *
   * 单列时一张商品卡 350 宽、475 高，11 件商品要滚 5.2 屏 —— 这不是「排版宽松」，
   * 是把目录页变成了长图文。2 列后每屏 2 张（390 宽下卡 173），11 件商品 6 行、
   * 约 2.6 屏；价格与「立即购买」仍在首屏可点范围内。
   * 骨架、空态、错误态都是 grid-column: 1 / -1，跨两列不受影响。
   */
  .products-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--ec-space-3);
  }

  /* 多列时主推位不再跨列，否则会把栅格撑破 */
  .products-cell--featured {
    grid-column: span 1;
  }
}
</style>
