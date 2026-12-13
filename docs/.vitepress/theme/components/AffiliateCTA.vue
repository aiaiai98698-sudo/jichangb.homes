<script setup lang="ts">
import affiliateLinks from '../../../../data/affiliate-links.json';

const props = withDefaults(
  defineProps<{
    brandId: string;
    label?: string;
    variant?: 'primary' | 'gold' | 'outline';
    showCoupon?: boolean;
    compact?: boolean;
  }>(),
  {
    variant: 'primary',
    showCoupon: true,
    compact: false,
  }
);

const entry = affiliateLinks.find((item) => item.brandId === props.brandId);
const btnLabel = props.label || (entry ? `前往${entry.brandName}注册入口` : '前往官网注册入口');
</script>

<template>
  <div v-if="entry && entry.url" class="jb-cta-wrap" :class="{ 'is-compact': compact }">
    <div class="jb-cta-row">
      <a
        :href="entry.url"
        target="_blank"
        rel="nofollow sponsored noopener"
        class="jb-btn"
        :class="`jb-btn-${variant}`"
      >
        {{ btnLabel }} ↗
      </a>
      <span v-if="showCoupon && entry.couponCode" class="jb-badge jb-badge-gold">
        优惠码：{{ entry.couponCode }}
      </span>
    </div>
    <p class="jb-cta-disclosure" data-pagefind-ignore>
      含推广链接，通过链接注册可能为本站带来佣金；注册前请自行核对官网实时条款与售价（当前入口状态：{{ entry.verificationStatus }}）。
    </p>
  </div>
</template>

<style scoped>
.jb-cta-wrap {
  margin: 14px 0;
  padding: 12px 14px;
  background: var(--jb-gold-soft);
  border: 1px solid var(--jb-gold);
  border-radius: var(--jb-radius-sm);
}
.jb-cta-wrap.is-compact {
  margin: 8px 0 0;
  padding: 10px 12px;
}
.jb-cta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.jb-cta-disclosure {
  margin: 8px 0 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--jb-muted);
}
</style>
