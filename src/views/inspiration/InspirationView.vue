<template>
  <div class="p-6 md:p-12">
    <div class="max-w-7xl mx-auto">
      <div class="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-6 mb-10 md:mb-12">
        <div>
          <h1 class="text-3xl font-bold tracking-tight text-[#2D2D2D]">{{ t('inspiration.pageTitle') }}</h1>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <button
            v-for="filter in filters"
            :key="filter.value"
            class="px-4 py-1 rounded-full text-xs transition-all"
            :class="activeFilter === filter.value ? 'border border-[#D4C6A9] text-[#8C7355] bg-white' : 'text-gray-600 hover:text-[#8C7355] hover:bg-white'"
            @click="activeFilter = filter.value"
          >
            {{ filter.label }}
          </button>
          <label class="relative block">
            <iconify-icon icon="ph:magnifying-glass-light" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"></iconify-icon>
            <input
              v-model.trim="searchKeyword"
              type="text"
              class="h-8 w-56 rounded-full border border-[#E5E1D8] bg-white pl-9 pr-3 text-xs text-[#2D2D2D] outline-none transition-all focus:border-[#8C7355]"
              :placeholder="t('inspiration.filters.searchPlaceholder')"
            />
          </label>
        </div>
      </div>

      <div class="columns-1 sm:columns-2 lg:columns-4 gap-6 [column-fill:_balance] sm:[&>*:nth-child(2n)]:mt-8 lg:[&>*:nth-child(3n)]:mt-12 lg:[&>*:nth-child(4n)]:mt-6">
        <button
          v-for="art in filteredArtworks"
          :key="art.id"
          class="zen-card mb-6 inline-block w-full break-inside-avoid overflow-hidden rounded-2xl text-left align-top group bg-white shadow-[0_10px_30px_rgba(140,115,85,0.08)] transition-transform duration-500 hover:-translate-y-1"
          @click="openDetail(art)"
        >
          <div :class="['relative overflow-hidden bg-[#F0EDE5]', art.ratio]">
            <img v-if="!isVideo(art.image)" :alt="displayArtworkTitle(art)" class="w-full h-full group-hover:scale-110 transition-transform duration-700" :class="art.mediaClass ?? 'object-cover'" :src="art.image" />
            <video v-else muted autoplay loop class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700">
              <source :src="art.image" type="video/mp4">
            </video>
          </div>
          <div class="p-4 space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-2 min-w-0">
                <div class="w-6 h-6 rounded-full bg-[#F0EDE5] border border-[#D4C6A9] flex items-center justify-center text-[10px] text-[#8C7355] font-bold shrink-0">{{ displayArtworkAvatar(art) }}</div>
                <span class="text-xs text-gray-700 truncate">{{ displayArtworkAuthor(art) }}</span>
              </div>
              <div class="flex items-center space-x-1 text-gray-600 text-[10px] shrink-0">
                <iconify-icon icon="ph:heart-light"></iconify-icon>
                <span>{{ art.likes }}</span>
              </div>
            </div>
            <p class="line-clamp-2 min-h-[2.5rem] text-xs leading-5 text-[#2D2D2D]">{{ displayArtworkTitle(art) }}</p>
          </div>
        </button>
      </div>
    </div>

    <div v-if="selectedArt" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button class="absolute inset-0 bg-[#F9F8F4]/90 backdrop-blur-md" :aria-label="t('inspiration.closeDetail')" @click="closeDetail"></button>
      <div class="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl relative flex flex-col md:flex-row border border-[#E5E1D8]">
        <button class="absolute top-6 right-6 z-10 w-10 h-10 rounded-full bg-white/80 backdrop-blur flex items-center justify-center text-gray-700 hover:text-black transition-colors" @click="closeDetail">
          <iconify-icon icon="ph:x-light" width="24"></iconify-icon>
        </button>
        <div class="md:w-3/5 bg-[#F9F8F4] flex items-center justify-center overflow-hidden min-h-[320px]">
          <img v-if="!isVideo(selectedArt.image)" :alt="displayArtworkTitle(selectedArt)" class="w-full h-full object-contain" :src="selectedArt.image" />
          <video v-else controls class="w-full h-full object-contain">
            <source :src="selectedArt.image" type="video/mp4">
          </video>
        </div>
        <div class="md:w-2/5 p-8 flex flex-col overflow-y-auto no-scrollbar">
          <div class="flex items-center space-x-3 mb-8">
            <div class="w-12 h-12 rounded-full bg-[#F0EDE5] border border-[#D4C6A9] flex items-center justify-center font-bold text-[#8C7355]">{{ displayArtworkAvatar(selectedArt) }}</div>
            <div>
              <p class="font-medium text-gray-900">{{ displayArtworkAuthor(selectedArt) }}</p>
              <p class="text-xs text-gray-600">{{ t('inspiration.generatedAt') }} {{ selectedArt.time }}</p>
            </div>
          </div>

          <div class="space-y-6 flex-1">
            <div>
              <h4 class="text-xs uppercase tracking-widest text-gray-600 mb-2 font-bold">{{ t('inspiration.detail.promptLabel') }}</h4>
              <div class="bg-[#F9F8F4] p-4 rounded-2xl border border-[#E5E1D8]">
                <p class="text-sm text-gray-600 leading-relaxed italic">{{ selectedArt.prompt }}</p>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div class="bg-[#FDFCF9] border border-[#E5E1D8] p-3 rounded-xl">
                <p class="text-[10px] text-gray-600">{{ t('inspiration.detail.styleLabel') }}</p>
                <p class="text-xs font-medium">{{ selectedArt.style }}</p>
              </div>
              <dim class="bg-[#FDFCF9] border border-[#E5E1D8] p-3 rounded-xl">
                <p class="text-[10px] text-gray-600">{{ t('inspiration.detail.aspectLabel') }}</p>
                <p class="text-xs font-medium">{{ selectedArt.aspect }}</p>
              </dim>
            </div>
            <div class="bg-[#FDFCF9] border border-[#E5E1D8] p-3 rounded-xl">
              <p class="text-[10px] text-gray-600">{{ t('inspiration.detail.workshopLabel') }}</p>
              <p class="text-xs font-medium text-[#8C7355]">{{ getModuleLabel(selectedArt.target) }}</p>
            </div>
          </div>

          <div class="mt-10 space-y-3">
            <button class="w-full py-4 bg-[#8C7355] text-white rounded-full text-sm font-medium hover:bg-[#766148] transition-all flex items-center justify-center space-x-2" @click="goToStudio('same')">
              <iconify-icon icon="ph:copy-light"></iconify-icon>
              <span>{{ t('inspiration.detail.makeSame') }}</span>
            </button>
            <button class="w-full py-4 border border-[#8C7355] text-[#8C7355] rounded-full text-sm font-medium hover:bg-[#8C7355] hover:text-white transition-all flex items-center justify-center space-x-2" @click="goToStudio('reference')">
              <iconify-icon icon="ph:image-square-light"></iconify-icon>
              <span>{{ t('inspiration.detail.useAsReference') }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { mockInspirationItems, searchInspirationCards, type InspirationItem } from '@/services/inspirationApi'

type InspirationTarget = InspirationItem['target']

const router = useRouter()
const { t } = useI18n()
type InspirationFilter = 'all' | 'card' | 'poster' | 'shortVideo'

const activeFilter = ref<InspirationFilter>('all')
const searchKeyword = ref('')
const selectedArt = ref<InspirationItem | null>(null)
const allArtworks = ref<InspirationItem[]>(mockInspirationItems)
const filteredArtworks = computed(() => {
  const keyword = searchKeyword.value.trim().toLowerCase()
  return allArtworks.value.filter((art) => {
    const targetMatch =
      activeFilter.value === 'all'
        ? true
        : activeFilter.value === 'card'
          ? art.target === 'dharma-card'
        : activeFilter.value === 'poster'
          ? art.target === 'poster'
          : art.target === 'zen-video' || art.target === 'short-video-slice'

    if (!targetMatch) return false
    if (!keyword) return true

    const text = `${displayArtworkTitle(art)} ${displayArtworkAuthor(art)} ${art.prompt} ${art.style}`.toLowerCase()
    return text.includes(keyword)
  })
})
const filters = computed<Array<{ label: string; value: InspirationFilter }>>(() => [
  { label: t('inspiration.filters.all'), value: 'all' },
  { label: t('inspiration.filters.card'), value: 'card' },
  { label: t('inspiration.filters.poster'), value: 'poster' },
  { label: t('inspiration.filters.shortVideo'), value: 'shortVideo' }
])
onMounted(loadInspirations)

async function loadInspirations() {
  const response = await searchInspirationCards({ memory: '2048' })
  if (response.success) allArtworks.value = response.data.items
}

function openDetail(art: InspirationItem) {
  selectedArt.value = art
}
function closeDetail() {
  selectedArt.value = null
}

function getModuleLabel(target: InspirationTarget) {
  const targetMap: Record<InspirationTarget, string> = {
    poster: 'poster',
    'zen-video': 'zenVideo',
    'short-video-slice': 'shortVideoSlice',
    'dharma-card': 'dharmaCard'
  }
  return t(`inspiration.modules.${targetMap[target]}`)
}

function artworkLocaleKey(art: InspirationItem) {
  return `inspiration.cards.item${art.id}`
}

function displayArtworkTitle(art: InspirationItem) {
  return t(`${artworkLocaleKey(art)}.title`, art.title)
}

function displayArtworkAuthor(art: InspirationItem) {
  return t(`${artworkLocaleKey(art)}.author`, art.author)
}

function displayArtworkAvatar(art: InspirationItem) {
  return t(`${artworkLocaleKey(art)}.avatar`, art.avatar)
}

function isVideo(image: string) {
  return image.endsWith('.mp4')
}

function goToStudio(mode: 'same' | 'reference') {
  if (!selectedArt.value) return
  router.push({
    path: `/studio/${selectedArt.value.target}`,
    query: {
      mode,
      prompt: selectedArt.value.prompt,
      ref: mode === 'reference' ? selectedArt.value.image : undefined
    }
  })
}
</script>