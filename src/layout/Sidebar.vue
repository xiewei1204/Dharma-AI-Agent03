<template>
  <aside class="app-sidebar w-64 border-r flex flex-col z-20 shrink-0 transition-colors">
    <div class="p-8">
      <RouterLink class="flex items-center space-x-3 text-[#8C7355]" to="/studio">
        <iconify-icon icon="ri:lotus-line" width="32"></iconify-icon>
        <span class="text-xl font-bold tracking-widest">{{ t('app.name') }}</span>
      </RouterLink>
      <p class="text-[10px] text-gray-700 mt-1 tracking-tighter">{{ t('app.subtitle') }}</p>
    </div>

    <nav class="flex-1 space-y-1.5 px-4 mt-6">
      <RouterLink
        v-for="item in menu"
        :key="item.path"
        :class="itemClass(item.key)"
        :to="item.path"
      >
        <iconify-icon :icon="item.icon" width="22"></iconify-icon>
        <span>{{ t(item.labelKey) }}</span>
      </RouterLink>
    </nav>

    <div class="sidebar-footer p-6 border-t transition-colors">
      <div class="flex items-center space-x-3 mb-4">
        <div class="w-10 h-10 rounded-full bg-[#F0EDE5] flex items-center justify-center border border-[#D4C6A9]">
          <span class="text-[#8C7355] font-bold">J</span>
        </div>
        <div>
          <p class="text-sm font-medium">Juewu Practitioner</p>
          <p class="text-[10px] text-gray-700">524 days in practice</p>
        </div>
      </div>
      <div class="text-[10px] text-gray-600">{{ t('common.date') }} | {{ t('common.lunarDate') }}</div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const { t } = useI18n()

const menu = [
  { key: 'studio', path: '/studio', labelKey: 'nav.studio', icon: 'ph:sketch-logo-light' },
  { key: 'inspiration', path: '/inspiration', labelKey: 'nav.inspiration', icon: 'ph:compass-light' },
  { key: 'creations', path: '/creations', labelKey: 'nav.creations', icon: 'ph:paint-brush-light' },
  { key: 'audience', path: '/audience', labelKey: 'nav.audience', icon: 'ph:users-three-light' },
  { key: 'analytics', path: '/analytics', labelKey: 'nav.analytics', icon: 'ph:chart-bar-light' },
  { key: 'templeActivities', path: '/temple-activities', labelKey: 'nav.templeActivities', icon: 'ph:calendar-heart-light' },
  { key: 'profile', path: '/profile', labelKey: 'nav.profile', icon: 'ph:user-circle-light' },
  { key: 'vision', path: '/vision', labelKey: 'nav.vision', icon: 'ph:eye-light' }
]

const itemClass = (key: string) => [
  'nav-item flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-all duration-300',
  route.meta.menuKey === key ? 'sidebar-active' : 'text-gray-700 hover:bg-[#F9F8F4] hover:text-[#8C7355]'
]
</script>