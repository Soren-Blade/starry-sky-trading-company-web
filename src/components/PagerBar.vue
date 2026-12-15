<template>
  <nav class="u-mm-pager pager-bar" :aria-label="ariaLabel">
    <span class="u-mm-pager-info">
      {{
        hasTotal
          ? t('common.pagination.infoCount', { page: safePage, total: safeTotal, count: total })
          : t('common.pagination.info', { page: safePage, total: safeTotal })
      }}
    </span>
    <div class="u-mm-pager-btns pager-bar__controls">
      <button
        type="button"
        class="pager-bar__nav"
        :disabled="disabled || safePage <= 1"
        :aria-label="t('common.pagination.prev')"
        @click="go(safePage - 1)"
      >
        <AppIcon name="chevron-left" />
      </button>

      <div class="pager-bar__pages">
        <template v-for="item in pageItems" :key="item.key">
          <button
            v-if="item.type === 'page'"
            type="button"
            class="pager-bar__page"
            :aria-current="item.value === safePage ? 'page' : undefined"
            :aria-label="t('common.pagination.pageAria', { page: item.value })"
            :disabled="disabled || item.value === safePage"
            @click="go(item.value)"
          >
            {{ item.value }}
          </button>
          <span v-else class="pager-bar__ellipsis" aria-hidden="true">…</span>
        </template>
      </div>

      <button
        type="button"
        class="pager-bar__nav"
        :disabled="disabled || safePage >= safeTotal"
        :aria-label="t('common.pagination.next')"
        @click="go(safePage + 1)"
      >
        <AppIcon name="chevron-right" />
      </button>

      <span class="pager-bar__jump">
        <label :for="inputId">{{ t('common.pagination.jumpLabel') }}</label>
        <input
          :id="inputId"
          v-model="jumpValue"
          class="pager-bar__input"
          type="number"
          inputmode="numeric"
          min="1"
          :max="safeTotal"
          :disabled="disabled || safeTotal <= 1"
          :aria-label="t('common.pagination.jumpAria', { total: safeTotal })"
          @keydown.enter.prevent="submitJump"
        />
        <span>{{ t('common.pagination.jumpSuffix') }}</span>
        <button
          type="button"
          class="pager-bar__go"
          :disabled="disabled || safeTotal <= 1"
          @click="submitJump"
        >
          {{ t('common.pagination.jumpGo') }}
        </button>
      </span>
    </div>
  </nav>
</template>

<script setup>
/**
 * 统一分页条：参考 Ant Design 页码结构。
 *
 * 结构为「左上信息 + 右侧上一页 / 页码窗口 / 下一页 / 跳页」。
 * 页码超过 7 页时折叠为「1 … 当前页 ±1 … 末页」，当前页用实心强调色标记；
 * 页面只需传当前页与总页数，收到 `change` 后再去请求自己的数据。
 */
import { computed, ref, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import AppIcon from '@/components/AppIcon.vue'

const props = defineProps({
  page: { type: Number, default: 1 },
  totalPages: { type: Number, default: 1 },
  /** 可选的结果总数；传入后信息区追加「共 N 条」 */
  total: { type: Number, default: null },
  disabled: { type: Boolean, default: false },
  ariaLabel: { type: String, default: '' },
})

const emit = defineEmits(['change'])
const { t } = useI18n()
const inputId = `pager-jump-${useId()}`
const jumpValue = ref('')

const safeTotal = computed(() => Math.max(1, Number(props.totalPages) || 1))
const hasTotal = computed(() => props.total !== null && Number.isFinite(Number(props.total)))
const safePage = computed(() => clamp(props.page))

/**
 * 页码窗口：页数不多时全部展示；超过 7 页时固定首末页，当前页左右各留一页，
 * 其余折叠为省略号，避免十页以上把整行撑满（与 Ant Design 的折叠规则一致）。
 */
const pageItems = computed(() => {
  const total = safeTotal.value
  const current = safePage.value

  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => ({
      type: 'page',
      value: index + 1,
      key: `page-${index + 1}`,
    }))
  }

  const pages = [...new Set([1, total, current - 1, current, current + 1])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b)

  const items = []
  pages.forEach((page, index) => {
    const previous = pages[index - 1]
    if (index > 0 && page - previous > 1) {
      if (page - previous === 2) {
        items.push({ type: 'page', value: previous + 1, key: `page-${previous + 1}` })
      } else {
        items.push({ type: 'ellipsis', key: `ellipsis-${previous}` })
      }
    }
    items.push({ type: 'page', value: page, key: `page-${page}` })
  })
  return items
})

function clamp(value) {
  const n = Math.trunc(Number(value) || 1)
  return Math.min(safeTotal.value, Math.max(1, n))
}

watch(
  () => safePage.value,
  (page) => {
    jumpValue.value = String(page)
  },
  { immediate: true },
)

function go(page) {
  if (props.disabled) return
  const next = clamp(page)
  if (next !== safePage.value) emit('change', next)
}

function submitJump() {
  if (props.disabled) return
  const raw = String(jumpValue.value ?? '').trim()
  const parsed = Number(raw)
  if (!raw || !Number.isFinite(parsed)) {
    jumpValue.value = String(safePage.value)
    return
  }
  const next = clamp(parsed)
  jumpValue.value = String(next)
  if (next !== safePage.value) emit('change', next)
}
</script>

<style scoped>
.pager-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: calc(var(--space-unit) * 1.5);
  padding-top: calc(var(--space-unit) * 1.75);
  border-top: var(--stroke-width) solid var(--divider);
}

.pager-bar__controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--pager-gap);
}

.pager-bar__pages {
  display: flex;
  align-items: center;
  gap: calc(var(--pager-gap) * 0.75);
}

.pager-bar__nav,
.pager-bar__page,
.pager-bar__go {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: var(--pager-size);
  min-width: var(--pager-size);
  padding: 0 calc(var(--space-unit) * 0.75);
  font-family: var(--font-mono);
  font-size: var(--pager-font-size);
  line-height: 1;
  color: var(--text-secondary);
  background: transparent;
  border: var(--stroke-width) solid transparent;
  border-radius: var(--pager-radius);
  cursor: pointer;
  transition:
    color var(--transition-interactive),
    border-color var(--transition-interactive),
    background-color var(--transition-interactive);
}

.pager-bar__nav {
  color: var(--text-primary);
  border-color: var(--border);
  background: var(--bg-surface);
}

.pager-bar__nav .app-icon {
  width: 1em;
  height: 1em;
}

.pager-bar__page {
  min-width: var(--pager-size);
  font-variant-numeric: tabular-nums;
}

.pager-bar__nav:hover:not(:disabled),
.pager-bar__page:hover:not(:disabled),
.pager-bar__go:hover:not(:disabled) {
  color: var(--accent);
  border-color: var(--accent);
  background: var(--bg-soft);
}

.pager-bar__page[aria-current='page'] {
  color: var(--pager-active-color);
  background: var(--pager-active-bg);
  border-color: var(--pager-active-border);
  box-shadow: var(--pager-active-shadow);
  font-weight: var(--fw-label);
}

.pager-bar__page[aria-current='page']:hover {
  color: var(--pager-active-color);
  background: var(--pager-active-bg);
  border-color: var(--pager-active-border);
}

.pager-bar__ellipsis {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: calc(var(--space-unit) * 3.25);
  height: var(--pager-size);
  font-family: var(--font-mono);
  font-size: var(--pager-font-size);
  color: var(--text-muted);
  letter-spacing: 0.08em;
}

.pager-bar__jump {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--space-unit) * 0.5);
  margin-left: calc(var(--space-unit) * 0.75);
  padding-left: calc(var(--space-unit) * 1.25);
  border-left: var(--stroke-width) solid var(--divider);
  font-size: var(--fs-label);
  color: var(--text-muted);
  white-space: nowrap;
}

.pager-bar__input {
  width: calc(var(--space-unit) * 5);
  height: var(--pager-size);
  padding: 0 calc(var(--space-unit) * 0.5);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--pager-radius);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: var(--fs-label);
  text-align: center;
}

.pager-bar__input:focus-visible,
.pager-bar__nav:focus-visible,
.pager-bar__page:focus-visible,
.pager-bar__go:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}

.pager-bar__input:disabled,
.pager-bar__go:disabled,
.pager-bar__nav:disabled,
.pager-bar__page:disabled:not([aria-current='page']) {
  opacity: 0.4;
  cursor: not-allowed;
}

.pager-bar__page[aria-current='page']:disabled {
  opacity: 1;
  cursor: default;
}

@media (max-width: 991px) {
  .pager-bar {
    justify-content: center;
  }

  .pager-bar__controls {
    justify-content: center;
    width: 100%;
  }

  .pager-bar__jump {
    margin-left: 0;
    padding-left: 0;
    border-left: 0;
    flex-basis: 100%;
    justify-content: center;
    padding-top: calc(var(--space-unit) * 0.5);
  }
}

@media (max-width: 575px) {
  .u-mm-pager-btns > * {
    flex: 0 0 auto;
  }

  .pager-bar {
    align-items: flex-start;
    padding-top: calc(var(--space-unit) * 1.25);
  }

  .pager-bar__pages {
    max-width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .pager-bar__pages::-webkit-scrollbar {
    display: none;
  }
}
</style>
