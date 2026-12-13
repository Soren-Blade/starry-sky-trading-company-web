<template>
  <figure class="atlas-plate">
    <span class="atlas-plate__index" aria-hidden="true">{{ plateLabel }}</span>
    <span class="atlas-plate__vertical" aria-hidden="true">{{ vertical }}</span>

    <div class="atlas-plate__frame">
      <span class="atlas-plate__grid" aria-hidden="true" />
      <img
        v-if="image"
        class="atlas-plate__image"
        :src="image"
        :alt="product.title"
        loading="eager"
        decoding="async"
      />
      <span v-else class="atlas-plate__fallback" aria-hidden="true">
        <AppIcon name="image" style="font-size: 44px" />
      </span>
      <span v-if="discount > 0" class="atlas-plate__stamp">{{ discountLabel }}</span>
      <span class="atlas-plate__plate-label">{{ plateLabel }}</span>
      <span class="atlas-plate__corner atlas-plate__corner--tl" aria-hidden="true" />
      <span class="atlas-plate__corner atlas-plate__corner--tr" aria-hidden="true" />
      <span class="atlas-plate__corner atlas-plate__corner--bl" aria-hidden="true" />
      <span class="atlas-plate__corner atlas-plate__corner--br" aria-hidden="true" />

      <!-- 608–991px：图版独占一屏时只有一张图太空；把三格档案信息压进图版底部，
           让它像一张「标本页」，而不是一张被放大的商品图。 -->
      <dl v-if="meta.length > 0" class="atlas-plate__meta">
        <div v-for="item in meta" :key="item.label" class="atlas-plate__meta-item">
          <dt>{{ item.label }}</dt>
          <dd :title="item.value">{{ item.value }}</dd>
        </div>
      </dl>
    </div>

    <figcaption class="atlas-plate__caption">
      <AppIcon name="image" style="font-size: 13px" />
      <span>{{ plateNote }}</span>
    </figcaption>
  </figure>
</template>

<script setup>
/**
 * 商品图版
 *
 * 深色底 + 细网格 + 四角十字，把「商品照片」放进一张档案图版里。
 * 图版的深色是页面唯一允许挥霍的暗面，右侧档案区因此保持纸白。
 */
import { computed } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import { PRODUCT_ATLAS } from '@/constants/content.js'
import { fillCopy } from '@/utils/productAtlas.js'

const props = defineProps({
  // 契约上商品必填，但组件级 SSR/单测会不带 props 挂载；默认空对象让渲染不崩。
  product: { type: Object, default: () => ({}) },
  plateLabel: { type: String, default: PRODUCT_ATLAS.plateLabel },
  vertical: { type: String, default: PRODUCT_ATLAS.vertical },
  plateNote: { type: String, default: PRODUCT_ATLAS.plateNote },
  meta: { type: Array, default: () => [] },
})

const image = computed(() => props.product?.image_url || props.product?.main_image_url || '')

const discount = computed(() => {
  const price = Number(props.product?.price)
  const original = Number(props.product?.original_price)
  if (!Number.isFinite(price) || !Number.isFinite(original) || original <= price || price < 0) return 0
  return Math.min(99, Math.round((1 - price / original) * 100))
})

const discountLabel = computed(() => fillCopy(PRODUCT_ATLAS.discountStamp, { percent: discount.value }))
</script>

<style scoped>
.atlas-plate {
  position: relative;
  margin: 0;
  padding: 0 0 0 30px;
}

.atlas-plate__index {
  position: absolute;
  top: 2px;
  left: 0;
  font-family: var(--ec-font-mono);
  font-size: 10px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ec-text-tertiary);
  writing-mode: vertical-rl;
}

.atlas-plate__vertical {
  position: absolute;
  right: 4px;
  bottom: 34px;
  font-family: var(--ec-font-mono);
  font-size: 9px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--ec-text-tertiary);
  writing-mode: vertical-rl;
  opacity: 0.85;
}

.atlas-plate__frame {
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  isolation: isolate;
  background:
    radial-gradient(120% 90% at 72% 12%, var(--ec-action-primary-dim), transparent 58%),
    linear-gradient(160deg, var(--ec-neutral-800) 0%, var(--ec-neutral-950) 100%);
  border-radius: 2px;
  box-shadow: var(--ec-shadow-xl);
}

/* 档案网格：24px 一格，只到 1px 的极淡白线，负责「图纸感」而不是装饰 */
.atlas-plate__grid {
  position: absolute;
  inset: 0;
  z-index: 0;
  background-image:
    linear-gradient(
      to right,
      color-mix(in srgb, var(--ec-border-inverse) 50%, transparent) 1px,
      transparent 1px
    ),
    linear-gradient(
      to bottom,
      color-mix(in srgb, var(--ec-border-inverse) 50%, transparent) 1px,
      transparent 1px
    );
  background-size: 24px 24px;
  mask-image: radial-gradient(90% 80% at 50% 45%, var(--ec-text-primary) 35%, transparent 100%);
  pointer-events: none;
}

.atlas-plate__image {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.015);
}

.atlas-plate__fallback {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  color: var(--ec-text-inverse);
  opacity: 0.32;
}

.atlas-plate__stamp {
  position: absolute;
  z-index: 2;
  top: 14px;
  left: 14px;
  padding: 5px 9px;
  font-family: var(--ec-font-mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  color: var(--ec-text-on-action);
  background: var(--ec-danger);
  border-radius: 1px;
}

.atlas-plate__corner {
  position: absolute;
  z-index: 2;
  width: 13px;
  height: 13px;
  border-color: var(--ec-text-inverse);
  border-style: solid;
  border-width: 0;
  opacity: 0.5;
  pointer-events: none;
}

.atlas-plate__corner--tl {
  top: 12px;
  left: 12px;
  border-top-width: 1px;
  border-left-width: 1px;
}

.atlas-plate__corner--tr {
  top: 12px;
  right: 12px;
  border-top-width: 1px;
  border-right-width: 1px;
}

.atlas-plate__corner--bl {
  bottom: 12px;
  left: 12px;
  border-bottom-width: 1px;
  border-left-width: 1px;
}

.atlas-plate__corner--br {
  right: 12px;
  bottom: 12px;
  border-right-width: 1px;
  border-bottom-width: 1px;
}

.atlas-plate__caption {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  padding-left: 2px;
  font-size: 11px;
  line-height: 1.5;
  color: var(--ec-text-tertiary);
}

.atlas-plate__plate-label {
  display: none;
}

.atlas-plate__meta {
  display: none;
}

@media (max-width: 991px) {
  .atlas-plate__frame {
    aspect-ratio: 16 / 10;
  }

  .atlas-plate__plate-label {
    position: absolute;
    z-index: 3;
    top: 14px;
    right: 14px;
    display: inline-flex;
    padding: 4px 8px;
    font-family: var(--ec-font-mono);
    font-size: 9px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--ec-neutral-0);
    background: color-mix(in srgb, var(--ec-neutral-950) 72%, transparent);
    border: 1px solid color-mix(in srgb, var(--ec-neutral-0) 22%, transparent);
    backdrop-filter: blur(4px);
  }

  .atlas-plate__meta {
    position: absolute;
    z-index: 3;
    right: 0;
    bottom: 0;
    left: 0;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    margin: 0;
    padding: 0 12px;
    background: linear-gradient(
      to top,
      color-mix(in srgb, var(--ec-neutral-950) 94%, transparent) 0%,
      color-mix(in srgb, var(--ec-neutral-950) 78%, transparent) 55%,
      transparent 100%
    );
  }

  .atlas-plate__meta-item {
    min-width: 0;
    padding: 18px 10px 12px;
    border-left: 1px solid color-mix(in srgb, var(--ec-neutral-0) 16%, transparent);
  }

  .atlas-plate__meta-item:first-child {
    border-left: 0;
  }

  .atlas-plate__meta-item dt {
    margin-bottom: 4px;
    font-family: var(--ec-font-mono);
    font-size: 8px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: color-mix(in srgb, var(--ec-neutral-0) 62%, transparent);
  }

  .atlas-plate__meta-item dd {
    margin: 0;
    overflow: hidden;
    font-size: 12px;
    line-height: 1.5;
    color: var(--ec-neutral-0);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .atlas-plate {
    padding-left: 0;
    padding-right: 0;
  }

  .atlas-plate__index,
  .atlas-plate__vertical {
    display: none;
  }
}

/* 手机端回到 1:1 大图：底部三列 meta 在 390px 会挤成三行字，信息交给下方档案区。 */
@media (max-width: 575px) {
  .atlas-plate__frame {
    aspect-ratio: 1 / 1;
  }

  .atlas-plate__plate-label,
  .atlas-plate__meta {
    display: none;
  }
}
</style>
