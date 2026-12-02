<template>
  <div class="section-header">
    <h2 class="section-title">
      <AppIcon v-if="icon" class="title-icon" :name="icon" />
      {{ title }}
    </h2>
    <p v-if="description" class="section-description">{{ description }}</p>
    <!--
      区块出口：可选。首页的「商品分类 / 热门商品 / 热门工具」都是长列表的预览，
      不给一个「看全部」的去处，用户滚到底只能回头找导航 —— 区块变成死胡同。
      用插槽而不是 prop：出口可能是 router-link，也可能是按钮（打开工具），
      组件不该替调用方决定它是什么元素。
    -->
    <div v-if="$slots.action" class="section-action">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup>
/**
 * 区块头：原先在 5 个 Section 组件里各抄一份，现统一到这里。
 * 样式定义在 global.css（.section-header 系列），保证跨组件完全一致。
 */
import AppIcon from '@/components/AppIcon.vue'

defineProps({
  /** AppIcon 的图标名（此前是 emoji 字符，颜色不随主题变化） */
  icon: { type: String, default: '' },
  /** 标题文字 */
  title: { type: String, required: true },
  /** 标题下的说明文字 */
  description: { type: String, default: '' },
})
</script>
