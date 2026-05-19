<template>
  <div class="app-layout flex h-screen overflow-hidden text-sm transition-colors" :class="themeRootClass">
    <Sidebar />
    <main class="app-main flex-1 overflow-y-auto no-scrollbar buddhist-pattern transition-colors">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import Sidebar from './Sidebar.vue'
import { useTheme } from '@/composables/useTheme'

const { themeRootClass } = useTheme()
</script>
