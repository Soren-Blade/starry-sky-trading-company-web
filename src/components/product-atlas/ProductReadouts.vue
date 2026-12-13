<template>
  <dl class="atlas-readouts">
    <div class="atlas-readouts__item">
      <dt>{{ readouts.stock }}</dt>
      <dd :class="{ 'atlas-readouts__value--warn': stock === 0 }">{{ stockText }}</dd>
    </div>
    <div class="atlas-readouts__item">
      <dt>{{ readouts.sales }}</dt>
      <dd>{{ salesText }}</dd>
    </div>
    <div class="atlas-readouts__item">
      <dt>{{ readouts.views }}</dt>
      <dd>{{ viewsText }}</dd>
    </div>
  </dl>
</template>

<script setup>
/**
 * 三行读数：库存 / 销量 / 浏览
 *
 * 用等宽数字对齐，数值走 `--ec-font-num`；库存为 0 时数字转警示色，
 * 这是页面上唯一允许用语义色的读数。
 */
import { computed } from 'vue'
import { PRODUCT_ATLAS } from '@/constants/content.js'

const props = defineProps({
  // 契约上商品必填，但组件级 SSR/单测会不带 props 挂载；默认空对象让渲染不崩。
  product: { type: Object, default: () => ({}) },
})

const readouts = computed(() => PRODUCT_ATLAS.readouts)

const count = (value) => {
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? Math.trunc(n) : null
}

const stock = computed(() => count(props.product?.stock_quantity))
const sales = computed(() => count(props.product?.sales_count))
const views = computed(() => count(props.product?.view_count))

const stockText = computed(() => {
  if (stock.value === null) return '—'
  const unit = PRODUCT_ATLAS.stockUnit
  return `${stock.value}${unit ? ` ${unit}` : ''}`
})
const salesText = computed(() => (sales.value === null ? '—' : String(sales.value)))
const viewsText = computed(() => (views.value === null ? '—' : String(views.value)))
</script>

<style scoped>
.atlas-readouts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0;
  margin: 0;
  border-top: 1px solid var(--ec-border-subtle);
  border-bottom: 1px solid var(--ec-border-subtle);
}

.atlas-readouts__item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 14px 18px 13px 0;
}

.atlas-readouts__item + .atlas-readouts__item {
  padding-left: 18px;
  border-left: 1px solid var(--ec-border-subtle);
}

.atlas-readouts dt {
  font-size: 10px;
  line-height: 1.4;
  letter-spacing: 0.12em;
  color: var(--ec-text-tertiary);
}

.atlas-readouts dd {
  margin: 0;
  font-family: var(--ec-font-num);
  font-size: 22px;
  line-height: 1.05;
  font-variant-numeric: tabular-nums;
  color: var(--ec-text-primary);
}

.atlas-readouts__value--warn {
  color: var(--ec-danger);
}
</style>
