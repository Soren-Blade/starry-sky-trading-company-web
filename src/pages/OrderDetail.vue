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
      <!-- 成功回执压成一条，不再用一整块 Result 把订单正文推下去 -->
      <div v-if="showCreated" class="od-flash" role="status">
        <span class="od-flash__mark" aria-hidden="true">
          <AppIcon name="check-circle" />
        </span>
        <div class="od-flash__copy">
          <strong>{{ TRADE.checkoutSuccess }}</strong>
          <span>{{ translate('trade.orderCreatedHint', TRADE.orderCreatedHint, { orderNo: order.order_no }) }}</span>
        </div>
        <div class="od-flash__actions">
          <button
            v-if="order.status === 'pending' && payEnabled"
            type="button"
            class="od-textlink"
            :aria-expanded="payOpen"
            aria-controls="order-payment"
            @click="openPayment"
          >
            {{ TRADE.orderPay }}
          </button>
          <router-link to="/user/orders" class="od-textlink">{{ TRADE.orderViewAll }}</router-link>
        </div>
      </div>

      <!-- 档案头：订单号是主标识，金额是唯一的视觉挥霍点 -->
      <section class="od-hero">
        <div class="od-hero__top">
          <p class="od-kicker">ORDER DOSSIER</p>
          <p class="od-hero__date">{{ TRADE.orderCreatedAt }} {{ toDate(order.created_at) }}</p>
        </div>

        <div class="od-hero__body">
          <div class="od-hero__identity">
            <h1 class="od-hero__title">{{ PAGES.orderDetail.eyebrow }}</h1>
            <p class="od-hero__no">
              <span class="od-hero__no-label">{{ TRADE.orderNo }}</span>
              <span class="od-hero__no-value">{{ order.order_no }}</span>
              <button type="button" class="od-copy" @click="copyOrderNo">{{ TRADE.orderCopyNo }}</button>
            </p>
            <p class="od-hero__items">
              {{ order.item_count }} {{ TRADE.orderItemCount }}
              <span class="od-dot" aria-hidden="true"></span>
              {{ isCardOrder ? '虚拟商品' : '实物商品' }}
            </p>
          </div>

          <div class="od-hero__amount">
            <p class="od-kicker">{{ heroAmountLabel }}</p>
            <p class="od-price">
              <span class="od-price__currency">{{ heroTotal.prefix }}</span>
              <span class="od-price__integer">{{ heroTotal.integer }}</span>
              <span v-if="heroTotal.decimals" class="od-price__decimals">.{{ heroTotal.decimals }}</span>
            </p>
            <p class="od-hero__paynote">
              {{ payNote }}
            </p>
            <p v-if="payFeeFen > 0" class="od-hero__fee">
              含支付手续费 {{ formatPrice(payFeeFen / 100) }}（{{ Math.round(payFeeRate * 100) }}%）
            </p>
            <button
              v-if="order.status === 'pending' && payEnabled"
              type="button"
              class="od-pay-cta"
              :aria-expanded="payOpen"
              aria-controls="order-payment"
              @click="openPayment"
            >
              {{ TRADE.orderPayNow }}
              <AppIcon name="chevron-right" />
            </button>
            <!-- 支付时间：已支付显示实付时间；待支付显示 24h 自动关单的截止时刻。
                 二维码本身的 30 分钟有效期由右侧支付台在二维码下方展示。 -->
            <p v-if="heroTime" class="od-hero__time">
              <span class="od-hero__time-label">{{ heroTime.label }}</span>
              {{ heroTime.value }}
            </p>
          </div>
        </div>
      </section>

      <div
        class="od-stage"
        :class="{ 'is-pay-open': payOpen && order.status === 'pending' && payEnabled }"
      >
        <div class="od-group">
          <main class="od-main">
          <!-- 商品明细：编号 + 快照价 + 数量，像一张出库单 -->
          <section class="od-block">
            <header class="od-block__head">
              <p class="od-kicker">01 / ITEMS</p>
              <h2>{{ TRADE.orderItems }}</h2>
            </header>

            <ol class="od-items">
              <li v-for="(item, index) in order.items" :key="index" class="od-item">
                <span class="od-item__index" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
                <router-link
                  v-if="item.product_id"
                  :to="`/product/${item.product_id}`"
                  class="od-item__thumb"
                  :aria-label="translate('trade.orderViewItem', TRADE.orderViewItem, { title: item.product_title })"
                >
                  <SmartImage
                    v-if="item.product_image"
                    :src="item.product_image"
                    :alt="item.product_title"
                    fallback-icon="shopping-bag"
                    fallback-class="od-item__thumb-fallback"
                  />
                  <span v-else class="od-item__thumb-fallback" aria-hidden="true">
                    <AppIcon name="shopping-bag" />
                  </span>
                </router-link>
                <span v-else class="od-item__thumb">
                  <span class="od-item__thumb-fallback" aria-hidden="true">
                    <AppIcon name="shopping-bag" />
                  </span>
                </span>

                <div class="od-item__main">
                  <component
                    :is="item.product_id ? 'router-link' : 'span'"
                    :to="item.product_id ? `/product/${item.product_id}` : undefined"
                    class="od-item__title"
                  >
                    {{ item.product_title }}
                  </component>
                  <p class="od-item__unit">{{ formatPrice(item.unit_price) }} × {{ item.quantity }}</p>
                </div>

                <p class="od-item__subtotal">{{ formatPrice(item.subtotal) }}</p>
              </li>
            </ol>

            <dl class="od-sum">
              <div
                v-for="row in visibleSettlement"
                :key="row.key"
                class="od-sum__row"
                :class="{
                  'od-sum__row--total': row.kind === 'total',
                  'od-sum__row--muted': row.kind === 'discount' && Number(row.amount) <= 0,
                }"
              >
                <dt>{{ row.label }}</dt>
                <dd>
                  <span v-if="row.kind === 'total'" class="od-sum__total">
                    {{ settlementTotal.prefix }}{{ settlementTotal.integer }}<small v-if="settlementTotal.decimals">.{{ settlementTotal.decimals }}</small>
                  </span>
                  <span v-else-if="row.kind === 'discount'" class="od-sum__discount">− {{ formatPrice(row.amount) }}</span>
                  <span v-else>{{ formatPrice(row.amount) }}</span>
                </dd>
              </div>
            </dl>
          </section>

          <!-- 卡密：像保险库编号，默认只露首尾 -->
          <section v-if="cards.length" class="od-block od-block--vault">
            <header class="od-block__head">
              <p class="od-kicker">02 / ACCESS</p>
              <h2>{{ TRADE.orderCards }}</h2>
            </header>

            <ul class="od-vault">
              <li v-for="card in cards" :key="card.card_no" class="od-vault__item">
                <p class="od-vault__name">{{ card.product_title || card.card_name || TRADE.orderCards }}</p>
                <p class="od-vault__line">
                  <code class="od-vault__code">
                    <MaskedValue :value="revealed.has(card.card_no) ? card.card_no : maskCode(card.card_no)" />
                  </code>
                  <button
                    type="button"
                    class="od-iconbtn"
                    :aria-label="revealed.has(card.card_no) ? TRADE.orderCardHide : TRADE.orderCardReveal"
                    :aria-pressed="revealed.has(card.card_no)"
                    @click="toggleReveal(card.card_no)"
                  >
                    <AppIcon :name="revealed.has(card.card_no) ? 'eye-off' : 'eye'" />
                  </button>
                  <button type="button" class="od-textlink od-vault__copy" @click="copyCard(card.card_no)">
                    {{ TRADE.orderCardCopy }}
                  </button>
                </p>
                <p v-if="card.revoked_at" class="od-vault__revoked">{{ TRADE.orderCardRevoked }}</p>
              </li>
            </ul>

            <p class="od-note">{{ TRADE.orderCardsHint }}</p>
            <p class="od-note">{{ CARD_PRODUCT.noticeAfter }}</p>
          </section>

          <!-- 联系与备注：只在填过时占用版面 -->
          <section v-if="order.contact || order.remark" class="od-block od-block--contact">
            <header class="od-block__head">
              <p class="od-kicker">03 / CONTACT</p>
              <h2>{{ TRADE.orderContactTitle }}</h2>
            </header>
            <dl class="od-contact">
              <div v-if="order.contact" class="od-contact__row">
                <dt>{{ TRADE.checkoutContact }}</dt>
                <dd>{{ order.contact }}</dd>
              </div>
              <div v-if="order.remark" class="od-contact__row">
                <dt>{{ TRADE.checkoutRemark }}</dt>
                <dd>{{ order.remark }}</dd>
              </div>
            </dl>
          </section>
        </main>

        <aside class="od-rail">
          <!-- 状态 + 下一步：这是订单页真正要回答的问题 -->
          <section class="od-state">
            <p class="od-kicker">ORDER STATE</p>
            <div class="od-state__row">
              <span class="od-stamp" :class="statusTagClass(order.status)">
                {{ order.status_text || orderStatusLabel(order.status) }}
              </span>
            </div>
            <p class="od-state__note">{{ stateNote }}</p>
            <p v-if="pendingTodoNote" class="od-state__next">
              {{ pendingTodoNote }}
            </p>
          </section>

          <section class="od-journey-block">
            <header class="od-block__head">
              <p class="od-kicker">02 / JOURNEY</p>
              <h2>{{ TRADE.orderTimelineTitle }}</h2>
            </header>
            <ol class="od-journey">
              <li
                v-for="(step, index) in journey"
                :key="step.key"
                class="od-journey__item"
                :class="{ 'is-done': step.done, 'is-todo': step.todo, 'is-cancelled': step.cancelled }"
              >
                <span class="od-journey__node" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
                <div class="od-journey__body">
                  <p class="od-journey__label">{{ step.label }}</p>
                  <p v-if="step.at" class="od-journey__time">{{ toDate(step.at) }}</p>
                </div>
              </li>
            </ol>
          </section>

          <p v-if="isCardOrder && !cards.length" class="od-note od-note--warn">
            {{ CARD_PRODUCT.noticePending }}
          </p>

          <p v-if="canRequestRefund(order.status)" class="od-refund">
            {{ TRADE.orderRefundBefore }}
            <router-link to="/support" class="od-textlink">{{ TRADE.orderRefundLink }}</router-link>
            {{ TRADE.orderRefundAfter }}
          </p>
        </aside>
        </div>

        <!-- 支付不是正文的一段，而是从订单组右侧挤出来的操作台：不打断浏览、不推走订单信息 -->
        <aside
          v-if="payOpen && order.status === 'pending' && payEnabled"
          id="order-payment"
          ref="paymentSection"
          class="od-payment"
          :aria-label="TRADE.orderPaymentTitle"
        >
          <div class="od-payment__top">
            <p class="od-kicker">04 / PAYMENT</p>
            <button type="button" class="od-payment__close" @click="closePayment">
              收起
            </button>
          </div>
          <PaymentPanel
            :order-no="order.order_no"
            :amount-fen="amountFen"
            :amount-yuan="payableAmount"
            :pay-methods="payMethods"
            :fee-rate="payFeeRate"
            :fee-fen="payFeeFen"
            :total-fen="payTotalFen"
            :auto-start="true"
            @paid="handlePaid"
          />
        </aside>
      </div>

      <div class="od-actions">
        <router-link to="/user/orders" class="od-back">
          <AppIcon name="chevron-left" />
          {{ TRADE.orderBackToList }}
        </router-link>
        <div class="od-actions__right">
          <button
            v-if="canCancel(order.status)"
            type="button"
            class="od-btn od-btn--ghost"
            :disabled="busy"
            :aria-busy="busy"
            @click="handleCancel"
          >
            <span v-if="busy" class="u-spinner u-spinner--sm" aria-hidden="true"></span>
            <span>{{ busy ? TRADE.orderProcessing : TRADE.orderCancel }}</span>
          </button>
          <!-- 卡密订单不出现「确认完成」：付款那一刻服务端已自动完成 -->
          <button
            v-if="canConfirmComplete(order.status, payEnabled) && !isCardOrder"
            type="button"
            class="od-btn od-btn--solid"
            :disabled="busy"
            :aria-busy="busy"
            @click="handleComplete"
          >
            <span v-if="busy" class="u-spinner u-spinner--sm" aria-hidden="true"></span>
            <span>{{ busy ? TRADE.orderProcessing : TRADE.orderComplete }}</span>
          </button>
        </div>
      </div>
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
import { formatISOTime, toDate } from '@/hooks/useSimpleTimeFormatter/index.js'
import { useThemeStore } from '@/stores/theme'
import { copyText } from '@/utils/clipboard.js'
import { maskCode } from '@/utils/mask.js'
import { settlementRows } from '@/utils/checkout.js'
import { formatUtils } from '@/utils/index.js'
import { PAGES, PRODUCT_GRID, PRODUCT_ATLAS, TRADE, CARD_PRODUCT, NAV_MENU } from '@/constants/index.js'
import { fillCopy } from '@/utils/productAtlas.js'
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

/** 状态卡只说这一单此刻的真实情况，不复用下单页的通用话术。 */
const stateNote = computed(() => {
  const status = order.value?.status
  if (status === 'completed') {
    return isCardOrder.value
      ? translate('order.stateCompletedCard', '卡密已发放并可随时回看；卡密一经发出，不支持退货退款。')
      : translate('order.stateCompleted', '订单已完成。如已收到商品，无需再操作；有问题请联系客服。')
  }
  if (status === 'paid') {
    return translate('order.statePaid', '款项已到账，商家会按商品说明交付。收到商品后可在订单列表确认完成。')
  }
  if (status === 'cancelled') {
    return translate('order.stateCancelled', '订单已取消，不会继续扣款或发货。需要的话可以重新下单。')
  }
  if (status === 'refunded') {
    return translate('order.stateRefunded', '退款已按原支付渠道退回，具体到账时间以支付渠道为准。')
  }
  if (isCardOrder.value) {
    return translate('order.statePendingCard', '请在 24 小时内完成支付；付款成功后卡密会自动发放，订单也会自动完成。')
  }
  return paymentNotice.value
})
/** 服务端是否已配置支付通道；未配置时详情页不出现支付面板，按钮回到线下结算的老流程 */
const payEnabled = ref(false)
/** 支持的支付方式，由服务端下发（未配置时为空数组） */
const payMethods = ref([])
/** 服务端在订单接口里给出的手续费报价：建支付单之前也要让用户看到含费金额 */
const payFeeRate = ref(0)
const payFeeFen = ref(0)
const payTotalFen = ref(0)
/** 右侧支付操作台是否展开：默认收起，点 hero / 回执里的「立即支付」才挤出来 */
const payOpen = ref(false)
const paymentSection = ref(null)

const openPayment = () => {
  payOpen.value = true
  nextTick(() => {
    const panel = paymentSection.value
    // 桌面端支付台就在右侧，不滚动；窄屏落回订单组下方，需要把操作台带进视口。
    if (panel && panel.getBoundingClientRect().top > window.innerHeight - 120) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
      const top = panel.getBoundingClientRect().top + window.scrollY - 88
      window.scrollTo?.({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' })
    }
    panel?.querySelector('.od-payment__close')?.focus?.({ preventScroll: true })
  })
}

const closePayment = () => {
  payOpen.value = false
  nextTick(() => {
    document.querySelector('.od-pay-cta')?.focus?.({ preventScroll: true })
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

/**
 * 金额明细（1.5.0 / M2 落库的六列）。
 *
 * 有优惠才展开：没有优惠时「商品原价 89 / 实付 89」只是把同一个数字写两遍，
 * 保持原来那一行「订单金额」更干净。
 */
const settlement = computed(() => settlementRows(order.value, { totalLabel: TRADE.orderTotalLabel }))
/**
 * 订单结算必须走同一条账：
 * 商品原价 − 优惠 = 折后应付，再加支付手续费 = 应付合计。
 */
const visibleSettlement = computed(() => {
  const rows = settlement.value.filter((row) => row.kind !== 'total')
  if (payEnabled.value) {
    rows.push({
      key: 'pay_fee',
      label: fillCopy(PRODUCT_ATLAS.checkoutFee, { percent: Math.round(payFeeRate.value * 100) }),
      amount: payFeeFen.value / 100,
      kind: 'fee',
    })
  }
  rows.push({
    key: 'pay_total',
    label: payEnabled.value ? PRODUCT_ATLAS.checkoutDue : TRADE.orderAmount,
    amount: (payEnabled.value && payTotalFen.value > 0 ? payTotalFen.value : amountFen.value) / 100,
    kind: 'total',
  })
  return rows
})
const settlementTotal = computed(() => {
  const fen = payEnabled.value && payTotalFen.value > 0 ? payTotalFen.value : amountFen.value
  return formatUtils.splitPrice(fen / 100, currency.value)
})
/** 头部金额：待付款显示含手续费的应付，已付/完成显示含手续费实付；线下结算回落商品金额。 */
const heroTotal = computed(() => {
  const includeFee = payEnabled.value && payTotalFen.value > 0
  const fen = includeFee ? payTotalFen.value : amountFen.value
  return formatUtils.splitPrice(fen / 100, currency.value)
})
const heroAmountLabel = computed(() => {
  const status = order.value?.status
  if (status === 'pending') {
    return payEnabled.value
      ? translate('order.heroDue', '应付')
      : translate('order.heroAmount', '订单金额')
  }
  if (status === 'paid' || status === 'completed') {
    return translate('order.heroPaid', '实付')
  }
  return TRADE.orderTotalLabel
})
/** 支付方式只描述真实发生的事：没有 paid_at 的已完成单是线下/人工完成，不能写成支付宝。 */
const payNote = computed(() => {
  if (order.value?.status === 'pending') {
    return payEnabled.value ? '在线支付 · 支付宝' : '线下结算 · 联系客服'
  }
  if (order.value?.paid_at) return '支付宝 · 已支付'
  return '未在线支付'
})

/** 时间线的数据形状统一：已发生的节点给时间，待办节点只给一句话。 */
const journey = computed(() => {
  const current = order.value
  if (!current) return []
  const rows = [{ key: 'created', label: TRADE.orderTimelineCreated, at: current.created_at, done: true }]
  if (current.paid_at) {
    rows.push({ key: 'paid', label: TRADE.orderTimelinePaid, at: current.paid_at, done: true })
  }
  if (current.completed_at) {
    rows.push({ key: 'completed', label: TRADE.orderTimelineCompleted, at: current.completed_at, done: true })
  }
  if (current.cancelled_at) {
    rows.push({
      key: 'cancelled',
      label: TRADE.orderTimelineCancelled,
      at: current.cancelled_at,
      done: true,
      cancelled: true,
    })
  }
  if (current.refunded_at) {
    rows.push({
      key: 'refunded',
      label: TRADE.orderTimelineRefunded,
      at: current.refunded_at,
      done: true,
      cancelled: true,
    })
  }
  if (pendingTodoNote.value) {
    rows.push({ key: 'todo', label: pendingTodoNote.value, at: '', done: false, todo: true })
  }
  return rows
})

const statusTagClass = (value) => orderStatusTagClass(value)

/** 支付金额（整数分）与展示金额：两者都取实付口径 payable_amount ?? total_amount */
const payableAmount = computed(() => {
  const value = order.value?.payable_amount ?? order.value?.total_amount
  return value === null || value === undefined ? null : Number(value)
})
const heroTime = computed(() => {
  const current = order.value
  if (!current) return null
  if (current.paid_at) {
    return {
      label: TRADE.orderPaidAt,
      value: formatISOTime(current.paid_at, 'YYYY-MM-DD HH:mm'),
    }
  }
  if (current.status === 'pending' && current.created_at) {
    const created = new Date(current.created_at)
    if (!Number.isNaN(created.getTime())) {
      return {
        label: TRADE.orderPayDeadline,
        value: formatISOTime(
          new Date(created.getTime() + 24 * 60 * 60 * 1000).toISOString(),
          'MM-DD HH:mm'
        ),
      }
    }
  }
  return null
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
  // 支付成功后订单进入 paid：支付台会因 v-if 消失，收起状态也要同步，
  // 否则 65% 的订单组会一直给一块空着的 35% 让位。
  payOpen.value = false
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
  // 商品详情建单后带 pay=1 进来：通道可用时直接展开右侧支付台，消费一次即抹掉
  if (route.query.pay === '1') {
    if (payEnabled.value && order.value?.status === 'pending') openPayment()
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
 * 订单详情：档案式版式
 * 一条订单 = 一份凭证：抬头是订单号，金额是唯一的大字，
 * 明细像出库单，状态/时间线缩进右侧栏，支付单独成段。
 */
.order-detail-page {
  padding-bottom: 72px;
}

.od-flash {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0 0 22px;
  padding: 14px 18px;
  background: var(--ec-bg-surface);
  border: 1px solid var(--ec-border-subtle);
  border-left: 2px solid var(--ec-success);
}

/* 设计系统结果块只在这里补页面间距；内部排版仍归 .ec-redeem-result。 */
.order-result {
  margin-block: var(--ec-space-6);
}

.od-flash__mark {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  color: var(--ec-success-text);
  background: var(--ec-success-soft);
  border-radius: 50%;
}

.od-flash__copy {
  display: grid;
  gap: 2px;
  min-width: 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--ec-text-secondary);
}

.od-flash__copy strong {
  font-size: 13px;
  font-weight: 500;
  color: var(--ec-text-primary);
}

.od-flash__actions {
  display: flex;
  gap: 18px;
  margin-left: auto;
}

.od-hero {
  position: relative;
  margin-top: 18px;
  border: 1px solid var(--ec-border-default);
  border-radius: var(--ec-radius-sm);
  background: var(--ec-bg-surface);
}

/* 档案票根：顶部一枚短强调条，作为整页唯一的重音 */
.od-hero::before {
  content: '';
  position: absolute;
  top: -1px;
  left: 24px;
  width: 56px;
  height: 3px;
  border-radius: 0 0 2px 2px;
  background: var(--ec-action-primary);
}

.od-hero__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 15px 24px 13px;
  border-bottom: 1px dashed var(--ec-border-default);
}

.od-kicker {
  margin: 0;
  font-family: var(--ec-font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--ec-text-tertiary);
}

.od-hero__date {
  margin: 0;
  font-family: var(--ec-font-mono);
  font-size: 11px;
  color: var(--ec-text-secondary);
}

.od-hero__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(260px, 340px);
  align-items: stretch;
}

.od-hero__identity {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  padding: 26px 24px 28px;
}

.od-hero__title {
  margin: 0;
  font-size: clamp(48px, 6vw, 76px);
  font-weight: 600;
  line-height: 0.88;
  letter-spacing: -0.045em;
  color: var(--ec-text-primary);
}

.od-hero__no {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin: 18px 0 0;
  font-family: var(--ec-font-mono);
  font-size: 13px;
}

.od-hero__no-label {
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ec-text-tertiary);
}

.od-hero__no-value {
  color: var(--ec-text-primary);
  letter-spacing: 0.02em;
}

.od-copy {
  padding: 0;
  font: inherit;
  font-size: 11px;
  color: var(--ec-text-secondary);
  background: none;
  border: 0;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.od-hero__items {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 10px 0 0;
  font-size: 12px;
  color: var(--ec-text-secondary);
}

.od-dot {
  width: 3px;
  height: 3px;
  background: var(--ec-border-strong);
  border-radius: 50%;
}

.od-hero__amount {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  padding: 26px 24px 26px 32px;
  border-left: 1px dashed var(--ec-border-strong);
  border-radius: 0 var(--ec-radius-sm) var(--ec-radius-sm) 0;
  background: var(--ec-bg-muted);
}

/* 撕票口／骑缝孔：只用两枚与页面底色同色的圆点，不增加任何内容 */
.od-hero__amount::before,
.od-hero__amount::after {
  content: '';
  position: absolute;
  left: -10px;
  width: 18px;
  height: 18px;
  border: 1px solid var(--ec-border-default);
  border-radius: 50%;
  background: var(--ec-bg-base);
}

.od-hero__amount::before {
  top: -10px;
}

.od-hero__amount::after {
  bottom: -10px;
}

.od-price {
  display: flex;
  align-items: flex-start;
  margin: 8px 0 0;
  font-family: var(--ec-font-num);
  font-size: clamp(42px, 4.6vw, 60px);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.03em;
  color: var(--ec-text-primary);
}

.od-price__currency {
  margin-top: 0.35em;
  margin-right: 2px;
  font-size: 0.42em;
  font-weight: 500;
}

.od-price__decimals {
  margin-top: 0.45em;
  font-size: 0.45em;
  color: var(--ec-text-secondary);
}

.od-hero__paynote {
  margin: 10px 0 0;
  font-size: 11px;
  letter-spacing: 0.04em;
  color: var(--ec-text-secondary);
}

.od-hero__fee {
  margin: 4px 0 0;
  font-size: 11px;
  color: var(--ec-text-tertiary);
}

.od-pay-cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  margin-top: 18px;
  padding: 12px 16px;
  font: inherit;
  font-size: 13px;
  color: var(--ec-text-on-action);
  background: var(--ec-action-primary);
  border: 0;
  border-radius: var(--ec-radius-xs);
  cursor: pointer;
  transition: background 150ms ease;
}

.od-pay-cta:hover {
  background: var(--ec-action-primary-hover);
}

.od-hero__time {
  align-self: flex-end;
  margin: 14px 0 0;
  font-family: var(--ec-font-mono);
  font-size: 11px;
  color: var(--ec-text-tertiary);
}

.od-hero__time-label {
  margin-right: 4px;
  color: var(--ec-text-secondary);
}

/*
 * 订单组 = od-block 行 + od-rail 行，两者作为一组占 100%；
 * 支付台展开时整组让到 65%，支付台从右侧占 35%。
 */
.od-stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 32px;
  margin-top: 40px;
  transition: grid-template-columns 320ms cubic-bezier(0.22, 0.61, 0.36, 1);
}

.od-stage.is-pay-open {
  grid-template-columns: minmax(0, 65fr) minmax(360px, 35fr);
}

.od-group {
  display: grid;
  gap: 28px;
  min-width: 0;
}

.od-main {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 28px;
  min-width: 0;
}

.od-block {
  flex: 1 1 220px;
  min-width: 0;
  padding-top: 22px;
  border-top: 1px solid var(--ec-border-default);
}

.od-block__head {
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin-bottom: 8px;
}

.od-block__head h2 {
  margin: 0;
  font-size: 22px;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: var(--ec-text-primary);
}

.od-items {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

.od-item {
  display: grid;
  grid-template-columns: 32px 64px minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px dashed var(--ec-border-subtle);
}

.od-item__index {
  font-family: var(--ec-font-mono);
  font-size: 10px;
  color: var(--ec-text-tertiary);
}

.od-item__thumb {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  overflow: hidden;
  background: var(--ec-bg-muted);
  border: 1px solid var(--ec-border-subtle);
}

.od-item__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.od-item__thumb-fallback {
  font-size: 20px;
  color: var(--ec-text-tertiary);
}

.od-item__main {
  min-width: 0;
}

.od-item__title {
  display: block;
  overflow: hidden;
  font-size: 14px;
  font-weight: 500;
  color: var(--ec-text-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

a.od-item__title:hover {
  color: var(--ec-action-primary);
}

.od-item__unit {
  margin: 4px 0 0;
  font-family: var(--ec-font-mono);
  font-size: 11px;
  color: var(--ec-text-secondary);
}

.od-item__subtotal {
  margin: 0;
  font-family: var(--ec-font-num);
  font-size: 16px;
  font-variant-numeric: tabular-nums;
  color: var(--ec-text-primary);
}

.od-sum {
  margin: 22px 0 0;
  padding-top: 16px;
  border-top: 1px solid var(--ec-border-default);
}

.od-sum__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding: 7px 0;
  font-size: 12px;
  color: var(--ec-text-secondary);
}

.od-sum__row dd {
  margin: 0;
  font-family: var(--ec-font-num);
  font-variant-numeric: tabular-nums;
}

.od-sum__row--total {
  margin-top: 6px;
  padding-top: 12px;
  font-size: 13px;
  color: var(--ec-text-primary);
  border-top: 1px solid var(--ec-border-default);
}

.od-sum__total {
  font-family: var(--ec-font-num);
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.od-sum__total small {
  font-size: 0.55em;
  font-weight: 500;
}

.od-sum__discount {
  color: var(--ec-success-text);
}

.od-block--vault {
  padding: 22px 24px;
  background: var(--ec-bg-muted);
  border: 1px solid var(--ec-border-subtle);
}

.od-vault {
  display: grid;
  gap: 12px;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
}

.od-vault__item {
  padding: 14px 16px;
  background: var(--ec-bg-surface);
  border: 1px solid var(--ec-border-subtle);
}

.od-vault__name {
  margin: 0;
  font-size: 12px;
  color: var(--ec-text-secondary);
}

.od-vault__line {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 6px 0 0;
}

.od-vault__code {
  flex: 1;
  min-width: 0;
  font-family: var(--ec-font-mono);
  font-size: 16px;
  letter-spacing: 0.08em;
  color: var(--ec-text-primary);
  word-break: break-all;
}

.od-iconbtn {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  color: var(--ec-text-secondary);
  background: none;
  border: 1px solid var(--ec-border-default);
  border-radius: var(--ec-radius-xs);
  cursor: pointer;
}

.od-iconbtn:hover {
  color: var(--ec-text-primary);
  border-color: var(--ec-border-strong);
}

.od-vault__copy {
  flex: 0 0 auto;
}

.od-vault__revoked {
  margin: 6px 0 0;
  font-size: 11px;
  color: var(--ec-danger-text);
}

.od-contact {
  display: grid;
  gap: 0;
  margin: 12px 0 0;
}

.od-contact__row {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  gap: 20px;
  padding: 12px 0;
  font-size: 12px;
  border-bottom: 1px dashed var(--ec-border-subtle);
}

.od-contact__row dt {
  color: var(--ec-text-tertiary);
}

.od-contact__row dd {
  margin: 0;
  color: var(--ec-text-primary);
  word-break: break-word;
}

.od-rail {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 20px;
  min-width: 0;
}

.od-state {
  flex: 1 1 0;
  min-width: 0;
  padding: 20px;
  background: var(--ec-bg-surface);
  border: 1px solid var(--ec-border-default);
}

.od-state__row {
  margin-top: 14px;
}

.od-stamp {
  display: inline-block;
  padding: 6px 10px;
  font-family: var(--ec-font-mono);
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--ec-text-secondary);
  border: 1px solid currentColor;
  border-radius: 2px;
  transform: rotate(-2deg);
}

.od-stamp.u-tag--warning {
  color: var(--ec-warning-text);
}

.od-stamp.u-tag--accent {
  color: var(--ec-action-primary);
}

.od-stamp.u-tag--success {
  color: var(--ec-success-text);
}

.od-stamp.u-tag--danger {
  color: var(--ec-danger-text);
}

.od-state__note {
  margin: 16px 0 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--ec-text-secondary);
}

.od-state__next {
  margin: 10px 0 0;
  padding-left: 10px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--ec-text-primary);
  border-left: 2px solid var(--ec-action-primary);
}

.od-journey-block {
  /* 与 ORDER STATE 卡片同规格：边框 + 20px 内边距，和状态卡并排成一行。 */
  flex: 1 1 0;
  min-width: 0;
  padding: 20px;
  background: var(--ec-bg-surface);
  border: 1px solid var(--ec-border-default);
}

.od-journey {
  position: relative;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.od-journey::before {
  position: absolute;
  top: 8px;
  bottom: 8px;
  left: 13px;
  width: 1px;
  content: '';
  background: var(--ec-border-default);
}

.od-journey__item {
  position: relative;
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 14px;
  padding-bottom: 20px;
}

.od-journey__node {
  z-index: 1;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  font-family: var(--ec-font-mono);
  font-size: 9px;
  color: var(--ec-text-tertiary);
  background: var(--ec-bg-base);
  border: 1px solid var(--ec-border-default);
  border-radius: 50%;
}

.od-journey__item.is-done .od-journey__node {
  color: var(--ec-text-primary);
  background: var(--ec-bg-surface);
  border-color: var(--ec-text-primary);
}

.od-journey__item.is-todo .od-journey__node {
  color: var(--ec-action-primary);
  border-color: var(--ec-action-primary);
  border-style: dashed;
}

.od-journey__item.is-cancelled .od-journey__node {
  color: var(--ec-danger-text);
  border-color: var(--ec-danger);
}

.od-journey__label {
  margin: 3px 0 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--ec-text-primary);
}

.od-journey__time {
  margin: 2px 0 0;
  font-family: var(--ec-font-mono);
  font-size: 10px;
  color: var(--ec-text-tertiary);
}

.od-note {
  margin: 10px 0 0;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ec-text-secondary);
}

.od-note--warn {
  /* 文字起点与右侧两张卡片的内容对齐（20px），不要只靠 14px 内边距。 */
  flex: 1 1 100%;
  padding: 14px 20px;
  color: var(--ec-warning-text);
  background: var(--ec-warning-soft);
  border-left: 2px solid var(--ec-warning);
}

.od-refund {
  flex: 1 1 100%;
  margin: 0;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ec-text-tertiary);
}

/*
 * 右侧支付台：和订单组同高起步，内部滚动。
 * 不抢正文的阅读顺序，只作为「立即支付」展开出来的一段专注动作。
 */
.od-payment {
  position: sticky;
  top: 96px;
  min-width: 0;
  animation: od-pay-in 320ms cubic-bezier(0.22, 0.61, 0.36, 1);
}

.od-payment__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px;
  background: var(--ec-bg-surface);
  border: 1px solid var(--ec-border-default);
  border-bottom: 0;
  border-radius: var(--radius-card) var(--radius-card) 0 0;
}

.od-payment__top .od-kicker {
  margin: 0;
}

.od-payment__close {
  padding: 8px 10px;
  margin: -8px -10px -8px 0;
  font-size: 11px;
  color: var(--ec-text-secondary);
  background: none;
  border: 0;
  cursor: pointer;
}

.od-payment__close:hover {
  color: var(--ec-text-primary);
}

.od-payment :deep(.pay-panel.ui-card) {
  margin: 0;
  background: var(--ec-bg-surface);
  border-radius: 0 0 var(--radius-card) var(--radius-card);
  box-shadow: none;
}

@keyframes od-pay-in {
  from {
    opacity: 0;
    transform: translateX(16px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.od-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid var(--ec-border-default);
}

.od-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--ec-text-secondary);
  text-decoration: none;
}

.od-back:hover {
  color: var(--ec-text-primary);
}

.od-actions__right {
  display: flex;
  gap: 10px;
}

.od-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 18px;
  font: inherit;
  font-size: 12px;
  border-radius: var(--ec-radius-xs);
  cursor: pointer;
}

.od-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.od-btn--ghost {
  color: var(--ec-text-secondary);
  background: transparent;
  border: 1px solid var(--ec-border-default);
}

.od-btn--ghost:hover:not(:disabled) {
  color: var(--ec-text-primary);
  border-color: var(--ec-border-strong);
}

.od-btn--solid {
  color: var(--ec-text-on-action);
  background: var(--ec-action-primary);
  border: 1px solid var(--ec-action-primary);
}

.od-btn--solid:hover:not(:disabled) {
  background: var(--ec-action-primary-hover);
}

@media (min-width: 768px) and (max-width: 1180px) {
  /* 窄桌面/平板：支付台不挤在右侧，落回订单组下方，避免 35% 只剩一条缝。 */
  .od-stage.is-pay-open {
    grid-template-columns: minmax(0, 1fr);
  }

  .od-payment {
    position: static;
  }
}

@media (max-width: 767px) {
  .od-hero__body {
    grid-template-columns: minmax(0, 1fr);
  }

  .od-hero__top {
    padding: 13px 18px 12px;
  }

  .od-hero__identity {
    padding: 20px 18px 22px;
  }

  .od-hero__amount {
    margin-top: 0;
    padding: 20px 18px;
    max-width: none;
    border-top: 1px dashed var(--ec-border-strong);
    border-left: 0;
    border-radius: 0 0 var(--ec-radius-sm) var(--ec-radius-sm);
  }

  .od-hero__amount::before,
  .od-hero__amount::after {
    display: none;
  }

  .od-price {
    font-size: 52px;
  }

  .od-stage.is-pay-open {
    grid-template-columns: minmax(0, 1fr);
  }

  .od-payment {
    position: static;
  }

  .od-main {
    gap: 24px;
  }

  .od-rail {
    gap: 14px;
  }

  .od-state,
  .od-journey-block {
    flex-basis: 100%;
  }

  .od-flash {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .od-flash__actions {
    width: 100%;
    margin-left: 44px;
  }

  .od-hero__title {
    font-size: 44px;
  }

  .od-hero__no {
    font-size: 11px;
  }

  .od-item {
    grid-template-columns: 24px 52px minmax(0, 1fr);
    gap: 12px;
  }

  .od-item__thumb {
    width: 52px;
    height: 52px;
  }

  .od-item__subtotal {
    grid-column: 3;
    margin-top: 2px;
    text-align: right;
  }

  .od-sum {
    max-width: none;
  }

  .od-contact__row {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }

  .od-actions {
    flex-direction: column-reverse;
    align-items: stretch;
  }

  .od-actions__right {
    flex-direction: column;
  }

  .od-btn {
    width: 100%;
  }
}
</style>
