<template>
  <div>
    <section class="relative h-[520px] flex items-center justify-center overflow-hidden">
      <div class="absolute inset-0">
        <img alt="Traditional Zen ink wash painting" class="w-full h-full object-cover opacity-[0.12]" src="https://modao.cc/agent-py/media/generated_images/2026-04-30/c9cc7c8cc9834296ae83b76d6e5bfa11.jpg#desc=Traditional%20Zen%20ink%20wash%20painting%20of%20peaceful%20mountains%20and%20temples%20with%20a%20sense%20of%20vastness" />
        <div class="absolute inset-0 bg-gradient-to-b from-white/0 via-white/40 to-[#FDFCF8]"></div>
      </div>
      <div class="relative z-10 container mx-auto px-6 h-full flex flex-col justify-center items-center text-center pb-24">
        <div class="animate-float mb-8">
          <div class="w-24 h-24 rounded-full border border-[#8C7355]/20 flex items-center justify-center p-2">
            <div class="w-full h-full rounded-full border border-[#8C7355]/40 flex items-center justify-center bg-white shadow-lg">
              <iconify-icon class="text-[#8C7355]" icon="ri:lotus-fill" width="40"></iconify-icon>
            </div>
          </div>
        </div>
        <h1 class="text-5xl md:text-7xl font-bold tracking-[0.3em] mb-8 text-[#2D2D2D] drop-shadow-sm">
          {{$t('studioHome.slogan')}}
        </h1>
        <p v-if="heroDesc" class="text-gray-700 max-w-3xl mx-auto font-light leading-relaxed text-xl tracking-widest">
          {{ heroDesc }}
        </p>
        <div class="mt-12 flex justify-center">
          <RouterLink class="px-10 py-4 bg-white border border-[#E5E1D8] text-[#8C7355] rounded-full font-medium hover:bg-[#F9F8F4] hover:border-[#8C7355] transition-all flex items-center justify-center shadow-sm" to="/vision">{{$t('studioHome.visionBtn')}}</RouterLink>
        </div>
      </div>
      <div class="absolute top-1/4 left-10 w-48 h-48 bg-amber-100 rounded-full blur-[120px] opacity-30"></div>
      <div class="absolute bottom-1/4 right-10 w-64 h-64 bg-orange-100 rounded-full blur-[120px] opacity-30"></div>
    </section>

    <section class="container mx-auto px-8 mt-12 relative z-20 pb-32" id="tools">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <RouterLink v-for="tool in tools" :key="tool.title" class="zen-card p-0 rounded-[3rem] flex flex-col items-center text-center group relative overflow-hidden shadow-sm" :to="tool.path">
          <div class="w-full h-56 overflow-hidden relative">
            <img :alt="tool.title" class="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" :src="tool.image" />
            <div class="absolute inset-0 bg-black/10"></div>
          </div>
          <div class="p-10 flex flex-col items-center flex-1">
            <div class="w-20 h-20 rounded-3xl bg-white border border-[#F0EDE5] flex items-center justify-center text-[#8C7355] mb-6 -mt-20 relative z-10 group-hover:scale-110 group-hover:bg-[#8C7355] group-hover:text-white transition-all duration-500 shadow-2xl">
              <iconify-icon :icon="tool.icon" width="36"></iconify-icon>
            </div>
            <h3 class="text-2xl font-bold text-[#2D2D2D] group-hover:text-[#8C7355] transition-colors" :class="tool.desc ? 'mb-4' : 'mb-8'">{{ tool.title }}</h3>
            <p v-if="tool.desc" class="text-sm text-gray-700 leading-relaxed mb-8 font-light">{{ tool.desc }}</p>
            <div class="mt-auto flex items-center text-xs font-bold text-[#8C7355] tracking-[0.3em] group-hover:translate-x-3 transition-transform">
              ENTER STUDIO <iconify-icon class="ml-3" icon="ph:arrow-right-bold"></iconify-icon>
            </div>
          </div>
        </RouterLink>
      </div>
    </section>

    <footer class="mt-20 mb-20 text-center">
      <iconify-icon class="text-[#E5E1D8] mb-6" icon="ri:shrine-line" width="48"></iconify-icon>
      <p class="text-[10px] text-gray-300 mt-4">{{ t('studioHome.footerCopyright') }}</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const studioCoverAssets = {
  dharmaCard: encodeURI('/assets/studio-covers/1.png'),
  poster: encodeURI('/assets/studio-covers/2.png'),
  zenVideo: encodeURI('/assets/studio-covers/3.png'),
  shortVideoSlice: encodeURI('/assets/studio-covers/4.png')
}

const { t } = useI18n()
const heroDesc = computed(() => t('studioHome.desc').trim())
const tools = computed(() => [
  { path: '/studio/dharma-card', title: t('studioHome.dharmaCardTitle'), icon: 'ph:notebook-light', desc: t('studioHome.dharmaCardDesc').trim(), image: studioCoverAssets.dharmaCard },
  { path: '/studio/poster', title: t('studioHome.posterTitle'), icon: 'ph:image-square-light', desc: t('studioHome.posterDesc').trim(), image: studioCoverAssets.poster },
  { path: '/studio/zen-video', title: t('studioHome.zenVideoTitle'), icon: 'ph:video-camera-light', desc: t('studioHome.zenVideoDesc').trim(), image: studioCoverAssets.zenVideo },
  { path: '/studio/short-video-slice', title: t('studioHome.shortVideoTitle'), icon: 'ph:scissors-light', desc: t('studioHome.shortVideoDesc').trim(), image: studioCoverAssets.shortVideoSlice }
])
</script>