import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { renderComponent, createRenderEnv, createPiniaWithState } from './render.mjs'
import { SEARCH_PAGE, SECTIONS } from '../src/constants/content.js'

/**
 * 搜索（商品 + 工具）与热门工具
 *
 * ## 覆盖策略
 *
 * 搜索页与热门工具区块的数据都在 `onMounted` 里取，而 **SSR 不执行 onMounted** ——
 * 因此渲染断言只能覆盖「首屏就能确定」的部分（无关键词的引导态、区块头、加载态）。
 * 数据驱动的分支用**源码契约**兜住：那些断言盯的是「接线有没有被改坏」，
 * 不是「结果对不对」。真正的结果正确性由真实 HTTP 验证覆盖（见下方注释里的说明）。
 */

const __dirname = dirname(fileURLToPath(import.meta.url))
const WEB_ROOT = join(__dirname, '..')

const read = (rel) => readFileSync(join(WEB_ROOT, rel), 'utf8')

const SEARCH_SOURCE = read('src/pages/SearchResults.vue')
const HOT_TOOLS_SOURCE = read('src/components/HotToolsSection.vue')
const NAVBAR_SOURCE = read('src/components/Navbar.vue')
const ROUTER_SOURCE = read('src/router/index.js')
const HOME_SOURCE = read('src/pages/Home.vue')
const HOT_SOURCE = read('src/pages/Hot.vue')

/** 带 router + pinia 的渲染环境（页面用 store 与 RouterLink，两者都必须装） */
const renderPage = async (moduleSpec, options = {}) => {
  const { globalComponents, router } = await createRenderEnv()
  const pinia = await createPiniaWithState()
  if (options.path) {
    await router.push(options.path)
    await router.isReady()
  }
  return renderComponent(moduleSpec, { ...options, plugins: [router, pinia], globalComponents })
}

// ══════════════════════════════════════════════════════════
// 路由
// ══════════════════════════════════════════════════════════

test('搜索结果页有独立路由，关键词走 query（可分享、可收藏）', () => {
  assert.match(ROUTER_SOURCE, /path: '\/search'/, '要有 /search 路由')
  assert.match(ROUTER_SOURCE, /name: 'SearchResults'/)
  assert.match(ROUTER_SOURCE, /import\('@\/pages\/SearchResults\.vue'\)/)

  // 不用 /search/:q —— 路径段里的中文与特殊字符会带来额外的编码问题
  assert.equal(/path: '\/search\/:/.test(ROUTER_SOURCE), false, '关键词不该放进路径段')
  assert.match(SEARCH_SOURCE, /route\.query\.q/, '页面从 query 读关键词')
})

test('搜索占位文案仍然是「搜索商品或工具」，但入口已收进全局搜索', () => {
  const CONTENT = read('src/constants/content.js')
  assert.match(CONTENT, /searchPlaceholder: '搜索商品或工具'/)
  assert.match(CONTENT, /placeholder: '搜索商品、工具或页面'/)
  // 顶栏不再内嵌输入框：入口按钮由 GlobalSearch 统一接管
  assert.equal(/class="navbar-search"/.test(NAVBAR_SOURCE), false, '旧的展开式搜索框应已删除')
  assert.match(NAVBAR_SOURCE, /<GlobalSearch ref="globalSearchRef" \/>/)
})

// ══════════════════════════════════════════════════════════
// 搜索页：首屏可确定的部分
// ══════════════════════════════════════════════════════════

test('没有关键词：给出引导，而不是发请求或显示空白', async () => {
  const html = await renderPage('pages/SearchResults.vue', { path: '/search' })

  assert.ok(html.includes(SEARCH_PAGE.emptyKeywordTitle), '要有引导标题')
  assert.ok(html.includes(SEARCH_PAGE.emptyKeywordHint), '要有引导说明')
  assert.ok(html.includes(SEARCH_PAGE.goHot), '要给出可走的入口')
  // 分区用 id 判断，不用「商品」这个词 —— 引导文案里本来就有「商品和工具会一起搜」
  assert.equal(html.includes('search-products-head'), false, '无关键词时不该渲染商品分区')
  assert.equal(html.includes('search-tools-head'), false, '无关键词时不该渲染工具分区')
})

test('有关键词：标题回显关键词', async () => {
  const html = await renderPage('pages/SearchResults.vue', { path: '/search?q=iPhone' })

  assert.ok(html.includes('iPhone'), '标题里要回显关键词')
  assert.equal(html.includes(SEARCH_PAGE.emptyKeywordTitle), false, '有关键词时不该出现引导态')
})

// ══════════════════════════════════════════════════════════
// 搜索页：两个分区的接线
// ══════════════════════════════════════════════════════════

test('两个分区各查各的接口，且都用 keyword（服务端搜索，不拉全量）', () => {
  const at = SEARCH_SOURCE.indexOf('const loadProducts = async (text) => {')
  const products = SEARCH_SOURCE.slice(at, SEARCH_SOURCE.indexOf('const loadTools', at))
  const toolsAt = SEARCH_SOURCE.indexOf('const loadTools = async (text) => {')
  const tools = SEARCH_SOURCE.slice(toolsAt, SEARCH_SOURCE.indexOf('const load = async', toolsAt))

  assert.match(products, /api\.getProducts\(\{[\s\S]*?keyword: text/)
  assert.match(tools, /api\.getTools\(\{ keyword: text/)
  // 商品搜索保留「缺货也返回」：搜索要回答「有没有这件东西」，由卡片自己标注缺货
  assert.match(products, /in_stock: 'all'/)
  assert.match(products, /status: 'all'/)
})

test('两个分区互不拖累：用 allSettled，且各自 try/catch', () => {
  const at = SEARCH_SOURCE.indexOf('const load = async (text) => {')
  const body = SEARCH_SOURCE.slice(at, SEARCH_SOURCE.indexOf('// 同一页面内再次搜索', at))

  assert.match(body, /Promise\.allSettled\(/, '一个分区失败不能让另一个也消失')
  assert.equal(/Promise\.all\(/.test(body), false, '不能用 all')

  // 各自把异常转成自己的 error 状态，因此 allSettled 里不会有 rejected
  assert.match(SEARCH_SOURCE, /productsError\.value = error\?\.message/)
  assert.match(SEARCH_SOURCE, /toolsError\.value = error\?\.message/)
})

test('空关键词不请求（只清空并返回）', () => {
  const at = SEARCH_SOURCE.indexOf('const load = async (text) => {')
  const body = SEARCH_SOURCE.slice(at, SEARCH_SOURCE.indexOf('// 同一页面内再次搜索', at))
  assert.match(body, /if \(!text\) \{[\s\S]*?return/)
})

test('同一页内再次搜索：监听 query，而不是只靠 onMounted', () => {
  // 只改 query 不会重新挂载组件，因此必须 watch
  assert.match(SEARCH_SOURCE, /watch\(keyword, \(text\) => \{\s*load\(text\)/)
  assert.match(SEARCH_SOURCE, /onMounted\(\(\) => \{\s*load\(keyword\.value\)/)
})

test('每类最多展示多少条来自 constants，不在页面里另写一个数字', () => {
  assert.match(SEARCH_SOURCE, /const LIMIT = SEARCH_PAGE\.limit/)
  assert.equal(typeof SEARCH_PAGE.limit, 'number')
})

test('两个分区各有自己的加载 / 错误 / 空态', () => {
  for (const marker of [
    'productsLoading',
    'productsError',
    'SEARCH_PAGE.productEmpty(keyword)',
    'toolsLoading',
    'toolsError',
    'SEARCH_PAGE.toolEmpty(keyword)',
  ]) {
    assert.ok(SEARCH_SOURCE.includes(marker), `搜索页应包含 ${marker}`)
  }
})

test('工具搜索必须先有身份：无身份给登录引导，而不是发一个必然 401 的请求', () => {
  // 实测：/toolApi/getTools 无 token 返回 401。访客由 App.vue 的 init 自动创建，
  // 因此只有「刚退出登录」这一种情况没有身份 —— 那时若不判断，
  // 用户看到的是「工具加载失败：token已失效或已过期」，像是页面坏了
  const at = SEARCH_SOURCE.indexOf('const loadTools = async (text) => {')
  const body = SEARCH_SOURCE.slice(at, SEARCH_SOURCE.indexOf('const load = async', at))

  const guardAt = body.indexOf('if (!userStore.userId)')
  const requestAt = body.indexOf('api.getTools(')
  assert.ok(guardAt > -1, '必须有身份判断')
  assert.ok(guardAt < requestAt, '身份判断必须在发请求之前')
  assert.match(body, /toolsNeedIdentity\.value = true/)
  assert.match(SEARCH_SOURCE, /SEARCH_PAGE\.toolNeedIdentity/)
})

test('身份就绪后补一次工具搜索（在结果页登录后不该一直停在引导态）', () => {
  assert.match(SEARCH_SOURCE, /watch\(\s*\(\) => userStore\.userId,[\s\S]*?loadTools\(keyword\.value\)/)
})

test('热门工具：有身份走个性化接口，没身份走公开目录（游客也要看得见）', () => {
  const at = HOT_TOOLS_SOURCE.indexOf('async function loadTools() {')
  assert.ok(at > -1)
  const body = HOT_TOOLS_SOURCE.slice(at, HOT_TOOLS_SOURCE.indexOf('} finally', at))

  // 4.35.0：没有身份不再跳过请求，而是降到公开目录 —— 首页工具区在游客登录返回前
  // 也不该空着；付费工具在公开目录里只有 locked/gate，点进去再登录或激活。
  assert.match(body, /const hasIdentity = Boolean\(userStore\.userId\)/, '必须先判身份')
  assert.match(body, /await api\.getTools\(/, '有身份走个性化列表')
  assert.match(body, /await api\.getPublicTools\(/, '没身份走公开目录')
  assert.match(HOT_TOOLS_SOURCE, /watch\(\s*\(\) => userStore\.userId/)
})

test('热门工具：个性化接口失败时再降一级到公开目录', () => {
  // 4.35.0：token 过期 / 接口 5xx 时，首页工具区不该整块消失。
  // 公开目录给的是同一批工具（只是没有权益与收藏标记），所以失败一次后要再试公开目录。
  const at = HOT_TOOLS_SOURCE.indexOf('async function loadTools() {')
  const body = HOT_TOOLS_SOURCE.slice(at, HOT_TOOLS_SOURCE.indexOf('} finally', at))

  assert.match(body, /if \(hasIdentity\) \{[\s\S]*?await api\.getPublicTools\(query\)/, '失败后要有公开目录兜底')
  assert.equal(/notify\.error/.test(body), false, '兜底失败也要静默')
})

test('工具卡片带上授权状态（需卡密的工具在搜索结果里也要显示「立即激活」）', () => {
  assert.match(SEARCH_SOURCE, /:has-entitlement="hasEntitlement\(tool\)"/)
  assert.match(SEARCH_SOURCE, /const hasEntitlement = \(tool\) => \{/)
  // 与工具页同一套判断：免费工具永远算可用
  assert.match(SEARCH_SOURCE, /if \(tool\.requires_card !== true\) return true/)
})

// ══════════════════════════════════════════════════════════
// 热门工具
// ══════════════════════════════════════════════════════════

test('热门工具按收藏数排序（用后端的 sort_by，不在前端重排）', () => {
  assert.match(HOT_TOOLS_SOURCE, /sort_by: 'collection_count'/)
  assert.match(HOT_TOOLS_SOURCE, /sort_order: 'desc'/)
  assert.equal(/\.sort\(/.test(HOT_TOOLS_SOURCE), false, '不该在前端再排一次')
})

test('首页与热卖榜都挂上了热门工具', () => {
  assert.match(HOME_SOURCE, /<HotToolsSection \/>/)
  assert.match(HOT_SOURCE, /<HotToolsSection variant="board" \/>/)
})

test('取不到工具就整块不渲染，不留空壳', () => {
  assert.match(HOT_TOOLS_SOURCE, /const shouldRender = computed/)
  assert.match(HOT_TOOLS_SOURCE, /v-if="shouldRender"/)

  // 取数失败必须静默：热门工具是补充内容，首页不该为它弹错误。
  // 只看**取数那段** try/catch —— 收藏失败另说（那是用户主动操作，必须给反馈）
  const at = HOT_TOOLS_SOURCE.indexOf('const hasIdentity = Boolean(userStore.userId)')
  assert.ok(at > -1)
  const fetchBlock = HOT_TOOLS_SOURCE.slice(at, HOT_TOOLS_SOURCE.indexOf('} finally', at))
  assert.match(fetchBlock, /failed\.value = true/)
  assert.equal(/notify\.error/.test(fetchBlock), false, '取数失败不该弹错误提示')
})

test('工具区块始终带自己的区块头（榜单页的页头只讲商品）', () => {
  // 区块头**不带 v-if**：榜单变体也要它。开标签后可能跟一个 `#action` 出口插槽
  // （「查看全部工具」），所以这里只钉住开标签，不要求自闭合。
  assert.match(HOT_TOOLS_SOURCE, /<SectionHeader v-bind="SECTIONS\.hotTools">/)
  assert.equal(/v-if="!isBoard"/.test(HOT_TOOLS_SOURCE), false, '不该按变体隐藏区块头')
  assert.equal(typeof SECTIONS.hotTools?.title, 'string')
})

test('搜索关键词不得进 store：否则首页商品列表会一直按它过滤（用户报的 bug）', () => {
  // 症状：在导航栏搜索 → 打开 /search → 点「首页」，下面的商品列表还是搜索后的结果。
  // 根因是把**瞬态的输入框内容**放进了全局状态，而首页栅格会读它。
  // 修法是把关键词留在组件内，并删掉那个 store 字段（连读它的 getter 一起删），
  // 这样就没有「重新接回 store」的机会。
  const SHOP_SOURCE = read('src/stores/shop.js')

  assert.equal(/searchKeyword/.test(SHOP_SOURCE), false, 'shop store 不该再有搜索关键词字段')
  assert.equal(/filteredProducts/.test(SHOP_SOURCE), false, '也不该再有按关键词过滤的 getter')
  assert.equal(/setSearchKeyword/.test(SHOP_SOURCE), false, '更不该留有写入它的 action')

  // 关键词是组件内的局部状态：顶栏交给 GlobalSearch，搜索页自己读 query
  const GLOBAL_SEARCH = read('src/components/GlobalSearch.vue')
  assert.match(GLOBAL_SEARCH, /const query = ref\(''\)/, '全局搜索关键词应是局部 ref')
  assert.equal(/shopStore\.setSearchKeyword/.test(NAVBAR_SOURCE), false, '导航栏不该再写 store')
  assert.equal(/const keyword = ref\(''\)/.test(NAVBAR_SOURCE), false, '旧的局部 keyword 应已删除')

  // 首页区块直接读完整列表。断言前先去掉注释 ——
  // 说明「曾经读过 filteredProducts」的注释不算残留引用
  // 首页区块直接读完整列表（4.35.0 起只截前 8 件做目录位，但不参与搜索过滤）
  const HOT_PRODUCTS_SOURCE = read('src/components/HotProductsSection.vue').replace(/\/\*[\s\S]*?\*\//g, '')
  assert.match(HOT_PRODUCTS_SOURCE, /shopInfo\.value/)
  assert.match(HOT_PRODUCTS_SOURCE, /slice\(0, HOME_PREVIEW_LIMIT\)/)
  assert.equal(/filteredProducts/.test(HOT_PRODUCTS_SOURCE), false, '首页区块不该再读过滤后的列表')
})

test('全局搜索把关键词带到结果页：/search?q=，空关键词不跳', () => {
  const GLOBAL_SEARCH = read('src/components/GlobalSearch.vue')

  assert.match(GLOBAL_SEARCH, /path: '\/search', query: \{ q: trimmed \}/, '结果页关键词走 query')
  assert.equal(/shopStore\.searchKeyword/.test(GLOBAL_SEARCH), false, '不该读 store 里的关键词')
})

// ══════════════════════════════════════════════════════════
// 区块容器：`.section-inner` 必须是全局类
// ══════════════════════════════════════════════════════════

test('.section-inner 必须定义在共享层（scoped 里定义等于只对一个组件生效）', () => {
  // 这是用户报的「热门工具排版 bug」的根因：`.section-inner` 原先只在
  // CategoriesSection 与 HotProductsSection 的 <style scoped> 里各写一份 ——
  // scoped 样式只作用于本组件，于是新区块复用这个类名时拿到的是**零样式**：
  // 不限宽、不居中、没有内边距，整块内容横向铺满视口，与上方区块对不齐。
  const GLOBAL_CSS = read('src/assets/styles/global.css')

  assert.match(GLOBAL_CSS, /^\.section-inner \{/m, '共享层要有 .section-inner')
  const rule = GLOBAL_CSS.slice(GLOBAL_CSS.indexOf('.section-inner {'))
  const body = rule.slice(0, rule.indexOf('}'))
  assert.match(body, /max-width: var\(--container-max\)/, '限宽走令牌')
  assert.match(body, /margin: 0 auto/, '要居中')
  assert.match(body, /padding: 0 var\(--container-padding\)/, '要有两侧内边距')

  // 各组件不得再各写一份
  for (const rel of [
    'src/components/CategoriesSection.vue',
    'src/components/HotProductsSection.vue',
    'src/components/HotToolsSection.vue',
  ]) {
    assert.equal(
      /^\.section-inner \{/m.test(read(rel)),
      false,
      `${rel} 不该再重复定义 .section-inner`
    )
  }
})

test('使用 .section-inner 的区块都能拿到它（模板里确实用了这个类名）', () => {
  for (const rel of [
    'src/components/CategoriesSection.vue',
    'src/components/HotProductsSection.vue',
    'src/components/HotToolsSection.vue',
  ]) {
    assert.match(read(rel), /class="section-inner"/, `${rel} 应使用共享容器类`)
  }
})

test('热门工具不再压「上榜名次」角标（左上角被「新」占用，且与商品榜镜像）', () => {
  assert.equal(/tools-rank/.test(HOT_TOOLS_SOURCE.replace(/\/\*[\s\S]*?\*\//g, '')), false,
    '模板/样式里不该再有 tools-rank（注释里说明原因不算）')
  assert.equal(/position: relative/.test(HOT_TOOLS_SOURCE), false, '格子里没有绝对定位元素了')
})

test('热卖榜页头的计数仍然只数商品（页头文案说的就是商品）', () => {
  const at = HOT_SOURCE.indexOf('const hitCount = computed')
  assert.ok(at > -1)
  assert.match(HOT_SOURCE.slice(at, at + 120), /shopInfo\.value \|\| \[\]\)\.length/)
})

test('热门工具是首屏就存在的区块（SSR 能渲染出区块头与加载态）', async () => {
  const html = await renderPage('components/HotToolsSection.vue', {})

  assert.ok(html.includes(SECTIONS.hotTools.title), `应渲染区块头「${SECTIONS.hotTools.title}」`)
  assert.ok(html.includes('class="u-spinner"') || html.includes('u-spinner'), '首屏是加载态')
})
