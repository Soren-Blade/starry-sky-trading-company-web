/**
 * 商品档案页的纯逻辑
 *
 * 详情页要展示「编号 / 省额 / 规格 / 流程高亮」四件事，全部可从前端已有字段
 * 推出。抽在这里是为了两件事：
 *
 * 1. 空字段、非法重量、负库存这些边界能直接单测，不用起浏览器；
 * 2. 页面只负责排版，不把「字段缺失时显示什么」散落在模板表达式里。
 */

/** 文案占位符：`{count}` 这类 token 用参数替换；缺参数时保留原文，便于发现漏传 */
export function fillCopy(template, params = {}) {
  if (typeof template !== 'string') return ''
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match
  )
}

/** 编号：优先商品编码，其次补零的商品 id；都没有时返回破折号 */
export function archiveNo(product) {
  const code = product?.product_code
  if (typeof code === 'string' && code.trim()) return code.trim().toUpperCase()
  if (typeof code === 'number' && Number.isFinite(code)) return String(code)

  const id = Number(product?.id)
  if (Number.isFinite(id) && id > 0) return String(Math.trunc(id)).padStart(4, '0')
  return '—'
}

/** 相对原价省下的金额；没有原价、原价不高于现价时返回 0（不编造优惠） */
export function savingsAmount(product) {
  const price = Number(product?.price)
  const original = Number(product?.original_price)
  if (!Number.isFinite(price) || !Number.isFinite(original) || original <= price) return 0
  return Math.round((original - price) * 100) / 100
}

/** 四步流程的当前步骤：1 浏览 / 2 已加购 / 3 订单确认 / 4 已创建订单 */
export function atlasStage({ added = false, checkoutOpen = false, orderCreated = false } = {}) {
  if (orderCreated) return 4
  if (checkoutOpen) return 3
  if (added) return 2
  return 1
}

/** 重量：只保留有效数字，最多两位小数；非法/非正数返回空串 */
export function formatWeight(raw) {
  const value = Number(raw)
  if (!Number.isFinite(value) || value <= 0) return ''
  return value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
}

/** 上架日期：只取日期部分；非法值返回空串 */
export function formatListedDate(raw) {
  if (typeof raw !== 'string' && !(raw instanceof Date)) return ''
  const date = raw instanceof Date ? raw : new Date(raw)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

/**
 * 规格行
 *
 * 只输出有值的行 —— 后端没有的字段不补「暂无」，避免把空数据排版成信息。
 * `labels` 由页面按当前语言传入；`stockUnit` 用于库存值后缀。
 */
export function buildSpecRows(product, { labels = {}, categoryName = '', goodsTypeLabel = '', stockUnit = '' } = {}) {
  const rows = []
  const push = (key, label, value) => {
    if (label && value) rows.push({ key, label, value })
  }

  push('code', labels.code, product?.product_code ? String(product.product_code).toUpperCase() : '')
  push('category', labels.category, categoryName)
  push('type', labels.type, goodsTypeLabel)

  const stock = Number(product?.stock_quantity)
  if (Number.isFinite(stock) && stock >= 0) {
    push('stock', labels.stock, `${Math.trunc(stock)}${stockUnit ? ` ${stockUnit}` : ''}`)
  }

  const weight = formatWeight(product?.weight_kg)
  push('weight', labels.weight, weight ? `${weight} kg` : '')

  push('dimensions', labels.dimensions, formatDimensions(product?.dimensions))
  push('listed', labels.listed, formatListedDate(product?.created_at))

  return rows
}

/** dimensions 是 jsonb：字符串 / 数组 / 对象三种历史写法都要能读 */
export function formatDimensions(raw) {
  if (raw === null || raw === undefined) return ''
  if (typeof raw === 'string') return raw.trim()
  if (Array.isArray(raw)) {
    return raw
      .filter((part) => part !== null && part !== undefined && part !== '')
      .map(String)
      .join(' × ')
  }
  if (typeof raw === 'object') {
    const unit = typeof raw.unit === 'string' ? raw.unit.trim() : ''
    const parts = Object.entries(raw)
      .filter(([key, value]) => key !== 'unit' && value !== null && value !== undefined && value !== '')
      .filter(([, value]) => typeof value === 'string' || typeof value === 'number')
      .map(([, value]) => String(value))
    if (!parts.length) return ''
    return unit ? `${parts.join(' × ')} ${unit}` : parts.join(' × ')
  }
  return ''
}
