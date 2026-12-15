<template>
  <nav class="u-mm-pager" :aria-label="ariaLabel">
    <span class="u-mm-pager-info">
      {{
        hasTotal
          ? t('common.pagination.infoCount', { page: safePage, total: safeTotal, count: total })
          : t('common.pagination.info', { page: safePage, total: safeTotal })
      }}
    </span>
    <div class="u-mm-pager-btns">
      <button
        type="button"
        class="u-btn-secondary pager-bar__btn"
        :disabled="disabled || safePage <= 1"
        @click="go(1)"
      >
        {{ t('common.pagination.first') }}
      </button>
      <button
        type="button"
        class="u-btn-secondary pager-bar__btn"
        :disabled="disabled || safePage <= 1"
        @click="go(safePage - 1)"
      >
        {{ t('common.pagination.prev') }}
      </button>
      <button
        type="button"
        class="u-btn-secondary pager-bar__btn"
        :disabled="disabled || safePage >= safeTotal"
        @click="go(safePage + 1)"
      >
        {{ t('common.pagination.next') }}
      </button>
      <button
        type="button"
        class="u-btn-secondary pager-bar__btn"
        :disabled="disabled || safePage >= safeTotal"
        @click="go(safeTotal)"
      >
        {{ t('common.pagination.last') }}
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
          class="u-btn-secondary pager-bar__go"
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
 * 统一分页条：首页 / 上一页 / 下一页 / 末页 + 跳页输入。
 *
 * 页面只需传当前页与总页数，收到 `change` 后再去请求自己的数据；
 * 跳页与按钮都在本组件内做范围钳制，不会把越界页码交给调用方。
 */
import { computed, ref, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'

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
.u-mm-pager-btns {
  flex-wrap: wrap;
  justify-content: flex-end;
}

.pager-bar__jump {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--space-unit) * 0.5);
  font-size: var(--fs-label);
  color: var(--text-muted);
  white-space: nowrap;
}

.pager-bar__input {
  width: 56px;
  min-height: calc(var(--space-unit) * 4);
  padding: 0 calc(var(--space-unit) * 0.75);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-card);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: var(--fs-label);
  text-align: center;
}

.pager-bar__input:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}

.pager-bar__input:disabled,
.pager-bar__go:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

@media (max-width: 767px) {
  .u-mm-pager-btns {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    width: 100%;
    gap: calc(var(--space-unit) * 1);
  }

  .u-mm-pager-btns > .pager-bar__btn {
    flex: initial;
    min-height: calc(var(--space-unit) * 4.5);
    padding-inline: calc(var(--space-unit) * 0.5);
  }

  .pager-bar__jump {
    grid-column: 1 / -1;
    justify-content: center;
    padding-top: calc(var(--space-unit) * 0.5);
  }
}
</style>
