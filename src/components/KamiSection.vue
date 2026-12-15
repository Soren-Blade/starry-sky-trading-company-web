<template>
  <section class="kami-section">
    <div class="section-container">
      <!-- 未登录提示：卡密属于账号资产，游客态不给操作入口。
           新版式没有页签，这块居中的提示卡就是整个区块的全部内容。 -->
      <div v-if="!canUseKami" class="notice-card">
        <p class="notice-title">{{ t('kami.noticeTitle') }}</p>
        <p class="notice-desc">{{ t('kami.noticeDesc') }}</p>
      </div>

      <!--
        控制台版式：左栏「激活新卡密」= 操作面板（桌面端 sticky 跟随滚动），
        右栏「我的卡密」= 数据面板（工具条 + 表格 + 分页）。
        两件事同时可见，因此不再需要「我的卡密 / 激活卡密」页签。
      -->
      <div v-else class="console-grid">
        <!-- ── 左栏：激活 ─────────────────────────────────── -->
        <div class="console-side">
          <div class="panel activate-panel">
            <div class="panel-head">
              <h3 class="panel-title"><AppIcon name="sparkles" /> {{ t('kami.panelTitle') }}</h3>
              <p class="panel-sub">{{ t('kami.panelSub') }}</p>
            </div>

            <!--
              合并后的单一表单（需求 4）：**一个输入框 + 一个工具下拉 + 一个主按钮**。
              以前卡密与会员各占一套表单，同一时刻只有一套能用，用户要先弄清自己是
              「有卡密」还是「是会员」；现在由输入内容自己决定通道（需求 4.1），
              按钮文案跟着类型变：卡密「激活」/ UID「免卡密激活」。
            -->
            <form class="activate-form" @submit.prevent="handleSubmit">
              <!-- 工具列表来自后端且可能很长（一屏放不下几十项），因此开启搜索 -->
              <SelectField
                v-model="selectedToolId"
                :options="toolOptions"
                :placeholder="t('kami.toolPlaceholder')"
                searchable
                :aria-label="t('kami.toolAria')"
              />
              <input
                ref="activateInput"
                v-model="activateCode"
                type="text"
                class="u-input"
                :placeholder="t('kami.codePlaceholder')"
                :aria-label="t('kami.codeAria')"
                autocomplete="off"
                spellcheck="false"
              />
              <p
                v-if="credentialHint"
                class="credential-hint"
                :class="{ 'credential-hint--warn': credentialUnrecognized }"
                role="status"
              >
                {{ credentialHint }}
              </p>
              <button
                type="submit"
                class="activate-btn u-btn-primary"
                :disabled="submitDisabled"
                :aria-busy="submitting"
              >
                {{ submitting ? t('kami.submitting') : submitLabel }}
              </button>
            </form>

            <!--
              兑换结果按语义套用设计系统 .ec-redeem-result 的四模板：
              成功 / 已使用 / 已过期 / 未找到。四者标题、描述与下一步操作都不同；
              「请选择要激活的工具」「网络异常」这类**流程性错误**不是兑换结果，
              不硬套模板，仍用原来的内联提示。
            -->
            <div v-if="activationView" class="activation-result" role="status">
              <div
                class="ec-redeem-result"
                :class="`ec-redeem-result--${activationView.variant}`"
              >
                <div class="ec-redeem-result__icon">
                  <AppIcon :name="activationView.icon" />
                </div>
                <div class="ec-redeem-result__title">{{ activationView.title }}</div>
                <p class="ec-redeem-result__desc">{{ activationView.desc }}</p>
                <div class="ec-redeem-result__actions">
                  <template v-for="action in activationView.actions" :key="action.label">
                    <router-link
                      v-if="action.href"
                      :to="action.href"
                      class="ec-btn ec-btn--sm"
                      :class="`ec-btn--${action.kind}`"
                    >
                      {{ action.label }}
                    </router-link>
                    <button
                      v-else
                      type="button"
                      class="ec-btn ec-btn--sm"
                      :class="`ec-btn--${action.kind}`"
                      @click="handleActivationAction(action.action)"
                    >
                      {{ action.label }}
                    </button>
                  </template>
                </div>
              </div>
            </div>

            <p
              v-else-if="activationResult"
              :class="activationResult.success ? 'success-msg' : 'error-msg'"
              role="status"
            >
              {{ activationResult.message }}<span v-if="activationRewards">{{ isEnglish() ? ', ' : '，' }}{{ t('kami.result.granted', { rewards: activationRewards }) }}</span>
            </p>

            <!--
              会员通道的结果也用同一套 .ec-redeem-result success 模板，
              但文案是会员语义（「免卡密激活成功」而不是「兑换成功」）。
              与卡密结果分成两块而不是合成一个变量：卡密结果的模板选择必须由
              activationView.variant 决定（四模板契约在测试里被逐字钉住）。
            -->
            <div v-if="memberView" class="activation-result" role="status">
              <div class="ec-redeem-result" :class="`ec-redeem-result--${memberView.variant}`">
                <div class="ec-redeem-result__icon">
                  <AppIcon :name="memberView.icon" />
                </div>
                <div class="ec-redeem-result__title">{{ memberView.title }}</div>
                <p class="ec-redeem-result__desc">{{ memberView.desc }}</p>
                <div class="ec-redeem-result__actions">
                  <button
                    v-for="action in memberView.actions"
                    :key="action.label"
                    type="button"
                    class="ec-btn ec-btn--sm"
                    :class="`ec-btn--${action.kind}`"
                    @click="handleActivationAction(action.action)"
                  >
                    {{ action.label }}
                  </button>
                </div>
              </div>
            </div>

            <div v-if="memberError" class="member-error" role="alert">
              <p class="member-error-text">{{ memberError.message }}</p>
              <div v-if="memberErrorLinks.length" class="member-error-actions">
                <router-link
                  v-for="link in memberErrorLinks"
                  :key="link.to"
                  :to="link.to"
                  class="ec-btn ec-btn--sm ec-btn--secondary"
                >
                  {{ link.label }}
                </router-link>
              </div>
            </div>

            <p class="activate-tips">
              <AppIcon name="zap" /> {{ t('kami.tips') }}
            </p>
          </div>

          <!--
            说明框（需求 4.2）：合并面板之后、页面左下。
            原来散在会员卡里的额度/有效期文案也搬到这里 —— 面板本身只留
            输入框 + 下拉 + 按钮，四条指引一次说清「有卡密」「是会员」「额度」
            「额度用尽」四种情形，不再需要两套表单各讲一遍。
          -->
          <aside class="side-notes" aria-labelledby="kami-side-notes-title">
            <h4 id="kami-side-notes-title" class="side-notes-title">
              <AppIcon name="info" /> {{ t('kami.notesTitle') }}
            </h4>
            <ol class="side-notes-list">
              <li>{{ t('kami.noteCard') }}</li>
              <li>
                {{ t('kami.noteMember') }}
              </li>
              <li>
                {{ t('kami.noteQuota') }}
                <span v-if="memberQuotaLoading && !memberQuota" class="member-identity">
                  {{ t('kami.readingQuota') }}
                </span>
                <span
                  v-else-if="memberQuota && !memberQuota.is_member"
                  class="member-identity member-identity--guest"
                >
                  {{ t('kami.notMember') }}
                </span>
                <span v-else-if="memberQuota" class="member-identity">{{ memberQuotaText }}</span>
                <span
                  v-else-if="memberQuotaError"
                  class="member-identity"
                  :class="{ 'member-identity--error': !memberQuotaUnavailable }"
                >
                  {{ memberQuotaError }}
                </span>
                <span v-if="memberQuota?.is_member && memberQuota.expires_at" class="member-expire">
                  {{ t('kami.expiresAt', { date: formatDate(memberQuota.expires_at) }) }}
                </span>
                <button
                  v-if="memberQuotaError && !memberQuota"
                  type="button"
                  class="ec-btn ec-btn--sm ec-btn--secondary side-notes-retry"
                  @click="loadMemberQuota"
                >
                  {{ t('kami.retry') }}
                </button>
              </li>
              <li>
                {{ t('kami.exhausted') }}<router-link to="/member/plans" class="side-notes-link">{{ t('kami.upgradeMember') }}</router-link>
                {{ t('kami.or') }} <router-link to="/tool" class="side-notes-link">{{ t('kami.buyCard') }}</router-link>{{ isEnglish() ? '.' : '。' }}
              </li>
            </ol>
          </aside>
        </div>

        <!-- ── 右栏：列表 ─────────────────────────────────── -->
        <div ref="listPanel" class="panel list-panel">
          <div class="list-toolbar">
            <div class="toolbar-left">
              <span class="card-count">{{ t('kami.count', { count: pagination.total }) }}</span>
            </div>
            <div class="toolbar-right">
              <button
                type="button"
                class="refresh-btn u-btn-secondary"
                :disabled="loading"
                :aria-label="loading ? t('kami.refreshingAria') : t('kami.refreshAria')"
                @click="reload(1)"
              >
                <span
                  v-if="loading"
                  class="u-spinner u-spinner--sm"
                  role="status"
                  :aria-label="t('kami.loadingAria')"
                ></span>
                <AppIcon v-else name="refresh-cw" />
                {{ loading ? t('kami.refreshing') : t('kami.refresh') }}
              </button>
              <!--
                v-model 与 @update:model-value 的**书写顺序有意义**：编译器把两者合并成
                同一个属性上的处理函数数组，按书写顺序执行。v-model 先赋值，reload(1)
                读到的才是刚选中的状态 —— 反过来会拿着上一个状态去请求。
                改状态即刷新（等价于原来的 @change），数据来源与请求参数都没动。

                选项仍来自 useKamiDisplay 的 STATUS_FILTER_OPTIONS，与状态文案/配色同源，
                避免两处各写一份。
              -->
              <SelectField
                v-model="statusFilter"
                class="status-select"
                :options="statusFilterOptions"
                :aria-label="t('kami.filterAria')"
                @update:model-value="reload(1)"
              />
            </div>
          </div>

          <p v-if="error" class="error-banner" role="alert">{{ error }}</p>

          <!--
            原生表格（`table.u-table`）：列定义、表头文案与单元格内容仍由
            `useKamiDisplay` 的 KAMI_TABLE_COLUMNS + 下面的分支决定，
            只是渲染从 ant-design-vue 的 <a-table> 换成了项目自有的 .u-table 规范。
            好处：列宽/内边距/字体/描边/悬停全部走 --table-* 令牌，
            不再需要上百行 :deep() 去压掉库自带的白底与主题蓝。
          -->
          <div class="kami-table-shell">
            <div class="u-table-wrap">
              <table class="u-table kami-table">
              <thead>
                <tr>
                  <!-- 3.7.0：不再给 th 写 min-width。列宽由内容决定、剩余空间按比例分配，
                       行内 min-width 会把 6 列的下限之和顶到容器宽度之外，
                       于是「无论怎么调都有一条横向滚动条」。 -->
                  <th
                    v-for="column in tableColumns"
                    :key="column.key"
                    :class="{ 'u-table-col-action': column.key === 'action' }"
                    scope="col"
                  >
                    {{ column.title }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="record in userKamis" :key="record.id">
                  <!--
                    逐列显式分支（而不是按 dataIndex 动态取名）：
                    列名与取值一一对应，未来加列时缺分支会在页面上直接体现出来，
                    不会像占位插槽那样静默留空。
                  -->
                  <td v-for="column in tableColumns" :key="column.key" :class="{ 'u-table-col-action': column.key === 'action' }">
                    <template v-if="column.key === 'card_name'">
                      <span class="card-name">{{ record.card_name || '—' }}</span>
                    </template>

                    <template v-else-if="column.key === 'card_value'">
                      <span class="card-value">{{ record.card_value }}</span>
                    </template>

                    <template v-else-if="column.key === 'status'">
                      <div class="kami-status-cell">
                        <span class="u-tag" :class="getStatusVariantClass(record.status)">
                          {{ record.status_text || getStatusText(record.status) }}
                        </span>
                        <!-- 使用日期并入状态列第二行：只有用过的卡才有值，
                             单独占一列等于整列空白（3.7.0） -->
                        <span v-if="record.used_at" class="kami-status-sub">
                          {{ formatDate(record.used_at) }} {{ t('kami.usedLabel') }}
                        </span>
                      </div>
                    </template>

                    <template v-else-if="column.key === 'tool_id'">
                      <span v-if="getToolName(record.tool_id)" class="u-tag">
                        <AppIcon name="wrench" /> {{ getToolName(record.tool_id) }}
                      </span>
                      <span v-else class="empty-small">{{ t('kami.noTool') }}</span>
                    </template>

                    <template v-else-if="column.key === 'card_no_display'">
                      <div class="card-no-cell">
                        <span class="card-no-display"><MaskedValue :value="record.card_no_display" /></span>
                        <button
                          type="button"
                          class="copy-icon-btn"
                          :title="TRADE.orderCardCopy"
                          :aria-label="t('kami.copyCardAria', { name: record.card_name || '' }).trim()"
                          @click="copyCardNo(record)"
                        >
                          <AppIcon name="clipboard" />
                        </button>
                      </div>
                    </template>

                    <template v-else-if="column.key === 'action'">
                      <div class="card-no-cell">
                        <!-- 3.7.0：'issued'（商品订单发出的卡）同样还没被兑换，
                             之前只有 'unused' 才给「去激活」，于是「已发放」的卡
                             在操作列显示成「已激活」——把没用的卡说成已用。 -->
                        <button
                          v-if="record.status === 'unused' || record.status === 'issued'"
                          type="button"
                          class="link-btn kami-action-link"
                          @click="focusActivate"
                        >
                          {{ t('kami.goActivate') }}
                        </button>
                        <span v-else class="empty-small">{{ t('kami.activated') }}</span>
                      </div>
                    </template>
                  </td>
                </tr>

                <!-- 空态：整表只有一行提示，避免出现一条悬挂在表头下方的空线 -->
                <tr v-if="!loading && !userKamis.length" class="kami-empty-row">
                  <td :colspan="tableColumns.length">{{ t('kami.empty') }}</td>
                </tr>
              </tbody>
              </table>
            </div>

            <!-- 加载态：盖在表格中央（表格本身保留表头，视觉上不跳） -->
            <div v-if="loading" class="u-loading-block kami-loading-overlay" role="status" aria-live="polite">
              <span class="u-spinner" aria-hidden="true"></span>
            </div>
          </div>

          <!--
            分页：与 tableColumns 的页长契约一致（pagination.limit）。
            前端分页不可靠 —— 数据是后端按页给的，因此这里只发请求，不做本地切片。
            只有一页时不渲染，避免出现一个孤零零的「1」。
            与 antd 版本的差异：不再提供 showQuickJumper（输入页码跳转），只能逐页点击。
          -->
          <nav v-if="pagination.total_pages > 1" class="kami-pager" :aria-label="t('kami.pagerAria')">
            <button
              type="button"
              class="u-icon-btn"
              :disabled="!pagination.has_prev || loading"
              :aria-label="t('kami.prevPage')"
              @click="handlePaginationChange(pagination.page - 1)"
            >
              <AppIcon name="chevron-left" />
            </button>

            <button
              v-for="pageNo in pagerItems"
              :key="pageNo"
              type="button"
              class="u-icon-btn kami-pager-item"
              :class="{ 'kami-pager-item--active': pageNo === pagination.page }"
              :aria-current="pageNo === pagination.page ? 'page' : undefined"
              :aria-label="t('kami.pageAria', { page: pageNo })"
              @click="handlePaginationChange(pageNo)"
            >
              {{ pageNo }}
            </button>

            <button
              type="button"
              class="u-icon-btn"
              :disabled="!pagination.has_next || loading"
              :aria-label="t('kami.nextPage')"
              @click="handlePaginationChange(pagination.page + 1)"
            >
              <AppIcon name="chevron-right" />
            </button>

            <span class="kami-pager-total">{{ t('kami.total', { count: pagination.total }) }}</span>
          </nav>

          <!--
            已激活工具挪到「我的资产」（2.3.0）：卡密页只负责「激活 / 查卡」，
            授权属于「我买了什么」，与数字商品、卡密同属资产视图。
            这里只留一个出口，不再重复渲染同一张表。
          -->
          <p class="entitlements-link-row">
            <router-link class="u-btn-secondary" to="/user/assets">
              <AppIcon name="wrench" /> {{ t('kami.assetsLink') }}
            </router-link>
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { i18n } from '@/i18n/index.js'

/**
 * 兑换结果 → 设计系统 RedeemResult 四模板。
 *
 * 为什么不放在 `<script setup>` 里：这段映射是纯函数，测试可以直接 import
 * 断言「四个语义各自得到不同的标题/描述/操作」，不需要挂载组件或触发请求。
 *
 * 判定依据只用**现有接口已经给出的字段**，不新增后端契约：
 *   - success === true                → success
 *   - code 为 CARD_NOT_FOUND / CARD_EXPIRED / CARD_USED（测试桩与部分接口会带）
 *   - 否则退回服务端 message 子串（use_card 的真实文案：
 *     「卡密不存在」「卡密已过期」「卡密已被使用或已失效」）
 * 其它失败（缺少工具、网络异常、未知错误）返回 null —— 由调用处显示普通错误提示，
 * 不能把它们统统塞进「兑换失败」。
 */
export const REDEEM_RESULT_VARIANTS = {
  SUCCESS: 'success',
  USED: 'used',
  EXPIRED: 'expired',
  NOTFOUND: 'notfound',
}

/**
 * @param {object|null} result activationResult：服务端报文或 { success, message }
 * @param {{ rewards?: string, formatDate?: (value: *) => string }} [options]
 * @returns {null | { variant: string, icon: string, title: string, desc: string, actions: Array }}
 */
export function buildActivationResultView(result, { rewards = '', formatDate } = {}) {
  if (!result || typeof result !== 'object') return null

  const tr = (key, params) => i18n.global.t(key, params)
  const separator = i18n.global.locale.value === 'en-US' ? ', ' : '，'
  const data = result.data && typeof result.data === 'object' ? result.data : {}
  const message = String(result.message || '')
  const format = typeof formatDate === 'function' ? formatDate : (value) => String(value || '—')

  if (result.success === true) {
    const parts = []
    const name = data.card_name || tr('kami.result.cardFallback')
    parts.push(tr('kami.result.arrived', { name }))
    if (data.entitlement_expires_at) {
      parts.push(tr('kami.result.validUntil', { date: format(data.entitlement_expires_at) }))
    } else if (data.duration_days) {
      parts.push(tr('kami.result.validDays', { days: data.duration_days }))
    }
    if (rewards) parts.push(tr('kami.result.granted', { rewards }))
    parts.push(tr('kami.result.successTail'))

    return {
      variant: REDEEM_RESULT_VARIANTS.SUCCESS,
      icon: 'check-circle',
      title: tr('kami.result.successTitle'),
      desc: parts.join(separator),
      actions: [
        { label: tr('kami.result.viewCards'), kind: 'primary', action: 'show-cards' },
        { label: tr('kami.result.continueRedeem'), kind: 'outline', action: 'continue' },
      ],
    }
  }

  const code = String(result.code || '')
  const notFound = code === 'CARD_NOT_FOUND' || /不存在|未找到|找不到/.test(message)
  const expired = code === 'CARD_EXPIRED' || /已过期|过期/.test(message)
  const used =
    code === 'CARD_USED' || code === 'CARD_ALREADY_USED' || /已被使用|已使用|已失效/.test(message)

  if (notFound) {
    return {
      variant: REDEEM_RESULT_VARIANTS.NOTFOUND,
      icon: 'search',
      title: tr('kami.result.notFoundTitle'),
      desc: tr('kami.result.notFoundDesc'),
      actions: [{ label: tr('kami.result.restart'), kind: 'outline', action: 'restart' }],
    }
  }

  if (expired) {
    return {
      variant: REDEEM_RESULT_VARIANTS.EXPIRED,
      icon: 'alert-triangle',
      title: tr('kami.result.expiredTitle'),
      desc: tr('kami.result.expiredDesc'),
      actions: [
        { label: tr('kami.result.contactSupport'), kind: 'primary', href: '/support' },
        { label: tr('kami.result.restart'), kind: 'outline', action: 'restart' },
      ],
    }
  }

  if (used) {
    return {
      variant: REDEEM_RESULT_VARIANTS.USED,
      icon: 'clock',
      title: tr('kami.result.usedTitle'),
      desc: tr('kami.result.usedDesc'),
      actions: [{ label: tr('kami.result.viewCards'), kind: 'outline', action: 'show-cards' }],
    }
  }

  return null
}

/**
 * 会员通道（免卡密激活）成功 → 复用 RedeemResult 的 success 模板。
 *
 * 与卡密结果的差别只有文案：这条通道没有「卡」可看，下一步应该是
 * 「已激活工具」小节，而不是「我的卡密」。因此单独一个构造函数，
 * 而不是给 buildActivationResultView 再加一堆 if。
 *
 * @param {{ tool_name?: string, remaining?: number }} [info]
 * @returns {null | { variant: string, icon: string, title: string, desc: string, actions: Array }}
 */
export function buildMemberResultView(info) {
  if (!info || typeof info !== 'object') return null

  const tr = (key, params) => i18n.global.t(key, params)
  const separator = i18n.global.locale.value === 'en-US' ? ', ' : '，'
  const toolName = String(info.tool_name || '').trim() || tr('kami.result.toolFallback')
  const parts = [tr('kami.result.memberGranted', { tool: toolName })]
  const remaining = Number(info.remaining)
  if (info.remaining !== undefined && info.remaining !== null && Number.isFinite(remaining)) {
    parts.push(tr('kami.result.memberRemaining', { remaining }))
  }
  parts.push(tr('kami.result.memberTail'))

  return {
    variant: REDEEM_RESULT_VARIANTS.SUCCESS,
    icon: 'check-circle',
    title: tr('kami.result.memberTitle'),
    desc: parts.join(separator),
    actions: [
      { label: tr('kami.result.viewAssets'), kind: 'primary', action: 'show-entitlements' },
      { label: tr('kami.result.continueActivate'), kind: 'outline', action: 'continue' },
    ],
  }
}
</script>

<script setup>
import { ref, computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { translate, isEnglish } from '@/i18n/index.js'
import { notify } from '@/hooks/useToast/index.js'
import { useUserStore } from '@/stores/user'
import { useKamiStore } from '@/stores/kami'
import { useToolStore } from '@/stores/tool'
import api from '@/api/index'
import { debounce, guardAsync } from '@/utils/rateLimit.js'
import { CREDENTIAL_TYPES, detectCredentialType, normalizeCardNo } from '@/utils/credential.js'
import { useKamiActivation } from '@/hooks/useKamiActivation'
import SelectField from '@/components/SelectField.vue'
import AppIcon from '@/components/AppIcon.vue'
import MaskedValue from '@/components/MaskedValue.vue'
import {
  KAMI_TABLE_COLUMNS,
  STATUS_FILTER_OPTIONS,
  formatCardDate,
  getKamiColumnTitle,
  getStatusFilterLabel,
  getStatusVariantClass,
  getStatusText,
  resolveToolName,
  toToolOptions,
} from '@/hooks/useKamiDisplay'
// 复制卡号走统一的 clipboard 封装（navigator.clipboard 在非安全上下文/被拒权限下会失败，
// copyText 内部有 execCommand 降级），与「我的资产」「订单详情」用的是同一份实现。
import { copyText } from '@/utils/clipboard.js'
import { TRADE } from '@/constants/index.js'

const { t } = useI18n()

const userStore = useUserStore()
const kamiStore = useKamiStore()
const toolStore = useToolStore()
const route = useRoute()
const router = useRouter()

const { userKamis, pagination, loading, error } = storeToRefs(kamiStore)
const { toolData } = storeToRefs(toolStore)

const statusFilter = ref('all')

// 游客也能拿到 userInfo，但卡密是账号资产，因此以「已用账号登录」为准
const canUseKami = computed(() => userStore.isLoggedIn && Boolean(userStore.userId))

/** 工具列表（可能尚未加载，统一兜底为空数组） */
const tools = computed(() => (Array.isArray(toolData.value?.tools) ? toolData.value.tools : []))

const toolOptions = computed(() => toToolOptions(tools.value))

/**
 * 深链预选：工具页的「立即激活」跳过来时带 `?tool_id=<id>`，
 * 这里把它填进「选择工具」下拉，用户就不必再选一次。
 *
 * 两道关卡，缺一不可：
 *   1. 工具列表必须已加载 —— 下拉选项不存在时赋值不会生效
 *   2. id 必须真实存在于选项里 —— 手改 URL 传 `tool_id=999` 时**忽略**，
 *      既不预选也不报错，页面其余部分照常可用
 *
 * @returns {boolean} 是否成功预选
 */
function applyToolFromQuery() {
  const raw = route.query.tool_id
  const wanted = Array.isArray(raw) ? raw[0] : raw
  if (wanted == null || String(wanted).trim() === '') return false

  const id = String(wanted).trim()
  if (!toolOptions.value.some((option) => option.value === id)) return false

  selectedToolId.value = id
  return true
}

const tableColumns = computed(() =>
  KAMI_TABLE_COLUMNS.map((column) => ({ ...column, title: getKamiColumnTitle(column.key) }))
)
const statusFilterOptions = computed(() =>
  STATUS_FILTER_OPTIONS.map((option) => ({ ...option, label: getStatusFilterLabel(option.value) }))
)

const formatDate = formatCardDate

const getToolName = (toolId) => resolveToolName(tools.value, toolId)

/** 统一取数入口：走 store action，参数由 api 层包成 axios config */
const reload = async (page = 1) => {
  if (!canUseKami.value) return
  const ok = await kamiStore.fetchUserKamis(userStore.userId, {
    page,
    limit: pagination.value.limit || 20,
    status: statusFilter.value,
  })
  if (!ok && kamiStore.error) {
    notify.error(kamiStore.error)
  }
}

const handlePaginationChange = (page) => reload(page)

/**
 * 页码窗口：最多显示 7 个页码，当前页居中。
 *
 * 只做**展示用的窗口裁剪**，不改数据、不改请求 —— 页长与总数仍以后端
 * 返回的 `pagination` 为准（它是唯一事实来源）。窗口在页数 ≤7 时直接就
 * 返回全部页码，等于不做任何处理。
 */
const pagerItems = computed(() => {
  const totalPages = pagination.value.total_pages || 0
  const current = pagination.value.page || 1
  const WINDOW = 7
  if (totalPages <= WINDOW) return Array.from({ length: totalPages }, (_, i) => i + 1)

  let start = Math.max(1, current - Math.floor(WINDOW / 2))
  const end = Math.min(totalPages, start + WINDOW - 1)
  // 贴近末页时整体前移，保证窗口始终是满的（否则尾部会只剩两三个）
  start = Math.max(1, end - WINDOW + 1)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

/** 激活输入框：表格「去激活」把光标送到左栏，而不是跳转/切页签 */
const activateInput = ref(null)

const focusActivate = () => {
  activateInput.value?.focus()
}

// 激活流程的状态与提交逻辑抽到 @/hooks/useKamiActivation（可单独测试）
const activation = useKamiActivation({
  activateCard: (payload) => api.activateCard(payload),
  getUserId: () => userStore.userId,
  // 激活成功后卡密列表要刷新（状态从「未使用」变「已使用」）；
  // 已激活工具表 2.3.0 起挪到「我的资产」，这里不再重复拉取
  onActivated: () => reload(1),
})

const { activateCode, selectedToolId, activationResult, activating, resetForm, clearResult } = activation

/* ── 输入识别：卡密 / 用户 UID（需求 4.1） ─────────────────────── */

/**
 * 识别窗口：沿用原来「粘贴即查询」的 400ms 约定。
 * 用 @/utils/rateLimit 的 debounce，而不是再写一个 setTimeout —— 它自带
 * cancel/flush/pending，组件卸载时能干净取消，连续输入只判定一次。
 */
const CREDENTIAL_DEBOUNCE_MS = 400

/** 'card' | 'uid' | 'unknown'，由纯函数 detectCredentialType 判定 */
const credentialType = ref(CREDENTIAL_TYPES.UNKNOWN)

/** 上一次**自动**选中的工具值：用来区分「自动选的」与「用户手选的」 */
let autoSelectedToolId = ''
let lastLookupCardNo = ''
/** 请求序号：连续输入时丢弃过期响应（沿用原 lookupSeq 做法） */
let lookupSeq = 0
let lookupDisposed = false

/** 输入框下方的识别提示：说明走哪条通道，也解释按钮为何禁用 */
const credentialHint = computed(() => {
  const value = activateCode.value.trim()
  if (!value) return ''
  if (credentialType.value === CREDENTIAL_TYPES.UID) {
    return selectedToolId.value ? t('kami.credential.uidReady') : t('kami.credential.uidNeedTool')
  }
  if (credentialType.value === CREDENTIAL_TYPES.CARD) return t('kami.credential.card')
  return t('kami.credential.unknown')
})

/** 输入不像卡密也不像 UID：按钮禁用 + 提示用告警色，别让用户对着灰按钮猜 */
const credentialUnrecognized = computed(
  () => Boolean(activateCode.value.trim()) && credentialType.value === CREDENTIAL_TYPES.UNKNOWN
)

/**
 * 查这张卡绑定的工具（静默）。
 *
 * 参数化 cardNo 而不是从 activateCode 现读：防抖回调可能在用户已经改动
 * 输入之后才执行，用调用时的快照才不会查错卡。
 */
async function runToolLookup(cardNo) {
  // 用户手选过工具就不覆盖自动结果；同一张卡不重复查询
  if (selectedToolId.value && selectedToolId.value !== autoSelectedToolId) return
  if (cardNo === lastLookupCardNo) return

  lastLookupCardNo = cardNo
  const seq = ++lookupSeq
  try {
    const response = await api.lookupCard(cardNo)
    // 期间用户改了输入 / 手选了工具 / 组件已卸载：丢弃这次结果
    if (lookupDisposed || seq !== lookupSeq) return
    if (response?.success !== true || !response.data) return
    if (selectedToolId.value && selectedToolId.value !== autoSelectedToolId) return
    if (normalizeCardNo(activateCode.value) !== cardNo) return

    const toolId = response.data.tool_id
    if (toolId == null) return

    const option = toolOptions.value.find((item) => String(item.value) === String(toolId))
    if (!option) {
      // 卡密有效但工具已下架：明确告知，不自动选中一个不存在的项
      notify.error(t('kami.toolMissing'))
      return
    }
    selectedToolId.value = option.value
    autoSelectedToolId = option.value
    notify.success(t('kami.toolSelected'))
  } catch (error) {
    // 静默失败：识别只是锦上添花，用户可能还在输入完整卡密，
    // 任何 toast 都会打断。只在开发环境留一条 debug。
    if (import.meta.env?.DEV) {
      console.debug('[kami] lookupCard failed:', error?.code || error?.status || error?.message)
    }
  }
}

/** 判定当前输入；（是卡密时）顺带查一次绑定的工具 */
const scanCredential = async () => {
  const type = detectCredentialType(activateCode.value)
  credentialType.value = type

  if (type !== CREDENTIAL_TYPES.CARD) {
    // 不再是卡密：让在途查询失效，并允许同一张卡再次识别
    lookupSeq += 1
    lastLookupCardNo = ''
    return
  }
  await runToolLookup(normalizeCardNo(activateCode.value))
}

/** 输入变化 400ms 防抖：停手后才判定，连续输入不会打出一串请求 */
const scheduleCredentialScan = debounce(scanCredential, CREDENTIAL_DEBOUNCE_MS)

/**
 * 提交：先**同步**判定一次再分流。
 *
 * 不能只读 credentialType —— 它是 400ms 防抖后的值，粘贴完立刻点按钮时
 * 还停留在上一轮结果，会把 UID 当卡密提交（或反之）。
 */
function handleSubmit() {
  scheduleCredentialScan.cancel()
  const type = detectCredentialType(activateCode.value)
  credentialType.value = type
  memberError.value = null
  memberView.value = null

  if (type === CREDENTIAL_TYPES.UID) return handleMemberActivate()
  if (type === CREDENTIAL_TYPES.CARD) return handleActivate()
  return undefined
}

/** 主按钮：卡密「激活」/ UID「免卡密激活」/ 未识别也显示「激活」但禁用 */
const submitLabel = computed(() =>
  credentialType.value === CREDENTIAL_TYPES.UID ? t('kami.memberActivate') : t('kami.activate')
)

const submitting = computed(() => activating.value || memberActivating.value)

const submitDisabled = computed(() => {
  if (submitting.value) return true
  if (!activateCode.value.trim()) return true
  if (credentialType.value === CREDENTIAL_TYPES.UNKNOWN) return true
  // 会员通道必须选工具；卡密通道交给服务端判断（积分卡不需要工具）
  if (credentialType.value === CREDENTIAL_TYPES.UID && !selectedToolId.value) return true
  return false
})

watch(activateCode, (value) => {
  if (!value.trim()) autoSelectedToolId = ''
  scheduleCredentialScan()
})

onBeforeUnmount(() => {
  lookupDisposed = true
  scheduleCredentialScan.cancel()
})

/**
 * 本次激活发放的积分 / 成长值，用于在成功提示后补一句「已发放 …」。
 *
 * 换算率不在这里 —— 服务端按卡密面值算好，放在响应 data 里（见迁移
 * 2026-10-12-add-card-value-rewards.sql 的 card_points_reward / card_growth_reward）。
 *
 * 必须用 `!== undefined` 判断：契约规定「不适用」靠**不下发该键**表达，绝不给 0，
 * 写成 `> 0` 会把「键缺失」和「值为 0」混在一起，改率时容易悄悄漏显示。
 */
const activationRewards = computed(() => {
  const info = activationResult.value?.data
  if (!info || typeof info !== 'object') return ''
  const parts = []
  if (info.points_granted !== undefined) {
    parts.push(t('kami.rewardPoints', { count: info.points_granted }))
  }
  if (info.growth_granted !== undefined) {
    parts.push(t('kami.rewardGrowth', { count: info.growth_granted }))
  }
  return parts.join(isEnglish() ? ', ' : '、')
})

/** 四模板视图；null 表示这是流程性错误（缺工具 / 网络异常），走普通错误提示 */
const activationView = computed(() =>
  buildActivationResultView(activationResult.value, {
    rewards: activationRewards.value,
    formatDate: formatCardDate,
  })
)

/** 右栏列表：成功/已使用模板的「查看我的卡密」滚动到这里 */
const listPanel = ref(null)

const handleActivationAction = (action) => {
  if (action === 'show-cards') {
    listPanel.value?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    return
  }
  if (action === 'show-entitlements') {
    // 已激活工具在「我的资产」，这里只负责把用户送过去
    router.push('/user/assets')
    return
  }
  if (action === 'continue' || action === 'restart') {
    // 结束本次结果展示，光标回到输入框；输入内容留在原处便于修正
    clearResult()
    memberView.value = null
    focusActivate()
  }
}

/* ── 会员免卡密激活（需求 8） ─────────────────────────────────── */

const memberQuota = ref(null)
const memberQuotaLoading = ref(false)
const memberQuotaError = ref('')
/**
 * 404 表示后端还没部署这个能力（契约先行）。这不是用户操作失败，
 * 文案保持中性色；只有真实读取错误才用告警色。
 */
const memberQuotaUnavailable = ref(false)
const memberActivating = ref(false)
const memberError = ref(null)
/** 会员通道的成功视图：复用 .ec-redeem-result 的 success 模板 */
const memberView = ref(null)

/**
 * 额度文案。档位优先用 `level`（V4 这类短标识，正合设计稿的
 * 「V4 · 本等级可免卡密激活 …」），缺失时退回 level_name。
 */
const memberQuotaText = computed(() => {
  const quota = memberQuota.value
  if (!quota?.is_member) return ''
  const level = quota.level || quota.level_name || t('member.page.memberName')
  if (quota.unlimited) {
    return t('kami.memberQuotaUnlimited', {
      level,
      used: quota.used,
    })
  }
  return t('kami.memberQuotaLimited', {
    level,
    quota: quota.quota,
    used: quota.used,
    remaining: quota.remaining,
  })
})

/** 后端 code → 可执行文案。未知 code 保留服务端 message，绝不吞掉 */
const MEMBER_ERROR_MESSAGES = {
  NOT_MEMBER: '当前账号还不是会员，开通会员后可免卡密激活工具。',
  QUOTA_EXCEEDED: '本等级额度已用满，升级会员或购买卡密。',
  TOOL_NOT_ELIGIBLE: '该工具不支持会员免卡密激活，请购买卡密。',
  USER_UUID_MISMATCH: '用户标识与当前登录账号不一致。',
  TOOL_NOT_FOUND: '该工具不存在或已下架。',
  TOOL_ID_REQUIRED: '请先选择要激活的工具。',
}

const memberErrorLinks = computed(() => {
  const code = memberError.value?.code
  if (code === 'NOT_MEMBER') {
    return [{ to: '/member/plans', label: t('kami.links.openMember') }]
  }
  if (code === 'QUOTA_EXCEEDED') {
    return [
      { to: '/member/plans', label: t('kami.links.upgradeMember') },
      { to: '/tool', label: t('kami.links.buyCard') },
    ]
  }
  if (code === 'TOOL_NOT_ELIGIBLE' || code === 'TOOL_NOT_FOUND') {
    return [{ to: '/tool', label: t('kami.links.buyCard') }]
  }
  return []
})

const resolveMemberError = (error) => {
  const code = String(error?.code || '')
  return {
    code,
    message: code
      ? translate(
          `kami.memberErrors.${code}`,
          MEMBER_ERROR_MESSAGES[code] || error?.message || translate('kami.memberErrorFallback')
        )
      : error?.message || translate('kami.memberErrorFallback'),
  }
}

/** 额度独立取数：不复用会员中心 store，避免把权益页的缓存牵连进来 */
async function loadMemberQuota() {
  if (!canUseKami.value || memberQuotaLoading.value) return false
  memberQuotaLoading.value = true
  try {
    const response = await api.getMemberQuota()
    if (response?.success === true && response.data) {
      memberQuota.value = response.data
      memberQuotaError.value = ''
      memberQuotaUnavailable.value = false
      return true
    }
    memberQuota.value = null
    memberQuotaError.value = t('kami.memberQuotaUnavailableShort')
    memberQuotaUnavailable.value = false
    return false
  } catch (error) {
    memberQuota.value = null
    // 404 = 后端还没部署这个能力（契约先行），不弹错、只把卡片置为不可提交
    memberQuotaUnavailable.value = error?.status === 404
    memberQuotaError.value = memberQuotaUnavailable.value
      ? t('kami.memberQuotaUnavailable')
      : t('kami.memberQuotaReadFailed')
    return false
  } finally {
    memberQuotaLoading.value = false
  }
}

/**
 * 会员通道「免卡密激活」。
 *
 * 输入框现在同时承担两种凭据：识别为 UID 时把它当 `user_uuid` 下发；
 * 输入不是 UID（留空 / 被清掉）时不下发该字段，由服务端按当前登录账号校验。
 */
async function runMemberActivate() {
  if (memberActivating.value) return
  memberError.value = null
  memberView.value = null

  const toolId = Number(selectedToolId.value)
  if (!Number.isInteger(toolId) || toolId <= 0) {
    memberError.value = {
      code: 'TOOL_ID_REQUIRED',
      message: MEMBER_ERROR_MESSAGES.TOOL_ID_REQUIRED,
    }
    return
  }

  memberActivating.value = true
  try {
    const payload = { tool_id: toolId }
    const typedUid =
      detectCredentialType(activateCode.value) === CREDENTIAL_TYPES.UID
        ? activateCode.value.trim()
        : ''
    if (typedUid) payload.user_uuid = typedUid

    const response = await api.activateByMember(payload)
    if (response?.success !== true) {
      memberError.value = resolveMemberError(response)
      return
    }

    memberView.value = buildMemberResultView({
      tool_name: getToolName(toolId),
      remaining: response.data?.remaining ?? memberQuota.value?.remaining,
    })
    notify.success(response.message || t('kami.memberActivateSuccess'))
    // 一次性凭据已用掉：清空输入，避免同一串 UID 被重复提交
    resetForm()
    autoSelectedToolId = ''
    credentialType.value = CREDENTIAL_TYPES.UNKNOWN
    // 额度与卡密列表都会变；已激活工具表在「我的资产」，不在这里刷新
    await Promise.all([loadMemberQuota(), reload(1)])
  } catch (error) {
    memberError.value = resolveMemberError(error)
    // 额度类失败说明本地额度已过期，顺手对一次；其余失败保留当前展示
    if (error?.code === 'QUOTA_EXCEEDED' || error?.code === 'NOT_MEMBER') {
      loadMemberQuota()
    }
  } finally {
    memberActivating.value = false
  }
}

const resetMemberPanel = () => {
  memberQuota.value = null
  memberQuotaError.value = ''
  memberQuotaUnavailable.value = false
  memberError.value = null
  memberView.value = null
}

/**
 * 两个激活动作都过 guardAsync（需求 5）：请求未返回前的连点不会发第二次。
 * `activating` / `memberActivating` 仍然保留，负责按钮 loading 文案与 aria-busy。
 */
const handleActivate = guardAsync(() => activation.activate())
const handleMemberActivate = guardAsync(runMemberActivate)

/**
 * 复制卡号
 *
 * 3.7.0 起列表接口对**本人**下发完整 `card_no`（此前只有脱敏值，
 * 复制出来是 `TEST****CF87`，拿去激活必然失败）。展示仍然脱敏，
 * 复制给明文——与「我的资产」「订单详情」三处保持一致。
 */
const copyCardNo = async (card) => {
  const text = card.card_no || card.card_no_display
  if (!text) return
  const result = await copyText(text)
  if (result?.ok) notify.success(t('kami.copySuccess'))
  else notify.error(result?.message || t('kami.copyFail'))
}

onMounted(async () => {
  // 工具列表用于「选择工具」下拉与卡密关联工具名展示
  if (!toolData.value?.tools?.length) {
    await toolStore.fetchTools()
  }
  // 必须等工具列表到位，选项存在了才谈得上预选
  applyToolFromQuery()
  // 身份可能仍在初始化，交给 watch 触发首次加载
  if (userStore.userId && canUseKami.value) {
    reload(1)
    loadMemberQuota()
  }
})

/**
 * 已在激活页时，从工具页点另一个工具的「立即激活」不会重新挂载组件，
 * 只会改 query —— 因此还要监听 query 本身。
 */
watch(
  () => route.query.tool_id,
  () => {
    applyToolFromQuery()
  }
)

// 身份就绪（游客登录完成或账号登录成功）后再拉取卡密
watch(
  () => userStore.userId,
  (id) => {
    if (id && canUseKami.value) {
      reload(1)
      loadMemberQuota()
    } else if (!id) {
      // 退出登录：别把上一个账号的额度留在界面上
      resetMemberPanel()
    }
  }
)
</script>

<style scoped>
/* 区块底色交给 body 的 --bg-page（页面级），组件不再自绘渐变 */
.kami-section {
  position: relative;
  width: 100%;
  /* 开场留白由 Kami.vue 承担，这里只留与页脚之间的收尾 */
  padding: 0 0 calc(var(--section-gap) * 0.4);
  background: transparent;
}

.section-container {
  width: 100%;
  max-width: none;
  margin: 0;
  padding: 0;
}

/* ── 未登录提示 ─────────────────────────────────────────────── */

/* 面板档令牌：内边距 --card-padding-lg、圆角 --radius-panel、
   描边 --border、阴影 --shadow-card */
.notice-card {
  max-width: none;
  margin: 0;
  padding: var(--card-padding-lg);
  text-align: center;
  background: var(--bg-surface);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-panel);
  box-shadow: var(--shadow-card);
}

.notice-title {
  margin: 0 0 var(--space-unit);
  font-size: var(--fs-h3);
  font-weight: var(--fw-heading);
  color: var(--text-primary);
}

.notice-desc {
  margin: 0;
  font-size: var(--fs-sm);
  color: var(--text-secondary);
}

/* ── 控制台栅格：左操作 / 右数据 ─────────────────────────────── */

.console-grid {
  display: grid;
  align-items: start;
  /* 操作面板窄、数据面板宽：表格要放得下 8 列 */
  grid-template-columns: minmax(0, calc(var(--container-narrow) * 0.34)) minmax(0, 1fr);
  gap: calc(var(--space-unit) * 3);
}

/* 桌面端左栏跟随滚动。顶栏是 position: sticky（参与文档流、高度 --navbar-height），
   因此粘住位置必须让出它的高度，否则面板顶部会滑到顶栏底下 */
.console-side {
  position: sticky;
  top: calc(var(--navbar-height) + var(--space-unit) * 2);
}

/* 两块面板共用同一套外壳（只有圆角/描边/阴影走令牌，内边距各自声明）。
   这里**不能**写 overflow: hidden —— 工具/状态筛选的 `.u-select-panel` 是
   绝对定位浮层，会被面板边界裁掉（实测展开后只剩前两项、底部描边消失）。
   面板内部也没有依赖裁切的贴边子元素（表格横滚由 `.u-table-wrap` 自己负责），
   圆角交给 border-radius 即可。 */
.panel {
  background: var(--bg-surface);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-panel);
  box-shadow: var(--shadow-card);
}

/* 左栏面板是表单容器，用面板档内边距 */
.activate-panel {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 2);
  padding: var(--card-padding-lg);
}

.panel-head {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 0.5);
}

.panel-title {
  display: flex;
  align-items: center;
  gap: calc(var(--space-unit) * 0.75);
  margin: 0;
  font-size: var(--fs-h3);
  color: var(--text-primary);
}

/* 面板副标题：标签档字号，压住标题的视觉重量 */
.panel-sub {
  margin: 0;
  font-size: var(--fs-label);
  color: var(--text-muted);
}

/* ── 激活表单 ───────────────────────────────────────────────── */

.activate-form {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 1.5);
}

/* 表单控件复用 .u-input（高度/内边距/边框/圆角/焦点环都随主题，
   且已含移动端缩放），组件内不再复写 */

/* .activate-btn 复用 .u-btn-primary：底色、圆角、悬停位移与 disabled 样式都由共享类给全 */

/* 激活结果：成功 / 失败各带语义底，颜色不是唯一信号 */
.success-msg,
.error-msg {
  margin: 0;
  padding: calc(var(--space-unit) * 1.25) calc(var(--space-unit) * 2);
  font-size: var(--fs-sm);
  border-radius: var(--btn-radius);
}

.success-msg {
  color: var(--success);
  background: var(--success-bg);
}

.error-msg {
  color: var(--danger);
  background: var(--danger-bg);
}

/* ── 兑换结果（设计系统 RedeemResult 四模板） ───────────────── */
/* 组件自带的 32px 纵向内边距在左栏窄面板里过大，收紧到与面板节奏一致；
   颜色、圆角、描边、图标底色全部来自 --ec-*，这里只调间距。 */
.activation-result .ec-redeem-result {
  padding: var(--ec-space-6) var(--ec-space-4);
}

.activation-result .ec-redeem-result__icon :deep(.app-icon) {
  width: var(--ec-space-6);
  height: var(--ec-space-6);
}

.activate-tips {
  margin: 0;
  font-size: var(--fs-sm);
  color: var(--text-muted);
}

/* ── 输入识别提示 ───────────────────────────────────────────── */

/* 识别结果只是一句旁白：小字、中性色；未识别时换告警色，别让用户对着灰按钮猜 */
.credential-hint {
  margin: calc(var(--space-unit) * -0.5) 0 0;
  font-size: var(--fs-label);
  line-height: var(--leading-body);
  color: var(--text-muted);
}

.credential-hint--warn {
  color: var(--warning);
}

/* ── 左栏底部说明框（需求 4.2） ─────────────────────────────── */

/* 与面板同一套外壳语言，但视觉更轻：它是注释区，不是操作区 */
.side-notes {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 1.25);
  margin-top: calc(var(--space-unit) * 2);
  padding: calc(var(--space-unit) * 2);
  background: var(--bg-surface-2);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--radius-card);
}

.side-notes-title {
  display: flex;
  align-items: center;
  gap: calc(var(--space-unit) * 0.75);
  margin: 0;
  font-size: var(--fs-body);
  font-weight: var(--fw-heading);
  color: var(--text-primary);
}

.side-notes-list {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 1.25);
  margin: 0;
  padding-left: calc(var(--space-unit) * 2);
  font-size: var(--fs-sm);
  line-height: var(--leading-body);
  color: var(--text-secondary);
}

.side-notes-list li::marker {
  color: var(--text-muted);
}

/* 说明框里的出口与错误区的出口同色：两者都是「下一步动作」 */
.side-notes-link {
  color: var(--accent);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.side-notes-retry {
  align-self: flex-start;
}

/* ── 会员状态行（原 .member-identity / .member-expire，现住说明框第 3 条） ── */

.member-identity {
  margin: 0;
  font-size: var(--fs-sm);
  line-height: var(--leading-body);
  color: var(--text-secondary);
}

/* 非会员是「引导」而非「错误」：用强调色，别用危险色吓退用户 */
.member-identity--guest {
  color: var(--accent);
}

.member-identity--error {
  color: var(--danger);
}

.member-expire {
  margin: 0;
  font-size: var(--fs-label);
  color: var(--text-muted);
}

/* ── 会员通道的结果与错误 ───────────────────────────────────── */

.member-error {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space-unit) * 0.75);
}

.member-error-actions {
  display: flex;
  flex-wrap: wrap;
  gap: calc(var(--space-unit) * 0.75);
}

.member-error-text {
  margin: 0;
  font-size: var(--fs-sm);
  line-height: var(--leading-body);
  color: var(--danger);
}

/* ── 卡密列表 ───────────────────────────────────────────────── */

/* 数据面板：工具条与表格自己带内边距，外壳不再叠加 */
.list-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: calc(var(--space-unit) * 1.5);
  padding: var(--card-padding-lg);
  border-bottom: var(--stroke-width) solid var(--divider);
}

.toolbar-left {
  font-size: var(--fs-sm);
  color: var(--text-secondary);
}

.card-count {
  font-weight: var(--fw-heading);
  color: var(--text-primary);
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: calc(var(--space-unit) * 1.5);
}

/* .refresh-btn 复用 .u-btn-secondary（描边/悬停/disabled 由共享类给全），
   加载中把 🔄 换成共享加载圈，因此组件内不再需要旋转动画 */

/* 状态筛选：类名落在 SelectField 的**根容器**上（父组件的 scoped 样式会一并作用于
   子组件根节点），只把宽度交还给工具栏（桌面按内容宽，窄屏在媒体查询里撑满）。
   控件本身的描边/圆角/高度由 .u-select-trigger 复用输入框令牌，不在这里复写 */
.status-select {
  width: auto;
}

.status-select :deep(.u-select-panel) {
  right: 0;
  left: auto;
}

.kami-table-shell {
  position: relative;
  min-height: 220px;
}

.kami-loading-overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  padding: 0;
  background: color-mix(in srgb, var(--bg-surface) 82%, transparent);
}

/* 错误横幅夹在工具条与表格之间：横向贴满，只在上下留出与表格的间距 */
.error-banner {
  margin: calc(var(--space-unit) * 1.5) calc(var(--space-unit) * 2) 0;
  padding: calc(var(--space-unit) * 1.25) calc(var(--space-unit) * 2);
  font-size: var(--fs-sm);
  color: var(--danger);
  background: var(--danger-bg);
  border: var(--stroke-width) solid var(--danger);
  border-radius: var(--btn-radius);
}

/* ── 表格 ─────────────────────────────────────────────────────
 *
 * 结构、内边距、字号、描边、悬停全部来自 ui-kit-data.css 的 `.u-table` 规范
 * 与 `--table-*` 令牌 —— 这里只补三处这个页面**特有**的排版：
 *   1. 表格外框与工具条的左右内边距对齐，避免表格紧贴面板边缘；
 *   2. 空态整行居中；
 *   3. 操作列里的链接按钮与单元格左对齐（.u-table-col-action 默认右对齐，
 *      但「已激活」是个文字标记，靠左才能与「去激活」在同一列对齐）。
 *
 * 此前这里有一百多行 `:deep(.ant-*)` 覆盖，用来压掉组件库自带的白底、
 * 深色文字与主题蓝分页。换成原生表格后，这些对抗性样式**全部不再需要** ——
 * 它们存在的唯一原因就是「库的风格不是本站的风格」。
 */
.list-panel .u-table-wrap {
  padding: 0;
}

/* 列宽由内容自适应（见模板里去掉行内 min-width 的注释）。
 *
 * 3.7.0 从 8 列收敛到 6 列，并把单元格左右内边距压到 1 个间距单位：
 * 6 列 × 2 × 16px 的内边距就要 192px，加上列内容很容易把表格顶出容器，
 * 于是右侧面板（1280 屏下 ≈757px）里就出现常驻横向滚动条、
 * 「操作」列永远在视野之外。现在整表在容器内自适应，窄屏才交给 .u-table-wrap 横滚。
 */
.kami-table {
  min-width: 0;
  width: 100%;
}

.kami-table th,
.kami-table td {
  padding-left: calc(var(--space-unit) * 1);
  padding-right: calc(var(--space-unit) * 1);
}

/* 表体不折行：卡号（VERI****RED01）与状态（已激活 · 2027-01-01 到期）
 * 被折成两三行是「表格被挤压」的主因，这里统一压成单行。 */
.kami-table tbody td {
  white-space: nowrap;
}

/* 状态列：徽标 + （用过的卡）第二行使用时间 */
.kami-status-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: calc(var(--space-unit) * 0.5);
}

.kami-status-sub {
  font-size: var(--fs-label);
  color: var(--text-muted);
}

/* 名称列例外：允许省略而不是换行 —— 名称最长，是唯一值得让步的列 */
.kami-table tbody td:first-child,
.kami-table th:first-child {
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.kami-table .u-table-col-action,
.kami-table td.u-table-col-action {
  /* 操作列改左对齐：列内是「去激活」链接或「已激活」文字，都在同一左边界上 */
  text-align: left;
}

.kami-empty-row td {
  padding: calc(var(--space-unit) * 4) var(--table-cell-padding-x);
  color: var(--text-muted);
  text-align: center;
}

/* ── 已激活工具出口（2.3.0 挪到「我的资产」） ───────────────── */

/* 只留一个跳转入口：授权表整体搬走，卡密页不再重复渲染同一份数据 */
.entitlements-link-row {
  margin: calc(var(--space-unit) * 2) 0 0;
  padding: 0 calc(var(--space-unit) * 2);
}

/* 加载块叠在表格上方：高度不占位，只在没数据时给一块至少两行高的浅底 */
.u-loading-block {
  padding: calc(var(--space-unit) * 2) 0;
}

/* ── 分页 ─────────────────────────────────────────────────────
 * 尺寸 / 圆角 / 间距 / 字号四项全部来自 `--pager-*` 令牌，
 * 与项目里其它分页（如订单页）同源，因此明暗两套主题下自动成立。
 * 页码按钮复用 `.u-icon-btn` 的盒子（正方形、居中），
 * 当前页用一组 `--pager-active-*` 令牌（neo 是黑底硬阴影、mono 是描边绿字）。
 */
.kami-pager {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: var(--pager-gap);
  margin-top: calc(var(--space-unit) * 2);
  padding: 0 calc(var(--space-unit) * 2) calc(var(--space-unit) * 2);
  color: var(--text-secondary);
}

.kami-pager .u-icon-btn {
  width: var(--pager-size);
  height: var(--pager-size);
  font-size: var(--pager-font-size);
  color: var(--text-secondary);
  background: var(--bg-surface-2);
  border: var(--stroke-width) solid var(--stroke-color);
  border-radius: var(--pager-radius);
}

.kami-pager .u-icon-btn:hover:not(:disabled) {
  color: var(--accent);
  border-color: var(--accent);
}

.kami-pager-item--active {
  background: var(--pager-active-bg);
  border-color: var(--pager-active-border);
  box-shadow: var(--pager-active-shadow);
  color: var(--pager-active-color);
}

/* 当前页的配色压过 .u-icon-btn 的悬停反馈：它已经是「你在这里」的标记，
   再随鼠标变色会让人以为又点了一次 */
.kami-pager .u-icon-btn.kami-pager-item--active,
.kami-pager .u-icon-btn.kami-pager-item--active:hover:not(:disabled) {
  color: var(--pager-active-color);
  border-color: var(--pager-active-border);
}

.kami-pager .u-icon-btn:disabled {
  color: var(--disabled-text);
  background: var(--disabled-bg);
  border-color: var(--stroke-color);
}

.kami-pager-total {
  margin-left: calc(var(--space-unit) * 1.5);
  font-size: var(--fs-label);
  color: var(--text-muted);
}

/* 操作列里的「去激活」：链接式按钮，配色走强调色（与 .link-btn 同规范） */
.kami-action-link {
  padding: 0;
  font-family: inherit;
  font-size: var(--fs-sm);
  color: var(--accent);
  background: none;
  border: none;
  cursor: pointer;
  transition: color var(--transition-interactive);
}

.kami-action-link:hover {
  color: var(--accent-strong);
  text-decoration: underline;
}

.kami-action-link:focus-visible {
  box-shadow: var(--focus-ring);
  border-radius: var(--btn-radius);
  outline: none;
}

/* ── 单元格内容 ─────────────────────────────────────────────── */

.card-name {
  font-weight: var(--fw-heading);
  color: var(--text-primary);
}

/* 卡密数值是纯数字串：等宽字体便于逐位核对 */
.card-value {
  font-family: var(--font-mono);
  font-weight: var(--fw-heading);
  color: var(--accent);
}

.muted {
  color: var(--text-secondary);
}

.permanent {
  color: var(--success);
  font-weight: var(--fw-label);
}

.empty {
  color: var(--text-muted);
}

.empty-small {
  font-size: var(--fs-label);
  color: var(--text-muted);
}

.card-no-cell {
  display: flex;
  align-items: center;
  gap: var(--space-unit);
}

/* 脱敏卡号按「代码片段」处理：等宽 + 次级表面 + 微型徽标圆角 */
.card-no-display {
  padding: var(--micro-badge-padding);
  font-family: var(--font-mono);
  font-size: var(--fs-label);
  color: var(--text-primary);
  background: var(--bg-surface-2);
  border: var(--stroke-width) solid var(--border);
  border-radius: var(--micro-badge-radius);
}

.copy-icon-btn {
  padding: calc(var(--space-unit) * 0.25) calc(var(--space-unit) * 0.5);
  font-size: var(--fs-sm);
  color: var(--text-muted);
  border-radius: var(--btn-radius);
  transition: color var(--transition-interactive);
}

.copy-icon-btn:hover {
  color: var(--accent);
}

/* ── 响应式 ─────────────────────────────────────────────────── */

/* ≤991：两栏变单栏，激活面板挪到列表**上方**（先操作、后查看），
   同时解除 sticky —— 单栏里粘住会把下方的列表顶出视口 */
@media (max-width: 991px) {
  .console-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: calc(var(--space-unit) * 2.5);
  }

  .console-side {
    position: static;
    top: auto;
  }
}

/* ≤767：移动端缩放按规范 —— 内边距 ×0.8、区块间距 ×0.6、标题字号 ×0.7、
   正文字号 ×0.95（.u-input / .u-btn-* / .u-tag / .u-spinner 等共享类
   的高度与内边距缩放已在 global.css 内处理）。
   sticky 的让位高度也要跟着顶栏一起按 --mobile-nav-scale 收。 */
@media (max-width: 767px) {
  .kami-section {
    padding: 0 0 calc(var(--section-gap) * 0.4 * var(--mobile-section-scale));
  }

  .console-grid {
    gap: calc(var(--space-unit) * 2.5 * var(--mobile-section-scale));
  }

  .console-side {
    top: calc(var(--navbar-height) * var(--mobile-nav-scale) + var(--space-unit) * 2);
  }

  .notice-card,
  .activate-panel {
    padding: calc(var(--card-padding-lg) * var(--mobile-padding-scale));
  }

  .panel-title,
  .notice-title {
    font-size: calc(var(--fs-h3) * var(--mobile-title-scale));
  }

  .notice-desc,
  .panel-sub,
  .activate-tips,
  .credential-hint,
  .member-identity,
  .side-notes-list,
  .member-expire,
  .member-error-text,
  .success-msg,
  .error-msg,
  .error-banner,
  .empty-small {
    font-size: calc(var(--fs-sm) * var(--mobile-body-scale));
  }

  .side-notes {
    padding: calc(var(--space-unit) * 2 * var(--mobile-padding-scale));
  }

  .entitlements-link-row {
    padding: 0 calc(var(--space-unit) * 2 * var(--mobile-padding-scale));
  }

  .list-toolbar {
    flex-direction: column;
    align-items: flex-start;
    padding: calc(var(--card-padding-lg) * var(--mobile-padding-scale));
  }

  .toolbar-right {
    width: 100%;
  }

  .status-select {
    width: 100%;
  }

  .activate-btn {
    width: 100%;
  }

  .list-panel .u-table-wrap {
    padding: calc(var(--space-unit) * 2 * var(--mobile-padding-scale));
  }

  .kami-table {
    font-size: calc(var(--fs-sm) * var(--mobile-body-scale));
  }

  .kami-pager {
    padding: 0 calc(var(--space-unit) * 2 * var(--mobile-padding-scale))
      calc(var(--space-unit) * 2 * var(--mobile-padding-scale));
  }
}

/* ≤575：刷新与筛选保持同一行，筛选吃掉剩余宽度 */
@media (max-width: 575px) {
  .toolbar-right {
    flex-direction: row;
    align-items: center;
  }

  .toolbar-right .refresh-btn {
    flex: 0 0 auto;
    white-space: nowrap;
  }

  .status-select {
    flex: 1 1 auto;
    min-width: 0;
    width: auto;
  }
}
</style>
