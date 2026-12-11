import request from '../request'

/**
 * 首页人格位（1.6.0，契约 §4.22）
 *
 * **本接口对游客开放**（`/heroApi` 不带 `requireRegisteredAccount`），
 * 但返回是按身份分档的：
 *   - 游客 / 非会员 → `data = {}`，**`benefits` 整块缺席**（不是 `null`、
 *     也不是一堆 0）。前端据此决定「不展示会员速览」，不要用 `benefits === null` 判。
 *   - 会员 → `data.benefits`，且里面的键还有细分：
 *     `coupons` / `coupon_expiring` **为 0 时不下发**、
 *     `checkin_available` **只在 true 时下发**（与 `checkin_points` 同现）。
 *
 * 也就是说「键在不在」本身携带信息（L2 纪律），消费时用 `'key' in benefits` 或
 * `!== undefined` 判断，不要一律 `|| 0` —— 那会把「没有」读成「0 张券」。
 */
const baseURL = '/heroApi'

/** 人格位。当前只落地 `benefits` 分块，其余字段属 hero-persona 接入工程 */
function getHeroPersona() {
  return request.get(`${baseURL}/getHeroPersona`)
}

/**
 * 首屏「此刻的一句」（4.53.0，契约 §4.40）
 *
 * 公开接口，按时段 / 季节 / 天气 / 身份拼出 4–6 条候选，**前端随机挑一条**渲染，
 * 所以每次加载看到的话不一样。参数里的品类数、在架数、积分都只是话术素材，
 * 不是权限，可以明文带上；天气拿不到就不传，服务端会省略带天气的句子。
 *
 * 与上面的 `getHeroPersona` 不是一回事：那个是会员速览（权益/积分/券），
 * 这个是首屏文案池，别把两者的返回结构混用。
 */
function getHeroLine(params = {}) {
    return request.get('/toolApi/public/hero/persona', { params })
}

export { getHeroPersona, getHeroLine }

export default { getHeroPersona, getHeroLine }
