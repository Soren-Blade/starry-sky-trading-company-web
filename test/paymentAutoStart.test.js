import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { SRC_DIR } from './render.mjs'

/**
 * 订单支付台：打开即展示二维码。
 *
 * 入口（od-pay-cta / pay=1）只负责展开支付台；支付台自己先查已有支付单，
 * 没有可恢复的 pending 二维码时才自动建单。必须避免两个旧问题：
 * 1. 展开后停在空态，要求用户再点一次「立即支付」；
 * 2. 自动建单抢在 refreshStatus 前面，重复创建或对已支付订单再建单。
 */

const read = (relPath) => readFileSync(join(SRC_DIR, `../${relPath}`), 'utf8')
const PANEL = read('src/components/PaymentPanel.vue')
const ORDER_DETAIL = read('src/pages/OrderDetail.vue')
const PAYMENT_API = read('src/api/ask/payment.js')

test('支付台支持 autoStart，并在自动建单前先恢复已有支付单', () => {
  assert.match(PANEL, /autoStart:\s*\{\s*type:\s*Boolean,\s*default:\s*false\s*\}/)
  assert.match(
    PANEL,
    /const bootstrap = async \(\) => \{[\s\S]*await refreshStatus\(\)[\s\S]*await handlePay\(\)/,
    'bootstrap 必须先 refreshStatus，再在没有 payload 时自动 handlePay',
  )
  assert.match(PANEL, /onMounted\(\(\) => \{[\s\S]*bootstrap\(\)/, '挂载时必须启动自动支付流程')
})

test('订单详情展开支付台时显式启用 autoStart', () => {
  assert.match(ORDER_DETAIL, /<PaymentPanel[\s\S]*:auto-start="true"[\s\S]*\/>/)
})

test('自动支付台加载时占住二维码位置，失败后提供重试而不是第二个主入口', () => {
  assert.match(PANEL, /pay-panel-body--loading/)
  assert.match(PANEL, /正在生成支付二维码/)
  assert.match(PANEL, /autoStart \? '重新生成二维码' : '立即支付'/)
  assert.match(PANEL, /role="alert"/, '建单失败必须用可被读屏捕获的错误提示')
})

test('支付建单请求给网关留足 30 秒，避免 15 秒默认超时误报失败', () => {
  assert.match(
    PAYMENT_API,
    /request\.post\(`\$\{baseURL\}\/create`, data, \{ timeout: 30000 \}\)/,
  )
})
