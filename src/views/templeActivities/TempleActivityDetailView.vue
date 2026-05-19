<template>
  <div class="p-6 md:p-12">
    <div class="max-w-5xl mx-auto">
      <RouterLink class="inline-flex items-center gap-2 text-sm text-[#8C7355] hover:underline mb-8" to="/temple-activities">
        <iconify-icon icon="ph:arrow-left-light" width="18"></iconify-icon>
        <span>{{ t('templeActivities.backToList') }}</span>
      </RouterLink>

      <div v-if="loading" class="zen-card rounded-3xl p-16 text-center text-gray-600">
        {{ t('templeActivities.loading') }}
      </div>

      <div v-else-if="!activity || !content" class="zen-card rounded-3xl p-16 text-center text-gray-600">
        {{ t('templeActivities.notFound') }}
      </div>

      <div v-else class="space-y-8">
        <section class="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-8 items-stretch">
          <div class="zen-card rounded-3xl p-8 md:p-10">
            <div class="flex flex-wrap items-center gap-3 mb-5 text-[11px] text-gray-600">
              <span class="px-3 py-1 rounded-full bg-[#F9F8F4] border border-[#E5E1D8] text-[#8C7355]">{{ categoryLabel(activity.category) }}</span>
              <span>{{ t('templeActivities.labels.source') }} {{ content.source }}</span>
              <span>{{ t('templeActivities.labels.publishTime') }} {{ content.publishTime }}</span>
            </div>
            <h1 class="text-3xl md:text-4xl font-light tracking-wide text-[#2D2D2D] leading-tight mb-4">{{ content.title }}</h1>
            <p class="text-base text-gray-500 leading-8 mb-8">{{ content.subtitle }}</p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="rounded-2xl border border-[#E5E1D8] bg-[#FDFCF9] p-4">
                <p class="text-[10px] text-gray-600 mb-2">{{ t('templeActivities.labels.location') }}</p>
                <p class="text-sm text-[#2D2D2D]">{{ content.location }}</p>
              </div>
              <div class="rounded-2xl border border-[#E5E1D8] bg-[#FDFCF9] p-4">
                <p class="text-[10px] text-gray-600 mb-2">{{ t('templeActivities.labels.schedule') }}</p>
                <p class="text-sm text-[#2D2D2D]">{{ content.schedule }}</p>
              </div>
              <div class="rounded-2xl border border-[#E5E1D8] bg-[#FDFCF9] p-4">
                <p class="text-[10px] text-gray-600 mb-2">{{ t('templeActivities.labels.contact') }}</p>
                <p class="text-sm text-[#2D2D2D]">{{ content.contact }}</p>
              </div>
            </div>
          </div>

          <div :class="['rounded-3xl overflow-hidden p-6 min-h-[420px] flex flex-col justify-between shadow-sm border border-white/20', posterClass(activity.theme)]">
            <div class="text-right">
              <span class="inline-flex px-3 py-1 rounded-full text-[10px] bg-white/20 text-white backdrop-blur border border-white/20">{{ content.meta }}</span>
            </div>
            <div>
              <p class="text-[42px] leading-[0.92] font-black tracking-tight text-white whitespace-pre-line drop-shadow">{{ content.posterTitle }}</p>
              <p class="mt-4 text-sm leading-6 text-white/90">{{ content.summary }}</p>
            </div>
            <div class="flex justify-end">
              <span class="px-4 py-2 rounded-full bg-white/20 text-white text-xs font-medium backdrop-blur">{{ content.cta }}</span>
            </div>
          </div>
        </section>

        <article class="zen-card rounded-3xl p-8 md:p-10 space-y-8 leading-8 text-[#464646]">
          <div class="rounded-2xl bg-[#F9F8F4] border border-[#E5E1D8] p-5 text-[#8C7355] leading-7">
            {{ content.summary }}
          </div>

          <div class="space-y-5 text-[15px]">
            <p v-for="paragraph in content.paragraphs" :key="paragraph">{{ paragraph }}</p>
          </div>

          <section>
            <h2 class="text-lg font-medium text-[#2D2D2D] mb-4">{{ t('templeActivities.labels.notices') }}</h2>
            <ul class="space-y-3">
              <li v-for="notice in content.notices" :key="notice" class="flex items-start gap-3">
                <span class="mt-2 w-1.5 h-1.5 rounded-full bg-[#8C7355]"></span>
                <span class="flex-1">{{ notice }}</span>
              </li>
            </ul>
          </section>
        </article>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getTempleActivityBySlug, type TempleActivity, type TempleActivityCategory, type TempleActivityTheme } from '@/services/templeActivitiesApi'

type ActivityDetailContent = {
  title: string
  posterTitle: string
  subtitle: string
  meta: string
  cta: string
  summary: string
  source: string
  publishTime: string
  location: string
  schedule: string
  contact: string
  paragraphs: string[]
  notices: string[]
}

const route = useRoute()
const { t, tm } = useI18n()
const activity = ref<TempleActivity | null>(null)
const loading = ref(true)

const localizedItems = computed(() => tm('templeActivities.items') as Record<string, ActivityDetailContent>)
const content = computed(() => activity.value ? localizedItems.value[activity.value.slug] : null)

const posterThemes: Record<TempleActivityTheme, string> = {
  sunrise: 'bg-[radial-gradient(circle_at_top,_#fff0b1,_#ff7b32_52%,_#f44336)]',
  cosmic: 'bg-[radial-gradient(circle_at_top,_#ff87d3,_#505cf1_48%,_#1d2f86)]',
  peach: 'bg-[linear-gradient(160deg,_#fff0cd_0%,_#ffc98d_45%,_#ff8d73_100%)]',
  midnight: 'bg-[radial-gradient(circle_at_top,_#6778ff,_#2b3a95_50%,_#1b2037)]',
  sky: 'bg-[linear-gradient(180deg,_#b8f1ff_0%,_#89d8ff_46%,_#f1a7da_100%)]',
  sea: 'bg-[linear-gradient(180deg,_#9de4ff_0%,_#47a9da_44%,_#27658d_100%)]',
  rose: 'bg-[linear-gradient(180deg,_#ffd5e8_0%,_#ff9abe_42%,_#ff7a8f_100%)]',
  ember: 'bg-[radial-gradient(circle_at_center,_#ffca3a,_#ff7b00_48%,_#f94144)]',
  blush: 'bg-[linear-gradient(180deg,_#ffd7df_0%,_#ff93ae_50%,_#ff6f91_100%)]',
  gold: 'bg-[linear-gradient(180deg,_#ffe6a7_0%,_#ffbd59_44%,_#ff8c42_100%)]'
}

watch(() => route.params.slug, loadActivity, { immediate: true })

async function loadActivity() {
  loading.value = true
  const slug = String(route.params.slug || '')
  const response = await getTempleActivityBySlug(slug)
  activity.value = response.success ? response.data ?? null : null
  loading.value = false
}

function posterClass(theme: TempleActivityTheme) {
  return posterThemes[theme]
}

function categoryLabel(category: Exclude<TempleActivityCategory, 'all'>) {
  return t(`templeActivities.categories.${category}`)
}
</script>