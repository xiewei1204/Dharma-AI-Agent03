<template>
  <header class="topbar">
    <div>
      <span class="tag">{{ t('topbar.status') }}</span>
      <h1>{{ pageTitle }}</h1>
    </div>
    <div class="actions">
      <select v-model="locale" aria-label="language">
        <option value="zh-CN">中文</option>
        <option value="en-US">English</option>
        <option value="th-TH">ไทย</option>
      </select>
      <RouterLink class="primary-button" to="/studio/dharma-card">{{ t('topbar.startCreate') }}</RouterLink>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const { locale, t, te } = useI18n()
const pageTitle = computed(() => {
  const metaTitle = String(route.meta.title || 'nav.studio')
  return te(metaTitle) ? t(metaTitle) : metaTitle
})
</script>

<style scoped lang="scss">
@use '@/assets/styles/variables.scss' as *;

.topbar {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 22px 36px;
  background: rgba(249, 248, 244, 0.88);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(229, 225, 216, 0.8);
}

h1 {
  margin: 8px 0 0;
  font-size: 24px;
  letter-spacing: 0.08em;
}

.actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

select {
  border: 1px solid $border;
  border-radius: 14px;
  background: #fff;
  color: $gold;
  padding: 10px 12px;
}

@media (max-width: 720px) {
  .topbar {
    align-items: flex-start;
    flex-direction: column;
    padding: 18px 20px;
  }
}
</style>