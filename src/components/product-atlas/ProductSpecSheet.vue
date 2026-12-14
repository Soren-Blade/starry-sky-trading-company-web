<template>
  <section class="atlas-spec" aria-labelledby="atlas-spec-title">
    <header class="atlas-section-head">
      <p class="atlas-eyebrow">{{ eyebrow }}</p>
      <h2 id="atlas-spec-title" class="atlas-section-title">{{ title }}</h2>
    </header>

    <dl v-if="rows.length" class="atlas-spec__list">
      <div v-for="(row, index) in rows" :key="row.key" class="atlas-spec__row">
        <span class="atlas-spec__no" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
        <dt class="atlas-spec__label">{{ row.label }}</dt>
        <dd class="atlas-spec__value">{{ row.value }}</dd>
      </div>
    </dl>
    <p v-else class="atlas-spec__empty">{{ emptyText }}</p>
  </section>
</template>

<script setup>
/**
 * 规格摘录
 *
 * 不用表格：表格会在窄屏被迫横向滚动。这里是「目录行」——
 * 序号 / 标签 / 引线 / 值，靠点状引线把视线从标签带到值，窄屏自动换行。
 */
import { PRODUCT_ATLAS } from '@/constants/content.js'

defineProps({
  rows: { type: Array, default: () => [] },
  eyebrow: { type: String, default: PRODUCT_ATLAS.specsEyebrow },
  title: { type: String, default: PRODUCT_ATLAS.specsTitle },
  emptyText: { type: String, default: PRODUCT_ATLAS.emptySpecs },
})
</script>

<style scoped>
.atlas-spec {
  padding-top: 30px;
  border-top: 1px solid var(--ec-border-subtle);
}

.atlas-section-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.atlas-eyebrow {
  margin: 0;
  font-family: var(--ec-font-mono);
  font-size: 10px;
  line-height: 1.5;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--ec-text-tertiary);
}

.atlas-section-title {
  margin: 0;
  font-size: 17px;
  line-height: 1.4;
  font-weight: 600;
  color: var(--ec-text-primary);
}

.atlas-spec__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 0;
}

.atlas-spec__row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 4px 8px;
  min-height: 68px;
  padding: 12px 14px;
  border: 1px solid var(--ec-border-subtle);
  border-radius: var(--radius-card);
  background: var(--bg-surface);
}

.atlas-spec__no {
  grid-row: 1;
  grid-column: 1;
  font-family: var(--ec-font-mono);
  font-size: 10px;
  color: var(--ec-text-tertiary);
}

.atlas-spec__label {
  grid-row: 1;
  grid-column: 2;
  font-size: 12px;
  color: var(--ec-text-secondary);
}

.atlas-spec__value {
  grid-row: 2;
  grid-column: 1 / -1;
  margin: 0;
  font-family: var(--ec-font-num);
  font-size: 14px;
  line-height: 1.5;
  font-weight: 600;
  text-align: left;
  font-variant-numeric: tabular-nums;
  color: var(--ec-text-primary);
  overflow-wrap: anywhere;
}

.atlas-spec__empty {
  margin: 0;
  padding: 14px 0;
  font-size: 13px;
  color: var(--ec-text-tertiary);
}

@media (max-width: 575px) {
  .atlas-spec__list {
    gap: 8px;
  }

  .atlas-spec__row {
    min-height: 62px;
    padding: 10px;
  }

  .atlas-spec__value {
    font-size: 13px;
  }
}
</style>
