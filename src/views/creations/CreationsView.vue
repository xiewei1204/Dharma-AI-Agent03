<template>
  <div class="p-8 max-w-full mx-auto">
    <div class="flex justify-between items-end mb-8">
      <div>
        <h1 class="text-3xl font-bold tracking-tight text-[#2D2D2D]">{{ t('creations.pageTitle') }}</h1>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div v-for="item in summary" :key="item.label" class="zen-card p-6 rounded-2xl">
        <div class="flex justify-between items-start mb-4"><div class="p-2 rounded-lg" :class="item.color"><iconify-icon :icon="item.icon" width="20"></iconify-icon></div><span class="text-[10px] text-gray-600">{{ item.label }}</span></div>
        <h3 class="text-2xl font-bold">{{ item.value }}</h3>
        <div class="flex space-x-2 mt-2"><span class="text-[10px] text-green-600">{{ item.trend }}</span></div>
      </div>
    </div>

    <div class="space-y-8">
      <div class="bg-white/70 backdrop-blur border border-white/30 p-4 rounded-2xl flex flex-wrap items-center gap-3 relative z-20">
        <div class="relative flex-1 min-w-[260px]">
          <iconify-icon class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" icon="ph:magnifying-glass-light" width="18"></iconify-icon>
          <input v-model="searchText" class="w-full bg-white/60 border border-[#E5E1D8] rounded-xl py-2.5 pl-12 pr-4 text-sm focus:ring-1 focus:ring-[#8C7355] outline-none transition-all focus:bg-white focus:border-[#8C7355]/50" :placeholder="t('creations.filters.searchPlaceholder')" type="text" />
        </div>
        <div class="relative">
          <button class="min-w-[130px] inline-flex items-center justify-between rounded-xl border border-[#E5E1D8] bg-white px-4 py-2.5 text-xs text-gray-600 hover:border-[#D4C6A9]" @click="toggleDropdown('type')"><span>{{ t('creations.filters.type') }}：{{ typeLabel }}</span><iconify-icon icon="ph:caret-down-light"></iconify-icon></button>
          <div v-if="openDropdown === 'type'" class="absolute right-0 top-full mt-2 w-48 rounded-2xl border border-[#E5E1D8] bg-white p-2 shadow-xl z-30">
            <button class="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs hover:bg-[#F9F8F4]" :class="selectedTypes.length === 0 ? 'text-[#8C7355] font-bold' : 'text-gray-700'" @click="selectedTypes = []"><span>{{ t('creations.filters.all') }}</span><iconify-icon v-if="selectedTypes.length === 0" icon="ph:check-bold"></iconify-icon></button>
            <button v-for="type in typeFilterOptions" :key="type.value" class="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs hover:bg-[#F9F8F4]" :class="selectedTypes.includes(type.value) ? 'text-[#8C7355] font-bold' : 'text-gray-700'" @click="selectedTypes = toggleSelection(selectedTypes, type.value)"><span>{{ type.label }}</span><iconify-icon v-if="selectedTypes.includes(type.value)" icon="ph:check-bold"></iconify-icon></button>
          </div>
        </div>
        <div class="relative">
          <button class="min-w-[130px] inline-flex items-center justify-between rounded-xl border border-[#E5E1D8] bg-white px-4 py-2.5 text-xs text-gray-600 hover:border-[#D4C6A9]" @click="toggleDropdown('status')"><span>{{ t('creations.filters.status') }}：{{ statusLabel }}</span><iconify-icon icon="ph:caret-down-light"></iconify-icon></button>
          <div v-if="openDropdown === 'status'" class="absolute right-0 top-full mt-2 w-44 rounded-2xl border border-[#E5E1D8] bg-white p-2 shadow-xl z-30">
            <button class="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs hover:bg-[#F9F8F4]" :class="selectedStatuses.length === 0 ? 'text-[#8C7355] font-bold' : 'text-gray-700'" @click="selectedStatuses = []"><span>{{ t('creations.filters.all') }}</span><iconify-icon v-if="selectedStatuses.length === 0" icon="ph:check-bold"></iconify-icon></button>
            <button v-for="status in statusFilterOptions" :key="status.value" class="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs hover:bg-[#F9F8F4]" :class="selectedStatuses.includes(status.value) ? 'text-[#8C7355] font-bold' : 'text-gray-700'" @click="selectedStatuses = toggleSelection(selectedStatuses, status.value)"><span>{{ status.label }}</span><iconify-icon v-if="selectedStatuses.includes(status.value)" icon="ph:check-bold"></iconify-icon></button>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        <button v-for="work in filteredWorks" :key="work.id" class="zen-card rounded-2xl overflow-hidden group relative text-left" @click="openDetails(work)">
          <div class="relative aspect-[3/4] overflow-hidden bg-gray-100">
            <img v-if="!isVideoAsset(work.image)" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" :src="work.image" :alt="displayWorkTitle(work)" />
            <video v-else muted autoplay loop playsinline class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
              <source :src="work.image" type="video/mp4" />
            </video>
            <div v-if="isVideoWork(work.type)" class="absolute inset-0 flex items-center justify-center"><div class="w-12 h-12 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-white text-2xl group-hover:scale-110 transition-transform"><iconify-icon icon="ph:play-fill"></iconify-icon></div></div>
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4"><span class="text-white text-xs flex items-center space-x-1"><iconify-icon :icon="isPublished(work.status) ? 'ph:magnifying-glass-plus-light' : 'ph:pencil-simple-line'"></iconify-icon><span>{{ isPublished(work.status) ? t('creations.card.viewDetails') : t('creations.card.continueEdit') }}</span></span></div>
            <div class="absolute top-3 right-3"><span class="text-[10px] px-2 py-0.5 rounded-full font-medium shadow-sm" :class="statusClass(work.status)">{{ displayStatus(work.status) }}</span></div>
          </div>
          <div class="p-4 bg-white">
            <div class="flex justify-between items-start mb-1 gap-2"><h4 class="text-sm font-medium truncate flex-1">{{ displayWorkTitle(work) }}</h4><span class="text-[10px] px-1.5 py-0.5 rounded" :class="typeClass(work.type)">{{ displayType(work.type) }}</span></div>
            <p class="text-[10px] text-gray-600">{{ work.time }}</p>
            <div class="mt-3 pt-3 border-t border-gray-50 flex justify-between items-center">
              <div v-if="isPublished(work.status)" class="flex items-center space-x-2"><iconify-icon class="text-xs text-gray-600" icon="ph:trend-up-light"></iconify-icon><span class="text-[10px] text-gray-600">{{ work.views }} {{ t('creations.card.views') }}</span></div>
              <span v-else class="text-[10px] text-gray-600">{{ t('creations.card.pending') }}</span>
              <button class="flex items-center space-x-1 text-[10px] text-[#8C7355] font-medium bg-[#F0EDE5] px-3 py-1.5 rounded-lg hover:bg-[#8C7355] hover:text-white transition-all shadow-sm" @click.stop="startReview(work)"><iconify-icon :icon="isPublished(work.status) ? 'ph:paper-plane-tilt-bold' : 'ph:pencil-simple-line'"></iconify-icon><span>{{ isPublished(work.status) ? t('creations.card.republish') : t('creations.card.goPublish') }}</span></button>
            </div>
          </div>
        </button>
      </div>

      <div v-if="filteredWorks.length === 0" class="zen-card rounded-2xl p-12 text-center text-gray-600">{{ t('creations.empty') }}</div>
    </div>

    <div v-if="selectedWork" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button class="absolute inset-0 bg-black/40 backdrop-blur-sm" :aria-label="t('creations.detail.close')" @click="selectedWork = null"></button>
      <div class="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl relative flex flex-col">
        <div class="p-6 border-b border-gray-100 flex justify-between items-center bg-[#F9F8F4]/50"><div class="flex items-center space-x-3"><div class="w-2 h-6 bg-[#8C7355] rounded-full"></div><h3 class="text-lg font-bold tracking-wider">{{ t('creations.detail.title') }}</h3></div><button class="p-2 hover:bg-gray-100 rounded-full" @click="selectedWork = null"><iconify-icon icon="ph:x-light" width="24"></iconify-icon></button></div>
        <div class="flex-1 overflow-y-auto p-8 no-scrollbar"><div class="flex flex-col md:flex-row gap-8"><div class="w-full md:w-2/5"><div class="aspect-[3/4] rounded-2xl overflow-hidden shadow-sm border border-[#E5E1D8]">
              <img v-if="!isVideoAsset(selectedWork.image)" class="w-full h-full object-cover" :src="selectedWork.image" :alt="displayWorkTitle(selectedWork)" />
              <video v-else controls class="w-full h-full object-cover">
                <source :src="selectedWork.image" type="video/mp4" />
              </video>
            </div></div><div class="flex-1 space-y-7"><div><div class="flex justify-between items-start gap-3 mb-2"><h2 class="text-2xl font-bold text-[#2D2D2D]">{{ displayWorkTitle(selectedWork) }}</h2><span class="px-3 py-1 rounded-full text-[10px] font-medium" :class="statusClass(selectedWork.status)">{{ displayStatus(selectedWork.status) }}</span></div><p class="text-xs text-gray-600">{{ t('creations.detail.createdAt') }} {{ selectedWork.time }}</p></div><div class="grid grid-cols-2 gap-4"><div class="p-4 rounded-2xl bg-[#F9F8F4] border border-[#E5E1D8]"><p class="text-[10px] text-gray-600 mb-1 uppercase tracking-widest">{{ t('creations.detail.workType') }}</p><p class="text-sm font-bold">{{ displayType(selectedWork.type) }}</p></div><div class="p-4 rounded-2xl bg-[#F9F8F4] border border-[#E5E1D8]"><p class="text-[10px] text-gray-600 mb-1 uppercase tracking-widest">{{ t('creations.detail.ratio') }}</p><p class="text-sm font-bold">{{ selectedWork.ratio }}</p></div></div><div v-if="isPublished(selectedWork.status)"><h4 class="text-sm font-bold mb-4 flex items-center space-x-2"><iconify-icon class="text-[#8C7355]" icon="ph:chart-line-up-bold"></iconify-icon><span>{{ t('creations.detail.publishMetrics') }}</span></h4><div class="space-y-3"><div v-for="channel in selectedWork.channels" :key="channel" class="flex items-center justify-between p-4 rounded-2xl bg-white border border-gray-100 shadow-sm"><div class="flex items-center space-x-3"><div class="w-8 h-8 rounded-full bg-[#F0EDE5] text-[#8C7355] flex items-center justify-center"><iconify-icon icon="ph:share-network-light"></iconify-icon></div><div><p class="text-xs font-bold">{{ channel }}</p><p class="text-[10px] text-gray-600">{{ t('creations.detail.publishedAgo') }}</p></div></div><div class="text-right"><p class="text-xs font-bold">{{ selectedWork.views }}</p><p class="text-[10px] text-gray-600 uppercase">{{ t('creations.card.views') }}</p></div></div></div></div><div><h4 class="text-sm font-bold mb-2">{{ t('creations.detail.promptLabel') }}</h4><div class="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-xs text-gray-600 italic leading-relaxed">{{ selectedWork.prompt }}</div></div></div></div></div>
        <div class="p-6 border-t border-gray-100 bg-[#F9F8F4]/50 flex justify-between items-center"><div class="flex space-x-3"><button class="flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-[#E5E1D8] bg-white text-xs font-medium hover:bg-gray-50"><iconify-icon icon="ph:link-simple-bold"></iconify-icon><span>{{ t('creations.detail.copyLink') }}</span></button><button class="flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-red-100 bg-white text-red-500 text-xs font-medium hover:bg-red-50" @click="deleteSelectedWork"><iconify-icon icon="ph:trash-bold"></iconify-icon><span>{{ t('creations.detail.deleteWork') }}</span></button></div><button class="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-[#2D2D2D] text-white text-xs font-bold hover:bg-black shadow-md" @click="startReview(selectedWork)"><iconify-icon :icon="isPublished(selectedWork.status) ? 'ph:paper-plane-tilt-bold' : 'ph:paper-plane-tilt-bold'"></iconify-icon><span>{{ isPublished(selectedWork.status) ? t('creations.detail.republish') : t('creations.card.goPublish') }}</span></button></div>
      </div>
    </div>

    <div v-if="reviewWork" class="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4">
      <div class="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border border-[#E5E1D8]">
        <div class="p-6 border-b border-gray-100 flex items-center justify-between"><h3 class="text-lg font-bold text-[#2D2D2D] flex items-center space-x-2"><iconify-icon class="text-[#8C7355]" icon="ph:shield-check-light" width="24"></iconify-icon><span>{{ t('creations.review.title') }}</span></h3><button class="text-gray-600 hover:text-gray-700" @click="reviewWork = null"><iconify-icon icon="ph:x-light" width="20"></iconify-icon></button></div>
        <div class="p-8"><div class="flex flex-col items-center text-center mb-8"><div class="w-16 h-16 rounded-full flex items-center justify-center mb-4" :class="reviewStatus === 'failed' ? 'bg-red-50 text-red-500' : 'bg-[#F0EDE5] text-[#8C7355]'"><iconify-icon :icon="reviewIcon" width="40"></iconify-icon></div><p class="text-lg font-bold" :class="reviewStatus === 'failed' ? 'text-red-600' : 'text-[#8C7355]'">{{ reviewTitle }}</p><p class="text-xs text-gray-700 mt-1">{{ reviewSubtitle }}</p></div><div class="grid grid-cols-2 gap-3 mb-6"><div class="bg-[#F9F8F4] p-3 rounded-xl border border-[#E5E1D8]/50"><p class="text-[10px] text-gray-600 mb-1">{{ t('creations.review.scoreLabel') }}</p><div class="flex items-end space-x-1"><span class="text-xl font-bold text-[#8C7355]">{{ reviewScore }}</span><span class="text-[10px] text-gray-600 pb-1">/ 100</span></div></div><div class="bg-[#F9F8F4] p-3 rounded-xl border border-[#E5E1D8]/50"><p class="text-[10px] text-gray-600 mb-1">{{ t('creations.review.conclusionLabel') }}</p><p class="text-sm font-medium" :class="reviewStatus === 'failed' ? 'text-red-600' : reviewStatus === 'passed' ? 'text-green-600' : ''">{{ reviewConclusion }}</p></div></div><div class="bg-[#FDFCF9] rounded-xl p-4 border border-[#8C7355]/10"><p class="text-[10px] text-[#8C7355] font-bold uppercase tracking-widest mb-2">{{ t('creations.review.detailsLabel') }}</p><p class="text-xs text-[#2D2D2D] leading-relaxed whitespace-pre-line">{{ reviewComments }}</p></div></div>
        <div class="p-6 bg-gray-50/50 flex flex-col space-y-3"><button v-if="reviewStatus === 'passed'" class="w-full py-3 bg-[#2D2D2D] text-white rounded-xl text-sm font-medium hover:bg-black" @click="goPublish">{{ t('creations.review.passedAction') }}</button><button v-if="reviewStatus === 'failed'" class="w-full py-3 border border-[#8C7355] text-[#8C7355] rounded-xl text-sm font-medium hover:bg-[#FDFCF9]" @click="reviewWork = null">{{ t('creations.review.backToEdit') }}</button><button class="w-full py-3 text-gray-700 text-sm font-medium hover:text-gray-800" @click="reviewWork = null">{{ t('common.cancel') }}</button></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { CURRENT_USER_ID, deleteCreationWork, getCreationPublishDetail, getCreationStats, mockCreationWorks, searchCreationWorks, type CreationStats, type CreationWork, type WorkStatus } from '@/services/creationsApi'

type ReviewStatus = 'checking' | 'passed' | 'failed'
type CreationTypeFilter = 'card' | 'poster' | 'shortVideo'

const statusOptions: WorkStatus[] = ['已发布', '未发布']

const router = useRouter()
const { t } = useI18n()
const searchText = ref('')
const selectedTypes = ref<CreationTypeFilter[]>([])
const selectedStatuses = ref<WorkStatus[]>([])
const openDropdown = ref<'type' | 'status' | null>(null)
const selectedWork = ref<CreationWork | null>(null)
const reviewWork = ref<CreationWork | null>(null)
const reviewStatus = ref<ReviewStatus>('checking')
const stats = ref<CreationStats>({ totalWorks: '128', totalViews: '45.2k', totalLikes: '3,842', publishedCount: '85', totalWorksTrend: '+12 本周', totalViewsTrend: '+5.4% 环比', totalLikesTrend: '互动率 8.5%', publishedTrend: '发布率 66%' })
const works = ref<CreationWork[]>(mockCreationWorks)

const summary = computed(() => [
  { label: t('creations.summary.totalWorks'), value: stats.value.totalWorks, trend: formatWeekTrend(stats.value.totalWorksTrend), icon: 'ph:paint-brush-light', color: 'bg-[#F0EDE5] text-[#8C7355]' },
  { label: t('creations.summary.totalViews'), value: stats.value.totalViews, trend: formatRatioTrend(stats.value.totalViewsTrend), icon: 'ph:eye-light', color: 'bg-blue-50 text-blue-500' },
  { label: t('creations.summary.totalLikes'), value: stats.value.totalLikes, trend: formatPrefixedTrend(stats.value.totalLikesTrend, '互动率', t('creations.summary.engagementRate')), icon: 'ph:heart-light', color: 'bg-orange-50 text-orange-500' },
  { label: t('creations.summary.published'), value: stats.value.publishedCount, trend: formatPrefixedTrend(stats.value.publishedTrend, '发布率', t('creations.summary.publishRate')), icon: 'ph:paper-plane-tilt-light', color: 'bg-green-50 text-green-500' }
])

const typeFilterOptions = computed<Array<{ value: CreationTypeFilter; label: string }>>(() => [
  { value: 'card', label: displayTypeCategory('card') },
  { value: 'poster', label: displayTypeCategory('poster') },
  { value: 'shortVideo', label: displayTypeCategory('shortVideo') }
])
const statusFilterOptions = computed(() => statusOptions.map((status) => ({ value: status, label: displayStatus(status) })))
const filteredWorks = computed(() => works.value.filter((work) => {
  const keyword = searchText.value.trim().toLowerCase()
  const searchMatch = !keyword || `${displayWorkTitle(work)} ${work.prompt} ${work.type}`.toLowerCase().includes(keyword)
  const typeMatch = selectedTypes.value.length === 0 || selectedTypes.value.some((type) => matchesSelectedType(work.type, type))
  const statusMatch = selectedStatuses.value.length === 0 || selectedStatuses.value.includes(work.status)
  return searchMatch && typeMatch && statusMatch
}))
const typeLabel = computed(() => selectedTypes.value.length === 0 ? t('creations.filters.all') : selectedTypes.value.length === 1 ? displayTypeCategory(selectedTypes.value[0]) : t('creations.filters.selectedCount', { count: selectedTypes.value.length }))
const statusLabel = computed(() => selectedStatuses.value.length === 0 ? t('creations.filters.all') : selectedStatuses.value.length === 1 ? displayStatus(selectedStatuses.value[0]) : t('creations.filters.selectedCount', { count: selectedStatuses.value.length }))
const reviewIcon = computed(() => reviewStatus.value === 'checking' ? 'eos-icons:bubble-loading' : reviewStatus.value === 'passed' ? 'ph:check-circle-fill' : 'ph:warning-circle-fill')
const reviewTitle = computed(() => reviewStatus.value === 'checking' ? t('creations.review.checkingTitle') : reviewStatus.value === 'passed' ? t('creations.review.passed') : t('creations.review.failed'))
const reviewSubtitle = computed(() => reviewStatus.value === 'checking' ? t('creations.review.checkingSubtitle') : reviewStatus.value === 'passed' ? t('creations.review.passedSubtitle') : t('creations.review.failedSubtitle'))
const reviewScore = computed(() => reviewStatus.value === 'checking' ? '--' : reviewStatus.value === 'passed' ? '96' : '68')
const reviewConclusion = computed(() => reviewStatus.value === 'checking' ? t('creations.review.conclusionChecking') : reviewStatus.value === 'passed' ? t('creations.review.conclusionPassed') : t('creations.review.conclusionFailed'))
const reviewComments = computed(() => reviewStatus.value === 'checking' ? t('creations.review.commentsChecking') : reviewStatus.value === 'passed' ? t('creations.review.commentsPassed') : t('creations.review.commentsFailed'))

onMounted(() => {
  loadStats()
  loadWorks()
})
watch([searchText, selectedTypes, selectedStatuses], loadWorks, { deep: true })

async function loadStats() {
  const response = await getCreationStats({ memory: '2048', userId: CURRENT_USER_ID })
  if (response.success) stats.value = response.data
}

async function loadWorks() {
  const response = await searchCreationWorks({ memory: '2048', userId: CURRENT_USER_ID, keyword: searchText.value, types: selectedTypes.value.flatMap(mapSelectedTypeToRawTypes), statuses: selectedStatuses.value })
  if (response.success) works.value = response.data.items
}

async function openDetails(work: CreationWork) {
  const response = await getCreationPublishDetail({ memory: '2048', userId: CURRENT_USER_ID, workId: work.id })
  selectedWork.value = response.success ? response.data.work : work
}

function startReview(work: CreationWork) {
  reviewWork.value = work
  reviewStatus.value = 'checking'
  window.setTimeout(() => {
    reviewStatus.value = Math.random() > 0.25 ? 'passed' : 'failed'
  }, 900)
}

function toggleDropdown(name: 'type' | 'status') {
  openDropdown.value = openDropdown.value === name ? null : name
}

function toggleSelection<T extends string>(list: T[], value: T) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

async function goPublish() {
  if (!reviewWork.value) return
  await getCreationPublishDetail({ memory: '2048', userId: CURRENT_USER_ID, workId: reviewWork.value.id })
  router.push({ path: `/publish/${reviewWork.value.id}`, query: { review: 'passed' } })
}

async function deleteSelectedWork() {
  if (!selectedWork.value) return
  const response = await deleteCreationWork({ memory: '2048', userId: CURRENT_USER_ID, workId: selectedWork.value.id })
  if (!response.success || !response.data.deleted) return
  works.value = works.value.filter((work) => String(work.id) !== String(response.data.workId))
  selectedWork.value = null
  loadStats()
}

function isPublished(status: WorkStatus) {
  return status === '已发布'
}

function isVideoWork(type: string) {
  return type.includes('视频')
}

function isVideoAsset(image: string) {
  return image.toLowerCase().endsWith('.mp4')
}

function displayTypeCategory(type: CreationTypeFilter) {
  if (type === 'card') return t('creations.types.dharmaCard')
  if (type === 'poster') return t('creations.types.poster')
  return t('creations.types.zenVideo')
}

function workLocaleKey(work: CreationWork) {
  return `creations.works.item${work.id}`
}

function displayWorkTitle(work: CreationWork) {
  return t(`${workLocaleKey(work)}.title`, work.title)
}

function displayType(type: string) {
  if (type === '法语卡片') return t('creations.types.dharmaCard')
  if (type === '佛教海报') return t('creations.types.poster')
  if (type === '禅意视频') return t('creations.types.zenVideo')
  if (type === '短视频切片') return t('creations.types.shortVideoSlice')
  return type
}

function matchesSelectedType(type: string, selectedType: CreationTypeFilter) {
  return mapSelectedTypeToRawTypes(selectedType).includes(type)
}

function mapSelectedTypeToRawTypes(selectedType: CreationTypeFilter) {
  if (selectedType === 'card') return ['法语卡片']
  if (selectedType === 'poster') return ['佛教海报']
  return ['禅意视频', '短视频切片']
}

function displayStatus(status: WorkStatus) {
  return status === '已发布' ? t('creations.status.published') : t('creations.status.unpublished')
}

function formatWeekTrend(value: string) {
  return `${value.replace('本周', '').trim()} ${t('creations.summary.thisWeek')}`.trim()
}

function formatRatioTrend(value: string) {
  return `${value.replace('环比', '').trim()} ${t('creations.summary.vsPrevious')}`.trim()
}

function formatPrefixedTrend(value: string, sourcePrefix: string, localizedPrefix: string) {
  return `${localizedPrefix} ${value.replace(sourcePrefix, '').trim()}`.trim()
}

function statusClass(status: WorkStatus) {
  return status === '已发布' ? 'bg-[#ECFDF5] text-[#059669]' : 'bg-[#F3F4F6] text-[#6B7280]'
}

function typeClass(type: string) {
  if (type === '佛教海报') return 'text-blue-600 bg-blue-50'
  if (type === '禅意视频') return 'text-purple-600 bg-purple-50'
  if (type === '短视频切片') return 'text-orange-600 bg-orange-50'
  return 'text-[#8C7355] bg-[#F0EDE5]'
}
</script>