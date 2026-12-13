<template>
  <Teleport to="body">
    <div class="atlas-review__overlay" @mousedown.self="requestClose">
      <section
        ref="modalRef"
        class="atlas-review"
        role="dialog"
        aria-modal="true"
        aria-labelledby="atlas-review-title"
        aria-describedby="atlas-review-desc"
      >
        <div class="atlas-review__grid">
          <aside class="atlas-review__context" aria-hidden="true">
            <div class="atlas-review__stage">
              <img v-if="image" class="atlas-review__image" :src="image" :alt="product.title" />
              <span v-else class="atlas-review__placeholder">{{ copy.checkoutItem }}</span>
            </div>
            <p class="atlas-review__plate">{{ copy.checkoutEyebrow }}</p>
            <p class="atlas-review__product">{{ product.title || copy.untitled }}</p>
            <p class="atlas-review__unit">
              <span>{{ formatPrice(unitPrice) }}</span>
              <span class="atlas-review__times">× {{ quantity }}</span>
            </p>
            <p class="atlas-review__due-label">{{ copy.checkoutDue }}</p>
            <p class="atlas-review__due">{{ formatPrice(due) }}</p>
          </aside>

          <div class="atlas-review__panel">
            <header class="atlas-review__head">
              <div>
                <h2 id="atlas-review-title" class="atlas-review__title" tabindex="-1">
                  {{ copy.checkoutTitle }}
                </h2>
              </div>
              <button
                type="button"
                class="atlas-review__close"
                :disabled="submitting"
                :aria-label="copy.cancel"
                @click="requestClose"
              >
                <AppIcon name="x" class="atlas-review__close-icon" />
              </button>
            </header>

            <p id="atlas-review-desc" class="atlas-review__desc">{{ copy.checkoutDesc }}</p>

            <form class="atlas-review__form" @submit.prevent="submit">
              <div class="atlas-review__fields">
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
              </div>

              <dl class="atlas-review__sum">
                <div class="atlas-review__sum-row">
                  <dt>{{ copy.checkoutBase }}</dt>
                  <dd>{{ formatPrice(base) }}</dd>
                </div>
                <div v-if="feeRate > 0" class="atlas-review__sum-row atlas-review__sum-row--fee">
                  <dt>{{ copy.checkoutFee.replace('{percent}', String(percent)) }}</dt>
                  <dd>+ {{ formatPrice(feeYuan) }}</dd>
                </div>
                <div class="atlas-review__sum-row atlas-review__sum-row--total">
                  <dt>{{ copy.checkoutDue }}</dt>
                  <dd>{{ formatPrice(due) }}</dd>
                </div>
              </dl>

              <p v-if="feeRate > 0" class="atlas-review__fee-note">
                {{ copy.checkoutFeeNote.replace('{percent}', String(percent)) }}
              </p>

              <p v-if="error" class="atlas-review__error" role="alert">{{ error }}</p>
              <p class="atlas-review__note">{{ payEnabled ? copy.checkoutPayNote : copy.checkoutOfflineNote }}</p>

              <div class="atlas-review__actions">
                <button
                  type="button"
                  class="atlas-review__btn"
                  :disabled="submitting"
                  @click="requestClose"
                >
                  {{ copy.cancel }}
                </button>
                <button
                  type="submit"
                  class="atlas-review__btn atlas-review__btn--primary"
                  :disabled="submitting"
                >
                  {{ submitting ? copy.submitting : payEnabled ? copy.checkoutPayCta : copy.submitOrder }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup>
/**
 * 订单确认（模态）
 *
 * 「立即购买」先打开这张确认单，而不是在商品页里原地展开一块表单：
 * 商品页是“档案”，确认单是一次性的决策界面，两者混排会把页面切成两半。
 * 弹窗保留商品上下文（左侧图版与金额），提交后跳订单详情完成支付。
 *
 * 手续费必须在这里出现：用户在点「支付」之前就要知道 9% 通道费，
 * 而不是到了收银台才发现金额变高。金额一律用整数分算。
 */
import { computed, ref } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import { formatUtils } from '@/utils/index.js'
import { calcFeeBreakdown, feePercent } from '@/utils/payFee.js'
import { useModalA11y } from '@/hooks/useModalA11y'
import { PRODUCT_ATLAS } from '@/constants/content.js'

const props = defineProps({
  // 契约上商品必填，但组件级 SSR/单测会不带 props 挂载；默认空对象让渲染不崩。
  product: { type: Object, default: () => ({}) },
  quantity: { type: Number, default: 1 },
  currency: { type: String, default: 'CNY' },
  feeRate: { type: Number, default: 0 },
  payEnabled: { type: Boolean, default: false },
  submitting: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

const emit = defineEmits(['submit', 'cancel'])

const copy = computed(() => PRODUCT_ATLAS)
const contact = ref('')
const remark = ref('')

const image = computed(() => props.product?.image_url || props.product?.main_image_url || '')

const unitPrice = computed(() => {
  const price = Number(props.product?.price)
  return Number.isFinite(price) ? price : 0
})

const base = computed(() => Math.round(unitPrice.value * props.quantity * 100) / 100)
const baseFen = computed(() => Math.round(base.value * 100))
const breakdown = computed(() => calcFeeBreakdown(baseFen.value, props.feeRate))
const percent = computed(() => feePercent(props.feeRate))
const feeYuan = computed(() => breakdown.value.feeFen / 100)
const due = computed(() => breakdown.value.totalFen / 100)

const formatPrice = (value) => formatUtils.formatPrice(value, props.currency)

const { modalRef } = useModalA11y({
  close: () => requestClose(),
  initialFocus: '.atlas-review__input',
})

function requestClose() {
  if (props.submitting) return
  emit('cancel')
}

function submit() {
  if (props.submitting) return
  emit('submit', { contact: contact.value.trim(), remark: remark.value.trim() })
}
</script>

<style scoped>
.atlas-review__overlay {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: grid;
  place-items: center;
  padding: 24px;
  background: color-mix(in srgb, var(--ec-neutral-950) 58%, transparent);
  backdrop-filter: blur(3px);
}

.atlas-review {
  width: min(880px, 100%);
  max-height: min(92vh, 760px);
  overflow: auto;
  background: var(--ec-bg-surface);
  border: 1px solid var(--ec-border-default);
  border-radius: 4px;
  box-shadow: var(--ec-shadow-xl);
  animation: atlas-review-in 180ms ease-out;
}

@keyframes atlas-review-in {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.atlas-review__grid {
  display: grid;
  grid-template-columns: minmax(260px, 0.86fr) minmax(0, 1.14fr);
  min-height: 520px;
}

.atlas-review__context {
  display: flex;
  flex-direction: column;
  padding: 24px;
  color: var(--ec-text-inverse);
  background:
    radial-gradient(120% 80% at 20% 0%, color-mix(in srgb, var(--ec-action-primary) 22%, transparent), transparent 60%),
    var(--ec-neutral-950);
}

.atlas-review__stage {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  margin-bottom: 22px;
  background: color-mix(in srgb, var(--ec-neutral-0) 6%, transparent);
  border: 1px solid color-mix(in srgb, var(--ec-neutral-0) 14%, transparent);
}

.atlas-review__image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.atlas-review__placeholder {
  font-family: var(--ec-font-mono);
  font-size: 10px;
  letter-spacing: 0.2em;
  opacity: 0.5;
}

.atlas-review__plate {
  margin: 0 0 10px;
  font-family: var(--ec-font-mono);
  font-size: 9px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--ec-neutral-0) 58%, transparent);
}

.atlas-review__product {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.atlas-review__unit {
  display: flex;
  gap: 10px;
  margin: 0;
  font-size: 13px;
  color: color-mix(in srgb, var(--ec-neutral-0) 68%, transparent);
}

.atlas-review__times {
  font-family: var(--ec-font-mono);
}

.atlas-review__due-label {
  margin: auto 0 4px;
  padding-top: 24px;
  font-family: var(--ec-font-mono);
  font-size: 9px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--ec-neutral-0) 55%, transparent);
}

.atlas-review__due {
  margin: 0;
  font-size: 34px;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.atlas-review__panel {
  display: flex;
  flex-direction: column;
  padding: 26px 28px 24px;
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
  font-size: 24px;
  line-height: 1.25;
  font-weight: 600;
  color: var(--ec-text-primary);
}

.atlas-review__title:focus-visible {
  outline: 2px solid var(--ec-action-primary);
  outline-offset: 4px;
}

.atlas-review__close {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  font-size: 16px;
  color: var(--ec-text-tertiary);
  background: transparent;
  border: 1px solid var(--ec-border-default);
  border-radius: 2px;
  cursor: pointer;
}

.atlas-review__close:hover:not(:disabled) {
  color: var(--ec-text-primary);
  border-color: var(--ec-border-strong);
}

.atlas-review__close:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.atlas-review__desc {
  margin: 8px 0 20px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--ec-text-secondary);
}

.atlas-review__form {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.atlas-review__fields {
  display: grid;
  gap: 14px;
}

.atlas-review__field {
  display: grid;
  gap: 6px;
}

.atlas-review__label {
  font-size: 11px;
  color: var(--ec-text-secondary);
}

.atlas-review__input {
  width: 100%;
  padding: 10px 12px;
  font: inherit;
  font-size: 13px;
  color: var(--ec-text-primary);
  background: var(--ec-bg-base);
  border: 1px solid var(--ec-border-default);
  border-radius: 2px;
  transition: border-color 150ms ease;
}

.atlas-review__input:focus {
  outline: none;
  border-color: var(--ec-action-primary);
}

.atlas-review__input--area {
  resize: vertical;
  min-height: 56px;
}

.atlas-review__sum {
  margin: 18px 0 0;
  padding-top: 14px;
  border-top: 1px solid var(--ec-border-subtle);
}

.atlas-review__sum-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding: 5px 0;
  font-size: 12px;
  color: var(--ec-text-secondary);
}

.atlas-review__sum-row dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
}

.atlas-review__sum-row--fee dd {
  color: var(--ec-text-primary);
}

.atlas-review__sum-row--total {
  margin-top: 4px;
  padding-top: 10px;
  border-top: 1px solid var(--ec-border-subtle);
  font-size: 14px;
  color: var(--ec-text-primary);
}

.atlas-review__sum-row--total dd {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.atlas-review__fee-note,
.atlas-review__note {
  margin: 10px 0 0;
  font-size: 11px;
  line-height: 1.65;
  color: var(--ec-text-tertiary);
}

.atlas-review__error {
  margin: 10px 0 0;
  font-size: 12px;
  color: var(--ec-danger);
}

.atlas-review__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: auto;
  padding-top: 20px;
}

.atlas-review__btn {
  min-width: 112px;
  padding: 11px 18px;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  color: var(--ec-text-secondary);
  background: transparent;
  border: 1px solid var(--ec-border-default);
  border-radius: 2px;
  cursor: pointer;
  transition: border-color 150ms ease, background 150ms ease;
}

.atlas-review__btn:hover:not(:disabled) {
  color: var(--ec-text-primary);
  border-color: var(--ec-border-strong);
}

.atlas-review__btn--primary {
  flex: 1;
  color: var(--ec-text-on-action);
  background: var(--ec-action-primary);
  border-color: var(--ec-action-primary);
}

.atlas-review__btn--primary:hover:not(:disabled) {
  color: var(--ec-text-on-action);
  background: var(--ec-action-primary-hover);
  border-color: var(--ec-action-primary-hover);
}

.atlas-review__btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

@media (max-width: 767px) {
  .atlas-review__overlay {
    align-items: end;
    padding: 0;
  }

  .atlas-review {
    width: 100%;
    max-height: 94vh;
    border-radius: 4px 4px 0 0;
  }

  .atlas-review__grid {
    grid-template-columns: 1fr;
    min-height: 0;
  }

  .atlas-review__context {
    display: grid;
    grid-template-columns: 76px minmax(0, 1fr);
    grid-template-areas:
      'stage plate'
      'stage product'
      'stage due';
    column-gap: 14px;
    padding: 16px;
    align-items: center;
  }

  .atlas-review__stage {
    grid-area: stage;
    width: 76px;
    height: 76px;
    margin: 0;
  }

  .atlas-review__plate {
    grid-area: plate;
    align-self: end;
    margin-bottom: 4px;
  }

  .atlas-review__product {
    grid-area: product;
    align-self: start;
    margin-bottom: 2px;
    font-size: 15px;
  }

  .atlas-review__unit {
    display: none;
  }

  .atlas-review__due-label {
    display: none;
  }

  .atlas-review__due {
    grid-area: due;
    font-size: 20px;
  }

  .atlas-review__panel {
    padding: 20px 18px calc(18px + env(safe-area-inset-bottom, 0px));
  }

  .atlas-review__title {
    font-size: 20px;
  }

  .atlas-review__actions {
    padding-top: 16px;
  }

  .atlas-review__btn {
    flex: 1;
    min-width: 0;
  }
}
</style>
