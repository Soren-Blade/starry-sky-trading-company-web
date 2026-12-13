import test from 'node:test'
import assert from 'node:assert/strict'
import { canConfirmComplete } from '../src/constants/order.js'

/**
 * 支付回归：待付款订单不能靠「确认完成」绕过支付。
 *
 * 之前未配置支付通道时这里返回 true，用户点两下就能把商品拿走；
 * 支付配置读不到并不等于免单。
 */
test('canConfirmComplete：只有已支付（paid）可以确认完成', () => {
  assert.equal(canConfirmComplete('paid'), true)
  assert.equal(canConfirmComplete('pending'), false)
  assert.equal(canConfirmComplete('completed'), false)
  assert.equal(canConfirmComplete('cancelled'), false)
  assert.equal(canConfirmComplete('refunded'), false)
})

test('canConfirmComplete：旧调用传了 payEnabled 也不能放行 pending', () => {
  assert.equal(canConfirmComplete('pending', false), false)
  assert.equal(canConfirmComplete('pending', true), false)
})
