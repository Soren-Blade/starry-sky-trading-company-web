<template>
  <div class="page-shell order-detail-page">
    <!-- 加载态与错误态也保留面包屑：否则订单不存在时用户没有回列表的路 -->
    <PageBreadcrumb :items="breadcrumbItems" />

    <div v-if="loading" class="u-loading-block" role="status">
      <span class="u-spinner u-spinner--lg" aria-hidden="true"></span>
      <span>{{ TRADE.orderLoading }}</span>
    </div>

    <!-- 订单不存在 / 拉取失败：按设计系统的败态模板呈现，而不是一句「失败」 -->
    <div v-else-if="error" class="ec-redeem-result ec-redeem-result--notfound order-result">
      <span class="ec-redeem-result__icon" aria-hidden="true">
        <AppIcon name="alert-triangle" />
      </span>
      <p class="ec-redeem-result__title">{{ error }}</p>
      <p class="ec-redeem-result__desc">
        {{ TRADE.orderMissingHint }}
      </p>
      <div class="ec-redeem-result__actions">
        <router-link to="/user/orders" class="ec-btn ec-btn--primary">
          {{ TRADE.orderBackToList }}
        </router-link>
        <router-link to="/hot" class="ec-btn ec-btn--outline">{{ TRADE.orderGoShopping }}</router-link>
      </div>
    </div>

    <template v-else-if="order">
      <!-- 下单成功后跳过来：用设计系统 Result 的 success 模板给一次明确回执 -->
      <div v-if="showCreated" class="ec-redeem-result ec-redeem-result--success order-result">
        <span class="ec-redeem-result__icon" aria-hidden="true">
          <AppIcon name="check-circle" />
        </span>
        <p class="ec-redeem-result__title">{{ TRADE.checkoutSuccess }}</p>
        <p class="ec-redeem-result__desc">
          {{ translate('trade.orderCreatedHint', TRADE.orderCreatedHint, { orderNo: order.order_no }) }}
        </p>
        <div class="ec-redeem-result__actions">
          <button
            v-if="order.status === 'pending' && payEnabled"
            type="button"
            class="ec-btn ec-btn--primary"
            @click="scrollToPayment"
          >
            {{ TRADE.orderPay }}
          </button>
          <router-link to="/user/orders" class="ec-btn ec-btn--outline">
            {{ TRADE.orderViewAll }}
          </router-link>
        </div>
      </div>

      <header class="page-shell-head page-shell-head--row">
        <div>
          <p class="page-shell-eyebrow">{{ PAGES.orderDetail.eyebrow }}</p>
          <h1 class="page-shell-title order-title">
            <span class="order-title-label">{{ TRADE.orderNo }}</span>
            <span class="order-title-value">{{ order.order_no }}</span>
          </h1>
          <p class="page-shell-desc">
            {{ TRADE.orderCreatedAt }} {{ toDate(order.created_at) }}
          </p>
        </div>

        <div class="order-head-side">
          <span class="u-tag" :class="statusTagClass(order.status)">
            {{ order.status_text || orderStatusLabel(order.status) }}
          </span>
          <!-- 待付款的主操作放在标题旁：支付区在页面下半部分，不能只靠用户往下滚 -->
          <button
            v-if="order.status === 'pending' && payEnabled"
            type="button"
            class="u-btn-primary order-head-pay"
            @click="scrollToPayment"
          >
            {{ TRADE.orderPayNow }}
          </button>
          <button type="button" class="link-btn" @click="copyOrderNo">
            {{ TRADE.orderCopyNo }}
          </button>
        </div>
      </header>

      <p class="page-note order-notice">{{ paymentNotice }}</p>

      <!-- 商品明细 -->
      <section class="page-panel">
        <h2 class="page-panel-head">{{ TRADE.orderItems }}</h2>

        <ul class="detail-items">
          <li v-for="(item, index) in order.items" :key="index" class="detail-item">
            <router-link
              v-if="item.product_id"
              :to="`/product/${item.product_id}`"
              class="detail-thumb"
              :aria-label="translate('trade.orderViewItem', TRADE.orderViewItem, { title: item.product_title })"
            >
              <SmartImage
                v-if="item.product_image"
                :src="item.product_image"
                :alt="item.product_title"
                fallback-icon="shopping-bag"
                fallback-class="detail-thumb-placeholder"
              />
              <span v-else class="detail-thumb-placeholder" aria-hidden="true">
                <AppIcon name="shopping-bag" />
              </span>
            </router-link>
            <span v-else class="detail-thumb">
              <span class="detail-thumb-placeholder" aria-hidden="true">
                <AppIcon name="shopping-bag" />
              </span>
            </span>

            <div class="detail-main">
              <component
                :is="item.product_id ? 'router-link' : 'span'"
                :to="item.product_id ? `/product/${item.product_id}` : undefined"
                class="detail-title"
              >
                {{ item.product_title }}
              </component>
              <p class="detail-unit">
                {{ formatPrice(item.unit_price) }} × {{ item.quantity }}
              </p>
            </div>

            <p class="detail-subtotal">{{ formatPrice(item.subtotal) }}</p>
          </li>
        </ul>

        <dl class="detail-totals">
          <div class="detail-total-row">
            <dt>{{ TRADE.orderItemCount }}</dt>
            <dd>{{ order.item_count }}</dd>
          </div>

          <!-- 有优惠时展开：原价 / 优惠券 / 积分 / 实付，与服务端落库的六列同源 -->
          <template v-if="hasSettlement">
            <div
              v-for="row in settlement"
              :key="row.key"
              class="detail-total-row"
              :class="{ 'detail-total-row--amount': row.kind === 'total' }"
            >
              <dt>{{ row.label }}</dt>
              <dd>
                <span v-if="row.kind === 'total'" class="u-price detail-amount">
                  <span>{{ settlementTotal.prefix }}{{ settlementTotal.integer }}</span>
                  <span v-if="settlementTotal.decimals" class="u-price-decimals">.{{ settlementTotal.decimals }}</span>
                </span>
                <span v-else-if="row.kind === 'discount'">− {{ formatPrice(row.amount) }}</span>
                <span v-else>{{ formatPrice(row.amount) }}</span>
              </dd>
            </div>
          </template>

          <div v-else class="detail-total-row detail-total-row--amount">
            <dt>{{ TRADE.orderAmount }}</dt>
            <dd>
              <span class="u-price detail-amount">
                <span>{{ amount.prefix }}{{ amount.integer }}</span>
                <span v-if="amount.decimals" class="u-price-decimals">.{{ amount.decimals }}</span>
              </span>
            </dd>
          </div>
        </dl>
      </section>

      <!--
        卡密订单的退款政策：**付款前后各说一次**。
        · 未发卡（未付款/刚下单）：预告「付款后自动发卡 + 自动完成 + 不可退」；
        · 已发卡：在卡密区块里再确认一次（见下方 cards 区块）。
        只对卡密订单显示——实物订单仍走「确认收货 → 可售后」的老流程。
      -->
      <p v-if="isCardOrder && !cards.length" class="ec-alert ec-alert--warning detail-policy" role="note">
        <span class="ec-alert__body">{{ CARD_PRODUCT.noticePending }}</span>
      </p>

      <!-- 卡密：卡密类商品在订单变为「已支付」时由服务端发放，这里只展示与复制。
           默认脱敏（`abcd****wxyz`），点眼睛换成明文——脱敏是为了「截图/录屏不外泄」，
           但不能牺牲买家拿走能激活的码，所以「复制」始终复制完整卡号。 -->
      <section v-if="cards.length" class="page-panel">
        <h2 class="page-panel-head">{{ TRADE.orderCards }}</h2>

        <ul class="detail-cards">
          <li v-for="card in cards" :key="card.card_no" class="detail-card">            <div class="detail-card-main">
              <p class="detail-card-name">{{ card.product_title || card.card_name || TRADE.orderCards }}</p>
              <p class="detail-card-line">
                <code class="detail-card-no">
                  <MaskedValue :value="revealed.has(card.card_no) ? card.card_no : maskCode(card.card_no)" />
                </code>
                <button
                  type="button"
                  class="link-btn detail-card-reveal"
                  :aria-label="revealed.has(card.card_no) ? TRADE.orderCardHide : TRADE.orderCardReveal"
                  :aria-pressed="revealed.has(card.card_no)"
                  @click="toggleReveal(card.card_no)"
                >
                  <AppIcon :name="revealed.has(card.card_no) ? 'eye-off' : 'eye'" />
                </button>
              </p>
              <p v-if="card.revoked_at" class="detail-card-revoked">{{ TRADE.orderCardRevoked }}</p>
            </div>
            <button type="button" class="link-btn detail-card-copy" @click="copyCard(card.card_no)">
              {{ TRADE.orderCardCopy }}
            </button>
          </li>
        </ul>

        <p class="page-note">{{ TRADE.orderCardsHint }}</p>
        <p class="page-note detail-policy-note">{{ CARD_PRODUCT.noticeAfter }}</p>
      </section>

      <!-- 备注与联系信息：下单时填过才显示，空字段不占位 -->
      <section v-if="order.contact || order.remark" class="page-panel">
        <h2 class="page-panel-head">{{ TRADE.orderContactTitle }}</h2>
        <dl class="detail-meta">
          <div v-if="order.contact" class="detail-meta-row">
            <dt>{{ TRADE.checkoutContact }}</dt>
            <dd>{{ order.contact }}</dd>
          </div>
          <div v-if="order.remark" class="detail-meta-row">
            <dt>{{ TRADE.checkoutRemark }}</dt>
            <dd>{{ order.remark }}</dd>
          </div>
        </dl>
      </section>

      <!-- 在线支付：仅待付款且服务端已配置支付通道时出现（未配置时保留线下结算流程） -->
      <section
        v-if="order.status === 'pending' && payEnabled"
        id="order-payment"
        ref="paymentSection"
        class="page-panel"
      >
        <h2 class="page-panel-head" tabindex="-1">{{ TRADE.orderPaymentTitle }}</h2>
        <PaymentPanel
          :order-no="order.order_no"
          :amount-fen="amountFen"
          :amount-yuan="payableAmount"
          :pay-methods="payMethods"
          :fee-rate="payFeeRate"
          :fee-fen="payFeeFen"
          :total-fen="payTotalFen"
          @paid="handlePaid"
        />
      </section>

      <!-- 状态时间线：只列出已经发生过的节点，顺序必须是真实发生的先后
           （下单 → 已支付 → 已完成 → 已退款；已取消是替代分支）。 -->
      <section class="page-panel">
        <h2 class="page-panel-head">{{ TRADE.orderTimelineTitle }}</h2>
        <ol class="timeline">
          <li class="timeline-item timeline-item--done">
            <span class="timeline-dot" aria-hidden="true"></span>
            <span class="timeline-text">{{ TRADE.orderTimelineCreated }} {{ toDate(order.created_at) }}</span>
          </li>
          <li v-if="order.paid_at" class="timeline-item timeline-item--done">
            <span class="timeline-dot" aria-hidden="true"></span>
            <span class="timeline-text">{{ TRADE.orderTimelinePaid }} {{ toDate(order.paid_at) }}</span>
          </li>
          <li v-if="order.completed_at" class="timeline-item timeline-item--done">
            <span class="timeline-dot" aria-hidden="true"></span>
            <span class="timeline-text">{{ TRADE.orderTimelineCompleted }} {{ toDate(order.completed_at) }}</span>
          </li>
          <li v-if="order.cancelled_at" class="timeline-item timeline-item--cancelled">
            <span class="timeline-dot" aria-hidden="true"></span>
            <span class="timeline-text">{{ TRADE.orderTimelineCancelled }} {{ toDate(order.cancelled_at) }}</span>
          </li>
          <li v-if="order.refunded_at" class="timeline-item timeline-item--cancelled">
            <span class="timeline-dot" aria-hidden="true"></span>
            <span class="timeline-text">{{ TRADE.orderTimelineRefunded }} {{ toDate(order.refunded_at) }}</span>
          </li>
          <li v-if="pendingTodoNote" class="timeline-item timeline-item--todo">
            <span class="timeline-dot" aria-hidden="true"></span>
            <span class="timeline-text">{{ pendingTodoNote }}</span>
          </li>
        </ol>
      </section>

      <div class="page-actions order-detail-actions">
        <router-link to="/user/orders" class="u-btn-secondary">
          {{ TRADE.orderBackToList }}
        </router-link>
        <button
          v-if="canCancel(order.status)"
          type="button"
          class="u-btn-secondary"
          :disabled="busy"
          :aria-busy="busy"
          @click="handleCancel"
        >
          <!-- 取消也要有转圈与文案变化：只置灰的话，用户看到的是一颗「按下去没反应」的按钮，
               等一秒就会再点一次（重复请求被服务端挡掉，但观感是坏的）。 -->
          <span v-if="busy" class="u-spinner u-spinner--sm" aria-hidden="true"></span>
          <span>{{ busy ? TRADE.orderProcessing : TRADE.orderCancel }}</span>
        </button>
        <!-- 卡密订单不出现「确认完成」：付款那一刻服务端已自动完成
             （docs/migrations/2026-11-01-auto-complete-card-orders.sql）。
             这里再判一次 isCardOrder，是为了防历史数据（3.7.0 之前遗留的 paid 卡密单）
             与自动完成失败这两种边缘态下又冒出一个人工按钮。 -->
        <button
          v-if="canConfirmComplete(order.status, payEnabled) && !isCardOrder"
          type="button"
          class="u-btn-primary"
          :disabled="busy"
          :aria-busy="busy"
          @click="handleComplete"
        >
          <span v-if="busy" class="u-spinner u-spinner--sm" aria-hidden="true"></span>
          <span>{{ busy ? TRADE.orderProcessing : TRADE.orderComplete }}</span>
        </button>
      </div>

      <!-- 退款不开放自助：商户后台「自助退款」未开启，渠道退款必须人工处理。
           对客户只给一条明确的路（客服/售后工单），不要放一个点了会失败的按钮。 -->
      <p v-if="canRequestRefund(order.status)" class="order-detail-refund-tip">
        {{ TRADE.orderRefundBefore }}
        <router-link to="/support" class="order-detail-refund-link">{{ TRADE.orderRefundLink }}</router-link>
        {{ TRADE.orderRefundAfter }}
      </p>
    </template>
  </div>
</template>

<script setup>
/**
 * 订单详情
 *
 * 订单号来自路由参数，服务端按「订单号 + 当前用户」查询 ——
 * 别人的订单一律查不到（返回 404），因此前端不需要再做一次归属判断。
 *
 * 明细里的 `product_title` / `unit_price` 是**下单当时的快照**，
 * 商品后来改名或调价都不会改变这里显示的内容，这也是订单页能作为凭证的原因。
 */
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/api/index'
import AppIcon from '@/components/AppIcon.vue'
import MaskedValue from '@/components/MaskedValue.vue'
import PageBreadcrumb from '@/components/PageBreadcrumb.vue'
import PaymentPanel from '@/components/PaymentPanel.vue'
import SmartImage from '@/components/SmartImage.vue'
import { notify } from '@/hooks/useToast/index.js'
import { toDate } from '@/hooks/useSimpleTimeFormatter/index.js'
import { useThemeStore } from '@/stores/theme'
import { copyText } from '@/utils/clipboard.js'
import { maskCode } from '@/utils/mask.js'
import { settlementRows } from '@/utils/checkout.js'
import { formatUtils } from '@/utils/index.js'
import { PAGES, PRODUCT_GRID, TRADE, CARD_PRODUCT, NAV_MENU } from '@/constants/index.js'
import { translate } from '@/i18n/index.js'
import {
  orderStatusLabel,
  orderStatusTagClass,
  canCancel,
  canConfirmComplete,
  canRequestRefund,
} from '@/constants/order.js'

const route = useRoute()
const router = useRouter()
const themeStore = useThemeStore()

/** 面包屑：订单详情是「首页 → 我的订单」下的三级页，两段父级都可点回去 */
const breadcrumbItems = computed(() => [
  { label: NAV_MENU[0].label, to: '/home' },
  { label: TRADE.ordersBreadcrumb, to: '/user/orders' },
  { label: TRADE.orderDetail },
])

const order = ref(null)
/** 本单已发放的卡密（非卡密订单恒为空数组） */
const cards = ref([])

/**
 * 本单是否是卡密订单。
 *
 * 用**明细**判断而不是用「有没有卡密」：付款前还没有卡密，但那时正需要提前
 * 告知「付款后自动发卡、自动完成、不支持退货退款」（缺口在付款前，不是付款后）。
 * 判定取「任一明细是卡密商品」——混单里只要含卡密，退款条件也必须说清楚。
 */
const isCardOrder = computed(() =>
  Array.isArray(order.value?.items) && order.value.items.some((item) => item?.is_card_product === true)
)

const loading = ref(true)
const error = ref('')
const busy = ref(false)
const paymentNotice = ref(PRODUCT_GRID.paymentNotice)
/** 服务端是否已配置支付通道；未配置时详情页不出现支付面板，按钮回到线下结算的老流程 */
const payEnabled = ref(false)
/** 支持的支付方式，由服务端下发（未配置时为空数组） */
const payMethods = ref([])
/** 服务端在订单接口里给出的手续费报价：建支付单之前也要让用户看到含费金额 */
const payFeeRate = ref(0)
const payFeeFen = ref(0)
const payTotalFen = ref(0)
/** 在线支付区：下单成功回执里的「去支付」直接落到这里 */
const paymentSection = ref(null)

/** 把视线送到支付面板：结果页的「去支付」与 pay=1 的入口共用 */
const scrollToPayment = () => {
  nextTick(() => {
    const section = paymentSection.value
    if (!section) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    // 顶部导航是 sticky 的：直接用 scrollIntoView(block:'start') 会把「在线支付」标题压在导航下面。
    // 预留 88px（导航 64 + 一点呼吸），再落位。
    const top = section.getBoundingClientRect().top + window.scrollY - 88
    window.scrollTo?.({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' })
    section.querySelector('h2')?.focus?.({ preventScroll: true })
  })
}

/**
 * 是否展示「下单成功」结果块。
 *
 * 用入口 query 的 created=1 判断，但**只认一次**：挂载后立刻把 query 抹掉，
 * 刷新页面不会再弹一遍成功回执（结果块本身由这个 ref 控制，抹 query 不会让它消失）。
 */
const showCreated = ref(route.query.created === '1')

const currency = computed(() => ({
  prefix: themeStore.pricePrefix,
  decimals: themeStore.priceDecimals,
}))
const formatPrice = (value) => formatUtils.formatPrice(value, currency.value)
const amount = computed(() => formatUtils.splitPrice(order.value?.total_amount, currency.value))

/**
 * 金额明细（1.5.0 / M2 落库的六列）。
 *
 * 有优惠才展开：没有优惠时「商品原价 89 / 实付 89」只是把同一个数字写两遍，
 * 保持原来那一行「订单金额」更干净。
 */
const settlement = computed(() => settlementRows(order.value, { totalLabel: TRADE.orderTotalLabel }))
const hasSettlement = computed(() => settlement.value.length > 2)
const settlementTotal = computed(() =>
  formatUtils.splitPrice(order.value?.payable_amount ?? order.value?.total_amount, currency.value)
)

const statusTagClass = (value) => orderStatusTagClass(value)

/** 支付金额（整数分）与展示金额：两者都取实付口径 payable_amount ?? total_amount */
const payableAmount = computed(() => {
  const value = order.value?.payable_amount ?? order.value?.total_amount
  return value === null || value === undefined ? null : Number(value)
})
const amountFen = computed(() =>
  payableAmount.value === null ? 0 : Math.round(payableAmount.value * 100)
)

/**
 * 时间线最后一条待办文案。
 *
 * 未配置支付通道时保持原来的线下结算话术；配置后「待付款」与「已付款待交付」是
 * 两个不同动作，分别说清下一步该做什么。
 */
const pendingTodoNote = computed(() => {
  const status = order.value?.status
  if (status === 'pending') {
    return payEnabled.value ? TRADE.orderPendingUnpaid : TRADE.orderPendingOffline
  }
  if (status === 'paid') return TRADE.orderPendingPaid
  return ''
})

const orderNo = computed(() => String(route.params.orderNo || '').trim())

const load = async () => {
  loading.value = true
  error.value = ''
  try {
    const result = await api.getOrder(orderNo.value)
    if (!result?.success || !result.data?.order) {
      error.value = result?.message || TRADE.orderNotFound
      order.value = null
      return
    }
    order.value = result.data.order
    // 卡密类订单随详情一起下发；非卡密订单是空数组（服务端保证），据此整块不渲染
    cards.value = Array.isArray(result.data.cards) ? result.data.cards : []
    if (result.data.payment_notice) paymentNotice.value = result.data.payment_notice
    payEnabled.value = result.data?.pay_enabled === true
    payMethods.value = Array.isArray(result.data?.pay_methods) ? result.data.pay_methods : []
    payFeeRate.value = Number(result.data?.pay_fee_rate) || 0
    payFeeFen.value = Number(result.data?.pay_fee_fen) || 0
    payTotalFen.value = Number(result.data?.pay_total_fen) || 0
  } catch (err) {
    error.value = err?.status === 404 ? TRADE.orderNotFound : err?.message || TRADE.orderNotFound
    order.value = null
  } finally {
    loading.value = false
  }
}

/** 支付面板轮询到已付款：重新拉订单，让徽标/时间线/按钮一起进入新状态 */
const handlePaid = async () => {
  notify.success(TRADE.orderPaySuccess)
  await load()
}

const copyOrderNo = async () => {
  const result = await copyText(orderNo.value)
  if (result.ok) notify.success(TRADE.orderCopied)
  else notify.error(result.message)
}

/** 复制卡密：卡密是一长串码，手抄容易错位，必须给一键复制 */
const copyCard = async (cardNo) => {
  const result = await copyText(String(cardNo || ''))
  if (result.ok) notify.success(TRADE.orderCardCopied)
  else notify.error(result.message)
}

/**
 * 卡密默认脱敏、点眼睛看明文。
 *
 * 存的是「已展开的卡号集合」而不是每张卡一个布尔值：卡密数量来自订单，
 * 用 Set 既能按卡号精确开关，又不用在数据里塞展示状态（刷新即回到脱敏）。
 */
const revealed = ref(new Set())

const toggleReveal = (cardNo) => {
  const next = new Set(revealed.value)
  if (next.has(cardNo)) next.delete(cardNo)
  else next.add(cardNo)
  revealed.value = next
}

const handleCancel = async () => {
  if (busy.value) return
  if (typeof window !== 'undefined' && !window.confirm(TRADE.orderCancelConfirm)) return

  busy.value = true
  try {
    const result = await api.cancelOrder(orderNo.value)
    if (result?.success) {
      notify.success(result.message || TRADE.orderCancelled)
      if (result.data?.order) order.value = result.data.order
      else await load()
    } else {
      notify.error(result?.message || TRADE.orderCancelFailed)
    }
  } catch (err) {
    notify.error(err?.message || TRADE.orderCancelFailed)
    await load()
  } finally {
    busy.value = false
  }
}

const handleComplete = async () => {
  if (busy.value) return
  if (typeof window !== 'undefined' && !window.confirm(TRADE.orderCompleteConfirm)) return

  busy.value = true
  try {
    const result = await api.completeOrder(orderNo.value)
    if (result?.success) {
      notify.success(result.message || TRADE.orderCompleted)
      if (result.data?.order) order.value = result.data.order
      else await load()
    } else {
      notify.error(result?.message || TRADE.orderActionFailed)
    }
  } catch (err) {
    notify.error(err?.message || TRADE.orderActionFailed)
    await load()
  } finally {
    busy.value = false
  }
}

onMounted(async () => {
  // 成功回执只消费一次：把 created 从地址栏去掉，刷新不会重复弹出
  if (showCreated.value) {
    router.replace({ path: route.path, query: { ...route.query, created: undefined } })
  }
  await load()
  // 商品详情建单后带 pay=1 进来：通道可用时直接把支付面板送到眼前，消费一次即抹掉
  if (route.query.pay === '1') {
    if (payEnabled.value && order.value?.status === 'pending') scrollToPayment()
    router.replace({ path: route.path, query: { ...route.query, pay: undefined } })
  }
})

// 订单列表里点开另一笔订单时组件被复用，必须重新拉取
watch(orderNo, (value) => {
  if (value) load()
})
</script>

<style scoped>
/*
 * 订单详情：标题带 + 三个面板（明细 / 联系备注 / 状态时间线）+ 动作行。
 */

.order-title {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: calc(var(--space-unit) * 1.5);
}

.order-title-label {
  font-size: var(--fs-sm);
  font-weight: var(--fw-label);
  color: var(--text-muted);
}

.order-title-value {
  font-family: var(--font-mono);
  font-size: var(--fs-h2);
  letter-spacing: normal;
  text-transform: none;
}

.order-head-side {
  display: flex;
  align-items: center;
  gap: calc(var(--space-unit) * 2);
  flex-shrink: 0;
}

.order-head-pay {
  padding: 7px 14px;
  font-size: 12px;
  line-height: 1.2;
}

.link-btn {
  padding: 0;
  font-size: var(--fs-sm);
  font-family: inherit;
  color: var(--accent);
  background: none;
  border: none;
  cursor: pointer;
  transition: color var(--transition-interactive);
}

.link-btn:hover {
  color: var(--accent-strong);
  text-decoration: underline;
}

.order-notice {
  margin-bottom: calc(var(--space-unit) * 2.5);
}

.detail-items {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.detail-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: calc(var(--space-unit) * 2);
}

.detail-thumb {
  display: grid;
  place-items: center;
  width: calc(var(--space-unit) * 8);
  height: calc(var(--space-unit) * 8);
  overflow: hidden;
  background: var(--bg-surface-2);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-media);
}

.detail-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail-thumb-placeholder {
  font-size: var(--fs-body);
}

.detail-main {
  min-width: 0;
}

.detail-title {
  display: block;
  font-size: var(--fs-sm);
  font-weight: var(--fw-heading);
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color var(--transition-interactive);
}

a.detail-title:hover {
  color: var(--accent);
}

.detail-unit {
  margin: calc(var(--space-unit) * 0.25) 0 0;
  font-family: var(--font-mono);
  font-size: var(--fs-label);
  color: var(--text-muted);
}

.detail-subtotal {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--fs-sm);
  font-weight: var(--fw-heading);
  color: var(--text-primary);
}

/* 卡密商品的退款政策条：与面板同宽，上下留一点呼吸；颜色由 .ec-alert--warning 决定 */
.detail-policy {
  margin: 0;
}

/* 已发卡后的确认文案：跟在上一条说明后面，字号更小、颜色更弱 */
.detail-policy-note {
  margin-top: calc(var(--space-unit) * 0.5);
}

/* 卡密：一张卡一行，号码用等宽字体（避免 0/O、1/l 混淆），复制按钮靠右 */
.detail-cards {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 1.25);
  margin: 0 0 calc(var(--space-unit) * 1.5);
  padding: 0;
  list-style: none;
}

.detail-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: calc(var(--space-unit) * 2);
  padding: calc(var(--space-unit) * 1.25) calc(var(--space-unit) * 1.5);
  background: var(--bg-surface-2);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-input);
}

.detail-card-main {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 0.5);
  min-width: 0;
}

.detail-card-name {
  margin: 0;
  font-size: var(--fs-label);
  color: var(--text-muted);
}

/* 卡号与「显示/隐藏」眼睛同一行：眼睛贴着码，避免用户看不出它能点 */
.detail-card-line {
  display: flex;
  align-items: center;
  gap: calc(var(--space-unit) * 1);
  margin: 0;
}

.detail-card-no {
  font-family: var(--font-mono);
  font-size: var(--fs-sm);
  color: var(--text-primary);
  word-break: break-all;
}

.detail-card-reveal {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  font-size: var(--fs-sm);
}

/* 已撤销（订单退款）：卡号仍可见（凭证），但要明确它已不能用 */
.detail-card-revoked {
  margin: 0;
  font-size: var(--fs-label);
  color: var(--danger);
}

.detail-card-copy {
  flex-shrink: 0;
}

.detail-totals {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 1.25);
  margin: calc(var(--space-unit) * 2.5) 0 0;
  padding-top: calc(var(--space-unit) * 2);
  border-top: var(--stroke-width) solid var(--divider);
}

.detail-total-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: calc(var(--space-unit) * 2);
  font-size: var(--fs-sm);
  color: var(--text-secondary);
}

.detail-total-row dd {
  margin: 0;
  font-family: var(--font-mono);
  color: var(--text-primary);
}

.detail-amount {
  font-size: var(--fs-price);
  font-weight: var(--fw-price);
}

.detail-meta {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 1.5);
  margin: 0;
}

.detail-meta-row {
  display: grid;
  grid-template-columns: calc(var(--space-unit) * 11) minmax(0, 1fr);
  gap: calc(var(--space-unit) * 1.5);
  font-size: var(--fs-sm);
}

.detail-meta-row dt {
  color: var(--text-muted);
}

.detail-meta-row dd {
  margin: 0;
  color: var(--text-primary);
  overflow-wrap: anywhere;
}

/* 时间线：一条竖向发丝线 + 节点圆点，只列出已发生的节点 */
.timeline {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 1.5);
  margin: 0;
  padding: 0 0 0 calc(var(--space-unit) * 2.5);
  list-style: none;
}

.timeline::before {
  content: '';
  position: absolute;
  top: calc(var(--space-unit) * 0.75);
  bottom: calc(var(--space-unit) * 0.75);
  left: calc(var(--space-unit) * 0.25);
  width: var(--stroke-width);
  background: var(--divider);
}

.timeline-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: calc(var(--space-unit));
  font-size: var(--fs-sm);
  color: var(--text-secondary);
}

.timeline-dot {
  position: absolute;
  left: calc(var(--space-unit) * -2.5);
  width: calc(var(--space-unit));
  height: calc(var(--space-unit));
  background: var(--text-muted);
  border-radius: var(--radius-pill);
}

.timeline-item--done .timeline-dot {
  background: var(--success);
}

.timeline-item--cancelled .timeline-dot {
  background: var(--danger);
}

.timeline-item--todo {
  color: var(--text-muted);
}

.order-detail-actions {
  margin-top: var(--section-gap);
}

/* 退款引导：只解释「怎么退」，不渲染会失败的自助按钮 */
.order-detail-refund-tip {
  margin: calc(var(--space-unit) * 2) 0 0;
  font-size: var(--fs-sm);
  color: var(--text-secondary);
}

.order-detail-refund-link {
  color: var(--accent);
  text-decoration: underline;
}

/* 结果块（下单成功 / 订单不存在）：模板样式来自 .ec-redeem-result，这里只补页面间距 */
.order-result {
  margin-block: var(--ec-space-6);
}

/* ── 响应式：断点统一 1199 / 991 / 767 / 575 ────────────────── */
@media (max-width: 767px) {
  .order-title-value {
    font-size: calc(var(--fs-h3));
  }

  .order-detail-actions {
    margin-top: calc(var(--section-gap) * var(--mobile-section-scale));
  }
}

@media (max-width: 575px) {
  .detail-meta-row {
    grid-template-columns: minmax(0, 1fr);
    gap: calc(var(--space-unit) * 0.25);
  }
}
</style>
