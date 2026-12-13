<template>
  <section class="atlas-flow" aria-labelledby="atlas-flow-title">
    <header class="atlas-flow__head">
      <div>
        <p class="atlas-eyebrow">{{ eyebrow }}</p>
        <h2 id="atlas-flow-title" class="atlas-flow__title">{{ title }}</h2>
      </div>
      <p class="atlas-flow__desc">{{ description }}</p>
    </header>

    <ol class="atlas-flow__track">
      <li
        v-for="(step, index) in steps"
        :key="step.title"
        class="atlas-flow__step"
        :class="{
          'atlas-flow__step--done': stage > index + 1,
          'atlas-flow__step--current': stage === index + 1,
        }"
        :aria-current="stage === index + 1 ? 'step' : undefined"
      >
        <span class="atlas-flow__node" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
        <h3 class="atlas-flow__step-title">{{ step.title }}</h3>
        <p class="atlas-flow__step-desc">{{ step.desc }}</p>
        <span v-if="stage > index + 1" class="atlas-flow__sr">{{ doneText }}</span>
      </li>
    </ol>

    <p class="atlas-flow__sr" role="status" aria-live="polite">
      {{ progressText }}
    </p>
  </section>
</template>

<script setup>
/**
 * 购买流程
 *
 * 四步不是装饰性进度条，而是把「浏览 → 加购 → 核对 → 支付」的闭环
 * 变成页面上可见的位置感：用户知道自己现在在哪、下一步会发生什么。
 * stage 由页面上的真实动作推进，不做假动画。
 */
import { computed } from 'vue'
import { PRODUCT_ATLAS } from '@/constants/content.js'
import { fillCopy } from '@/utils/productAtlas.js'

const props = defineProps({
  stage: { type: Number, default: 1 },
  steps: { type: Array, default: () => PRODUCT_ATLAS.flow },
  eyebrow: { type: String, default: PRODUCT_ATLAS.flowEyebrow },
  title: { type: String, default: PRODUCT_ATLAS.flowTitle },
  description: { type: String, default: PRODUCT_ATLAS.flowDesc },
})

const steps = computed(() => props.steps || [])
const doneText = computed(() => PRODUCT_ATLAS.flowDone)
const progressText = computed(() =>
  fillCopy(PRODUCT_ATLAS.flowProgress, { stage: props.stage, total: steps.value.length })
)
</script>

<style scoped>
.atlas-flow {
  padding-top: 30px;
  border-top: 1px solid var(--ec-border-subtle);
}

.atlas-flow__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 26px;
}

.atlas-eyebrow {
  margin: 0 0 6px;
  font-family: var(--ec-font-mono);
  font-size: 10px;
  line-height: 1.5;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--ec-text-tertiary);
}

.atlas-flow__title {
  margin: 0;
  font-size: 17px;
  line-height: 1.4;
  font-weight: 600;
  color: var(--ec-text-primary);
}

.atlas-flow__desc {
  max-width: 300px;
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  text-align: right;
  color: var(--ec-text-tertiary);
}

.atlas-flow__track {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 26px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.atlas-flow__track::before {
  content: '';
  position: absolute;
  top: 15px;
  right: 0;
  left: 0;
  height: 1px;
  background: var(--ec-border-default);
}

.atlas-flow__step {
  position: relative;
  min-width: 0;
}

.atlas-flow__node {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 31px;
  height: 31px;
  font-family: var(--ec-font-mono);
  font-size: 10px;
  color: var(--ec-text-tertiary);
  background: var(--ec-bg-base);
  border: 1px solid var(--ec-border-default);
  border-radius: 50%;
  transition: color var(--ec-dur-base) var(--ec-ease-out), border-color var(--ec-dur-base) var(--ec-ease-out),
    background-color var(--ec-dur-base) var(--ec-ease-out);
}

.atlas-flow__step--done .atlas-flow__node {
  color: var(--ec-text-inverse);
  background: var(--ec-text-primary);
  border-color: var(--ec-text-primary);
}

.atlas-flow__step--current .atlas-flow__node {
  color: var(--ec-action-primary);
  border-color: var(--ec-action-primary);
  box-shadow: 0 0 0 4px var(--ec-action-primary-soft);
}

.atlas-flow__step-title {
  margin: 13px 0 4px;
  font-size: 13px;
  line-height: 1.5;
  font-weight: 600;
  color: var(--ec-text-secondary);
}

.atlas-flow__step--done .atlas-flow__step-title,
.atlas-flow__step--current .atlas-flow__step-title {
  color: var(--ec-text-primary);
}

.atlas-flow__step-desc {
  margin: 0;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ec-text-tertiary);
}

.atlas-flow__step--current .atlas-flow__step-desc {
  color: var(--ec-text-secondary);
}

.atlas-flow__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 767px) {
  .atlas-flow__head {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .atlas-flow__desc {
    max-width: none;
    text-align: left;
  }

  .atlas-flow__track {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 22px 18px;
  }

  .atlas-flow__track::before {
    display: none;
  }
}
</style>
