<template>
  <section
    id="categories-section"
    class="categories-section"
    :class="{ 'categories-section--index': isIndex }"
  >
    <div class="section-inner">
      <!-- 索引版不渲染区块头：分类页的开场已经承担了标题职能 -->
      <SectionHeader v-if="!isIndex" v-bind="SECTIONS.categories">
        <template #action>
          <router-link class="section-action-link" to="/categories">
            {{ SECTIONS.categories.viewAll }}
            <AppIcon name="chevron-right" />
          </router-link>
        </template>
      </SectionHeader>

      <ul :class="isIndex ? 'category-index' : 'categories-grid'">
        <li v-for="(category, index) in shopClass" :key="category.id" class="categories-cell">
          <button
            type="button"
            class="u-enter"
            :class="isIndex ? 'category-row' : 'category-card ui-card'"
            :style="{ '--i': index }"
            :aria-label="`查看分类 ${category.category_name}`"
            @click="handleCategoryClick(category)"
          >
            <!-- 索引版行号：两位补零的等宽数字，属排版信息，不参与朗读 -->
            <span v-if="isIndex" class="category-order" aria-hidden="true">
              {{ formatOrder(index) }}
            </span>

            <span class="category-visual" aria-hidden="true">
              <!-- 底纹改用**主题强调色**（低透明度）：原先是从 emoji 算出来的
                   多色渐变（useEmoji），既不受主题控制、又与「线性单色图标」
                   的目标冲突。分类辨识度现在由图标本身承担。 -->
              <span class="category-tint"></span>
              <!-- 图标不再直接照抄 emoji：三项分类都录成 💬，照抄就撞车。
                   解析顺序是 slug → 中文名关键词 → emoji → 兜底池，
                   并在整列里保证唯一（见 utils/iconSet.js 的 assignCategoryIcons）。 -->
              <span class="category-icon">
                <AppIcon :name="categoryIconName(category)" />
              </span>
            </span>

            <span class="category-name">{{ category.category_name }}</span>
            <span class="category-description">{{ category.description }}</span>

            <span class="category-more">
              <span>浏览</span>
              <span aria-hidden="true">→</span>
            </span>

            <!-- 移动端瓦片右上角的「进入」指示：桌面端由「浏览 →」承担，这里隐藏 -->
            <span class="category-go" aria-hidden="true">
              <AppIcon name="chevron-right" />
            </span>
          </button>
        </li>

        <!--
          加载中显示骨架格，而不是直接落到「暂无商品分类」——
          后者在数据回来之前是**错的**（分类明明有），用户会以为站点没内容。
        -->
        <template v-if="shopLoading && !shopClass.length">
          <li v-for="n in 4" :key="`skeleton-${n}`" class="categories-cell">
            <span class="u-skeleton categories-cell-skeleton" aria-hidden="true"></span>
          </li>
        </template>

        <li v-else-if="!shopClass.length" class="categories-empty">{{ SECTIONS.categories.empty }}</li>
      </ul>
    </div>
  </section>
</template>

<script setup>
/**
 * 商品分类区块
 *
 * 两个变体共用一份数据与一份行内内容，只换外壳与排布：
 *   - `grid`（默认，主页用）—— 卡片网格，观感与之前一致；
 *   - `index`（分类页用）—— 行式索引面板，且不渲染区块头
 *     （页面开场已给出眉标与大字标题，区块再放一个标题就是重复）。
 *
 * 分类卡从「div + role=link + 整块渐变铺满」改为真实 `<button>`（键盘可达性由浏览器保证），
 * 渐变只作低透明度底纹；卡片外壳复用 global.css 的 `.ui-card`，组件内只留自身布局。
 */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useShopStore } from '@/stores/shop'
import AppIcon from '@/components/AppIcon.vue'
import SectionHeader from '@/components/SectionHeader.vue'
import { assignCategoryIcons } from '@/utils/iconSet.js'
import { SECTIONS } from '@/constants/index.js'

const props = defineProps({
  /**
   * 区块变体：
   *   'grid'  卡片网格（主页）
   *   'index' 行式索引面板（分类页）
   */
  variant: { type: String, default: 'grid' },
})

const shopStore = useShopStore()
const router = useRouter()
const { shopClass, loading: shopLoading } = storeToRefs(shopStore)

const isIndex = computed(() => props.variant === 'index')

/** 索引行号：两位补零（01、02…），等宽字体下不会因位数变化而抖动 */
const formatOrder = (index) => String(index + 1).padStart(2, '0')

/**
 * 分类的图标名。
 *
 * 数据库 `icon_url` 存的是 emoji（那是**数据**，改起来要动后台录入习惯），
 * 但同一批分类里三项都录成了 💬 —— 照抄 emoji 会让三张卡长得一模一样。
 * 这里按 slug → 中文名 → emoji → 兜底池解析，并在整列里去重。
 */
const categoryIcons = computed(() => assignCategoryIcons(shopClass.value))
const categoryIconName = (category) => categoryIcons.value.get(category?.id) || 'layout-grid'

/** 进入分类详情页（此前只 console.info 一句「待实现」） */
const handleCategoryClick = (category) => {
  const id = Number(category?.id)
  if (!Number.isFinite(id)) return
  router.push({ name: 'CategoryDetail', params: { id } })
}
</script>

<style scoped>
/*
 * 分类区块
 *
 * 分类卡的外壳（圆角/描边/内边距/悬停）全部来自 global.css 的 .ui-card，
 * 这里只保留卡片内部的排布；入场错峰由 .u-enter + `:style="{ '--i': index }"` 提供。
 */
.categories-section {
  width: 100%;
  /* 上下各 32（组级间距）：区块之间由相邻两段之和构成 64 的块级间距，
   * 与 .section-header 的 32 一起构成「块 64 / 组 32 / 元素 8·16」三档节奏。 */
  padding: calc(var(--section-gap) * 0.5) 0;
  background: transparent;
}

/* 索引版：标题职能已由页面开场承担，上下留白收紧 */
.categories-section--index {
  padding: calc(var(--section-gap) * 0.2) 0 calc(var(--section-gap) * 0.6);
}

/* ── grid 变体（主页）：卡片网格 ─────────────────────────────── */

.categories-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--grid-gap);
}

.categories-cell {
  display: flex;
}

/* 卡片本身是 <button>：只补共享类没覆盖到的排版（左对齐、不换行时的截断） */
.category-card {
  width: 100%;
  align-items: flex-start;
  gap: calc(var(--space-unit) * 1.5);
  text-align: left;
  cursor: pointer;
}

/* 图标底纹：分类色只以低透明度出现，容器保持中性表面 + 独立圆角 */
.category-visual {
  position: relative;
  display: grid;
  place-items: center;
  width: calc(var(--space-unit) * 7);
  height: calc(var(--space-unit) * 7);
  overflow: hidden;
  background: var(--bg-surface-2);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-media);
}

.category-tint {
  position: absolute;
  inset: 0;
  /* 主题强调色 + 低透明度：不再由 emoji 决定颜色 */
  background: var(--accent);
  opacity: 0.16;
}

.category-icon {
  position: relative;
  /* 线性图标取强调色，跟随主题；emoji 回退时 color 对它无效（这正是要淘汰 emoji 的原因） */
  color: var(--accent);
  font-size: var(--fs-h2);
  line-height: 1;
}

.category-name {
  font-family: var(--font-display);
  font-size: var(--card-title-size);
  font-weight: var(--fw-heading);
  letter-spacing: var(--tracking-display);
  text-transform: var(--heading-transform);
  color: var(--text-primary);
}

.category-description {
  font-size: var(--fs-sm);
  line-height: var(--leading-body);
  color: var(--text-secondary);
}

/* 「浏览 →」：字号取标签档，颜色取强调色 */
.category-more {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--space-unit) * 0.5);
  margin-top: auto;
  padding-top: var(--space-unit);
  font-size: var(--tag-font-size);
  font-weight: var(--fw-label);
  letter-spacing: var(--tracking-label);
  text-transform: var(--label-transform);
  color: var(--accent);
}

.category-more span:last-child {
  transition: transform var(--transition-interactive);
}

.category-card:hover .category-more span:last-child {
  transform: translateX(calc(var(--space-unit) * 0.25));
}

/* 右上角的「进入」指示：桌面端由「浏览 →」承担，这里默认不占位 */
.category-go {
  display: none;
}

.categories-empty {
  grid-column: 1 / -1;
  padding: calc(var(--space-unit) * 5) calc(var(--space-unit) * 2);
  font-size: var(--fs-body);
  text-align: center;
  color: var(--text-muted);
  background: var(--bg-surface-2);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-card);
}

/* 加载骨架：占满一个卡片的位置，避免骨架期栅格塌成一行 */
.categories-cell-skeleton {
  display: block;
  width: 100%;
  min-height: calc(var(--space-unit) * 18);
}

/* 索引版是行式面板，骨架跟着变矮，否则四行骨架会把区块撑得比真实内容高得多 */
.categories-section--index .categories-cell-skeleton {
  min-height: calc(var(--space-unit) * 8);
}

/* ── index 变体（分类页）：行式索引面板 ───────────────────────
 *
 * 与主页的卡片网格刻意拉开距离：整块是一个面板，一行一条记录，
 * 行内按「序号 / 图标 / 名称+说明 / 浏览 →」四段横向排布，行间用发丝线分隔。
 * 行号与箭头都在等宽的节奏里，读起来像一本索引，而不是一排卡片。
 */

.category-index {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--bg-surface);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
}

/* 面板只需一层外框：行与行之间用一条发丝线，而不是给每行描边 */
.category-index .categories-cell + .categories-cell {
  border-top: var(--stroke-width) solid var(--divider);
}

.category-index .categories-cell {
  display: block;
}

/* 四段横向排布靠 grid-area 定位，因此「名称 + 说明」无需再包一层容器 */
.category-row {
  display: grid;
  grid-template-columns: auto auto minmax(0, 1fr) auto;
  grid-template-areas:
    'order visual name more'
    'order visual desc more';
  align-items: center;
  column-gap: calc(var(--space-unit) * 2.5);
  width: 100%;
  padding: calc(var(--space-unit) * 2) calc(var(--space-unit) * 3);
  text-align: left;
  cursor: pointer;
  transition: background-color var(--transition-interactive);
}

.category-row:hover {
  background: var(--bg-soft);
}

.category-order {
  grid-area: order;
  font-family: var(--font-mono);
  font-size: var(--fs-sm);
  font-weight: var(--fw-label);
  letter-spacing: var(--tracking-label);
  color: var(--text-muted);
  transition: color var(--transition-interactive);
}

/* 行内的图标块比卡片里小一号，让一屏能容纳更多条目 */
.category-row .category-visual {
  grid-area: visual;
  width: calc(var(--space-unit) * 5);
  height: calc(var(--space-unit) * 5);
}

.category-row .category-icon {
  font-size: var(--fs-h3);
}

.category-row .category-name {
  grid-area: name;
  font-size: var(--fs-h3);
  transition: color var(--transition-interactive);
}

/* 说明固定一行：索引要的是可扫读的节奏，长文案不该把某一行撑高 */
.category-row .category-description {
  grid-area: desc;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.category-row .category-more {
  grid-area: more;
  margin-top: 0;
  padding-top: 0;
}

.category-row:hover .category-name,
.category-row:hover .category-order {
  color: var(--accent);
}

.category-row:hover .category-more span:last-child {
  transform: translateX(calc(var(--space-unit) * 0.5));
}

/* 空态已经在面板里，不再套第二层边框 */
.category-index .categories-empty {
  background: transparent;
  border-color: transparent;
}

/* ── 响应式：断点统一 1199 / 991 / 767 / 575 ────────────────── */
@media (max-width: 1199px) {
  .categories-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 991px) {
  .categories-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* 移动端：区块留白 ×0.6、两侧内边距 ×0.8、行内边距 ×0.8、标题 ×0.7、正文 ×0.95。
 * 行本身是「高度由内容决定」的按钮，没有固定控件高可缩，
 * 控件高 ×0.9 由 global.css 统一作用在 .u-btn-* / .u-icon-btn / .u-input 上。 */
@media (max-width: 767px) {
  .categories-section {
    padding: calc(var(--section-gap) * 0.5 * var(--mobile-section-scale)) 0;
  }

  .categories-section--index {
    padding: calc(var(--section-gap) * 0.2 * var(--mobile-section-scale)) 0
      calc(var(--section-gap) * 0.6 * var(--mobile-section-scale));
  }

  .section-inner {
    padding: 0 calc(var(--container-padding) * var(--mobile-padding-scale));
  }

  .category-icon {
    font-size: calc(var(--fs-h2) * var(--mobile-title-scale));
  }

  .category-row {
    column-gap: calc(var(--space-unit) * 1.5);
    padding: calc(var(--space-unit) * 2 * var(--mobile-padding-scale))
      calc(var(--space-unit) * 3 * var(--mobile-padding-scale));
  }

  .category-row .category-name {
    font-size: calc(var(--fs-h3) * var(--mobile-title-scale));
  }

  .category-row .category-description {
    font-size: calc(var(--fs-sm) * var(--mobile-body-scale));
  }
}

/*
 * 手机端：分类改成 2 列「小海报」瓦片。
 *
 * 桌面版是横向长卡（图标｜名称｜说明｜浏览 →），到手机上照搬会变成一列大卡：
 * 四张卡就是 600px，而卡里只有一枚图标加两个词 —— 分类是**入口**不是内容。
 *
 * 这里换成「图标在上、名称与两行说明在下、右上角一个 ›」的竖版瓦片：
 *   - 2 列 × 2 行把四个去向压进 320px，一屏能看全，扫读成本从「滚 4 次」降到「看 2 行」；
 *   - 说明文字恢复显示（桌面版被隐藏是因为长卡里它挤掉入口感；竖版里它是「这块里有啥」的
 *     唯一线索，两行截断后只占 32px）；
 *   - 「浏览 →」在竖版里换成右上角的 ›：同一动作在窄瓦片里用角标表达，比多一行文字更省空间。
 */
@media (max-width: 575px) {
  .categories-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--ec-space-3);
  }

  .category-card {
    position: relative;
    min-height: calc(var(--space-unit) * 18);
    gap: var(--ec-space-2);
    padding: calc(var(--space-unit) * 1.75) calc(var(--space-unit) * 1.75) var(--ec-space-3);
    /* 瓦片是一整块可点区域：hover 的位移在手机上不可见，改成「按下变浅」的反馈 */
    transition: background-color var(--transition-interactive);
  }

  .category-card:active {
    background: var(--bg-surface-2);
  }

  .category-visual {
    width: calc(var(--space-unit) * 6.5);
    height: calc(var(--space-unit) * 6.5);
    border-radius: var(--radius-media);
  }

  .category-icon {
    font-size: var(--fs-h3);
  }

  .category-name {
    font-size: var(--fs-h3);
    line-height: var(--leading-title);
  }

  /* 两行截断：手机上一行说明常常断在「、」后面，两行才读得出品类边界 */
  .category-description {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    font-size: var(--ec-caption-size);
    line-height: 1.5;
  }

  .category-more {
    display: none;
  }

  .category-go {
    position: absolute;
    top: calc(var(--space-unit) * 1.75);
    right: calc(var(--space-unit) * 1.75);
    display: grid;
    place-items: center;
    width: calc(var(--space-unit) * 2.5);
    height: calc(var(--space-unit) * 2.5);
    font-size: var(--fs-body);
    color: var(--accent);
    background: var(--bg-surface-2);
    border-radius: var(--radius-pill);
  }

  .categories-cell-skeleton {
    min-height: calc(var(--space-unit) * 18);
  }
}
</style>
