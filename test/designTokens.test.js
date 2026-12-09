import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { KIT_ALLOWLIST } from './kitAllowlist.js'

const WEB_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.join(WEB_ROOT, 'src')
const VARS = path.join(SRC, 'assets', 'styles', 'variables.css')

const read = (p) => fs.readFileSync(p, 'utf8')
const rel = (file) => path.relative(WEB_ROOT, file).replace(/\\/g, '/')

/** 递归列出 src 下的样式相关文件 */
function styleFiles() {
  const out = []
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (/\.(vue|css|js)$/.test(entry.name)) out.push(full)
    }
  }
  walk(SRC)
  return out
}

/** 取出 .vue 的 <style> 段；纯 css/js 返回原文 */
function stylePartsOf(file, text) {
  if (file.endsWith('.vue')) {
    return [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])
  }
  return [text]
}

/**
 * 令牌定义层。
 *
 * 现在有**两个**定义处：
 *   1. `src/assets/ec/tokens/*.css` —— EC 设计系统的四层令牌（唯一取值来源）；
 *   2. `src/assets/styles/variables.css` —— 旧令牌名 → `--ec-*` 的对照表。
 *
 * 两者都是「写出令牌名与取值」的地方，不是消费令牌的地方。若把它们计入
 * 「使用次数」，每个令牌都会因为「在定义里出现过」而显得有人用 ——
 * 死令牌检查会假通过。
 */
const EC_TOKEN_DIR = path.join(SRC, 'assets', 'ec', 'tokens') + path.sep
const isTokenDefinition = (file) =>
  path.basename(file) === 'variables.css' || file.startsWith(EC_TOKEN_DIR)

/** 去掉 CSS 注释，避免注释里提到的示例/历史说明被当作真实声明 */
function stripCssComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '')
}

/**
 * 从变量定义文件里取出所有令牌名。
 *
 * 必须用全局匹配而不是「按行取第一条」：EC 的 type.css 把同一族的
 * 几个令牌写在一行（`--ec-price-sym-sm: 12px;  --ec-price-int-sm: 22px; …`），
 * 按行只取第一条会让后面几条被误判成「未定义」。
 */
function tokensIn(file) {
  return [...read(file).matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1])
}

/** 桥接层（variables.css）登记的旧令牌名 */
function definedTokens() {
  return [...new Set(tokensIn(VARS))]
}

/**
 * 全部已定义的令牌 = 桥接层 + EC 令牌层。
 *
 * 页面与组件可以直接引用 `--ec-*`（新代码就是这么写的），也可以引用桥接层
 * 的旧名（存量页面），两者都必须是「已定义」的。
 */
function allDefinedTokens() {
  const names = new Set(definedTokens())
  for (const f of fs.readdirSync(path.join(SRC, 'assets', 'ec', 'tokens'))) {
    if (!f.endsWith('.css')) continue
    for (const name of tokensIn(path.join(SRC, 'assets', 'ec', 'tokens', f))) names.add(name)
  }
  return names
}

/**
 * EC 设计系统的原样拷贝目录。
 *
 * 它有自己的断点体系（640 / 641–1024 / 768 / 900）与令牌命名，
 * 与本站「575 / 767 / 991 / 1199」的四档断点是两件事 —— 强行统一等于改设计系统。
 * 因此下面「断点纪律」两条规则把它排除在外：这份拷贝只在同步时整体替换，
 * 不参与本站的局部改写。
 */
const EC_VENDOR_DIR = path.join(SRC, 'assets', 'ec') + path.sep
const isEcVendor = (file) => file.startsWith(EC_VENDOR_DIR)

/** 每个令牌在「除令牌定义层以外」的文件里被引用的次数 */
function usageCounts(tokens, files) {
  const counts = Object.fromEntries(tokens.map((t) => [t, 0]))
  for (const file of files) {
    if (isTokenDefinition(file)) continue
    const text = read(file)
    for (const token of tokens) {
      // 用 \b 边界，避免 --shadow-md 命中 --shadow-md-hover 之类
      const re = new RegExp(`${token.replace(/-/g, '\\-')}\\b`, 'g')
      const found = text.match(re)
      if (found) counts[token] += found.length
    }
  }
  return counts
}

/**
 * 由**运行时注入**、因此不应在 variables.css 里声明的局部变量。
 *
 * 它们不是设计令牌，而是「组件把自己的值通过 CSS 变量传进样式」的通道：
 * `:style` 绑定或 JS 数据里赋值，样式侧只负责消费。
 * 把它们当成漏定义的令牌会让检查失去信号价值。
 */
const RUNTIME_SCOPED_VARS = [
  // 列表/卡片序号，组件用 :style="{ '--i': index }" 注入，供 .u-enter 计算错峰延迟
  '--i',
  // 徽标描边色，.u-badge--ring 消费；默认 --bg-surface，
  // 顶栏/工具卡等「底色不是 --bg-surface」的位置就地覆盖
  '--badge-ring-color',
  // 底部 Tab Bar 选中项序号，BottomNav 用 :style="{ '--nav-index': activeIndex }"
  // 注入，供共享胶囊与其软尾做 translateX 位移
  '--nav-index',
  // 首屏星野的滚动视差位移（px），HeroSection 在 rAF 里用
  // el.style.setProperty('--sky-shift', …) 注入，样式侧只负责消费
  '--sky-shift',
  // 首屏夜空面板的前景色组：HeroSection 在 .hero 上就地定义（面板恒为夜色，
  // 不随主题切换），子元素只消费，不进 :root 以免污染全站
  '--hero-ink',
  '--hero-muted',
  '--hero-faint',
  '--hero-accent',
  '--hero-rule',
  // 星点与流星的单颗参数：HeroSection 生成星位时用 :style 注入
  // （闪烁周期 / 延迟 / 流星周期与延迟），样式侧只消费
  '--tw',
  // 流星：俯冲角与行程，模板用 :style 注入，@keyframes meteor-fall 消费
  '--ma',
  '--mt',
  '--dl',
  '--md',
  '--mdl',
  // 流星起点（百分比），HeroSection 在 :style 里注入，CSS 侧用 var(--my/--mx) 兜底
  '--my',
  '--mx',

]

/** 统一断点（见 variables.css 末尾的文档注释与 project-ui-system Skill） */
const BREAKPOINTS = [1199, 991, 767, 575]

// ── 令牌卫生 ───────────────────────────────────────────────────

test('variables.css 中的每个令牌都至少被一处样式引用（无死令牌）', () => {
  const tokens = definedTokens()
  const counts = usageCounts(tokens, styleFiles())
  const unused = tokens.filter((t) => counts[t] === 0 && !(t in KIT_ALLOWLIST))

  // 死令牌会稀释「可用令牌」的信号，结果是作者继续写新的硬编码值 ——
  // 这正是本仓库此前的状态：16 个令牌无人使用，而组件里硬编码着它们的值
  assert.deepEqual(
    unused,
    [],
    `以下令牌定义了却无人使用，应删除或真正用上：\n  ${unused.join('\n  ')}`
  )
})

test('组件套件白名单：过期条目必须删掉（白名单只能缩小，不能腐烂）', () => {
  const tokens = definedTokens()
  const counts = usageCounts(tokens, styleFiles())
  const stale = Object.keys(KIT_ALLOWLIST).filter((t) => counts[t] > 0)
  assert.deepEqual(
    stale,
    [],
    `以下令牌已经在样式里被使用了，请从 test/kitAllowlist.js 中删除这几条：\n  ${stale.join('\n  ')}`
  )
})

test('组件套件白名单：每条都必须写明 family 与 expectedConsumer', () => {
  const missing = Object.entries(KIT_ALLOWLIST)
    .filter(([, meta]) => !meta?.family || !meta?.expectedConsumer)
    .map(([token]) => token)
  assert.deepEqual(
    missing,
    [],
    `白名单条目必须说明归属与预期消费者：\n  ${missing.join('\n  ')}`
  )
})

test('组件套件白名单：不得登记不存在的令牌', () => {
  const tokens = new Set(definedTokens())
  const ghosts = Object.keys(KIT_ALLOWLIST).filter((t) => !tokens.has(t))
  assert.deepEqual(ghosts, [], `白名单里这些令牌在 variables.css 中不存在：\n  ${ghosts.join('\n  ')}`)
})

test('样式中引用的每个 --token 都必须已定义（EC 令牌层或桥接层，运行时注入的除外）', () => {
  const tokens = allDefinedTokens()
  const problems = []

  for (const file of styleFiles()) {
    if (isTokenDefinition(file)) continue
    const text = read(file)

    for (const rawPart of stylePartsOf(file, text)) {
      const part = stripCssComments(rawPart)
      for (const m of part.matchAll(/var\(\s*(--[a-z0-9-]+)/g)) {
        if (tokens.has(m[1])) continue
        if (RUNTIME_SCOPED_VARS.includes(m[1])) continue
        problems.push(`${rel(file)}: 使用了未定义的 ${m[1]}`)
      }
    }
  }

  assert.deepEqual(
    problems,
    [],
    // 真实案例：删除 --glass-backdrop 时漏掉了 Navbar 的 backdrop-filter 引用，
    // 会导致该属性静默失效（CSS 变量未定义时整条声明被丢弃）
    `以下样式引用了未定义的令牌：\n  ${problems.join('\n  ')}`
  )
})

// ── 断点纪律 ───────────────────────────────────────────────────

test('@media 中的断点只用统一的 1199 / 991 / 767 / 575（EC 原样拷贝除外）', () => {
  const problems = []

  for (const file of styleFiles()) {
    if (isEcVendor(file)) continue
    const text = stripCssComments(read(file))
    for (const m of text.matchAll(/@media[^{]*?(?:max|min)-width:\s*(\d+)px/g)) {
      const px = Number(m[1])
      // 允许：max-width 用 575/767/991/1199；min-width 用其 +1 作为互补写法
      const ok = BREAKPOINTS.includes(px) || BREAKPOINTS.includes(px - 1)
      if (!ok) problems.push(`${rel(file)}: ${px}px`)
    }
  }

  assert.deepEqual(
    problems,
    [],
    `出现统一体系之外的断点（应用 ${BREAKPOINTS.join(' / ')}）：\n  ${problems.join('\n  ')}`
  )
})

test('同一文件内不得重复声明完全相同的媒体查询（应合并为一个块）', () => {
  const problems = []
  for (const file of styleFiles()) {
    if (isEcVendor(file)) continue
    const text = stripCssComments(read(file))
    const queries = [...text.matchAll(/@media\s*\(([^)]*)\)/g)].map((m) => m[1].trim())
    const seen = new Map()
    for (const q of queries) seen.set(q, (seen.get(q) || 0) + 1)
    for (const [q, n] of seen) {
      if (n > 1) problems.push(`${rel(file)}: "${q}" 出现 ${n} 次`)
    }
  }
  assert.deepEqual(problems, [], `重复的媒体查询应合并：\n  ${problems.join('\n  ')}`)
})

test('CSS 自定义属性不得出现在 @media 条件里（无效写法）', () => {
  const problems = []
  for (const file of styleFiles()) {
    if (/@media[^{]*var\(--/.test(stripCssComments(read(file)))) problems.push(rel(file))
  }
  assert.deepEqual(
    problems,
    [],
    `@media 条件里出现 var()，该条件不会按预期生效：\n  ${problems.join('\n  ')}`
  )
})

// ── 字体与加载 ─────────────────────────────────────────────────

test('字体令牌含中文字体栈（避免中文走系统默认字体）', () => {
  // 字体栈属于 EC 的 Type 层：`--ec-font-sans` 必须显式列出 CJK 兜底，
  // 否则中文会落到浏览器默认的宋体上，与拉丁字母的观感断裂。
  const typeCss = read(path.join(SRC, 'assets', 'ec', 'tokens', 'type.css'))
  for (const family of ['PingFang SC', 'Microsoft YaHei']) {
    assert.ok(typeCss.includes(family), `字体令牌应包含 ${family}`)
  }
  // 同时确认项目组件层真的消费了字体令牌，而不是各自另写一套字体族
  const global = read(path.join(SRC, 'assets', 'styles', 'global.css'))
  assert.match(global, /font-family:\s*var\(--ec-font-sans\)/, 'global.css 应消费 --ec-font-sans')
})

test('variables.css 只被 main.js 引入一次（避免 :root 重复输出）', () => {
  const global = read(path.join(SRC, 'assets', 'styles', 'global.css'))
  assert.equal(
    /@import\s+['"].*variables\.css/.test(global),
    false,
    'global.css 不应再 @import variables.css'
  )
  const main = read(path.join(SRC, 'main.js'))
  assert.match(main, /import\s+['"].*variables\.css['"]/, 'main.js 应引入 variables.css')
})

// ── 检查器自检（防止假通过） ───────────────────────────────────

test('令牌提取器能从 variables.css 取到令牌（防止检查器失效导致假通过）', () => {
  const tokens = definedTokens()
  assert.ok(tokens.length > 60, `应提取到大量令牌，实际 ${tokens.length}`)
  for (const name of ['--bg-page', '--accent', '--text-primary', '--radius-card', '--fs-body']) {
    assert.ok(tokens.includes(name), `应包含 ${name}`)
  }
  assert.equal(tokens.some((t) => t === '--'), false, '不应提取出空令牌名')
})

test('令牌定义层被排除在「使用次数」之外（防止定义文件让死令牌假通过）', () => {
  const ecTokens = path.join(SRC, 'assets', 'ec', 'tokens', 'semantic.css')
  const varsFile = VARS
  const componentFile = path.join(SRC, 'components', 'ProductCard.vue')
  assert.equal(isTokenDefinition(ecTokens), true, 'EC 令牌层属于定义层')
  assert.equal(isTokenDefinition(varsFile), true, 'variables.css 属于令牌定义层')
  assert.equal(isTokenDefinition(componentFile), false, '组件不属于令牌定义层')
})

test('检查器能识别出注释里的断点不算真实断点（防止误报）', () => {
  const sample = '/* 原先是 @media (max-width: 560px) */\n@media (max-width: 575px) { .a { color: red } }'
  const stripped = stripCssComments(sample)
  const found = [...stripped.matchAll(/@media[^{]*?(?:max|min)-width:\s*(\d+)px/g)].map((m) => Number(m[1]))
  assert.deepEqual(found, [575], `应只识别出真实的 575，实际 ${JSON.stringify(found)}`)
})
