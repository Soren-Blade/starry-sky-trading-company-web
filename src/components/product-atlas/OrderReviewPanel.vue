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

            <!-- 确认单只保留一条「商品条目」：缩略图 + 名称 + 数量/单价/编号 + 行小计。
                 原来整块图版占掉一半弹窗，金额区被挤成滚动条，这里不再重复展示大图。 -->
            <div class="atlas-review__item">
              <div class="atlas-review__thumb">
                <img v-if="image" :src="image" :alt="product.title" />
                <AppIcon v-else name="image" />
              </div>
              <div class="atlas-review__item-copy">
                <p class="atlas-review__item-title">{{ product.title || copy.untitled }}</p>
                <p class="atlas-review__item-meta">
                  {{ copy.checkoutQty }} × {{ quantity }} · {{ formatPrice(unitPrice) }}
                  <template v-if="archiveNo"> · {{ copy.specCode }} {{ archiveNo }}</template>
                </p>
              </div>
              <p class="atlas-review__item-total">{{ formatPrice(base) }}</p>
            </div>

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

              <section class="atlas-review__discounts" aria-labelledby="atlas-review-discount-title">
                <div class="atlas-review__discounts-head">
                  <h3 id="atlas-review-discount-title" class="atlas-review__discounts-title">
                    {{ copy.checkoutDiscounts }}
                  </h3>
                  <span v-if="quoting" class="atlas-review__quoting" role="status">
                    {{ copy.checkoutQuoteLoading }}
                  </span>
                </div>

                <label class="atlas-review__field">
                  <span class="atlas-review__label">{{ copy.checkoutCoupon }}</span>
                  <span v-if="coupons.length === 0" class="atlas-review__empty">
                    {{ copy.checkoutCouponEmpty }}
                  </span>
                  <span v-else class="atlas-review__select">
                    <select
                      v-model="couponCode"
                      class="atlas-review__input atlas-review__select-input"
                      :disabled="submitting || quoting"
                      @change="refreshQuote"
                    >
                      <option value="">{{ copy.checkoutCouponNone }}</option>
                      <option
                        v-for="coupon in coupons"
                        :key="coupon.id"
                        :value="coupon.id"
                        :disabled="coupon.selectable !== true"
                      >
                        {{ couponLabel(coupon) }}
                      </option>
                    </select>
                    <AppIcon name="chevron-down" class="atlas-review__select-icon" />
                  </span>
                </label>

                <div class="atlas-review__field">
                  <span class="atlas-review__label">{{ copy.checkoutPoints }}</span>
                  <div class="atlas-review__points">
                    <input
                      v-model="pointsInput"
                      class="atlas-review__input"
                      type="number"
                      inputmode="numeric"
                      min="0"
                      :max="maxUsablePoints"
                      step="1"
                      :placeholder="pointsBalance === 0 ? '暂无可用积分' : '0'"
                      :disabled="submitting || quoting || maxUsablePoints <= 0"
                      @input="onPointsInput"
                      @blur="onPointsBlur"
                    />
                    <button
                      v-if="pointsInput !== ''"
                      type="button"
                      class="atlas-review__mini atlas-review__mini--clear"
                      :disabled="submitting || quoting"
                      @click="clearPoints"
                    >
                      {{ copy.checkoutPointsClear }}
                    </button>
                    <button
                      v-else
                      type="button"
                      class="atlas-review__mini"
                      :disabled="submitting || quoting || maxUsablePoints <= 0"
                      @click="useAllPoints"
                    >
                      {{ copy.checkoutUseAllPoints }}
                    </button>
                  </div>
                  <span class="atlas-review__hint">
                    {{ pointsHint }}
                  </span>
                </div>

                <p v-if="quoteError" class="atlas-review__quote-error" role="alert">
                  {{ quoteError }}
                  <button type="button" class="atlas-review__retry" @click="refreshQuote">
                    {{ copy.checkoutQuoteRetry }}
                  </button>
                </p>
              </section>

              <dl class="atlas-review__sum" aria-live="polite">
                <div class="atlas-review__sum-row">
                  <dt>{{ copy.checkoutBase }}</dt>
                  <dd>{{ formatPrice(originalAmount) }}</dd>
                </div>
                <div
                  class="atlas-review__sum-row atlas-review__sum-row--discount"
                  :class="{ 'is-empty': memberDiscount <= 0 }"
                >
                  <dt>{{ copy.checkoutMemberDiscount }}</dt>
                  <dd>- {{ formatPrice(memberDiscount) }}</dd>
                </div>
                <div
                  class="atlas-review__sum-row atlas-review__sum-row--discount"
                  :class="{ 'is-empty': couponDiscount <= 0 }"
                >
                  <dt>{{ copy.checkoutCouponDiscount }}</dt>
                  <dd>- {{ formatPrice(couponDiscount) }}</dd>
                </div>
                <div
                  class="atlas-review__sum-row atlas-review__sum-row--discount"
                  :class="{ 'is-empty': pointsDiscount <= 0 }"
                >
                  <dt>{{ copy.checkoutPointsDiscount }}（{{ pointsUsed }} 积分）</dt>
                  <dd>- {{ formatPrice(pointsDiscount) }}</dd>
                </div>
                <div class="atlas-review__sum-row atlas-review__sum-row--discount-total" :class="{ 'is-empty': discountTotal <= 0 }">
                  <dt>{{ copy.checkoutDiscountTotal }}</dt>
                  <dd>- {{ formatPrice(discountTotal) }}</dd>
                </div>
                <div class="atlas-review__sum-row atlas-review__sum-row--subtotal">
                  <dt>{{ copy.checkoutPayable }}</dt>
                  <dd>{{ formatPrice(payableYuan) }}</dd>
                </div>
                <div class="atlas-review__sum-row atlas-review__sum-row--fee">
                  <dt>{{ copy.checkoutFee.replace('{percent}', String(percent)) }}</dt>
                  <dd>+ {{ formatPrice(feeYuan) }}</dd>
                </div>
                <div class="atlas-review__sum-row atlas-review__sum-row--total">
                  <dt>
                    {{ copy.checkoutDue }}
                    <span class="atlas-review__total-note">{{ totalFormula }}</span>
                  </dt>
                  <dd>{{ formatPrice(due) }}</dd>
                </div>
              </dl>

              <p class="atlas-review__fee-note">
                {{ feeNote }}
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
                  :disabled="submitting || quoting || Boolean(quoteError)"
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
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import { formatUtils } from '@/utils/index.js'
import { calcFeeBreakdown, feePercent } from '@/utils/payFee.js'
import { couponOptionLabel } from '@/utils/checkout.js'
import { getAvailable, previewUse } from '@/api/ask/coupon.js'
import { getAccount } from '@/api/ask/points.js'
import { archiveNo as productArchiveNo, fillCopy } from '@/utils/productAtlas.js'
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
const coupons = ref([])
const couponCode = ref('')
const pointsInput = ref('0')
const pointsBalance = ref(null)
const pointsHintOverride = ref('')
const quote = ref(null)
const quoting = ref(false)
const quoteError = ref('')

const image = computed(() => props.product?.image_url || props.product?.main_image_url || '')
const archiveNo = computed(() => productArchiveNo(props.product))

const unitPrice = computed(() => {
  const price = Number(props.product?.price)
  return Number.isFinite(price) ? price : 0
})

const base = computed(() => Math.round(unitPrice.value * props.quantity * 100) / 100)
const baseFen = computed(() => Math.round(base.value * 100))

/** 服务端试算返回的折后应付；没有试算结果时回退到商品原价。 */
const originalAmount = computed(() => {
  const value = Number(quote.value?.original_amount)
  return Number.isFinite(value) && value > 0 ? value : base.value
})
const payableFen = computed(() => {
  const value = Number(quote.value?.payable_amount)
  return Number.isFinite(value) && value >= 0 ? Math.round(value * 100) : baseFen.value
})
const memberDiscount = computed(() => Number(quote.value?.member_discount) || 0)
const couponDiscount = computed(() => Number(quote.value?.coupon_discount) || 0)
const pointsDiscount = computed(() => Number(quote.value?.points_discount) || 0)
const pointsUsed = computed(() => Number(quote.value?.points_used) || 0)
const discountTotal = computed(() =>
  Math.max(0, Math.round((originalAmount.value * 100 - payableFen.value) / 100) / 100),
)

/** 积分上限来自服务端 limits；balance 未知时由服务端在试算时收口。 */
const maxPoints = computed(() => {
  const cap = Number(quote.value?.limits?.max_points_discount)
  if (!Number.isFinite(cap) || cap <= 0) return 0
  const capPoints = Math.floor(cap * 100)
  return capPoints >= 100 ? capPoints : 0
})
/** 真正可用的积分：还要受账户余额约束；余额读取失败时交给服务端收口。 */
const maxUsablePoints = computed(() => {
  if (!Number.isFinite(Number(pointsBalance.value))) return maxPoints.value
  const balance = Math.floor(Math.max(0, Number(pointsBalance.value)))
  return Math.min(maxPoints.value, balance >= 100 ? balance : 0)
})
const maxPointsAmount = computed(() => {
  const cap = Number(quote.value?.limits?.max_points_discount)
  return Number.isFinite(cap) && cap > 0 ? cap : 0
})
const pointsHint = computed(() => {
  if (pointsBalance.value === 0) return '当前积分 0，暂不可抵扣'
  if (pointsHintOverride.value) return pointsHintOverride.value
  const usableAmount = Math.min(maxPointsAmount.value, maxUsablePoints.value / 100)
  return fillCopy(copy.value.checkoutPointsHint, {
    amount: usableAmount.toFixed(2),
    points: String(maxUsablePoints.value),
  })
})

const breakdown = computed(() => calcFeeBreakdown(payableFen.value, props.feeRate))
const percent = computed(() => feePercent(props.feeRate))
const feeYuan = computed(() => breakdown.value.feeFen / 100)
const due = computed(() => breakdown.value.totalFen / 100)
const payableYuan = computed(() => payableFen.value / 100)

/** 应付合计的算式：有优惠时用「折后」，没有优惠时直接「原价 + 手续费」。 */
const totalFormula = computed(() => {
  const fee = formatPrice(feeYuan.value)
  if (discountTotal.value > 0) {
    return fillCopy(copy.value.checkoutTotalFormulaDiscount, {
      payable: formatPrice(payableYuan.value),
      fee,
    })
  }
  return fillCopy(copy.value.checkoutTotalFormula, { base: formatPrice(originalAmount.value), fee })
})

/** 0.01 元这类小额订单，9% 按分取整后确实是 0，必须解释，否则看起来像「没收费」。 */
const feeNote = computed(() => {
  const filled = fillCopy(copy.value.checkoutFeeNote, {
    percent: String(percent.value),
    fee: formatPrice(feeYuan.value),
  })
  if (feeYuan.value > 0) return filled
  return `${filled} ${fillCopy(copy.value.checkoutFeeZero, { percent: String(percent.value) })}`
})

const formatPrice = (value) => formatUtils.formatPrice(value, props.currency)
const couponLabel = (coupon) => couponOptionLabel(coupon)

const { modalRef } = useModalA11y({
  close: () => requestClose(),
  initialFocus: '.atlas-review__input',
})

async function loadCoupons() {
  try {
    const { data } = await getAvailable({
      amount: base.value,
      productIds: String(props.product?.id || ''),
    })
    coupons.value = Array.isArray(data?.coupons) ? data.coupons : []
    if (coupons.value.length === 0) couponCode.value = ''
  } catch {
    // 优惠券是增强项：拿不到就按无券走，不阻断下单
    coupons.value = []
    couponCode.value = ''
  }
}

/** 先读余额再让用户输入：余额为 0 时输入框直接禁用，避免「输完才报积分不足」。 */
async function loadPoints() {
  try {
    const { data } = await getAccount()
    const points = Number(data?.points)
    pointsBalance.value = Number.isFinite(points) ? Math.max(0, Math.floor(points)) : null
  } catch {
    pointsBalance.value = null
  }
  if (pointsBalance.value === 0) {
    pointsInput.value = ''
  }
}

/**
 * 用服务端结算内核试算，和 createOrder 同源，保证「这里看到多少，下单就扣多少」。
 * 券不可用/积分超限时服务端 400/409，这里展示 message 并阻止提交。
 */
let quoteTimer = null

async function refreshQuote() {
  if (!props.product?.id) return
  if (quoteTimer) {
    clearTimeout(quoteTimer)
    quoteTimer = null
  }
  quoting.value = true
  quoteError.value = ''
  try {
    const payload = { items: [{ product_id: Number(props.product.id), quantity: props.quantity }] }
    if (couponCode.value !== '') payload.coupon_code = couponCode.value
    const points = Math.max(0, Math.floor(Number(pointsInput.value) || 0))
    if (points > 0) payload.use_points = points

    const { data } = await previewUse(payload)
    quote.value = data || null
  } catch (error) {
    const body = error?.response?.data || {}
    // 保留上一次成功的试算：用户输错积分时，合计不应瞬间归零或跳回原价。
    quoteError.value = body.message || error?.message || copy.value.checkoutQuoteFailed
  } finally {
    quoting.value = false
  }
}

/**
 * 积分输入不要「输错就锁死」：输入时先清掉旧错误并防抖重算，
 * 清空也要能立刻恢复可提交状态，否则只能取消订单重来。
 */
function onPointsInput() {
  let digits = String(pointsInput.value ?? '').replace(/\D/g, '')
  const cap = maxUsablePoints.value
  if (cap > 0 && Number(digits) > cap) digits = String(cap)
  pointsInput.value = digits
  quoteError.value = ''
  if (quoteTimer) clearTimeout(quoteTimer)
  const count = Number(digits || 0)
  // 1–99 积分不是合法档位：先不请求试算，失焦时自动对齐到 100。
  if (count > 0 && count < 100) {
    pointsHintOverride.value = '100 以下积分必须是 100 的整数倍，输入完成会按 100 积分对齐'
    return
  }
  pointsHintOverride.value = ''
  quoteTimer = setTimeout(refreshQuote, 450)
}

function onPointsBlur() {
  const count = Number(String(pointsInput.value || '').replace(/\D/g, '') || 0)
  if (count > 0 && count < 100) {
    pointsInput.value = maxUsablePoints.value >= 100 ? '100' : '0'
  }
  pointsHintOverride.value = ''
  refreshQuote()
}

function clearPoints() {
  pointsInput.value = ''
  pointsHintOverride.value = ''
  quoteError.value = ''
  refreshQuote()
}

function useAllPoints() {
  if (maxUsablePoints.value <= 0) return
  pointsInput.value = String(maxUsablePoints.value)
  pointsHintOverride.value = ''
  quoteError.value = ''
  refreshQuote()
}

onMounted(() => {
  loadCoupons()
  loadPoints()
  refreshQuote()
})

onBeforeUnmount(() => {
  if (quoteTimer) clearTimeout(quoteTimer)
})

function requestClose() {
  if (props.submitting) return
  emit('cancel')
}

function submit() {
  if (props.submitting || quoting.value || quoteError.value) return
  emit('submit', {
    contact: contact.value.trim(),
    remark: remark.value.trim(),
    coupon_code: couponCode.value || '',
    use_points: Math.max(0, Math.floor(Number(pointsInput.value) || 0)),
  })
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
  width: min(680px, 100%);
  max-height: min(94vh, 900px);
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
  grid-template-columns: minmax(0, 1fr);
  min-height: 0;
}

/* 商品条目：缩略图 + 一行元信息 + 行小计；替代原来占半屏的大图版。 */
.atlas-review__item {
  display: grid;
  grid-template-columns: 46px minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  margin: 0 0 14px;
  padding: 9px 12px;
  background: var(--ec-bg-base);
  border: 1px solid var(--ec-border-subtle);
}

.atlas-review__thumb {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  overflow: hidden;
  color: var(--ec-text-tertiary);
  background: var(--ec-neutral-950);
  border: 1px solid var(--ec-border-subtle);
}

.atlas-review__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.atlas-review__item-copy {
  min-width: 0;
}

.atlas-review__item-title {
  margin: 0 0 3px;
  overflow: hidden;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--ec-text-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.atlas-review__item-meta {
  margin: 0;
  font-family: var(--ec-font-mono);
  font-size: 9px;
  letter-spacing: 0.06em;
  line-height: 1.5;
  color: var(--ec-text-tertiary);
}

.atlas-review__item-total {
  margin: 0;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--ec-text-primary);
  white-space: nowrap;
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

.atlas-review__qty {
  margin: 0;
  font-family: var(--ec-font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--ec-neutral-0) 68%, transparent);
}

.atlas-review__archive {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: auto 0 0;
  padding-top: 18px;
  font-family: var(--ec-font-mono);
  font-size: 9px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--ec-neutral-0) 52%, transparent);
  border-top: 1px solid color-mix(in srgb, var(--ec-neutral-0) 16%, transparent);
}

.atlas-review__archive span {
  color: var(--ec-text-inverse);
  letter-spacing: 0.06em;
}

.atlas-review__panel {
  display: flex;
  flex-direction: column;
  padding: 24px 28px 22px;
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
  margin: 6px 0 16px;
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
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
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

.atlas-review__field.is-disabled .atlas-review__label {
  color: var(--ec-text-tertiary);
}

.atlas-review__select {
  position: relative;
  display: block;
  width: min(100%, 252px);
}

.atlas-review__select-input {
  appearance: none;
  -webkit-appearance: none;
  padding-right: 34px;
  cursor: pointer;
}

.atlas-review__select-input:disabled {
  color: var(--ec-text-tertiary);
  background: var(--ec-bg-muted);
  cursor: not-allowed;
  opacity: 1;
}

.atlas-review__select-icon {
  position: absolute;
  top: 50%;
  right: 12px;
  width: 12px;
  height: 12px;
  color: var(--ec-text-tertiary);
  pointer-events: none;
  transform: translateY(-50%);
}

.atlas-review__input--area {
  resize: vertical;
  min-height: 56px;
}

.atlas-review__discounts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 12px 14px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--ec-border-subtle);
}

.atlas-review__discounts-head {
  grid-column: 1 / -1;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.atlas-review__discounts-title {
  margin: 0;
  font-family: var(--ec-font-mono);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ec-text-tertiary);
}

.atlas-review__quoting {
  font-size: 10px;
  color: var(--ec-text-tertiary);
}

.atlas-review__points {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
}

.atlas-review__mini {
  padding: 0 12px;
  font: inherit;
  font-size: 11px;
  color: var(--ec-text-secondary);
  background: transparent;
  border: 1px solid var(--ec-border-default);
  border-radius: 2px;
  cursor: pointer;
}

.atlas-review__mini:hover:not(:disabled) {
  color: var(--ec-text-primary);
  border-color: var(--ec-border-strong);
}

.atlas-review__mini:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.atlas-review__hint {
  font-size: 10px;
  line-height: 1.5;
  color: var(--ec-text-tertiary);
}

.atlas-review__empty {
  display: flex;
  align-items: center;
  min-height: 42px;
  padding: 0 12px;
  font-size: 13px;
  color: var(--ec-text-tertiary);
  background: var(--ec-bg-sunken);
  border: 1px dashed var(--ec-border-subtle);
}

.atlas-review__quote-error {
  grid-column: 1 / -1;
  margin: 0;
  font-size: 11px;
  line-height: 1.6;
  color: var(--ec-danger);
}

.atlas-review__retry {
  margin-left: 6px;
  padding: 0;
  font: inherit;
  color: var(--ec-action-primary);
  background: none;
  border: 0;
  text-decoration: underline;
  cursor: pointer;
}

.atlas-review__sum {
  margin: 14px 0 0;
  padding-top: 12px;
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

.atlas-review__sum-row--subtotal {
  margin-top: 4px;
  padding-top: 9px;
  border-top: 1px solid var(--ec-border-subtle);
  color: var(--ec-text-primary);
}

.atlas-review__sum-row--subtotal dd {
  color: var(--ec-text-primary);
}

.atlas-review__sum-row--fee {
  padding-top: 8px;
  border-top: 1px dashed var(--ec-border-subtle);
}

.atlas-review__sum-row--fee dt {
  color: var(--ec-text-primary);
}

.atlas-review__sum-row--discount dd {
  color: var(--ec-success-text);
}

.atlas-review__sum-row.is-empty dd {
  color: var(--ec-text-tertiary);
}

.atlas-review__sum-row--discount-total {
  padding-top: 8px;
  border-top: 1px dashed var(--ec-border-subtle);
  font-weight: 500;
  color: var(--ec-text-primary);
}

.atlas-review__sum-row--discount-total dd {
  color: var(--ec-success-text);
}

.atlas-review__total-note {
  display: block;
  margin-top: 3px;
  font-family: inherit;
  font-size: 10px;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--ec-text-tertiary);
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
      'stage qty';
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
    margin-bottom: 4px;
    font-size: 15px;
  }

  .atlas-review__qty {
    grid-area: qty;
    align-self: start;
  }

  .atlas-review__archive {
    display: none;
  }

  .atlas-review__panel {
    padding: 20px 18px calc(18px + env(safe-area-inset-bottom, 0px));
  }

  .atlas-review__desc {
    margin-bottom: 14px;
  }

  .atlas-review__fields,
  .atlas-review__discounts {
    grid-template-columns: minmax(0, 1fr);
  }

  .atlas-review__item {
    grid-template-columns: 44px minmax(0, 1fr) auto;
    gap: 10px;
    padding: 10px;
  }

  .atlas-review__thumb {
    width: 44px;
    height: 44px;
  }

  .atlas-review__item-title {
    font-size: 12px;
  }

  .atlas-review__item-meta {
    font-size: 8px;
  }

  .atlas-review__item-total {
    font-size: 12px;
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
