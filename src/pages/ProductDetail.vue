<template>
  <div class="page-shell atlas-page">
    <!-- 加载：骨架比 spinner 更早给出「这一页长什么样」，减少布局跳动 -->
    <div v-if="loading" class="atlas-loading" aria-busy="true">
      <div class="atlas-loading__status" role="status">
        <span class="u-spinner u-spinner--lg" aria-hidden="true" />
        <span>{{ PRODUCT_ATLAS.loading }}</span>
      </div>
      <div class="atlas-skeleton" aria-hidden="true">
        <div class="atlas-skeleton__plate" />
        <div class="atlas-skeleton__info">
          <span class="atlas-skeleton__line atlas-skeleton__line--sm" />
          <span class="atlas-skeleton__line atlas-skeleton__line--xl" />
          <span class="atlas-skeleton__line atlas-skeleton__line--md" />
          <span class="atlas-skeleton__line atlas-skeleton__line--price" />
          <span class="atlas-skeleton__line atlas-skeleton__line--lg" />
        </div>
      </div>
    </div>

    <!-- 失败态同时承担「不存在 / 已下架 / 网络错误」：下一步动作是同一个 -->
    <div v-else-if="error" class="page-empty atlas-missing">
      <p class="page-empty-title">{{ error }}</p>
      <div class="page-actions">
        <router-link to="/hot" class="u-btn-primary">{{ PRODUCT_ATLAS.fallbackHot }}</router-link>
        <button type="button" class="u-btn-secondary" @click="goBack">{{ PRODUCT_ATLAS.back }}</button>
      </div>
    </div>

    <template v-else-if="product">
      <PageBreadcrumb :items="breadcrumbItems" />

      <div class="atlas-top">
        <ProductPlate
          :product="viewProduct"
          class="atlas-top__plate"
          :plate-note="PRODUCT_ATLAS.plateNote"
          :meta="plateMeta"
        />

        <div class="atlas-dossier">
          <h1 class="atlas-title">{{ title }}</h1>
          <p v-if="subtitle" class="atlas-subtitle">{{ subtitle }}</p>

          <div class="atlas-price-row">
            <p class="atlas-price">
              <span class="atlas-price__sym">{{ price.prefix }}</span>
              <span class="atlas-price__int">{{ price.integer }}</span>
              <span v-if="price.decimals" class="atlas-price__dec">.{{ price.decimals }}</span>
            </p>
            <div class="atlas-price-side">
              <p v-if="showOriginal" class="atlas-original">
                <span>{{ PRODUCT_ATLAS.originalLabel }}</span>
                <s>{{ formatPrice(product.original_price) }}</s>
              </p>
              <span v-if="savedAmount > 0" class="atlas-save">{{ saveLabel }}</span>
            </div>
          </div>

          <p v-if="deliveryNote" class="atlas-delivery">
            <span class="atlas-delivery__label">{{ PRODUCT_ATLAS.deliveryLabel }}</span>
            <span class="atlas-delivery__text">{{ deliveryNote }}</span>
          </p>

          <p v-if="product.is_card_product" class="atlas-warning" role="note">
            {{ CARD_PRODUCT.noticeBefore }}
          </p>

          <div class="atlas-buy">
            <div class="atlas-qty">
              <span id="atlas-qty-label" class="atlas-qty__label">{{ PRODUCT_ATLAS.quantity }}</span>
              <div class="atlas-stepper" role="group" aria-labelledby="atlas-qty-label">
                <button
                  type="button"
                  class="atlas-stepper__btn"
                  :aria-label="PRODUCT_ATLAS.decreaseQty"
                  :disabled="quantity <= 1 || isOut"
                  @click="setQuantity(quantity - 1)"
                >
                  −
                </button>
                <input
                  id="atlas-qty"
                  v-model.number="quantity"
                  class="atlas-stepper__input"
                  type="number"
                  min="1"
                  :max="maxQuantity"
                  inputmode="numeric"
                  :aria-label="PRODUCT_ATLAS.quantity"
                  :disabled="isOut"
                  @change="normalizeQuantity"
                />
                <button
                  type="button"
                  class="atlas-stepper__btn"
                  :aria-label="PRODUCT_ATLAS.increaseQty"
                  :disabled="quantity >= maxQuantity || isOut"
                  @click="setQuantity(quantity + 1)"
                >
                  +
                </button>
              </div>
              <span v-if="!isOut" class="atlas-qty__limit">{{ perOrderLabel }}</span>
            </div>

            <div class="atlas-actions">
              <button
                type="button"
                class="atlas-btn atlas-btn--primary"
                :disabled="isOut || cartBusy"
                :aria-busy="cartBusy"
                @click="handleAddToCart"
              >
                <span v-if="cartBusy" class="u-spinner u-spinner--sm" aria-hidden="true" />
                <span>{{ isOut ? PRODUCT_GRID.soldOut : PRODUCT_ATLAS.addToCart }}</span>
              </button>
              <button
                type="button"
                class="atlas-btn atlas-btn--outline"
                :disabled="isOut"
                :aria-haspopup="'dialog'"
                @click="handleBuyNow"
              >
                {{ PRODUCT_ATLAS.buyNow }}
              </button>
              <button
                type="button"
                class="atlas-fav"
                :class="{ 'atlas-fav--on': isFavorited }"
                :aria-pressed="isFavorited"
                :aria-label="favoriteLabel"
                @click="handleToggleFavorite"
              >
                <AppIcon name="heart" :filled="isFavorited" />
              </button>
            </div>
          </div>

          <p v-if="!userStore.isLoggedIn" class="atlas-login">
            <span>{{ PRODUCT_ATLAS.loginHint }}</span>
            <button type="button" class="atlas-login__btn" @click="userStore.openLoginModal()">
              {{ PRODUCT_ATLAS.loginAction }}
            </button>
          </p>

          <div v-if="added" class="atlas-receipt" role="status" aria-live="polite">
            <span class="atlas-receipt__icon" aria-hidden="true">
              <AppIcon name="check-circle" style="font-size: 17px" />
            </span>
            <div class="atlas-receipt__body">
              <p class="atlas-receipt__title">{{ PRODUCT_ATLAS.addedTitle }}</p>
              <p class="atlas-receipt__hint">{{ addedHintText }}</p>
            </div>
            <router-link to="/cart" class="atlas-receipt__go">{{ PRODUCT_ATLAS.goCart }}</router-link>
            <button type="button" class="atlas-receipt__close" @click="added = false">
              {{ PRODUCT_ATLAS.continueShopping }}
            </button>
          </div>

          <OrderReviewPanel
            v-if="checkoutOpen"
            :product="viewProduct"
            :quantity="quantity"
            :currency="currency"
            :fee-rate="payConfig.fee_rate"
            :pay-enabled="payConfig.pay_enabled"
            :submitting="submitting"
            :error="reviewError"
            @submit="submitOrder"
            @cancel="closeReview"
          />

          <ul class="atlas-trust">
            <li v-for="item in trustItems" :key="item.title" class="atlas-trust__item">
              <span class="atlas-trust__icon" aria-hidden="true"><AppIcon :name="item.icon" style="font-size: 15px" /></span>
              <span class="atlas-trust__body">
                <span class="atlas-trust__title">{{ item.title }}</span>
                <span class="atlas-trust__desc">{{ item.desc }}</span>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div class="atlas-doc">
        <section v-if="product.description" class="atlas-note" aria-labelledby="atlas-note-title">
          <header class="atlas-section-head">
            <p class="atlas-eyebrow">{{ PRODUCT_ATLAS.descriptionEyebrow }}</p>
            <h2 id="atlas-note-title" class="atlas-section-title">{{ PRODUCT_ATLAS.descriptionTitle }}</h2>
          </header>
          <p class="atlas-note__text">{{ archiveLead }}</p>
        </section>

        <ProductSpecSheet
          :rows="specRows"
          :eyebrow="PRODUCT_ATLAS.specsEyebrow"
          :title="PRODUCT_ATLAS.specsTitle"
          :empty-text="PRODUCT_ATLAS.emptySpecs"
        />

        <section v-if="hasDetailContent" class="atlas-detail" aria-labelledby="atlas-detail-title">
          <header class="atlas-detail__head">
            <h2 id="atlas-detail-title" class="atlas-section-title">{{ PRODUCT_ATLAS.detailTitle }}</h2>
          </header>
          <div class="atlas-detail__body">
            <template v-if="product.description && product.description !== archiveLead">
              <h3 class="atlas-detail__heading">{{ PRODUCT_ATLAS.detailDescTitle }}</h3>
              <p class="atlas-detail__text">{{ product.description }}</p>
            </template>
            <template v-if="detailRows.length">
              <h3 class="atlas-detail__heading">{{ PRODUCT_ATLAS.detailSpecTitle }}</h3>
              <dl class="atlas-detail__specs">
                <div v-for="row in detailRows" :key="row.key" class="atlas-detail__spec">
                  <dt>{{ row.label }}</dt>
                  <dd>{{ row.value }}</dd>
                </div>
              </dl>
            </template>
          </div>
        </section>
      </div>

      <PurchaseFlow
        :stage="stage"
        class="atlas-flow-section"
        :steps="PRODUCT_ATLAS.flow"
        :eyebrow="PRODUCT_ATLAS.flowEyebrow"
        :title="PRODUCT_ATLAS.flowTitle"
        :description="PRODUCT_ATLAS.flowDesc"
      />

      <section v-if="related.length" class="atlas-related" aria-labelledby="atlas-related-title">
        <header class="atlas-related__head">
          <div>
            <p class="atlas-eyebrow">{{ PRODUCT_ATLAS.relatedEyebrow }}</p>
            <h2 id="atlas-related-title" class="atlas-section-title">{{ PRODUCT_ATLAS.relatedTitle }}</h2>
          </div>
          <router-link v-if="category" :to="`/category/${category.id}`" class="atlas-related__link">
            {{ PRODUCT_ATLAS.relatedLink }}
            <AppIcon name="chevron-right" style="font-size: 13px" />
          </router-link>
        </header>

        <ul class="atlas-related__grid">
          <li v-for="(item, index) in related" :key="item.id" class="atlas-related__cell">
            <ProductCard
              :product="item"
              variant="atlas"
              :style="{ '--i': index }"
              @go-detail="goDetail"
              @add-to-cart="addToCart"
            />
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>

<script setup>
/**
 * 商品详情 —— 星图档案
 *
 * 一屏之内回答四个问题：这是什么（图版 + 标题）、多少钱（价格 +
 * 省额）、还能不能买（读数 + 交付）、买了会怎样（数量 + 加购 / 立即购买）。
 * 页面下半段才是档案正文、规格与购买流程。
 *
 * 闭环：加购 → 内联回执（去购物车）；立即购买 → 内联订单确认 →
 * 创建订单 → 订单详情支付。详情页自己不收款，支付状态始终以订单接口为准。
 */
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import api from '@/api/index'
import paymentApi from '@/api/ask/payment.js'
import AppIcon from '@/components/AppIcon.vue'
import ProductCard from '@/components/ProductCard.vue'
import PageBreadcrumb from '@/components/PageBreadcrumb.vue'
import ProductPlate from '@/components/product-atlas/ProductPlate.vue'
import ProductSpecSheet from '@/components/product-atlas/ProductSpecSheet.vue'
import PurchaseFlow from '@/components/product-atlas/PurchaseFlow.vue'
import OrderReviewPanel from '@/components/product-atlas/OrderReviewPanel.vue'
import { useShopStore } from '@/stores/shop'
import { useThemeStore } from '@/stores/theme'
import { useFavoriteStore } from '@/stores/favorite'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'
import { useProductActions } from '@/hooks/useProductActions'
import { notify } from '@/hooks/useToast/index.js'
import { formatUtils } from '@/utils/index.js'
import { buildDeliveryNote } from '@/utils/goodsType.js'
import { archiveNo, savingsAmount, atlasStage, buildSpecRows, fillCopy } from '@/utils/productAtlas.js'
import { PRODUCT_GRID, CARD_PRODUCT, PRODUCT_ATLAS, GOODS_TYPE } from '@/constants/index.js'

const route = useRoute()
const router = useRouter()
const shopStore = useShopStore()
const themeStore = useThemeStore()
const favoriteStore = useFavoriteStore()
const userStore = useUserStore()
const cartStore = useCartStore()
const { addToCart, buyNow, goDetail } = useProductActions()
const { shopClass } = storeToRefs(shopStore)

const product = ref(null)
const related = ref([])
const loading = ref(true)
const error = ref('')
const quantity = ref(1)
const cartBusy = ref(false)
const submitting = ref(false)
const reviewError = ref('')
const added = ref(false)
const checkoutOpen = ref(false)
const orderCreated = ref(false)
const payConfig = ref({ pay_enabled: false, pay_methods: [], fee_rate: 0, fee_percent: 0 })

const title = computed(() => product.value?.main_title || product.value?.sub_title || PRODUCT_ATLAS.untitled)
const subtitle = computed(() => product.value?.sub_title || '')
const imageUrl = computed(() => product.value?.image_url || product.value?.main_image_url || '')
/** 图版 / 订单确认需要统一的展示字段：接口列表用 image_url，详情用 main_image_url */
const viewProduct = computed(() => ({ ...(product.value || {}), title: title.value, image_url: imageUrl.value }))

const currency = computed(() => ({
  prefix: themeStore.pricePrefix,
  decimals: themeStore.priceDecimals,
}))

const price = computed(() => formatUtils.splitPrice(product.value?.price, currency.value))
const savedAmount = computed(() => savingsAmount(product.value))
const showOriginal = computed(() => Number(product.value?.original_price) > Number(product.value?.price))
const formatPrice = (value) => formatUtils.formatPrice(value, currency.value)
const archiveNumber = computed(() => archiveNo(product.value))

/** 608–991px 图版三格：编号 / 分类 / 形态，补足大图之外的档案信息 */
const plateMeta = computed(() => [
  { label: PRODUCT_ATLAS.specCode, value: archiveNumber.value || '—' },
  { label: PRODUCT_ATLAS.specCategory, value: category.value?.category_name || '—' },
  { label: PRODUCT_ATLAS.specType, value: GOODS_TYPE.labels?.[product.value?.goods_type] || '—' },
])
const saveLabel = computed(() => fillCopy(PRODUCT_ATLAS.saveLabel, { amount: formatPrice(savedAmount.value) }))
const addedHintText = computed(() => fillCopy(PRODUCT_ATLAS.addedHint, { count: cartStore.count }))

const deliveryNote = computed(() => buildDeliveryNote(product.value))

const isOut = computed(() => {
  const item = product.value
  if (!item) return false
  // 卡密商品的 is_in_stock 来自商品主表（最初上架时可能是 false），真实可售量由卡密库存决定；
  // 只看 is_in_stock 会把有卡的商品误判成缺货，用户根本走不到支付。
  if (item.is_card_product) return Number(item.stock_quantity) <= 0
  if (item.is_in_stock === false) return true
  return Number(item.stock_quantity) <= 0
})

/** 单笔最多 999 件（与服务端数量上限一致） */
const maxQuantity = computed(() => {
  const stock = Number(product.value?.stock_quantity)
  if (!Number.isFinite(stock) || stock <= 0) return 1
  return Math.min(999, stock)
})

const isFavorited = computed(() =>
  product.value ? favoriteStore.isProductFavorited(product.value.id) : false
)

const perOrderLabel = computed(() => fillCopy(PRODUCT_ATLAS.perOrder, { max: maxQuantity.value }))

const favoriteLabel = computed(() =>
  fillCopy(isFavorited.value ? PRODUCT_ATLAS.unfavorite : PRODUCT_ATLAS.favorite, { title: title.value })
)

const category = computed(() => {
  const id = product.value?.category_id
  if (id === null || id === undefined) return null
  return (shopClass.value || []).find((item) => Number(item.id) === Number(id)) || null
})

const breadcrumbItems = computed(() => {
  const items = [
    { label: '首页', to: '/home' },
    { label: '商品分类', to: '/categories' },
  ]
  if (category.value) items.push({ label: category.value.category_name, to: `/category/${category.value.id}` })
  items.push({ label: title.value })
  return items
})

const specLabels = {
  code: PRODUCT_ATLAS.specCode,
  category: PRODUCT_ATLAS.specCategory,
  type: PRODUCT_ATLAS.specType,
  stock: PRODUCT_ATLAS.specStock,
  weight: PRODUCT_ATLAS.specWeight,
  dimensions: PRODUCT_ATLAS.specDimensions,
  listed: PRODUCT_ATLAS.specListed,
}

const allSpecRows = computed(() =>
  buildSpecRows(product.value, {
    labels: specLabels,
    categoryName: category.value?.category_name || '',
    goodsTypeLabel: GOODS_TYPE.labels?.[product.value?.goods_type] || '',
    stockUnit: PRODUCT_ATLAS.stockUnit,
  })
)

/** 顶部参数区只保留 6 项，固定 2*2（其中一行两列），移动端也保持 2 列 */
const specRows = computed(() => {
  const rows = allSpecRows.value
  const pick = (key) => rows.find((row) => row.key === key)
  const stock = Number(product.value?.stock_quantity)
  const listed = pick('listed')
  const delivery = product.value?.is_card_product
    ? PRODUCT_ATLAS.deliveryCard
    : PRODUCT_ATLAS.deliveryPhysical
  return [
    pick('code') || { key: 'code', label: PRODUCT_ATLAS.specCode, value: archiveNumber.value || '—' },
    pick('category') || { key: 'category', label: PRODUCT_ATLAS.specCategory, value: category.value?.category_name || '—' },
    pick('type') || { key: 'type', label: PRODUCT_ATLAS.specType, value: '—' },
    pick('stock') || { key: 'stock', label: PRODUCT_ATLAS.specStock, value: Number.isFinite(stock) ? `${Math.trunc(stock)}` : '—' },
    listed || { key: 'listed', label: PRODUCT_ATLAS.specListed, value: '—' },
    { key: 'delivery', label: PRODUCT_ATLAS.deliveryLabel, value: delivery },
  ]
})

const detailRows = computed(() => allSpecRows.value.filter((row) => !['code', 'category', 'type', 'stock', 'listed'].includes(row.key)))

const archiveLead = computed(() => {
  const text = String(product.value?.description || '').trim()
  if (subtitle.value) return subtitle.value
  return text.length > 90 ? `${text.slice(0, 90)}…` : text
})

const hasDetailContent = computed(() => {
  const text = String(product.value?.description || '').trim()
  return (text && text !== String(archiveLead.value || '').trim()) || detailRows.value.length > 0
})

const trustItems = computed(() => PRODUCT_ATLAS.trust || [])

const stage = computed(() =>
  atlasStage({ added: added.value, checkoutOpen: checkoutOpen.value, orderCreated: orderCreated.value })
)

const normalizeQuantity = () => {
  const raw = Number(quantity.value)
  if (!Number.isFinite(raw) || raw < 1) quantity.value = 1
  else quantity.value = Math.min(Math.floor(raw), maxQuantity.value)
}

const setQuantity = (value) => {
  quantity.value = value
  normalizeQuantity()
}

const goBack = () => {
  if (window.history.length > 1) router.back()
  else router.push({ name: 'Hot' })
}

const handleAddToCart = async () => {
  if (cartBusy.value || isOut.value) return
  cartBusy.value = true
  try {
    const result = await addToCart(product.value, quantity.value)
    if (result?.success) {
      added.value = true
      checkoutOpen.value = false
      orderCreated.value = false
    }
  } finally {
    cartBusy.value = false
  }
}

const handleBuyNow = () => {
  if (isOut.value) return
  if (!userStore.isLoggedIn) {
    userStore.openLoginModal(PRODUCT_GRID.orderNeedLogin)
    return
  }
  checkoutOpen.value = true
  orderCreated.value = false
  reviewError.value = ''
}

const closeReview = () => {
  if (submitting.value) return
  checkoutOpen.value = false
  reviewError.value = ''
}

const submitOrder = async ({ contact, remark, coupon_code, use_points } = {}) => {
  if (submitting.value) return
  submitting.value = true
  reviewError.value = ''
  try {
    const result = await buyNow(product.value, quantity.value, {
      contact,
      remark,
      coupon_code,
      use_points,
      // 建单后直接落到订单详情：成功回执 + 支付区，别让用户自己再找一遍
      query: { created: '1', pay: '1' },
    })
    if (result?.success) {
      orderCreated.value = true
    } else {
      reviewError.value = result?.message || PRODUCT_ATLAS.orderFailed
    }
  } finally {
    submitting.value = false
  }
}

const handleToggleFavorite = async () => {
  if (!product.value) return
  const result = await favoriteStore.toggle('product', product.value.id)
  if (result.skipped) return
  if (result.needLogin) {
    userStore.openLoginModal(PRODUCT_GRID.favoriteNeedLogin)
    return
  }
  if (result.success) notify.success(result.message)
  else notify.error(result.message)
}

const load = async (id) => {
  loading.value = true
  error.value = ''
  product.value = null
  related.value = []
  quantity.value = 1
  added.value = false
  checkoutOpen.value = false
  orderCreated.value = false
  reviewError.value = ''

  try {
    const result = await api.getProduct(id)
    if (!result?.success || !result.data?.product) {
      error.value = result?.message || PRODUCT_ATLAS.missing
      return
    }
    product.value = result.data.product

    const categoryId = product.value.category_id
    if (categoryId !== null && categoryId !== undefined) {
      const list = await api.getProducts({
        category_id: categoryId,
        status: 'all',
        in_stock: 'all',
        limit: 9,
        sort_by: 'sales_count',
        sort_order: 'desc',
      })
      const items = list?.data?.products || []
      related.value = items.filter((item) => Number(item.id) !== Number(product.value.id)).slice(0, 4)
    }
  } catch (err) {
    error.value = err?.status === 404 ? PRODUCT_ATLAS.missing : err?.message || PRODUCT_ATLAS.missing
  } finally {
    loading.value = false
  }
}

/**
 * 支付配置是公开信息（是否可支付、费率、可用方式），与商品可并行加载。
 * 失败时不挡下单：确认单按「未启用」渲染，订单详情仍以服务端报价为准。
 */
const loadPayConfig = async () => {
  try {
    const result = await paymentApi.getPaymentConfig()
    if (result?.success && result.data) {
      payConfig.value = { ...payConfig.value, ...result.data }
    }
  } catch {
    /* 公开配置拿不到时静默降级，不打断商品浏览 */
  }
}

onMounted(() => {
  if (!shopClass.value.length) shopStore.getCategories()
  favoriteStore.load()
  load(route.params.id)
  loadPayConfig()
})

watch(() => route.params.id, (id) => {
  if (id) load(id)
})
</script>

<style scoped>
/*
 * 商品档案
 *
 * 版式规则：
 * - 一屏只允许一个暗面（左侧图版）；右侧档案区保持纸白。
 * - 强调色只给「主行动 + 当前流程节点 + 省额」，价格/折扣用语义红。
 * - 间距按 8 的倍数；区块之间用 1px 细线分隔，不用色块堆叠。
 */

.atlas-page {
  padding-top: 24px;
  padding-bottom: 72px;
}

.atlas-top {
  display: grid;
  grid-template-columns: minmax(0, 1.04fr) minmax(0, 0.96fr);
  align-items: start;
  gap: clamp(32px, 5vw, 72px);
  margin-top: 14px;
}

.atlas-dossier {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding-top: 2px;
}

.atlas-file {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--ec-border-subtle);
}

.atlas-file__eyebrow,
.atlas-file__no {
  font-family: var(--ec-font-mono);
  font-size: 9px;
  line-height: 1.5;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ec-text-tertiary);
}

.atlas-title {
  margin: 18px 0 0;
  font-size: clamp(32px, 3.5vw, 50px);
  line-height: 1.1;
  font-weight: 600;
  letter-spacing: -0.025em;
  color: var(--ec-text-primary);
  text-wrap: balance;
}

.atlas-subtitle {
  margin: 12px 0 0;
  font-size: 14px;
  line-height: 1.75;
  color: var(--ec-text-secondary);
}

.atlas-price-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px 20px;
  margin-top: 24px;
}

.atlas-price {
  display: flex;
  align-items: baseline;
  margin: 0;
  font-family: var(--ec-font-num);
  font-variant-numeric: tabular-nums;
  color: var(--ec-text-primary);
}

.atlas-price__sym {
  margin-right: 3px;
  font-size: 18px;
  font-weight: 500;
}

.atlas-price__int {
  font-size: clamp(34px, 3.2vw, 46px);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.03em;
}

.atlas-price__dec {
  font-size: 20px;
  font-weight: 500;
}

.atlas-price-side {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px 12px;
  padding-bottom: 3px;
}

.atlas-original {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin: 0;
  font-size: 11px;
  color: var(--ec-text-tertiary);
}

.atlas-original s {
  font-family: var(--ec-font-num);
  font-size: 12px;
}

.atlas-save {
  padding: 3px 7px;
  font-size: 10px;
  line-height: 1.5;
  color: var(--ec-action-primary);
  background: var(--ec-action-primary-soft);
  border-radius: 1px;
}

.atlas-readouts {
  margin-top: 20px;
}

.atlas-delivery {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin: 0;
  padding: 12px 0;
  border-bottom: 1px solid var(--ec-border-subtle);
}

.atlas-delivery__label {
  flex: none;
  width: 56px;
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--ec-text-tertiary);
}

.atlas-delivery__text {
  font-size: 12px;
  line-height: 1.7;
  color: var(--ec-text-secondary);
}

.atlas-warning {
  margin: 10px 0 0;
  padding: 10px 12px;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ec-warning-text);
  background: var(--ec-warning-soft);
  border-left: 2px solid var(--ec-warning);
}

.atlas-buy {
  margin-top: 22px;
}

.atlas-qty {
  display: flex;
  align-items: center;
  gap: 12px;
}

.atlas-qty__label {
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--ec-text-secondary);
}

.atlas-stepper {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--ec-border-default);
  border-radius: 2px;
  overflow: hidden;
}

.atlas-stepper__btn {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  font-family: var(--ec-font-num);
  font-size: 15px;
  color: var(--ec-text-secondary);
  background: transparent;
  border: 0;
  cursor: pointer;
  transition: background-color var(--ec-dur-fast) var(--ec-ease-out), color var(--ec-dur-fast) var(--ec-ease-out);
}

.atlas-stepper__btn:hover:not(:disabled) {
  color: var(--ec-text-primary);
  background: var(--ec-bg-muted);
}

.atlas-stepper__btn:disabled {
  color: var(--ec-text-tertiary);
  cursor: not-allowed;
  opacity: 0.5;
}

.atlas-stepper__input {
  width: 48px;
  height: 34px;
  padding: 0;
  font-family: var(--ec-font-num);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  text-align: center;
  color: var(--ec-text-primary);
  background: transparent;
  border: 0;
  border-right: 1px solid var(--ec-border-subtle);
  border-left: 1px solid var(--ec-border-subtle);
  outline: none;
  appearance: textfield;
}

.atlas-stepper__input:focus {
  box-shadow: inset 0 0 0 1px var(--ec-action-primary);
}

.atlas-qty__limit {
  font-size: 10px;
  color: var(--ec-text-tertiary);
}

.atlas-actions {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 46px;
  gap: 8px;
  margin-top: 14px;
}

.atlas-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 46px;
  padding: 0 14px;
  font-family: var(--ec-font-sans);
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  border-radius: 2px;
  cursor: pointer;
  transition: background-color var(--ec-dur-fast) var(--ec-ease-out), border-color var(--ec-dur-fast) var(--ec-ease-out),
    color var(--ec-dur-fast) var(--ec-ease-out);
}

.atlas-btn--primary {
  color: var(--ec-text-inverse);
  background: var(--ec-action-primary);
  border: 1px solid var(--ec-action-primary);
}

.atlas-btn--primary:hover:not(:disabled) {
  background: var(--ec-action-primary-hover);
  border-color: var(--ec-action-primary-hover);
}

.atlas-btn--outline {
  color: var(--ec-text-primary);
  background: transparent;
  border: 1px solid var(--ec-border-default);
}

.atlas-btn--outline:hover:not(:disabled) {
  border-color: var(--ec-border-strong);
  background: var(--ec-bg-muted);
}

.atlas-btn:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.atlas-fav {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  color: var(--ec-text-secondary);
  background: transparent;
  border: 1px solid var(--ec-border-default);
  border-radius: 2px;
  cursor: pointer;
  transition: color var(--ec-dur-fast) var(--ec-ease-out), border-color var(--ec-dur-fast) var(--ec-ease-out);
}

.atlas-fav:hover {
  color: var(--ec-text-primary);
  border-color: var(--ec-border-strong);
}

.atlas-fav--on {
  color: var(--ec-action-primary);
  border-color: var(--ec-action-primary-border);
  background: var(--ec-action-primary-soft);
}

.atlas-login {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
  margin: 12px 0 0;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ec-text-tertiary);
}

.atlas-login__btn {
  padding: 0;
  font-size: 11px;
  color: var(--ec-text-primary);
  background: none;
  border: 0;
  border-bottom: 1px solid var(--ec-border-strong);
  cursor: pointer;
}

.atlas-receipt {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
  padding: 10px 12px;
  background: var(--ec-action-primary-soft);
  border-left: 2px solid var(--ec-action-primary);
}

.atlas-receipt__icon {
  display: grid;
  place-items: center;
  color: var(--ec-action-primary);
}

.atlas-receipt__body {
  flex: 1 1 auto;
  min-width: 0;
}

.atlas-receipt__title {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--ec-text-primary);
}

.atlas-receipt__hint {
  margin: 1px 0 0;
  font-size: 10px;
  color: var(--ec-text-secondary);
}

.atlas-receipt__go {
  flex: none;
  font-size: 11px;
  font-weight: 600;
  color: var(--ec-action-primary);
  text-decoration: none;
}

.atlas-receipt__go:hover {
  text-decoration: underline;
}

.atlas-receipt__close {
  flex: none;
  padding: 0;
  font-size: 10px;
  color: var(--ec-text-tertiary);
  background: none;
  border: 0;
  cursor: pointer;
}

.atlas-trust {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin: 20px 0 0;
  padding: 16px 0 0;
  list-style: none;
  border-top: 1px solid var(--ec-border-subtle);
}

.atlas-trust__item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
}

.atlas-trust__icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 24px;
  height: 24px;
  color: var(--ec-text-tertiary);
  border: 1px solid var(--ec-border-subtle);
  border-radius: 50%;
}

.atlas-trust__body {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.atlas-trust__title {
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--ec-text-primary);
}

.atlas-trust__desc {
  font-size: 10px;
  line-height: 1.5;
  color: var(--ec-text-tertiary);
}

.atlas-doc {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 26px;
  margin-top: clamp(44px, 6vw, 72px);
}

.atlas-detail {
  border-top: 1px solid var(--ec-border-subtle);
}

.atlas-detail__head {
  padding: 24px 0 14px;
  border-bottom: 1px solid var(--ec-border-subtle);
}

.atlas-detail__body {
  padding: 6px 0 8px;
}

.atlas-detail__heading {
  margin: 16px 0 8px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ec-text-tertiary);
}

.atlas-detail__text {
  margin: 0;
  font-size: 14px;
  line-height: 1.9;
  color: var(--ec-text-secondary);
  white-space: pre-line;
}

.atlas-detail__specs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 24px;
  margin: 0;
}

.atlas-detail__spec {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--ec-border-subtle);
}

.atlas-detail__spec dt {
  font-size: 12px;
  color: var(--ec-text-tertiary);
}

.atlas-detail__spec dd {
  margin: 0;
  font-size: 13px;
  text-align: right;
  color: var(--ec-text-primary);
}

.atlas-note {
  padding-top: 30px;
  border-top: 1px solid var(--ec-border-subtle);
}

.atlas-section-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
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
  font-size: 20px;
  line-height: 1.4;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--ec-text-primary);
}

.atlas-note__text {
  margin: 0;
  font-size: 14px;
  line-height: 2;
  color: var(--ec-text-secondary);
  white-space: pre-line;
}

.atlas-flow-section {
  margin-top: clamp(40px, 5vw, 64px);
}

.atlas-related {
  margin-top: clamp(40px, 5vw, 64px);
  padding-top: 34px;
  border-top: 1px solid var(--ec-border-subtle);
}

.atlas-related__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 22px;
}

.atlas-related__link {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 11px;
  color: var(--ec-text-secondary);
  text-decoration: none;
}

.atlas-related__link:hover {
  color: var(--ec-text-primary);
}

.atlas-related__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.atlas-related__cell {
  min-width: 0;
}

/* 加载骨架 */
.atlas-loading {
  padding-top: 30px;
}

.atlas-loading__status {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
  font-size: 12px;
  color: var(--ec-text-tertiary);
}

.atlas-skeleton {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(32px, 5vw, 72px);
}

.atlas-skeleton__plate {
  aspect-ratio: 1 / 1;
  background: var(--ec-bg-muted);
  border-radius: 2px;
  animation: atlas-pulse 1.6s ease-in-out infinite;
}

.atlas-skeleton__info {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-top: 8px;
}

.atlas-skeleton__line {
  display: block;
  height: 14px;
  background: var(--ec-bg-muted);
  animation: atlas-pulse 1.6s ease-in-out infinite;
}

.atlas-skeleton__line--sm {
  width: 30%;
  height: 9px;
}

.atlas-skeleton__line--xl {
  width: 82%;
  height: 44px;
}

.atlas-skeleton__line--md {
  width: 58%;
}

.atlas-skeleton__line--price {
  width: 40%;
  height: 38px;
  margin-top: 18px;
}

.atlas-skeleton__line--lg {
  width: 100%;
  height: 88px;
  margin-top: 12px;
}

@keyframes atlas-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.55;
  }
}

.atlas-missing {
  margin-top: 40px;
}

@media (max-width: 1199px) {
  .atlas-related__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 991px) {
  .atlas-top {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }

  .atlas-top__plate {
    max-width: none;
  }
  .atlas-related__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .atlas-skeleton {
    grid-template-columns: minmax(0, 1fr);
  }

  .atlas-skeleton__plate {
    max-width: 420px;
  }
}

@media (min-width: 576px) and (max-width: 768px) {
  .atlas-top__plate {
    max-width: 460px;
    margin-inline: auto;
  }

  .atlas-title {
    font-size: 34px;
  }

  .atlas-detail__specs {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .atlas-actions {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 46px;
  }

  .atlas-trust {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
    margin-top: 16px;
    padding-top: 0;
    overflow: hidden;
    background: var(--ec-bg-surface);
    border: 1px solid var(--ec-border-subtle);
    border-radius: 2px;
  }

  .atlas-trust__item {
    flex-direction: row;
    align-items: center;
    gap: 10px;
    padding: 11px 14px;
    text-align: left;
    border-top: 1px solid var(--ec-border-subtle);
    border-left: 0;
  }

  .atlas-trust__item:first-child {
    border-top: 0;
    border-left: 0;
  }

  .atlas-trust__icon {
    width: 26px;
    height: 26px;
    color: var(--ec-action-primary);
    background: color-mix(in srgb, var(--ec-action-primary) 8%, transparent);
    border: 0;
    border-radius: 50%;
  }

  .atlas-trust__body {
    gap: 1px;
  }

  .atlas-trust__title {
    font-size: 12px;
    letter-spacing: 0;
    white-space: normal;
  }

  .atlas-trust__desc {
    display: block;
    font-size: 10px;
  }

  .atlas-receipt {
    flex-wrap: wrap;
  }

  .atlas-receipt__close {
    display: none;
  }
}

@media (max-width: 575px) {
  .atlas-page {
    padding-right: 18px;
    padding-left: 18px;
  }

  .atlas-title {
    font-size: 30px;
  }

  .atlas-actions {
    grid-template-columns: minmax(0, 1fr) 46px;
  }

  .atlas-actions .atlas-btn--outline {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .atlas-related__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .atlas-skeleton__plate,
  .atlas-skeleton__line {
    animation: none;
  }
}
</style>
