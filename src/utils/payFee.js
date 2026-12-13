/**
 * 易支付手续费的展示口径（前端唯一实现）
 *
 * 网关在收银台按订单金额加收 `fee_rate`（实测 9%），这笔钱不进商户订单金额。
 * 页面必须在用户点「支付」之前把「商品金额 / 手续费 / 应付合计」拆开，
 * 否则用户会以为平台在收银台临时加价。
 *
 * 金额一律用**整数分**计算，与后端 `utils/pay.js` 的 `calcPayFee` 同口径：
 * `Math.round(fen * rate)`，正数即四舍五入到分。不要用浮点元直接乘。
 */

/** 把 0.09 / 9 / "9%" 统一成 0.09；非法值回落 0 */
export function normalizeFeeRate(value) {
  if (value === null || value === undefined || value === '') return 0
  const raw = typeof value === 'string' ? value.trim().replace(/%$/, '') : value
  const numeric = Number(raw)
  if (!Number.isFinite(numeric) || numeric <= 0) return 0
  const rate = numeric > 1 ? numeric / 100 : numeric
  return rate > 1 ? 0 : rate
}

/** 费率转百分比数值：0.09 → 9；用于文案「手续费（9%）」 */
export function feePercent(rate) {
  return Math.round(normalizeFeeRate(rate) * 10000) / 100
}

/**
 * 拆出商品金额、手续费、应付合计（单位：分）
 * @param {number} baseFen 商品应付金额（分）
 * @param {number} rate 费率，如 0.09
 */
export function calcFeeBreakdown(baseFen, rate) {
  const base = Number.isFinite(Number(baseFen)) && Number(baseFen) > 0 ? Math.round(Number(baseFen)) : 0
  const safeRate = normalizeFeeRate(rate)
  const feeFen = safeRate > 0 ? Math.round(base * safeRate) : 0
  return { baseFen: base, feeFen, totalFen: base + feeFen, rate: safeRate }
}
