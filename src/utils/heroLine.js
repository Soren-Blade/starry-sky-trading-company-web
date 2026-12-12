/**
 * 首屏那一行「此刻」的拼装。
 *
 * 服务端只说「讲哪几件事」（parts）以及这些事需要的事实（params），
 * 措辞、连接词、语言都在前端词条里——所以切语言时这一行能立即重拼，
 * 不用重新请求。把它从组件里抽出来，是为了能在 Node 里直接测：
 * 组件只负责取数、打字、渲染。
 *
 * 这里所有函数都不碰 Vue、不碰 i18n 单例，依赖靠参数注入：
 *   translate(key, fallback, params)  —— 项目里的词条封装
 *   formatNumber(value)               —— 按当前 locale 格式化数字
 * 这样测试可以喂真实词条，也可以喂假翻译，验证「怎么拼」而不是「怎么取词」。
 */

/** 名字超过这个长度就截断：再长会把首屏那一行撑成两行 */
export const NAME_LIMIT = 14

export function clipName(name = '') {
  const text = String(name || '').trim()
  if (!text) return ''
  return text.length > NAME_LIMIT ? `${text.slice(0, NAME_LIMIT)}…` : text
}

/** 6 档时段，与服务端 heroPersona 的 DAYPARTS 同口径（5 点起算 dawn） */
export function periodOfHour(hour) {
  if (!Number.isFinite(hour)) return 'night'
  if (hour < 5) return 'night'
  if (hour < 8) return 'dawn'
  if (hour < 11) return 'morning'
  if (hour < 13) return 'noon'
  if (hour < 18) return 'afternoon'
  if (hour < 22) return 'evening'
  return 'night'
}

/**
 * 片段 → 词条。
 * 返回空串的片段会被 composeHeroLine 丢掉（占位符缺值就整段不说，不造假）。
 */
export function fragmentOf(part, params = {}, ctx = {}) {
  const { translate = () => '', formatNumber = (value) => String(value ?? ''), name = '' } = ctx
  const p = params || {}

  switch (part) {
    case 'period': {
      const greeting = translate(`hero.line.period.${p.period}`, '')
      if (!greeting) return ''
      /* 问候语带名字：登录用户「晚上好，Alps」，游客「晚上好，欢迎您」 */
      return name
        ? translate('hero.line.greeting', '{greeting}，{name}', { greeting, name: clipName(name) })
        : translate('hero.line.greetingGuest', '{greeting}，欢迎您', { greeting })
    }
    case 'season':
      return translate(`hero.line.season.${p.season}`, '')
    case 'categories':
      return p.categories > 0
        ? translate('hero.line.categories', '{n} 个品类', { n: formatNumber(p.categories) })
        : ''
    case 'shelf':
      return p.shelf > 0
        ? translate('hero.line.shelf', '{n} 件在架', { n: formatNumber(p.shelf) })
        : ''
    case 'hours':
      if (p.open) return translate('hero.line.hoursOpen', '营业到 {h}', { h: p.closeHour })
      return translate('hero.line.hoursClosed', '{h} 开门', { h: p.openHour })
    case 'member':
      return p.member ? translate('hero.line.member', '会员') : ''
    case 'points':
      return p.member && p.points > 0
        ? translate('hero.line.points', '{n} 积分', { n: formatNumber(p.points) })
        : ''
    case 'hello':
      return translate('hero.line.hello', '欢迎来星辰商行，慢慢看')
    default:
      return ''
  }
}

/**
 * 拼一行。问候语自带逗号，所以首段是 period 时后面一律「 · 」；
 * 首段不是问候语时，第一段之后接「，」，之后再「 · 」。
 */
export function composeHeroLine(line = {}, ctx = {}) {
  const { parts = [], params = {} } = line || {}
  const { translate = () => '' } = ctx
  const usable = parts.filter((part) => fragmentOf(part, params, ctx))
  if (!usable.length) return ''

  return usable.reduce((acc, part, index) => {
    const fragment = fragmentOf(part, params, ctx)
    if (!index) return fragment
    const joiner = index === 1 && usable[0] !== 'period'
      ? translate('hero.line.gap', '，')
      : translate('hero.line.sep', ' · ')
    return acc + joiner + fragment
  }, '')
}

/**
 * 接口没回来 / 失败时的本地兜底：只用本地已有的商品数、品类数与钟点。
 * 返回 { parts, params }，交给 composeHeroLine 拼——这样兜底句也吃同一套词条。
 */
export function buildFallbackLine({ hour = 0, shelf = 0, categories = 0, openHour = '09:00', closeHour = '22:00' } = {}) {
  const parts = ['period']
  if (shelf > 0) parts.push('shelf')
  if (categories > 0) parts.push('categories')
  return {
    parts,
    params: {
      period: periodOfHour(hour),
      shelf,
      categories,
      open: hour >= 9 && hour < 22,
      openHour,
      closeHour,
    },
  }
}
