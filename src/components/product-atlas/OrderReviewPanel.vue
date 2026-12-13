<template>
  <section class="atlas-review" aria-labelledby="atlas-review-title">
    <header class="atlas-review__head">
      <div>
        <p class="atlas-review__eyebrow">{{ copy.checkoutEyebrow }}</p>
        <h2 id="atlas-review-title" class="atlas-review__title" tabindex="-1">{{ copy.checkoutTitle }}</h2>
      </div>
      <button type="button" class="atlas-review__close" :disabled="submitting" @click="$emit('cancel')">
        {{ copy.cancel }}
      </button>
    </header>

    <p class="atlas-review__desc">{{ copy.checkoutDesc }}</p>

    <div class="atlas-review__item">
      <img v-if="image" class="atlas-review__thumb" :src="image" :alt="product.title" />
      <div class="atlas-review__meta">
        <p class="atlas-review__name">{{ product.title }}</p>
        <p class="atlas-review__sub">{{ copy.checkoutQty }} × {{ quantity }}</p>
      </div>
      <p class="atlas-review__line">{{ formatPrice(total) }}</p>
    </div>

    <dl class="atlas-review__sum">
      <div class="atlas-review__sum-row atlas-review__sum-row--total">
        <dt>{{ copy.checkoutTotal }}</dt>
        <dd>{{ formatPrice(total) }}</dd>
      </div>
    </dl>

    <form class="atlas-review__form" @submit.prevent="submit">
      <label class="atlas-review__field">
        <span class="atlas-review__label">{{ copy.contactLabel }}</span>
        <input
          v-model="contact"
          class="atlas-review__input"
          type="text"
          maxlength="100"
          autocomplete="tel"
          :placeholder="copy.contactPlaceholder"
          :disabled="submitting"
        />
      </label>

      <label class="atlas-review__field">
        <span class="atlas-review__label">{{ copy.remarkLabel }}</span>
        <textarea
          v-model="remark"
          class="atlas-review__input atlas-review__input--area"
          rows="2"
          maxlength="200"
          :placeholder="copy.remarkPlaceholder"
          :disabled="submitting"
        />
      </label>

      <p v-if="error" class="atlas-review__error" role="alert">{{ error }}</p>
      <p class="atlas-review__note">{{ copy.checkoutPayNote }}</p>

      <div class="atlas-review__actions">
        <button type="button" class="atlas-review__btn" :disabled="submitting" @click="$emit('cancel')">
          {{ copy.cancel }}
        </button>
        <button type="submit" class="atlas-review__btn atlas-review__btn--primary" :disabled="submitting">
          {{ submitting ? copy.submitting : copy.submitOrder }}
        </button>
      </div>
    </form>
  </section>
</template>

<script setup>
/**
 * 订单确认（内联，不是弹窗）
 *
 * 「立即购买」不再直接下单：先把数量、金额、可选联系方式摆出来，
 * 用户确认后才创建订单。用内联展开而不是 modal —— 商品图版和档案
 * 仍在视口里，用户不需要在「弹窗」和「页面」之间来回建立上下文。
 */
import { computed, ref } from 'vue'
import { formatUtils } from '@/utils/index.js'
import { PRODUCT_ATLAS } from '@/constants/content.js'

const props = defineProps({
  // 契约上商品必填，但组件级 SSR/单测会不带 props 挂载；默认空对象让渲染不崩。
  product: { type: Object, default: () => ({}) },
  quantity: { type: Number, default: 1 },
  currency: { type: String, default: 'CNY' },
  submitting: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

const emit = defineEmits(['submit', 'cancel'])

const copy = computed(() => PRODUCT_ATLAS)
const contact = ref('')
const remark = ref('')

const image = computed(() => props.product?.image_url || props.product?.main_image_url || '')

const total = computed(() => {
  const price = Number(props.product?.price)
  return Number.isFinite(price) ? Math.round(price * props.quantity * 100) / 100 : 0
})

const formatPrice = (value) => formatUtils.formatPrice(value, props.currency)

function submit() {
  if (props.submitting) return
  emit('submit', { contact: contact.value.trim(), remark: remark.value.trim() })
}
</script>

<style scoped>
.atlas-review {
  margin-top: 22px;
  padding: 18px;
  background: var(--ec-bg-surface);
  border: 1px solid var(--ec-border-default);
  border-radius: 3px;
  box-shadow: var(--ec-shadow-md);
}

.atlas-review__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.atlas-review__eyebrow {
  margin: 0 0 4px;
  font-family: var(--ec-font-mono);
  font-size: 9px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ec-text-tertiary);
}

.atlas-review__title {
  margin: 0;
  font-size: 16px;
  line-height: 1.4;
  font-weight: 600;
  color: var(--ec-text-primary);
}

.atlas-review__title:focus-visible {
  outline: 2px solid var(--ec-action-primary);
  outline-offset: 3px;
}

.atlas-review__close {
  padding: 2px 0;
  font-size: 12px;
  color: var(--ec-text-tertiary);
  background: none;
  border: 0;
  cursor: pointer;
}

.atlas-review__close:hover {
  color: var(--ec-text-primary);
}

.atlas-review__desc {
  margin: 6px 0 14px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--ec-text-tertiary);
}

.atlas-review__item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-top: 1px solid var(--ec-border-subtle);
  border-bottom: 1px solid var(--ec-border-subtle);
}

.atlas-review__thumb {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 2px;
}

.atlas-review__meta {
  flex: 1 1 auto;
  min-width: 0;
}

.atlas-review__name {
  margin: 0;
  overflow: hidden;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--ec-text-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.atlas-review__sub {
  margin: 2px 0 0;
  font-size: 11px;
  color: var(--ec-text-tertiary);
}

.atlas-review__line {
  margin: 0;
  font-family: var(--ec-font-num);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--ec-text-primary);
}

.atlas-review__sum {
  margin: 12px 0 0;
}

.atlas-review__sum-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.atlas-review__sum-row--total dt {
  font-size: 12px;
  color: var(--ec-text-secondary);
}

.atlas-review__sum-row--total dd {
  margin: 0;
  font-family: var(--ec-font-num);
  font-size: 20px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--ec-text-primary);
}

.atlas-review__form {
  margin-top: 14px;
}

.atlas-review__field {
  display: block;
  margin-bottom: 10px;
}

.atlas-review__label {
  display: block;
  margin-bottom: 4px;
  font-size: 11px;
  color: var(--ec-text-secondary);
}

.atlas-review__input {
  width: 100%;
  padding: 8px 10px;
  font-family: var(--ec-font-sans);
  font-size: 12px;
  color: var(--ec-text-primary);
  background: var(--ec-bg-base);
  border: 1px solid var(--ec-border-default);
  border-radius: 2px;
  outline: none;
  transition: border-color var(--ec-dur-fast) var(--ec-ease-out), box-shadow var(--ec-dur-fast) var(--ec-ease-out);
}

.atlas-review__input:focus {
  border-color: var(--ec-action-primary);
  box-shadow: 0 0 0 3px var(--ec-action-primary-soft);
}

.atlas-review__input--area {
  min-height: 54px;
  resize: vertical;
}

.atlas-review__error {
  margin: 0 0 8px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--ec-danger-text);
}

.atlas-review__note {
  margin: 0;
  font-size: 10px;
  line-height: 1.7;
  color: var(--ec-text-tertiary);
}

.atlas-review__actions {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}

.atlas-review__btn {
  flex: 1 1 0;
  min-height: 38px;
  padding: 0 12px;
  font-family: var(--ec-font-sans);
  font-size: 12px;
  color: var(--ec-text-primary);
  background: transparent;
  border: 1px solid var(--ec-border-default);
  border-radius: 2px;
  cursor: pointer;
  transition: background-color var(--ec-dur-fast) var(--ec-ease-out), border-color var(--ec-dur-fast) var(--ec-ease-out);
}

.atlas-review__btn:hover:not(:disabled) {
  border-color: var(--ec-border-strong);
  background: var(--ec-bg-muted);
}

.atlas-review__btn--primary {
  color: var(--ec-text-inverse);
  background: var(--ec-action-primary);
  border-color: var(--ec-action-primary);
}

.atlas-review__btn--primary:hover:not(:disabled) {
  background: var(--ec-action-primary-hover);
  border-color: var(--ec-action-primary-hover);
}

.atlas-review__btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
</style>
