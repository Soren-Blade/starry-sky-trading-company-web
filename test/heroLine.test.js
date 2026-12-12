import test from 'node:test'
import assert from 'node:assert/strict'

import zh from '../src/i18n/locales/zh-CN.js'
import en from '../src/i18n/locales/en-US/common.js'
import {
  NAME_LIMIT,
  buildFallbackLine,
  clipName,
  composeHeroLine,
  periodOfHour,
} from '../src/utils/heroLine.js'

const interpolate = (template, params) =>
  String(template).replace(/\{(\w+)\}/g, (whole, key) =>
    params && params[key] != null ? String(params[key]) : whole)

/** 用真实词条做一个 translate：验证「怎么拼」，也验证词条本身没走样 */
const fromDict = (dict) => (key, fallback, params) => {
  const value = key.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), dict)
  return interpolate(value ?? fallback, params)
}

const zhRoot = zh.hero?.line ? zh : { hero: { line: zh.line } }
const zhTranslate = fromDict(zhRoot)
const enTranslate = fromDict(en)
const ctxOf = (translate, name = '') => ({ translate, name, formatNumber: (n) => String(n) })

test('clipName：首尾空格去掉，超过 14 字截断并加省略号', () => {
  assert.equal(NAME_LIMIT, 14)
  assert.equal(clipName(''), '')
  assert.equal(clipName('  Alps  '), 'Alps')
  const fourteen = '一二三四五六七八九十一二三四'
  assert.equal(clipName(fourteen), fourteen)
  const fifteen = '一二三四五六七八九十一二三四五'
  assert.equal(clipName(fifteen), `${fourteen}…`)
})

test('periodOfHour：六档边界与非法值', () => {
  assert.equal(periodOfHour(5), 'dawn')
  assert.equal(periodOfHour(7), 'dawn')
  assert.equal(periodOfHour(8), 'morning')
  assert.equal(periodOfHour(10), 'morning')
  assert.equal(periodOfHour(12), 'noon')
  assert.equal(periodOfHour(17), 'afternoon')
  assert.equal(periodOfHour(21), 'evening')
  assert.equal(periodOfHour(22), 'night')
  assert.equal(periodOfHour(3), 'night')
  assert.equal(periodOfHour(Number.NaN), 'night')
})

test('中文：问候语带名字，后面一律「 · 」', () => {
  const line = composeHeroLine(
    {
      parts: ['period', 'shelf', 'categories'],
      params: { period: 'evening', shelf: 11, categories: 4 },
    },
    ctxOf(zhTranslate, '阿尔卑斯'),
  )
  assert.equal(line, '晚上好，阿尔卑斯 · 11 件在架 · 4 个品类')
})

test('游客：没有名字时走「欢迎您」', () => {
  const line = composeHeroLine(
    { parts: ['period', 'shelf'], params: { period: 'evening', shelf: 11 } },
    ctxOf(zhTranslate, ''),
  )
  assert.equal(line, '晚上好，欢迎您 · 11 件在架')
})

test('英文：同一份 parts 换成英文词条与逗号', () => {
  const line = composeHeroLine(
    {
      parts: ['period', 'shelf', 'categories'],
      params: { period: 'evening', shelf: 11, categories: 4 },
    },
    ctxOf(enTranslate, 'Alps'),
  )
  assert.equal(line, 'Good evening, Alps · 11 in stock · 4 categories')
})

test('首段不是问候语时，第二段前用「，」而不是「 · 」', () => {
  const line = composeHeroLine(
    { parts: ['shelf', 'categories'], params: { shelf: 11, categories: 4 } },
    ctxOf(zhTranslate),
  )
  assert.equal(line, '11 件在架，4 个品类')
})

test('营业状态：开着说营业到几点，关着说几点开门', () => {
  const open = composeHeroLine(
    { parts: ['period', 'hours'], params: { period: 'evening', open: true, openHour: '09:00', closeHour: '22:00' } },
    ctxOf(zhTranslate),
  )
  const closed = composeHeroLine(
    { parts: ['period', 'hours'], params: { period: 'night', open: false, openHour: '09:00', closeHour: '22:00' } },
    ctxOf(zhTranslate),
  )
  assert.equal(open, '晚上好，欢迎您 · 营业到 22:00')
  assert.equal(closed, '夜深了，欢迎您 · 09:00 开门')
})

test('缺数据整段不说：0 品类/0 在架/非会员的积分都不出现', () => {
  const line = composeHeroLine(
    { parts: ['period', 'categories', 'shelf', 'points'], params: { period: 'morning', categories: 0, shelf: 0, points: 320 } },
    ctxOf(zhTranslate),
  )
  assert.equal(line, '早上好，欢迎您')
})

test('会员 + 积分：首段是问候语时仍用「 · 」，不再叠逗号', () => {
  const line = composeHeroLine(
    { parts: ['period', 'member', 'points'], params: { period: 'evening', member: true, points: 320 } },
    ctxOf(zhTranslate),
  )
  assert.equal(line, '晚上好，欢迎您 · 会员 · 320 积分')
})

test('未知片段被忽略，不会留下多余的连接词', () => {
  const line = composeHeroLine(
    { parts: ['period', 'weather', 'shelf'], params: { period: 'evening', shelf: 11 } },
    ctxOf(zhTranslate),
  )
  assert.equal(line, '晚上好，欢迎您 · 11 件在架')
})

test('全部片段都空时返回空串（不输出半句话）', () => {
  assert.equal(composeHeroLine({ parts: ['period'], params: {} }, ctxOf(zhTranslate)), '')
  assert.equal(composeHeroLine({ parts: [], params: {} }, ctxOf(zhTranslate)), '')
  assert.equal(composeHeroLine(undefined, ctxOf(zhTranslate)), '')
})

test('兜底句：按钟点给时段，有数据才带事实', () => {
  const night = buildFallbackLine({ hour: 21, shelf: 11, categories: 4 })
  assert.deepEqual(night.parts, ['period', 'shelf', 'categories'])
  assert.equal(night.params.period, 'evening')
  assert.equal(night.params.open, true)

  const closed = buildFallbackLine({ hour: 3 })
  assert.deepEqual(closed.parts, ['period'])
  assert.equal(closed.params.period, 'night')
  assert.equal(closed.params.open, false)

  assert.equal(
    composeHeroLine(night, ctxOf(zhTranslate, '阿尔卑斯')),
    '晚上好，阿尔卑斯 · 11 件在架 · 4 个品类',
  )
})
