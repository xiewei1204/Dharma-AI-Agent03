<template>
  <div class="relative min-h-full overflow-hidden">
    <div class="absolute inset-0 pointer-events-none lotus-bg"></div>
    <header class="h-16 border-b border-[#E5E1D8] bg-white/80 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-8">
      <div class="flex items-center space-x-4">
        <RouterLink class="text-gray-700 hover:text-[#8C7355] transition-colors" to="/studio">
          <iconify-icon icon="ph:arrow-left-light" width="24"></iconify-icon>
        </RouterLink>
        <h1 class="text-lg font-bold">{{ t('vision.title') }}</h1>
      </div>
      <div class="text-sm text-gray-700 font-light">{{ t('common.date') }}</div>
    </header>

    <div class="max-w-4xl mx-auto px-8 py-16 space-y-24 relative">
      <section class="vision-section text-center space-y-6 visible">
        <div class="inline-block px-4 py-1 bg-[#F0EDE5] text-[#8C7355] text-[10px] rounded-full uppercase tracking-widest">{{ t('vision.missionTag') }}</div>
        <h2 class="text-4xl font-bold tracking-[0.2em] leading-tight whitespace-pre-line">{{ t('vision.headline') }}</h2>
      </section>

      <section class="vision-section grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div class="space-y-6">
          <h3 class="text-2xl font-bold tracking-widest flex items-center space-x-3">
            <iconify-icon class="text-[#8C7355]" icon="ri:shinto-temple-line"></iconify-icon>
            <span>{{ t('vision.fusionTitle') }}</span>
          </h3>
          <div class="space-y-4 text-sm text-gray-600 leading-loose">
            <div>
              <p class="font-bold text-[#8C7355]">{{ t('vision.fusionDigital') }}</p>
              <p>{{ t('vision.fusionDigitalText') }}</p>
            </div>
            <div>
              <p class="font-bold text-[#8C7355]">{{ t('vision.fusionImmersive') }}</p>
              <p>{{ t('vision.fusionImmersiveText') }}</p>
            </div>
            <div>
              <p class="font-bold text-[#8C7355]">{{ t('vision.fusionMindful') }}</p>
              <p>{{ t('vision.fusionMindfulText') }}</p>
            </div>
          </div>
        </div>
        <div class="zen-card aspect-square rounded-[2rem] overflow-hidden">
          <img :alt="t('vision.fusionImageAlt')" class="w-full h-full object-cover" src="/assets/vision/愿景图片修改.png" />
        </div>
      </section>

    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

onMounted(() => {
  const sections = document.querySelectorAll('.vision-section')
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('visible')
    })
  }, { threshold: 0.1 })
  sections.forEach((section) => observer.observe(section))
})
</script>

<style scoped>
.vision-section {
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease-out;
}
.vision-section.visible {
  opacity: 1;
  transform: translateY(0);
}
.lotus-bg {
  background: radial-gradient(circle at center, rgba(140, 115, 85, 0.06), transparent 34%);
}
</style>