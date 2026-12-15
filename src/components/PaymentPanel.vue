<script setup>
/**
 * 支付面板（易支付，3.4.0）
 *
 * 只在「订单待支付」时出现。四个刻意的行为：
 *
 * 1. **按入口决定是否自动建单**：支付台只在用户打开支付操作台时挂载，`autoStart`
 *    打开后先恢复已有支付单，确认没有待支付二维码再调用 `createPayment`，避免空白面板
 *    再让用户点一次；直接挂载 Panel 的旧场景仍保留手动按钮。
 * 2. **再次进入直接恢复上次的二维码**：`getPaymentStatus` 现在会带回
 *    `pay_url`/`pay_type`/`fee_*`，pending 且已有渠道参数时直接渲染，用户不用重新点。
 * 3. **轮询有节流与停表**：2.5 秒一次，页面隐藏时暂停、重新可见立刻补查一次；
 *    401 立刻停表（会话过期还继续轮询只会连弹错误），组件卸载必须清理定时器。
 * 4. **绝不套 shortCache**（`utils/shortCache.js` 默认 8 秒 TTL）：那会让
 *    「已付款」最多晚 8 秒才反映，用户会以为没成功又付一次。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import QRCode from 'qrcode'

import AppIcon from '@/components/AppIcon.vue'
import paymentApi from '@/api/ask/payment.js'
import { formatUtils } from '@/utils/index.js'
import { feePercent } from '@/utils/payFee.js'

const props = defineProps({
  orderNo: { type: String, required: true },
  amountFen: { type: Number, default: 0 },
  // 接口下发的是字符串（`"0.01"`），页面里的 computed 也可能给出 Number —— 两种都收，
  // 只做展示，不参与任何金额计算（比较一律用 amountFen 的整数分）。
  amountYuan: { type: [String, Number], default: '' },
  payMethods: { type: Array, default: () => ['alipay'] },
  // 下单页/订单详情在**建支付单之前**就拿到的手续费口径（服务端 paymentMeta）。
  // 没有它，首屏只能显示商品金额，用户点「立即支付」后金额才跳成含费值。
  feeRate: { type: Number, default: 0 },
  feeFen: { type: Number, default: 0 },
  totalFen: { type: Number, default: 0 },
  /** 订单页打开支付台时自动恢复/创建支付单，直接展示二维码 */
  autoStart: { type: Boolean, default: false },
})

const emit = defineEmits(['paid'])

const POLL_INTERVAL_MS = 2500
const PAY_TYPE_LABELS = {
  alipay: { label: '支付宝' },
  wxpay: { label: '微信支付' },
}

// 只有一个通道时直接选中；多个通道时先保持未选择，避免替用户默认扣款方式。
const payType = ref(Array.isArray(props.payMethods) && props.payMethods.length === 1 ? props.payMethods[0] : '')
const creating = ref(false)
/** 自动创建前先查是否有可恢复的 pending 支付单，避免重复建单；期间保留二维码占位 */
const checking = ref(props.autoStart)
const payload = ref(null)
const qrDataUrl = ref('')
const errorText = ref('')
const paid = ref(false)
const polling = ref(false)
const now = ref(Date.now())
/** 服务端下发的手续费口径（分）。首屏用订单接口的报价，建单后再用支付单校准 */
const feeInfo = ref({
  rate: Number(props.feeRate) || 0,
  feeFen: Number(props.feeFen) || 0,
  totalFen: Number(props.totalFen) || 0,
})

let timer = null
let clock = null

const ua = typeof navigator === 'undefined' ? '' : String(navigator.userAgent || '')
const isWechat = /MicroMessenger/i.test(ua)
const isMobile = /Mobile|Android|iPhone|iPad|iPod/i.test(ua)

/**
 * 实付金额：拿到服务端的 total 就用它，**还没拿到（首屏）或手续费为 0（例如 ¥0.01 单，
 * 9% 进位后为 0）时回落成订单金额**。不回落的话首屏会闪一下「¥0.00」，
 * 而 ¥0.01 这种单甚至永远不会显示正确金额。
 */
const resolvedTotalFen = computed(() => {
  if (feeInfo.value.totalFen > 0) return feeInfo.value.totalFen
  const fromYuan = Math.round(Number(props.amountYuan) * 100)
  if (Number.isFinite(fromYuan) && fromYuan > 0) return fromYuan
  return Number(props.amountFen) || 0
})
const totalText = computed(() =>
  formatUtils.formatPrice(resolvedTotalFen.value / 100, { prefix: '', decimals: 2 })
)
/** 0.01 元订单手续费四舍五入为 0，但费率行仍要说明，不能按金额隐藏 */
const hasFee = computed(() => (Number(feeInfo.value.rate) || 0) > 0)
const feeRateText = computed(() => feePercent(feeInfo.value.rate))
/** 支付单的有效期来自服务端 create/status 返回的 expires_at；30 分钟前不得由前端臆造 */
const expiresAtMs = computed(() => {
  const raw = payload.value && payload.value.expires_at
  if (!raw) return 0
  const value = typeof raw === 'number' ? raw : new Date(raw).getTime()
  return Number.isFinite(value) ? value : 0
})
const hasExpiry = computed(() => expiresAtMs.value > 0)
const paymentExpired = computed(
  () =>
    Boolean(payload.value && payload.value.status === 'closed') ||
    (hasExpiry.value && now.value >= expiresAtMs.value)
)
const expiryText = computed(() => {
  const left = Math.max(0, expiresAtMs.value - now.value)
  const minutes = Math.floor(left / 60000)
  const seconds = Math.floor((left % 60000) / 1000)
  return `${minutes}:${String(seconds).padStart(2, '0')}`
})
const expiresAtText = computed(() => {
  if (!hasExpiry.value) return ''
  const date = new Date(expiresAtMs.value)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
})
const methods = computed(() =>
  (props.payMethods || []).map((value) => ({
    value,
    label: (PAY_TYPE_LABELS[value] || { label: value }).label,
  }))
)
const payTypeText = computed(() => {
  const current = methods.value.find((item) => item.value === payType.value)
  return current ? current.label : '支付宝'
})
/** 付款前的提示文案：自动支付台不再引导用户再点一次，失败时只给恢复出口 */
const prepayHint = computed(() => {
  if (!payType.value) return '请选择支付方式'
  if (errorText.value) return '二维码生成失败，请点击下方重试。'
  if (!props.autoStart) return '选择支付方式后生成支付单（30 分钟内有效）。'
  return '正在准备支付二维码…'
})

const stopPolling = () => {
  polling.value = false
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

/** 把接口下发的含费金额收进本地（三个字段都要有值才算数） */
const applyFee = (payment) => {
  if (!payment) return
  const feeFen = Number(payment.fee_fen ?? NaN)
  const totalFen = Number(payment.total_fen ?? NaN)
  if (!Number.isFinite(feeFen) || !Number.isFinite(totalFen)) return
  feeInfo.value = { rate: Number(payment.fee_rate) || 0, feeFen, totalFen }
}

const refreshStatus = async () => {
  try {
    const res = await paymentApi.getPaymentStatus({ order_no: props.orderNo })
    const payment = res && res.data ? res.data.payment : null
    applyFee(payment)
    const status = payment ? payment.status : ''
    if (payload.value && payment) {
      payload.value = {
        ...payload.value,
        ...(payment.expires_at ? { expires_at: payment.expires_at } : {}),
        ...(payment.status ? { status: payment.status } : {}),
      }
    }
    if (status === 'paid' || status === 'refunded') {
      paid.value = true
      stopPolling()
      if (status === 'paid') emit('paid')
      return
    }
    // 再次进入（或首次进入时已经点过支付）：直接把上次那张二维码恢复出来
    // 但只在「这张单的支付方式当前可用」时恢复 —— 否则会把已停用通道（例如网关关闭维护的
    // 微信支付）的收银台二维码画给用户，扫码后看到的是「支付方式暂时关闭维护」。
    if (!payload.value && status === 'pending' && (payment.pay_url || payment.qrcode)) {
      const allowed = methods.value.map((item) => item.value)
      const usable = payment.pay_type ? allowed.includes(payment.pay_type) : true
      if (usable) {
        if (payment.pay_type) payType.value = payment.pay_type
        await applyPayload(payment)
      }
    }
    if (status === 'closed') stopPolling()
  } catch (error) {
    // 401 = 会话过期：停表，别把用户刷成一片红字
    if (error && error.status === 401) stopPolling()
  }
}

const startPolling = () => {
  if (polling.value) return
  polling.value = true
  timer = setInterval(() => {
    // 后台标签页里的 setInterval 会被浏览器降频/暂停，回到前台立刻补一次由下面的监听负责
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
    refreshStatus()
  }, POLL_INTERVAL_MS)
}

const handleVisibility = () => {
  if (typeof document === 'undefined' || !polling.value) return
  if (document.visibilityState === 'visible') refreshStatus()
}

const applyPayload = async (data) => {
  payload.value = data
  applyFee(data)
  if (data.pay_type) payType.value = data.pay_type
  const url = data.qrcode || data.pay_url || ''
  if (url) {
    try {
      // 生成动作必须在浏览器侧（setup 顶层同步调用会在 SSR 阶段炸）
      // 白底烘进 PNG：二维码的对比度是功能需求，不能交给主题色（暗色主题下深底深码扫不出来）
      qrDataUrl.value = await QRCode.toDataURL(url, {
        width: 220,
        margin: 2,
        color: { dark: '#000000', light: '#ffffff' },
      })
    } catch {
      qrDataUrl.value = ''
    }
  }
  if (paymentExpired.value) stopPolling()
  else startPolling()
}

/**
 * 切换支付方式。
 *
 * 以前这里只改本地状态导致「点微信支付还显示支付宝二维码」——
 * 现在服务端的 `create_payment_order` 只在 **支付方式相同** 时复用旧单，
 * 所以换方式必须重新建单：本地先清掉旧的二维码，用户点「立即支付」时自然走新单。
 */
const choosePayType = (value) => {
  if (creating.value || checking.value || payType.value === value) return
  payType.value = value
  payload.value = null
  qrDataUrl.value = ''
  errorText.value = ''
  stopPolling()
  // 自动支付台下切换通道后也必须直接换成对应二维码，不能退回「选择后生成」的旧空态。
  if (props.autoStart) handlePay()
}

const handlePay = async () => {
  if (creating.value) return
  if (!payType.value) {
    errorText.value = '请选择支付方式'
    return
  }
  creating.value = true
  errorText.value = ''
  try {
    const res = await paymentApi.createPayment({ order_no: props.orderNo, pay_type: payType.value })
    const data = res && res.data ? res.data : null
    if (!data) throw new Error('支付单创建失败')

    if (isMobile && data.pay_url) {
      // 手机上直接跳收银台，不展示二维码（扫自己的屏幕没有意义）
      window.location.href = data.pay_url
      return
    }
    await applyPayload(data)
  } catch (error) {
    errorText.value = (error && error.message) || '支付单创建失败，请稍后重试'
  } finally {
    creating.value = false
  }
}

const openPayUrl = () => {
  if (!payload.value || !payload.value.pay_url) return
  // 同窗口跳转：支付完成后网关会 302 回 /payApi/return → 订单页
  window.location.href = payload.value.pay_url
}

const openUrlScheme = () => {
  if (!payload.value || !payload.value.urlscheme) return
  window.location.href = payload.value.urlscheme
}

/**
 * 支付台首次挂载时：先查已有支付单（可能上一页已经付过/已经生成过二维码），
 * 没有可恢复的二维码才自动建单。这样自动展示二维码不会与 refreshStatus 抢跑，
 * 也不会对已付款订单再发一次建单请求。
 */
const bootstrap = async () => {
  if (props.autoStart) checking.value = true
  try {
    await refreshStatus()
  } finally {
    checking.value = false
  }
  if (!props.autoStart || paid.value || payload.value || creating.value) return
  if (!payType.value) return
  await handlePay()
}

watch(
  () => props.orderNo,
  () => {
    stopPolling()
    payload.value = null
    qrDataUrl.value = ''
    paid.value = false
    errorText.value = ''
    checking.value = props.autoStart
    if (props.autoStart) bootstrap()
  }
)

watch(paymentExpired, (expired) => {
  if (expired) stopPolling()
})

onMounted(() => {
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', handleVisibility)
  clock = setInterval(() => {
    now.value = Date.now()
  }, 1000)
  // 进来先查一次：可能用户已经在上一页付过款
  bootstrap()
})

onBeforeUnmount(() => {
  stopPolling()
  if (clock) {
    clearInterval(clock)
    clock = null
  }
  if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', handleVisibility)
})
</script>

<template>
  <section
    class="pay-panel ui-card"
    :aria-busy="autoStart && (checking || creating)"
  >
    <header class="pay-panel-head">
      <h3 class="pay-panel-title">{{ paid ? '支付金额' : '待支付金额' }}</h3>
      <span class="pay-panel-amount">¥{{ totalText }}</span>
    </header>

    <p v-if="paid" class="pay-panel-done">
      <AppIcon name="check-circle" :size="18" />
      已收到付款，等待交付后即可确认完成。
    </p>

    <template v-else>
      <div v-if="methods.length > 1" class="pay-panel-methods">
        <p class="pay-panel-methods-title">选择支付方式（单选）</p>
        <p v-if="!payType" class="pay-panel-method-hint" role="status">请选择支付方式</p>
        <div class="pay-panel-method-list" role="radiogroup" aria-label="选择支付方式（单选）">
          <button
            v-for="item in methods"
            :key="item.value"
            type="button"
            class="pay-panel-method"
            :class="{ 'pay-panel-method--active': payType === item.value }"
            :disabled="creating || checking"
            role="radio"
            :aria-checked="payType === item.value"
            @click="choosePayType(item.value)"
          >
            {{ item.label }}
          </button>
        </div>
      </div>
      <p v-else-if="methods.length === 1" class="pay-panel-method-single">
        当前仅支持{{ methods[0].label }}，已自动选择
      </p>

      <div
        v-if="autoStart && !payload && (checking || creating) && !errorText"
        class="pay-panel-body pay-panel-body--loading"
        role="status"
        aria-live="polite"
      >
        <div class="pay-panel-qr-placeholder" aria-hidden="true">
          <span class="u-spinner" aria-hidden="true"></span>
        </div>
        <p class="pay-panel-tip">正在生成支付二维码，请稍候…</p>
      </div>

      <div v-else-if="!payload" class="pay-panel-body">
        <p v-if="payType" class="pay-panel-tip">{{ prepayHint }}</p>
        <p v-if="isWechat" class="pay-panel-warn">
          微信里无法直接打开支付宝收银台，请复制链接到浏览器打开。
        </p>
        <button type="button" class="u-btn-primary pay-panel-pay" :disabled="creating || !payType" @click="handlePay">
          {{ creating ? '正在创建支付单…' : autoStart ? '重新生成二维码' : '立即支付' }}
        </button>
        <p v-if="errorText" class="pay-panel-error" role="alert">{{ errorText }}</p>
      </div>

      <div v-else class="pay-panel-body pay-panel-body--qr">
        <p
          v-if="hasExpiry"
          class="pay-panel-expiry"
          :class="{ 'pay-panel-expiry--over': paymentExpired }"
          role="timer"
          aria-live="off"
        >
          <AppIcon name="clock" :size="14" aria-hidden="true" />
          <template v-if="paymentExpired">支付单已过期</template>
          <template v-else>支付二维码剩余 <strong>{{ expiryText }}</strong></template>
          <span class="pay-panel-expiry__at">有效至 {{ expiresAtText }}</span>
        </p>
        <div v-if="paymentExpired" class="pay-panel-expired" role="status">
          <p>二维码已过期，请重新生成后继续支付。</p>
          <button type="button" class="u-btn-primary" :disabled="creating" @click="handlePay">
            {{ creating ? '正在创建支付单…' : '重新生成二维码' }}
          </button>
        </div>
        <template v-else>
          <p v-if="qrDataUrl" class="pay-panel-scan-tip">请使用{{ payTypeText }}扫码完成支付</p>
          <div v-if="qrDataUrl" class="pay-panel-qr">
            <img :src="qrDataUrl" alt="支付二维码" width="220" height="220" />
          </div>
          <div class="pay-panel-actions">
            <button v-if="payload.pay_url" type="button" class="u-btn-primary" @click="openPayUrl">
              打开收银台
            </button>
            <button v-if="payload.urlscheme" type="button" class="u-btn-secondary" @click="openUrlScheme">
              打开 App 支付
            </button>
          </div>
          <p v-if="qrDataUrl" class="pay-panel-wait" role="status">
            <span class="u-spinner u-spinner--sm" aria-hidden="true"></span>
            正在等待支付结果，付款成功后本页会自动更新
          </p>
        </template>
        <p v-if="hasFee" class="pay-panel-fee-note">
          已含支付通道手续费（{{ feeRateText }}%），金额与收银台一致
        </p>
      </div>
    </template>
  </section>
</template>

<style scoped>
.pay-panel {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 2);
  padding: calc(var(--space-unit) * 3);
}

.pay-panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: calc(var(--space-unit) * 2);
}

.pay-panel-title {
  margin: 0;
  font-size: var(--fs-h3);
  color: var(--text-primary);
}

.pay-panel-amount {
  font-size: var(--fs-price);
  color: var(--accent);
  font-weight: 600;
}

.pay-panel-body {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 2);
}

.pay-panel-body--qr {
  align-items: center;
  text-align: center;
  padding: calc(var(--space-unit) * 2) 0;
  border: 0;
  background: transparent;
}

.pay-panel-body--loading {
  align-items: center;
  justify-content: center;
  min-height: 262px;
  text-align: center;
}

.pay-panel-qr-placeholder {
  display: grid;
  place-items: center;
  width: 220px;
  height: 220px;
  border: 1px dashed var(--border);
  border-radius: var(--radius-input);
  background: var(--bg-soft);
}

.pay-panel-tip,
.pay-panel-warn,
.pay-panel-error {
  margin: 0;
  font-size: var(--fs-sm);
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  gap: calc(var(--space-unit) * 0.5);
}

.pay-panel-error {
  color: var(--danger);
}

.pay-panel-warn {
  color: var(--warning);
}

.pay-panel-methods {
  display: flex;
  flex-wrap: wrap;
  gap: calc(var(--space-unit) * 1.5);
}

.pay-panel-method-list {
  display: flex;
  flex-wrap: wrap;
  gap: calc(var(--space-unit) * 1.5);
}

.pay-panel-methods-title {
  flex: 1 0 100%;
  margin: 0;
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--text-primary);
}

.pay-panel-method-hint {
  flex: 1 0 100%;
  margin: 0;
  font-size: var(--fs-label);
  color: var(--text-muted);
}

.pay-panel-method-single {
  margin: 0;
  padding: calc(var(--space-unit) * 1) calc(var(--space-unit) * 1.5);
  font-size: var(--fs-sm);
  color: var(--text-secondary);
  background: var(--bg-soft);
  border: 1px solid var(--border);
  border-radius: var(--radius-input);
  align-self: flex-start;
}

.pay-panel-method {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--space-unit) * 0.75);
  padding: calc(var(--space-unit) * 1) calc(var(--space-unit) * 2);
  border: 1px solid var(--border);
  border-radius: var(--radius-input);
  background: var(--bg-elevated);
  color: var(--text-secondary);
  font-size: var(--fs-sm);
  cursor: pointer;
  transition: var(--transition-interactive);
}

.pay-panel-method::before {
  content: '';
  width: 12px;
  height: 12px;
  border: 1px solid currentColor;
  border-radius: 50%;
}

.pay-panel-method--active {
  border-color: var(--accent);
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 12%, transparent);
}

.pay-panel-method--active::before {
  background: var(--accent);
  box-shadow: inset 0 0 0 2px var(--bg-surface);
}

.pay-panel-method:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.pay-panel-pay {
  align-self: flex-start;
}

.pay-panel-qr {
  display: grid;
  place-items: center;
  margin: 0 auto;
  padding: calc(var(--space-unit) * 1.5);
  background: white;
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  box-shadow: 0 12px 32px color-mix(in srgb, var(--text-primary) 12%, transparent);
}

.pay-panel-qr img {
  display: block;
}

.pay-panel-actions {
  display: flex;
  flex-wrap: wrap;
  gap: calc(var(--space-unit) * 1.5);
  justify-content: center;
}

.pay-panel-scan-tip,
.pay-panel-wait {
  margin: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: calc(var(--space-unit) * 0.75);
  font-size: var(--fs-sm);
  color: var(--text-secondary);
  text-align: center;
}

.pay-panel-expiry {
  margin: 0;
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: calc(var(--space-unit) * 0.5);
  padding: calc(var(--space-unit) * 0.5) calc(var(--space-unit) * 1.25);
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  background: var(--bg-soft);
  color: var(--text-secondary);
  font-size: var(--fs-label);
  line-height: 1.5;
}

.pay-panel-expiry strong {
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

.pay-panel-expiry__at {
  color: var(--text-muted);
}

.pay-panel-expiry--over {
  color: var(--danger);
  border-color: color-mix(in srgb, var(--danger) 35%, transparent);
  background: var(--danger-bg);
}

.pay-panel-expired {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: calc(var(--space-unit) * 1.5);
  padding: calc(var(--space-unit) * 2) 0;
  text-align: center;
}

.pay-panel-expired p {
  margin: 0;
  color: var(--text-secondary);
  font-size: var(--fs-sm);
}

.pay-panel-wait {
  color: var(--text-muted);
}

.pay-panel-fee-note {
  margin: 0;
  max-width: 28em;
  font-size: var(--fs-sm);
  line-height: 1.6;
  color: var(--text-muted);
  text-align: center;
}

.pay-panel-done {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: calc(var(--space-unit) * 1);
  color: var(--success);
  font-size: var(--fs-body);
}

@media (max-width: 575px) {
  .pay-panel {
    padding: calc(var(--space-unit) * 2);
  }

  .pay-panel-pay,
  .pay-panel-actions > * {
    width: 100%;
  }
}
</style>
