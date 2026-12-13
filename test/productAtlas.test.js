import test from 'node:test'
import assert from 'node:assert/strict'

import {
  archiveNo,
  savingsAmount,
  atlasStage,
  formatWeight,
  formatListedDate,
  formatDimensions,
  buildSpecRows,
  fillCopy,
} from '../src/utils/productAtlas.js'

const LABELS = {
  code: '商品编号',
  category: '品类',
  type: '形态',
  stock: '库存',
  weight: '重量',
  dimensions: '尺寸',
  listed: '上架日期',
}

test('archiveNo：优先商品编码，其次补零 id，缺失给破折号', () => {
  assert.equal(archiveNo({ product_code: ' sku-iphone15 ' }), 'SKU-IPHONE15')
  assert.equal(archiveNo({ id: 7 }), '0007')
  assert.equal(archiveNo({ product_code: '', id: 42 }), '0042')
  assert.equal(archiveNo({ id: 0 }), '—')
  assert.equal(archiveNo(null), '—')
})

test('savingsAmount：只在原价确实更高时计算，并按分四舍五入', () => {
  assert.equal(savingsAmount({ price: 7999, original_price: 8999 }), 1000)
  assert.equal(savingsAmount({ price: 99.9, original_price: 199.99 }), 100.09)
  assert.equal(savingsAmount({ price: 100, original_price: 100 }), 0)
  assert.equal(savingsAmount({ price: 200, original_price: 100 }), 0)
  assert.equal(savingsAmount({ price: 100 }), 0)
  assert.equal(savingsAmount(null), 0)
})

test('atlasStage：订单确认优先于已加购，创建订单为第四步', () => {
  assert.equal(atlasStage(), 1)
  assert.equal(atlasStage({ added: true }), 2)
  assert.equal(atlasStage({ added: true, checkoutOpen: true }), 3)
  assert.equal(atlasStage({ added: true, checkoutOpen: true, orderCreated: true }), 4)
})

test('formatWeight：整数不带小数点，负数/空值不输出', () => {
  assert.equal(formatWeight(1.2), '1.2')
  assert.equal(formatWeight('10'), '10')
  assert.equal(formatWeight(1.005), '1')
  assert.equal(formatWeight(0), '')
  assert.equal(formatWeight(-3), '')
  assert.equal(formatWeight('abc'), '')
})

test('formatListedDate：只取 YYYY-MM-DD，非法日期为空', () => {
  assert.equal(formatListedDate('2026-12-13T10:00:00.000Z'), '2026-12-13')
  assert.equal(formatListedDate('not-a-date'), '')
  assert.equal(formatListedDate(null), '')
})

test('formatDimensions：字符串 / 数组 / 对象三种历史写法', () => {
  assert.equal(formatDimensions('30 × 20 × 10 cm'), '30 × 20 × 10 cm')
  assert.equal(formatDimensions([30, 20, 10]), '30 × 20 × 10')
  assert.equal(formatDimensions({ length: 30, width: 20, unit: 'cm' }), '30 × 20 cm')
  assert.equal(formatDimensions({ unit: 'cm' }), '')
  assert.equal(formatDimensions(null), '')
})

test('buildSpecRows：只输出有值的行，库存负数整行不渲染', () => {
  const rows = buildSpecRows(
    {
      product_code: 'sku-1',
      stock_quantity: 47,
      weight_kg: 0.22,
      dimensions: { length: 15, width: 8, unit: 'cm' },
      created_at: '2026-01-02T03:04:05.000Z',
    },
    { labels: LABELS, categoryName: '手机', goodsTypeLabel: '实物', stockUnit: '件' }
  )

  assert.deepEqual(
    rows.map((row) => row.key),
    ['code', 'category', 'type', 'stock', 'weight', 'dimensions', 'listed']
  )
  assert.equal(rows.find((row) => row.key === 'code').value, 'SKU-1')
  assert.equal(rows.find((row) => row.key === 'stock').value, '47 件')
  assert.equal(rows.find((row) => row.key === 'weight').value, '0.22 kg')
  assert.equal(rows.find((row) => row.key === 'listed').value, '2026-01-02')

  const sparse = buildSpecRows(
    { stock_quantity: -1, weight_kg: 0 },
    { labels: LABELS, categoryName: '', goodsTypeLabel: '', stockUnit: '件' }
  )
  assert.deepEqual(sparse, [], '没有任何有效字段时不应补「暂无」行')
})

test('fillCopy：替换占位符，缺参数时保留原文，非字符串给空串', () => {
  assert.equal(fillCopy('立省 {amount}', { amount: '¥1,000.00' }), '立省 ¥1,000.00')
  assert.equal(fillCopy('第 {stage} 步，共 {total} 步', { stage: 2 }), '第 2 步，共 {total} 步')
  assert.equal(fillCopy('不需要参数'), '不需要参数')
  assert.equal(fillCopy(null), '')
})
