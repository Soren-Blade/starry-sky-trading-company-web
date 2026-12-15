<template>
  <div class="tool-page">
    <!-- 开场：眉标 + 大标题 + 说明（计数只在工具条里出现一次，见下） -->
    <header class="workspace-head">
      <p class="workspace-eyebrow">{{ PAGES.tools.eyebrow }}</p>
      <h1 class="workspace-title">{{ PAGES.tools.title }}</h1>
      <p class="workspace-desc">{{ PAGES.tools.description }}</p>
    </header>

    <!-- 工作台两栏：左侧竖排筛选轨 + 右侧工具区 -->
    <div class="workspace-body">
      <div class="workspace-side">
        <div class="workspace-toolbar">
          <!-- 搜索框：图标定位与输入区让位来自共享类 .u-search / .u-search-icon -->
          <div class="u-search toolbar-search">
            <label class="visually-hidden" for="tool-search">{{ TOOL_PAGE.searchPlaceholder }}</label>
            <span class="u-search-icon" aria-hidden="true"><AppIcon name="search" /></span>
            <input
              id="tool-search"
              v-model="searchQuery"
              type="search"
              :placeholder="TOOL_PAGE.searchPlaceholder"
              class="u-input"
            />
          </div>
          <!-- 工具条右侧：显示当前筛选结果数，避免留一个无意义的占位符 -->
          <p class="toolbar-note">
            <template v-if="showFavorites">
              {{ TOOL_PAGE.favorites }} · {{ filteredTools.length }}
            </template>
            <template v-else>{{ translate('toolPage.totalLabel', '共 {count} 个工具', { count: filteredTools.length }) }}</template>
          </p>
        </div>

      <aside class="workspace-rail" :aria-label="TOOL_PAGE.filtersAria">
        <!--
          使用方式：与「分类」是**两根轴** —— 分类说的是主题（视频/开发/图片/其他），
          这里说的是要不要卡密。轨是单选的，因此两者不会叠加，
          选了一个就只看这一组的工具，不会出现「视频 + 免费」这种组合态。
        -->
        <div class="rail-group">
          <p class="rail-label">{{ TOOL_PAGE.usageLabel }}</p>
          <div class="rail-list">
            <button
              v-for="entry in accessEntries"
              :key="entry.key"
              type="button"
              class="rail-item"
              :class="{ 'rail-item--active': activeCategory === entry.key }"
              :aria-pressed="activeCategory === entry.key"
              @click="showFavorites = false; toolStore.setActiveCategory(entry.key)"
            >
              <span class="rail-icon" aria-hidden="true">
                <AppIcon :name="entry.icon" />
              </span>
              <span class="rail-name">{{ entry.label }}</span>
              <span class="rail-count">{{ entry.count }}</span>
            </button>
          </div>
        </div>

        <div class="rail-group">
          <p class="rail-label">{{ TOOL_PAGE.categoryLabel }}</p>
          <div class="rail-list">
            <!--
              「全部」不再手写：classifyToolsByClass 已经合成了一条 class:'all'、
              class_name:'全部工具' 的条目（含图标与总数）。此前模板里另有一个硬编码的
              「全部」按钮，于是左轨出现两条等价条目（截图已确认）。
            -->
            <button
              v-for="category in railClasses"
              :key="category.class"
              type="button"
              class="rail-item"
              :class="{ 'rail-item--active': activeCategory === category.class }"
              :aria-pressed="activeCategory === category.class"
              @click="showFavorites = false; toolStore.setActiveCategory(category.class)"
            >
              <span class="rail-icon" aria-hidden="true"><AppIcon :name="category.icon" /></span>
              <span class="rail-name">{{ category.class_name }}</span>
              <span v-if="Number.isFinite(Number(category.count))" class="rail-count">
                {{ category.count }}
              </span>
            </button>
          </div>
        </div>

        <!-- 已收藏开关：形态走 .u-btn-secondary，选中态的强调底用 [aria-pressed] 表达 -->
        <button
          type="button"
          class="u-btn-secondary rail-favorites"
          :aria-pressed="showFavorites"
          @click="toggleFavorites"
        >
          <span class="rail-icon" aria-hidden="true"><AppIcon name="heart" :filled="showFavorites" /></span>
          <span class="rail-name">{{ TOOL_PAGE.favorites }}</span>
        </button>
      </aside>
      </div>

      <section class="workspace-main">
        <div class="tools-grid">
          <ToolCard
            v-for="(tool, index) in filteredTools"
            :key="tool.id"
            :tool="tool"
            :is-favorited="favoriteTools.has(Number(tool.id))"
            :has-entitlement="hasEntitlement(tool)"
            :style="{ '--i': index }"
            @open-tool="handleOpenTool"
            @toggle-favorite="handleToggleFavorite"
          />
          <!-- 加载 / 错误 / 空态：加载走共享的 .u-loading-block，另两态共用同一块占位 -->
          <div v-if="!hasIdentity" class="empty-note">
            <p class="empty-title">{{ AUTH.needIdentityTitle }}</p>
            <p class="empty-hint">{{ AUTH.needIdentityHint }}</p>
            <button type="button" class="u-btn-primary" @click="userStore.openLoginModal()">
              {{ AUTH.loginCta }}
            </button>
          </div>
          <div v-else-if="toolsLoading" class="u-loading-block" role="status">
            <span class="u-spinner u-spinner--lg" aria-hidden="true"></span>
            <span>{{ TOOL_PAGE.loading }}</span>
          </div>
          <div v-else-if="toolsError" class="empty-note empty-note--error">
            {{ TOOL_PAGE.errorPrefix }}{{ toolsError }}
          </div>
          <div v-else-if="filteredTools.length === 0" class="empty-note">
            {{ TOOL_PAGE.empty }}
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import AppIcon from '@/components/AppIcon.vue'
import ToolCard from '@/components/ToolCard.vue'
import { useToolStore } from '@/stores/tool'
import { useFavoriteStore } from '@/stores/favorite'
import { useUserStore } from '@/stores/user'
import { useOpenTool } from '@/hooks/useOpenTool'
import { notify } from '@/hooks/useToast/index.js'
// 页面文案集中在 constants，改文案只碰一个文件
import { AUTH, PAGES, TOOL_PAGE } from '@/constants/index.js'
import { translate } from '@/i18n/index.js'
import { toolTagsOf } from '@/constants/toolTags.js'

const toolStore = useToolStore()
const favoriteStore = useFavoriteStore()
const userStore = useUserStore()
const { toolData, activeCategory, toolsLoading, toolsError } = storeToRefs(toolStore)
const { openTool } = useOpenTool()

/**
 * 工具列表来自 JWT 保护的 `/toolApi/getTools`，因此**必须先有身份**。
 *
 * 正常访问时用户总会有身份（新访客由 App.vue 的 init 自动建游客）；
 * 只有「刚退出登录 / 退出游客、还没登录」这一种情况例外。
 * 那时不能照常发请求 —— 401 会让页面显示「工具加载失败：token已失效或已过期」，
 * 用户看到的是一个坏掉的页面而不是一条该走的路。
 */
const hasIdentity = computed(() => Boolean(userStore.userId))

const searchQuery = ref('')
const showFavorites = ref(false)

/**
 * 左轨的分类列表。
 *
 * 后端有一批 `class` 为空字符串的工具，`classifyToolsByClass` 会为它们生成一个
 * 「空 class」桶（class_name 取工具自身的 class_name，形如「全部工具」）——
 * 于是左轨会同时出现「全部」（前端合成的 all 桶）与「全部工具」（后端空桶），
 * 两个条目含义相同、计数也相同。这里把空 class 桶滤掉，只保留真实分类。
 */
const railClasses = computed(() =>
  (toolData.value.classes || []).filter((item) => String(item.class || '').trim() !== '')
)

/**
 * 左轨「使用方式」两组的伪分类键。
 *
 * 用双下划线包起来，避免与后端可能出现的真实 class 值（`dev`/`video`…）相撞；
 * 后端若真有一个叫 `__card__` 的 class，也只是这一组的筛选结果不对，不会串到别处。
 */
const ACCESS_CARD = '__card__'
const ACCESS_FREE = '__free__'

/** 工具是否**需要**卡密。缺字段按「不需要」处理，与数据库默认值 false 一致 */
const requiresCard = (tool) => tool.requires_card === true

/**
 * 「需要卡密 / 免费」两组的条目与计数。
 *
 * 计数直接从当前工具列表算，不额外请求 —— 后端没有按这个维度聚合的接口，
 * 而工具总数只有个位数，前端算一遍比多一个接口更省。
 */
const accessEntries = computed(() => {
  const tools = toolData.value.tools || []
  return [
    { key: ACCESS_CARD, label: TOOL_PAGE.accessCard, icon: 'key', count: tools.filter(requiresCard).length },
    { key: ACCESS_FREE, label: TOOL_PAGE.accessFree, icon: 'zap', count: tools.filter((t) => !requiresCard(t)).length },
  ]
})

/**
 * 当前用户对某件工具是否**已激活**。
 *
 * 三重要求，缺一不可：
 *   · tool.requires_card —— 免费工具不存在「激活」，永远按可用处理
 *   · hasIdentity —— 退出登录后不能沿用上一个账号留下的授权
 *   · validToolIds 是**已查到**的（非 null）—— 查询失败时按未激活呈现，
 *     按钮指向激活页，用户点进去能自助解决，而不是看到一个点不动的按钮
 */
const hasEntitlement = (tool) => {
  if (!requiresCard(tool)) return true
  if (!hasIdentity.value) return false
  const ids = toolStore.validToolIds
  return Array.isArray(ids) && ids.includes(Number(tool.id))
}

/**
 * 收藏集合来自 favorite store。
 *
 * 此前是组件内的 localStorage 逻辑；现在统一到 store，因为「我的收藏」页
 * 也要读同一份数据 —— 而且登录用户的收藏应该跟着账号走（换浏览器不丢），
 * 游客仍然落在 localStorage（store 内部处理这条分支，组件不关心）。
 */
const favoriteTools = computed(() => new Set(favoriteStore.toolIds))

/** 统一取小写字符串，兼容后端可能返回 null 的字段 */
const lower = (value) => (value == null ? '' : String(value).toLowerCase())

const filteredTools = computed(() => {
  let list = toolData.value.tools || []

  // 使用方式过滤（需要卡密 / 免费）——与主题分类是两根轴，出现在同一轨里但互斥
  if (activeCategory.value === ACCESS_CARD) {
    list = list.filter(requiresCard)
  } else if (activeCategory.value === ACCESS_FREE) {
    list = list.filter((tool) => !requiresCard(tool))
  } else if (activeCategory.value !== 'all') {
    // 分类过滤
    list = list.filter((tool) => tool.class === activeCategory.value)
  }

  // 搜索过滤
  const query = searchQuery.value.trim().toLowerCase()
  if (query) {
    list = list.filter(
      (tool) =>
        lower(tool.class_name).includes(query) ||
        lower(tool.tool_name).includes(query) ||
        lower(tool.display_name).includes(query) ||
        lower(tool.description).includes(query) ||
        // 派生标签也是用户会输入的词（「加解密」「解析下载」…）：
        // 只匹配名称与描述，会让卡片上看得见的标签「看得见、搜不到」
        toolTagsOf(tool).some((tag) => tag.toLowerCase().includes(query)) ||
        // slug 是工具在 URL 里的名字，从外部链接回来时用户可能直接搜它
        lower(tool.tool_slug).includes(query)
    )
  }

  // 收藏过滤
  if (showFavorites.value) {
    list = list.filter((tool) => favoriteTools.value.has(Number(tool.id)))
  }

  return list
})

const toggleFavorites = () => {
  showFavorites.value = !showFavorites.value
  if (showFavorites.value) {
    // 显示收藏时重置分类与搜索，避免两个过滤条件叠加后看不到结果
    toolStore.setActiveCategory('all')
    searchQuery.value = ''
  }
}

/** 打开外部工具（含未配置地址、非法地址、弹窗被拦截三种处理） */
const handleOpenTool = (tool) => {
  openTool(tool)
}

const handleToggleFavorite = async (tool) => {
  const result = await favoriteStore.toggle('tool', tool?.id)
  if (result.skipped) return
  if (result.success) notify.success(result.favorited ? TOOL_PAGE.addedFavorite : TOOL_PAGE.removedFavorite)
  else notify.error(result.message)
}

onMounted(() => {
  if (!hasIdentity.value) return
  toolStore.init()
  // 收藏与工具列表并行取；失败不影响工具网格
  favoriteStore.load()
  // 授权同样并行取：它只影响需要卡密的工具的按钮文案，失败也不该挡住目录
  toolStore.fetchEntitlements()
})

/**
 * 身份变了就重取授权。
 *
 * 必要性：同一个标签页里 A 退出、B 登录时，A 的授权必须立刻作废 ——
 * 否则 B 会看到 A 已激活的工具标成「已激活」。重取会直接覆盖，
 * 因此不需要在 logout 里反向调用 tool store（少一条跨 store 依赖）。
 * 退出登录（userId 变空）时显式清空。
 */
watch(
  () => userStore.userId,
  (next, prev) => {
    if (next === prev) return
    if (!next) {
      toolStore.clearEntitlements()
      return
    }
    toolStore.fetchEntitlements()
  }
)
</script>

<style scoped>
/* ════════════════════════════════════════════════════════════════
 * 工作台版式：开场 + 「左轨筛选 / 右区工具」两栏，小屏退化为单栏。
 *
 * 只消费 variables.css 的令牌与 global.css 的共享类（.u-tag / .u-input /
 * .u-search / .u-btn-secondary / .u-loading-block / .u-spinner），
 * 本文件不新增令牌、不新增全局类。
 *
 * 两处刻意的选择：
 *   1. 左轨固定用 --dropdown-width 这一档宽度，不做 max-content 自适应 ——
 *      自适应宽度会让每个工具页的左轨宽度各不相同，切页时版面横向跳动；
 *      控件内部节奏一律取组件尺寸令牌。
 *   2. 轨道/工具栏的面板厚度写死 calc(var(--space-unit) * n)，因为它表达的是
 *      「这个面板多厚」，应当随移动端缩放系数一起收。
 * ════════════════════════════════════════════════════════════════ */

.tool-page {
  width: 100%;
  max-width: var(--container-max);
  margin: 0 auto;
  /* 顶栏占位由 App.vue 的 .main-content 统一负责，页面不再声明顶部内边距 */
  padding: var(--section-gap) var(--container-padding);
  /* 页面底色由 body 的 --bg-page 承担 */
  background: transparent;
}

/* ── 开场 ─────────────────────────────────────────────────────── */

.workspace-head {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: calc(var(--space-unit) * 1.5);
  margin-bottom: var(--section-gap);
}

.workspace-eyebrow {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--fs-label);
  font-weight: var(--fw-label);
  letter-spacing: var(--tracking-label);
  text-transform: var(--label-transform);
  color: var(--accent);
}

.workspace-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--fs-h1);
  font-weight: var(--fw-display);
  letter-spacing: var(--tracking-display);
  text-transform: var(--heading-transform);
  color: var(--text-primary);
}

.workspace-desc {
  max-width: var(--container-narrow);
  margin: 0;
  font-size: var(--fs-body);
  line-height: var(--leading-body);
  color: var(--text-secondary);
}

/* 计数只在工具条里出现一次（.toolbar-note）。
 * 开场里曾另有一个同样取 filteredTools.length 的标签 —— 同一个数字在
 * 一屏里出现两遍，且它离被计数的网格更远。 */

/* ── 两栏 ─────────────────────────────────────────────────────── */

.workspace-body {
  display: grid;
  /* 左轨比 --dropdown-width(200px) 宽一档：分类名是「转换工具 / 网络工具」这种四字词，
   * 200px 减去两侧内边距只剩 160px，图标 + 名称 + 计数挤在一行里必须各自压缩，
   * 于是文字被截断、计数贴到边缘。240px 是「四字名 + 两位数计数」刚好不挤的宽度。 */
  grid-template-columns: calc(var(--space-unit) * 30) minmax(0, 1fr);
  align-items: start;
  column-gap: var(--section-gap);
  row-gap: calc(var(--space-unit) * 2.5);
}

/* 桌面端把筛选栏与工具条拆成两列，DOM 上它们并排放在 side 里只是为了让移动端
   能把「搜索 + 筛选条」包进同一个吸顶容器 */
.workspace-side {
  display: contents;
}

/* ── 左轨 ─────────────────────────────────────────────────────── */

.workspace-rail {
  grid-column: 1;
  grid-row: 1 / span 2;
  /* 顶栏是 position: sticky，因此吸顶位置必须在顶栏高度之下留出空隙 */
  position: sticky;
  top: calc(var(--navbar-height) + var(--space-unit) * 2);
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 3);
  padding: calc(var(--space-unit) * 2.5);
  /* 样式用与 .ui-card 同一族令牌，但它是面板而非卡片：不套 .ui-card，
     以免继承悬停位移与图片区规则 */
  background: var(--bg-surface);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-panel);
}

.rail-group {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 1.5);
}

/* 两组之间用一条分隔线隔开：「使用方式」是筛选开关，「分类」是导航列表，
 * 之前两组只靠间距区分，视觉上连成一条 9 行的长列表，看不出是两类东西。 */
.rail-group + .rail-group {
  padding-top: calc(var(--space-unit) * 2.5);
  border-top: var(--stroke-width) solid var(--border);
}

.rail-label {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--fs-label);
  font-weight: var(--fw-label);
  letter-spacing: var(--tracking-label);
  text-transform: var(--label-transform);
  color: var(--text-muted);
}

.rail-list {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 0.5);
  /* 分类多到超出视口时轨内自滚，吸顶面板不会被拉出屏幕。
   *
   * 上限按**条目高度**而不是 var(--space-unit) * n 表达：后者会随主题密度漂移
   * （「技术单色」的 --space-unit 是 4px，同样的 40 个单位只有 160px，
   * 6 个分类就会滚起来、少显示两个）。这与本文件开头「控件内部节奏一律取
   * 组件尺寸令牌」的约定也一致。 */
  max-height: calc(var(--dropdown-item-height) * 10);
  overflow-y: auto;
  scrollbar-width: thin;
}

/* 竖排分类项：做法参照 .u-dropdown-item--active（左侧强调竖条 + 柔和强调底），
   但这里是导航列表而不是下拉菜单，因此按令牌自己写，不套 .u-dropdown-item。
 *
 * 两个必须显式写的属性：
 *   · `flex: 0 0 auto` —— 列表是限高的 column flex 容器，条目默认 `flex-shrink: 1`，
 *     一旦条目总高超过 max-height，浏览器会把**每一行都压扁**来塞进容器：
 *     36px 的条目被压到 20px，文字贴着文字。这是「分类列表太拥挤」的真正原因，
 *     不是行高给得小。
 *   · `min-height` 而不是 `height` —— 触屏上放大的字号要让行自己长高，不能裁掉。 */
.rail-item {
  position: relative;
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: calc(var(--space-unit) * 1.25);
  width: 100%;
  min-height: calc(var(--space-unit) * 5);
  padding: 0 calc(var(--space-unit) * 1.5);
  font-size: var(--fs-sm);
  color: var(--text-secondary);
  text-align: left;
  border-radius: var(--btn-radius);
  transition:
    background-color var(--transition-interactive),
    color var(--transition-interactive);
}

/* 选中竖条：常态就在（透明），选中才上色，因此切换时文字不会横向位移 */
.rail-item::before {
  content: '';
  position: absolute;
  top: calc(50% - var(--space-unit) * 1.5);
  left: 0;
  width: var(--dropdown-active-bar);
  height: calc(var(--space-unit) * 3);
  border-radius: var(--radius-pill);
  background: transparent;
}

.rail-item:hover {
  background: var(--bg-soft);
  color: var(--accent);
}

.rail-item--active {
  background: var(--bg-soft);
  color: var(--accent);
}

.rail-item--active::before {
  background: var(--accent);
}

.rail-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: calc(var(--space-unit) * 2.5);
  font-size: var(--input-icon-size);
  line-height: 1;
  color: var(--text-muted);
  transition: color var(--transition-interactive);
}

.rail-item:hover .rail-icon,
.rail-item--active .rail-icon {
  color: var(--accent);
}

.rail-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 每项右侧的工具数：等宽数字，避免个位数/两位数切换时标签左右抖 */
.rail-count {
  flex: none;
  min-width: calc(var(--space-unit) * 2.25);
  padding: 0 var(--space-unit);
  font-family: var(--font-mono);
  font-size: var(--tag-font-size);
  font-variant-numeric: tabular-nums;
  line-height: 1.6;
  text-align: center;
  color: var(--text-muted);
  background: var(--bg-soft);
  border-radius: var(--radius-pill);
  transition:
    background-color var(--transition-interactive),
    color var(--transition-interactive);
}

/* 选中项的计数跟着标签一起提亮（--text-muted 在强调底上对比度不足） */
.rail-item--active .rail-count {
  color: var(--accent);
  background: var(--accent-soft);
}

/* 已收藏开关：形态来自 .u-btn-secondary，选中态（aria-pressed）换成强调底。
   文字色不在这里定 —— 未选中时底色是 --btn-secondary-bg，必须继续用 .u-btn-secondary
   的 --text-primary；--text-on-accent 只在强调底上成立（只在选中态覆写）。 */
.rail-favorites {
  gap: calc(var(--space-unit) * 1.25);
  width: 100%;
}

.rail-favorites[aria-pressed='true'] {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--text-on-accent);
}

.rail-favorites[aria-pressed='true']:hover {
  border-color: var(--accent-strong);
  color: var(--text-on-accent);
}

/* ── 右区：工具条 + 网格 ──────────────────────────────────────── */

.workspace-main {
  display: flex;
  flex-direction: column;
  grid-column: 2;
  grid-row: 2;
  min-width: 0;
}

.workspace-toolbar {
  grid-column: 2;
  grid-row: 1;
  display: flex;
  align-items: center;
  gap: calc(var(--space-unit) * 2);
  padding: calc(var(--space-unit) * 2) calc(var(--space-unit) * 2.5);
  background: var(--bg-surface-2);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-panel);
}

/* 搜索框的定位与输入区让位来自 .u-search / .u-search-icon / .u-input，
 * 这里只负责它在工具条里占多宽：可伸缩但有上限，把工具条的横向空间用满
 * （此前固定 320px，右侧留出一大片空白）。 */
.toolbar-search {
  flex: 1;
  max-width: calc(var(--input-height) * 14);
}

.toolbar-note {
  flex-shrink: 0;
  margin: 0 0 0 auto;
  font-family: var(--font-mono);
  font-size: var(--fs-label);
  letter-spacing: var(--tracking-label);
  color: var(--text-muted);
}

.tools-grid {
  display: grid;
  /* ToolRow 是整行布局（图标 + 名称/描述 + 标签 + 状态 + 操作），必须一行一个；
     沿用卡片时代的 auto-fill 会让每列只分到 --card-width，描述被挤成单字竖排 */
  grid-template-columns: minmax(0, 1fr);
  gap: var(--grid-gap);
}

/* 空态 / 错误态共用同一块占位：差异只在语义色 */
.empty-note {
  grid-column: 1 / -1;
  padding: calc(var(--space-unit) * 6) calc(var(--space-unit) * 2.5);
  font-size: var(--fs-body);
  color: var(--text-muted);
  text-align: center;
  background: var(--bg-surface-2);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-card);
}

/* 「需要一个身份」这一态的排版：标题 + 说明 + 按钮 */
.empty-title {
  margin: 0 0 calc(var(--space-unit));
  font-size: var(--fs-body);
  color: var(--text-primary);
}

.empty-hint {
  max-width: 52ch;
  margin: 0 auto calc(var(--space-unit) * 2);
  line-height: var(--leading-body);
}

.empty-note--error {
  color: var(--danger);
  background: var(--danger-bg);
  border-color: var(--danger);
}

/* ── 1199：两栏间距先收一档 ───────────────────────────────────── */

@media (max-width: 1199px) {
  .workspace-body {
    column-gap: calc(var(--section-gap) * 0.75);
  }
}

/* ── 991：两栏变单栏，左轨变成一块横向面板 ─────────────────────── */

@media (max-width: 991px) {
  .workspace-body {
    grid-template-columns: minmax(0, 1fr);
    row-gap: calc(var(--section-gap) * 0.5);
  }

  .workspace-side {
    display: flex;
    flex-direction: column;
    gap: calc(var(--section-gap) * 0.5);
    min-width: 0;
  }

  .workspace-rail,
  .workspace-toolbar,
  .workspace-main {
    grid-column: auto;
    grid-row: auto;
  }

  /* 分类**换行**而不是横向隐藏滚动。
   *
   * 原来 768–991 这一档是 overflow-x: auto 且滚动条隐藏：最后一个分类会被
   * 从中间裁断，而用户看不出还能滑。≤767 当初正是为此改成换行的
   * （见下方 767 档的说明），这里把同一个判断提到整个单栏区间 ——
   * 顺带删掉了与 767 档重复的那几条规则。 */
  .workspace-rail {
    position: static;
    flex-direction: column;
    align-items: stretch;
    gap: calc(var(--space-unit) * 2);
  }

  .rail-group {
    width: 100%;
  }

  .rail-list {
    flex-direction: row;
    flex-wrap: wrap;
    row-gap: calc(var(--space-unit) * 0.75);
    max-height: none;
    overflow: visible;
  }

  .rail-item {
    width: auto;
    padding: 0 calc(var(--space-unit) * 1.25);
    white-space: nowrap;
  }

  /* 横排没有左侧竖条的位置，改由底色与文字色表达选中 */
  .rail-item::before {
    content: none;
  }

  /* 换行后「已收藏」独占一行，不再挤压分类 */
  .rail-favorites {
    width: 100%;
  }
}

/* ── 767：移动端缩放（控件高 ×0.9、内边距 ×0.8、区块间距 ×0.6、
 *          标题字号 ×0.7、正文字号 ×0.95）───────────────────────── */

@media (max-width: 767px) {
  .tool-page {
    padding: calc(var(--section-gap) * var(--mobile-section-scale)) var(--container-padding);
  }

  .workspace-head {
    gap: calc(var(--space-unit) * var(--mobile-padding-scale));
    margin-bottom: calc(var(--section-gap) * var(--mobile-section-scale));
  }

  .workspace-title {
    font-size: calc(var(--fs-h1) * var(--mobile-title-scale));
  }

  .workspace-desc {
    font-size: calc(var(--fs-body) * var(--mobile-body-scale));
  }

  .workspace-body {
    row-gap: calc(var(--section-gap) * var(--mobile-section-scale));
  }

  /* 单栏后的横向面板内边距按 ×0.8 收。
   * 方向与分类换行已在 991 档统一处理，这里只做移动端的尺寸缩放。 */
  .workspace-rail {
    padding: calc(var(--space-unit) * 2.5 * var(--mobile-padding-scale));
    gap: calc(var(--space-unit) * 2 * var(--mobile-padding-scale));
  }

  .rail-item {
    /* min-height 而不是 height：桌面的固定行高在触屏上会让 44px 的触控目标
       反而被字号撑破；这里只给下限，条目自己按内容长高。 */
    min-height: calc(var(--dropdown-item-height) * var(--mobile-control-scale) * 1.2);
    padding: 0 calc(var(--space-unit) * 1.25 * var(--mobile-padding-scale));
  }

  .workspace-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: calc(var(--space-unit) * 1.5);
    padding: calc(var(--space-unit) * 2 * var(--mobile-padding-scale))
      calc(var(--space-unit) * 2.5 * var(--mobile-padding-scale));
  }

  .toolbar-search {
    max-width: none;
  }

  /* 行式卡片在窄屏同样一行一个：两列会让描述与操作按钮无处安放 */
  .tools-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .empty-note {
    padding: calc(var(--space-unit) * 6 * var(--mobile-padding-scale))
      calc(var(--space-unit) * 2.5 * var(--mobile-padding-scale));
    font-size: calc(var(--fs-body) * var(--mobile-body-scale));
  }

  /* .u-loading-block 的区块级内边距在这里跟着移动端系数收 */
  .u-loading-block {
    padding: calc(var(--section-gap) * 0.4 * var(--mobile-section-scale))
      var(--container-padding);
  }

  /* 移动端工作台：只留标题；搜索与筛选合成一条吸顶栏。 */
  .workspace-eyebrow,
  .workspace-desc {
    display: none;
  }

  .workspace-head {
    margin-bottom: calc(var(--space-unit) * 1.5);
  }

  .workspace-title {
    font-size: calc(var(--fs-h1) * 0.52);
    line-height: 1.15;
  }

  .workspace-side {
    position: sticky;
    top: var(--navbar-height);
    z-index: 15;
    margin-inline: calc(var(--container-padding) * -1);
    padding: calc(var(--space-unit) * 1) var(--container-padding)
      calc(var(--space-unit) * 1.25);
    gap: calc(var(--space-unit) * 1);
    background: var(--bg-page);
    border-bottom: var(--stroke-width) solid var(--ec-border-subtle);
  }

  .workspace-toolbar {
    padding: 0;
    border: 0;
    background: transparent;
  }

  .workspace-rail {
    position: static;
    flex-direction: row;
    align-items: center;
    flex-wrap: nowrap;
    gap: calc(var(--space-unit) * 0.75);
    margin: 0;
    padding: 0;
    overflow-x: auto;
    background: transparent;
    border: 0;
    border-radius: 0;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }

  .workspace-rail::-webkit-scrollbar {
    display: none;
  }

  /* 两组筛选与收藏摊平成同一条单选胶囊带 */
  .rail-group,
  .rail-list {
    display: contents;
  }

  .rail-label {
    display: none;
  }

  .rail-icon {
    display: none;
  }

  .rail-item {
    flex: 0 0 auto;
    width: auto;
    min-height: 34px;
    gap: calc(var(--space-unit) * 0.75);
    padding: 0 calc(var(--space-unit) * 1.5);
    border: var(--stroke-width) solid var(--ec-border-subtle);
    border-radius: var(--radius-pill);
    background: var(--bg-surface);
    font-size: var(--fs-label);
    white-space: nowrap;
  }

  .rail-item--active {
    border-color: var(--accent);
    background: var(--accent);
    color: var(--text-on-accent);
  }

  .rail-item--active::before {
    content: none;
  }

  .rail-item--active .rail-count {
    color: var(--text-on-accent);
    background: color-mix(in srgb, var(--text-on-accent) 18%, transparent);
  }

  .rail-favorites {
    display: inline-flex;
    flex: 0 0 auto;
    width: auto;
    min-height: 34px;
    gap: calc(var(--space-unit) * 0.75);
    padding: 0 calc(var(--space-unit) * 1.5);
    border-radius: var(--radius-pill);
    font-size: var(--fs-label);
    white-space: nowrap;
  }

  .rail-count {
    min-width: calc(var(--space-unit) * 2);
    padding: 0 calc(var(--space-unit) * 0.5);
    font-size: 10px;
    line-height: 1.5;
  }

  .toolbar-note {
    display: none;
  }

  .tools-grid {
    gap: calc(var(--space-unit) * 1.5);
  }
}

/* ── 575：单列 + 容器装订线收一档 ─────────────────────────────── */

@media (max-width: 575px) {
  .tool-page {
    padding-right: calc(var(--container-padding) * var(--mobile-padding-scale));
    padding-left: calc(var(--container-padding) * var(--mobile-padding-scale));
  }

  .tools-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
