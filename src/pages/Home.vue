<template>
  <div class="home-page">
    <HeroSection @shop-click="handleShopClick" />
    <HotProductsSection />
    <!-- 商品之后补一排工具：热门推荐不该只有商品 -->
    <HotToolsSection />
  </div>
</template>

<script setup>
/*
 * 首页（4.37.0）
 *
 * 分类区从首页移除：导航栏「商品分类」已经是常驻一级入口，首屏右侧的招牌商品
 * 又承担了「这里卖什么」的说明，首页再铺一层四个分类卡只会把页面拉长、把商品
 * 推到第二屏之后。分类页本身不变（/categories 仍用 CategoriesSection 的索引变体）。
 */
import HeroSection from '@/components/HeroSection.vue'
import HotProductsSection from '@/components/HotProductsSection.vue'
import HotToolsSection from '@/components/HotToolsSection.vue'

const handleShopClick = () => {
  const productsSection = document.querySelector('#hot-products-section')
  if (productsSection) {
    productsSection.scrollIntoView({ behavior: 'smooth' })
  }
}
</script>

<style scoped>
/* 首页壳只负责装配三个区块：
   底色由 body 的 --bg-page 承担，顶栏占位由 App.vue 的 .main-content 承担，
   区块各自的上下留白在区块内部（.section-header / .section-container）。 */
.home-page {
  width: 100%;
}
</style>
