<template>
  <div class="p-8 max-w-7xl mx-auto">
    <div class="mb-8 space-y-5"><RouterLink class="inline-flex items-center space-x-2 text-sm text-[#8C7355] hover:text-[#745F45]" to="/creations"><iconify-icon icon="ph:arrow-left-light" width="20"></iconify-icon><span>{{ t('creationsPublish.backToCreations') }}</span></RouterLink><div><h1 class="text-3xl font-bold tracking-tight">{{ t('creationsPublish.pageTitle') }}</h1><p class="text-gray-600 mt-2">{{ t('creationsPublish.pageSubtitle') }}</p></div></div>

    <div class="space-y-6">
      <div>
        <div class="zen-card rounded-3xl overflow-hidden bg-white grid grid-cols-1 lg:grid-cols-[280px_1fr]">
          <div class="relative bg-[#F9F8F4]"><img class="w-full h-full min-h-[280px] max-h-[360px] object-cover" :src="selectedCover" :alt="currentWork.title" /><div v-if="isVideoWork(currentWork.type)" class="absolute inset-0 flex items-center justify-center"><div class="w-14 h-14 bg-white/20 backdrop-blur rounded-full text-white flex items-center justify-center"><iconify-icon icon="ph:play-fill" width="30"></iconify-icon></div></div></div>
          <div class="p-6"><div class="flex justify-between gap-3 mb-2"><p class="text-sm font-bold leading-relaxed">{{ selectedTitle }}</p><span class="text-[10px] text-[#8C7355] bg-[#F0EDE5] px-2 py-1 rounded h-fit whitespace-nowrap">{{ displayType(currentWork.type) }}</span></div><p class="text-xs text-gray-600">{{ t('creationsPublish.previewLabel') }}</p><div class="flex flex-wrap gap-2 mt-4"><span v-for="tag in selectedTags" :key="tag" class="px-2.5 py-1 rounded-full text-[10px] bg-[#2D2D2D] text-white">{{ tag }}</span></div></div>
        </div>
      </div>

      <div class="space-y-6">
        <div class="zen-card p-6 rounded-2xl">
          <div class="flex justify-between items-center mb-4"><h4 class="font-bold flex items-center space-x-2"><iconify-icon class="text-[#8C7355]" icon="ph:share-network-light" width="20"></iconify-icon><span>{{ t('creationsPublish.channelLabel') }}</span></h4><span class="text-[10px] text-gray-600">{{ t('creationsPublish.channelHint') }}</span></div>
          <div class="flex flex-wrap gap-6">
            <button v-for="channel in channels" :key="channel.name" class="flex flex-col items-center space-y-2 group" @click="toggleChannel(channel.name)">
              <div :class="['w-14 h-14 rounded-2xl text-white flex items-center justify-center shadow-lg transition-all', channel.bg, selectedChannels.includes(channel.name) ? 'ring-2 ring-[#8C7355] ring-offset-2 scale-105' : 'opacity-55 grayscale']"><iconify-icon :icon="channel.icon" width="28"></iconify-icon></div>
              <span class="text-[11px] font-medium">{{ channel.name }}</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="zen-card p-6 rounded-2xl"><div class="flex justify-between items-center mb-4"><label class="font-bold text-sm">{{ t('creationsPublish.aiTitleLabel') }}</label><button class="text-[10px] text-[#8C7355]" @click="refreshTitles">{{ t('creationsPublish.refreshBatch') }}</button></div><div class="space-y-2"><button v-for="titleKey in visibleTitleKeys" :key="titleKey" class="w-full p-3 border rounded-xl text-xs text-left relative hover:border-[#8C7355]" :class="!customTitle && selectedTitleKey === titleKey ? 'bg-[#F9F8F4] border-[#8C7355]/20' : 'bg-white border-gray-100'" @click="selectedTitleKey = titleKey; customTitle = ''"><p class="pr-8 leading-relaxed">{{ getTitle(titleKey) }}</p><iconify-icon v-if="!customTitle && selectedTitleKey === titleKey" class="absolute right-3 top-3 text-[#8C7355]" icon="ph:check-circle-fill"></iconify-icon></button></div><input v-model="customTitle" class="mt-4 w-full p-3 text-xs bg-[#F9F8F4] border border-[#E5E1D8] rounded-xl focus:border-[#8C7355] focus:outline-none" :placeholder="t('creationsPublish.customTitlePlaceholder')" /></div>

          <div class="zen-card p-6 rounded-2xl"><div class="flex justify-between items-center mb-4"><label class="font-bold text-sm">{{ t('creationsPublish.tagLabel') }}</label><span class="text-[10px] text-gray-600">{{ selectedTags.length }}/10</span></div><div class="flex flex-wrap gap-2 mb-4"><button v-for="tagKey in tagKeys" :key="tagKey" class="px-3 py-1.5 rounded-full text-[10px] border transition-all" :class="selectedTagKeys.includes(tagKey) ? 'bg-[#2D2D2D] text-white border-[#2D2D2D]' : 'bg-white border-gray-100 hover:border-[#8C7355]'" @click="toggleTag(tagKey)">{{ getTag(tagKey) }}</button></div><div class="flex gap-2"><input v-model="customTag" class="flex-1 p-3 text-xs bg-[#F9F8F4] border border-[#E5E1D8] rounded-xl focus:border-[#8C7355] focus:outline-none" :placeholder="t('creationsPublish.customTagPlaceholder')" @keyup.enter="addCustomTag" /><button class="px-4 rounded-xl bg-[#F0EDE5] text-[#8C7355] text-xs font-bold" @click="addCustomTag">{{ t('creationsPublish.add') }}</button></div></div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="zen-card p-6 rounded-2xl"><div class="flex justify-between items-center mb-4"><label class="font-bold text-sm">{{ t('creationsPublish.coverLabel') }}</label><button class="text-[10px] text-[#8C7355]" @click="refreshCovers">{{ t('creationsPublish.refreshCover') }}</button></div><div class="grid grid-cols-3 gap-3"><button v-for="cover in coverOptions" :key="cover" class="relative rounded-xl overflow-hidden border-2" :class="selectedCover === cover ? 'border-[#8C7355]' : 'border-transparent'" @click="selectedCover = cover"><img class="w-full aspect-[3/4] object-cover" :src="cover" alt="cover option" /><iconify-icon v-if="selectedCover === cover" class="absolute top-1 right-1 text-[#8C7355] bg-white rounded-full" icon="ph:check-circle-fill"></iconify-icon></button></div><label class="mt-4 flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-[#D4C6A9] text-xs text-gray-700 cursor-pointer hover:bg-[#F9F8F4]"><iconify-icon icon="ph:upload-simple-light"></iconify-icon><span>{{ t('creationsPublish.uploadCustomCover') }}</span><input class="hidden" type="file" accept="image/*" @change="previewUpload" /></label></div>

          <div class="zen-card p-6 rounded-2xl"><label class="font-bold text-sm block mb-4">{{ t('creationsPublish.bestTimeLabel') }}</label><select v-model="selectedTime" class="w-full bg-[#F9F8F4] border border-[#8C7355]/20 p-3 rounded-xl text-xs text-[#2D2D2D] focus:outline-none focus:border-[#8C7355]"><option v-for="time in publishTimes" :key="time.value" :value="time.value">{{ time.label }}</option></select><div class="bg-[#FDFCF9] border border-[#8C7355]/10 p-4 rounded-xl flex items-start space-x-3 mt-4"><iconify-icon class="text-[#8C7355] mt-0.5" icon="ph:clock-afternoon-light" width="20"></iconify-icon><div><p class="text-xs text-[#2D2D2D] font-bold">{{ t('creationsPublish.bestTimeSuggestion', { date: t('common.date'), time: selectedTime }) }}</p><p class="text-[10px] text-gray-700 mt-1 leading-relaxed">{{ selectedTimeReason }}</p></div></div></div>
        </div>

        <div class="flex items-center justify-between p-6 zen-card rounded-2xl"><label class="flex items-center space-x-2"><input v-model="syncAll" class="w-4 h-4 accent-[#8C7355] rounded border-gray-300" type="checkbox" /><span class="text-xs text-gray-700">{{ t('creationsPublish.syncLabel') }}</span></label><div class="flex space-x-4"><RouterLink class="px-8 py-3 border border-[#E5E1D8] rounded-xl text-sm font-medium hover:bg-gray-50" to="/creations">{{ t('common.cancel') }}</RouterLink><button class="px-12 py-3 bg-[#2D2D2D] text-white rounded-xl text-sm font-bold hover:bg-black shadow-lg flex items-center space-x-2 disabled:opacity-40" :disabled="selectedChannels.length === 0" @click="startReview"><iconify-icon icon="ph:shield-check-light"></iconify-icon><span>{{ t('creationsPublish.confirmPublish') }}</span></button></div></div>
        <p class="text-center text-[10px] text-gray-600">{{ t('creationsPublish.currentDate', { date: t('common.date') }) }}</p>
      </div>
    </div>

    <div v-if="reviewVisible" class="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
      <div class="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border border-[#E5E1D8]"><div class="p-6 border-b border-gray-100 flex items-center justify-between"><h3 class="text-lg font-bold text-[#2D2D2D] flex items-center space-x-2"><iconify-icon class="text-[#8C7355]" icon="ph:shield-check-light" width="24"></iconify-icon><span>{{ t('creationsPublish.review.title') }}</span></h3><button class="text-gray-600 hover:text-gray-700" @click="reviewVisible = false"><iconify-icon icon="ph:x-light" width="20"></iconify-icon></button></div><div class="p-8"><div class="flex flex-col items-center text-center mb-8"><div class="w-16 h-16 rounded-full flex items-center justify-center mb-4" :class="reviewStatus === 'failed' ? 'bg-red-50 text-red-500' : 'bg-[#F0EDE5] text-[#8C7355]'"><iconify-icon :icon="reviewIcon" width="40"></iconify-icon></div><p class="text-lg font-bold" :class="reviewStatus === 'failed' ? 'text-red-600' : 'text-[#8C7355]'">{{ reviewTitle }}</p><p class="text-xs text-gray-700 mt-1">{{ reviewSubtitle }}</p></div><div class="grid grid-cols-2 gap-3 mb-6"><div class="bg-[#F9F8F4] p-3 rounded-xl border border-[#E5E1D8]/50"><p class="text-[10px] text-gray-600 mb-1">{{ t('creationsPublish.review.scoreLabel') }}</p><div class="flex items-end space-x-1"><span class="text-xl font-bold text-[#8C7355]">{{ reviewScore }}</span><span class="text-[10px] text-gray-600 pb-1">/ 100</span></div></div><div class="bg-[#F9F8F4] p-3 rounded-xl border border-[#E5E1D8]/50"><p class="text-[10px] text-gray-600 mb-1">{{ t('creationsPublish.review.conclusionLabel') }}</p><p class="text-sm font-medium" :class="reviewStatus === 'failed' ? 'text-red-600' : reviewStatus === 'passed' ? 'text-green-600' : ''">{{ reviewConclusion }}</p></div></div><div class="bg-[#FDFCF9] rounded-xl p-4 border border-[#8C7355]/10"><p class="text-[10px] text-[#8C7355] font-bold uppercase tracking-widest mb-2">{{ t('creationsPublish.review.detailsLabel') }}</p><p class="text-xs text-[#2D2D2D] leading-relaxed whitespace-pre-line">{{ reviewComments }}</p></div></div><div class="p-6 bg-gray-50/50 flex flex-col space-y-3"><button v-if="reviewStatus === 'passed'" class="w-full py-3 bg-[#2D2D2D] text-white rounded-xl text-sm font-medium hover:bg-black" @click="openConfirm">{{ t('creationsPublish.review.passAction') }}</button><button v-if="reviewStatus === 'failed'" class="w-full py-3 border border-[#8C7355] text-[#8C7355] rounded-xl text-sm font-medium hover:bg-[#FDFCF9]" @click="reviewVisible = false">{{ t('creationsPublish.review.backAction') }}</button><button class="w-full py-3 text-gray-700 text-sm font-medium hover:text-gray-800" @click="reviewVisible = false">{{ t('common.cancel') }}</button></div></div>
    </div>

    <div v-if="confirmVisible" class="fixed inset-0 bg-black/50 z-[110] flex items-center justify-center p-4">
      <div class="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-[#E5E1D8] overflow-hidden"><div class="p-6 border-b border-gray-100"><h3 class="text-lg font-bold">{{ t('creationsPublish.confirm.title') }}</h3><p class="text-xs text-gray-600 mt-1">{{ t('creationsPublish.confirm.subtitle') }}</p></div><div class="p-6 space-y-4"><div class="p-4 bg-[#F9F8F4] rounded-xl"><p class="text-xs text-gray-600 mb-1">{{ t('creationsPublish.confirm.publishTitle') }}</p><p class="text-sm font-bold leading-relaxed">{{ selectedTitle }}</p></div><div><p class="text-xs text-gray-600 mb-2">{{ t('creationsPublish.confirm.platforms') }}</p><div class="flex flex-wrap gap-2"><span v-for="channel in selectedChannels" :key="channel" class="px-3 py-1.5 rounded-full bg-[#2D2D2D] text-white text-[10px]">{{ channel }}</span></div></div><div class="text-xs text-gray-700">{{ t('creationsPublish.confirm.scheduleTime', { date: t('common.date'), time: selectedTime }) }}</div></div><div class="p-6 bg-gray-50 flex gap-3 justify-end"><button class="px-5 py-2.5 rounded-xl border border-[#E5E1D8] text-sm" @click="confirmVisible = false">{{ t('common.cancel') }}</button><button class="px-8 py-2.5 rounded-xl bg-[#8C7355] text-white text-sm font-bold" @click="completePublish">{{ t('creationsPublish.confirm.confirm') }}</button></div></div>
    </div>

    <div v-if="successVisible" class="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4"><div class="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-[#E5E1D8] p-8 text-center"><div class="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4"><iconify-icon icon="ph:check-circle-fill" width="42"></iconify-icon></div><h3 class="text-xl font-bold mb-2">{{ t('creationsPublish.success.title') }}</h3><p class="text-sm text-gray-700 leading-relaxed">{{ t('creationsPublish.success.message', { platforms: selectedChannels.join(t('creationsPublish.channelJoiner')) }) }}</p><RouterLink class="mt-6 inline-flex px-8 py-3 bg-[#2D2D2D] text-white rounded-xl text-sm font-bold" to="/creations">{{ t('creationsPublish.backToCreations') }}</RouterLink></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { getZenVideoStylePack, isZenVideoWorkType, resolveZenVideoStyle, type ZenVideoStyleKey } from '@/constants/zenVideoAssets'
import { CURRENT_USER_ID, getCreationPublishDetail, mockCreationWorks } from '@/services/creationsApi'

type ReviewStatus = 'checking' | 'passed' | 'failed'

const route = useRoute()
const { t } = useI18n()
const currentWork = ref(mockCreationWorks[0])
const channels = [
  { name: 'YouTube', icon: 'ri:youtube-fill', bg: 'bg-[#FF0000]' },
  { name: 'Facebook', icon: 'ri:facebook-fill', bg: 'bg-[#1877F2]' },
  { name: 'TikTok', icon: 'ri:tiktok-fill', bg: 'bg-black' },
  { name: 'Line', icon: 'ri:line-fill', bg: 'bg-[#06C755]' },
  { name: 'Instagram', icon: 'ri:instagram-fill', bg: 'bg-gradient-to-tr from-[#FFDC80] via-[#E1306C] to-[#405DE6]' }
]
const titleKeys = ['title1', 'title2', 'title3', 'title4', 'title5'] as const
const tagKeys = ['tag1', 'tag2', 'tag3', 'tag4', 'tag5', 'tag6'] as const
const fallbackCovers = ['https://modao.cc/agent-py/media/generated_images/2026-04-30/9273cbf4a69c45969a5757b3e7d8b460.jpg#desc=Cover%201', 'https://modao.cc/agent-py/media/generated_images/2026-04-30/ee64843b714d4087b23fb7601a052205.jpg#desc=Mountain%20cover']
const publishTimes = computed(() => [
  { value: '20:30', label: t('creationsPublish.publishTimes.time1.label'), reason: t('creationsPublish.publishTimes.time1.reason') },
  { value: '08:00', label: t('creationsPublish.publishTimes.time2.label'), reason: t('creationsPublish.publishTimes.time2.reason') },
  { value: '12:30', label: t('creationsPublish.publishTimes.time3.label'), reason: t('creationsPublish.publishTimes.time3.reason') },
  { value: '21:00', label: t('creationsPublish.publishTimes.time4.label'), reason: t('creationsPublish.publishTimes.time4.reason') }
])

const selectedChannels = ref(['YouTube', 'Facebook', 'TikTok'])
const selectedTitleKey = ref<(typeof titleKeys)[number]>('title1')
const visibleTitleKeys = ref<(typeof titleKeys)[number][]>(['title1', 'title2'])
const customTitle = ref('')
const selectedTagKeys = ref<(typeof tagKeys)[number][]>(['tag1', 'tag2'])
const customTags = ref<string[]>([])
const customTag = ref('')
const coverOptions = ref([currentWork.value.image, ...fallbackCovers])
const selectedCover = ref(currentWork.value.image)
const selectedZenStyleKey = ref<ZenVideoStyleKey | null>(null)
const selectedTime = ref('20:30')
const syncAll = ref(true)
const reviewVisible = ref(false)
const confirmVisible = ref(false)
const successVisible = ref(false)
const reviewStatus = ref<ReviewStatus>('checking')
const selectedTitle = computed(() => customTitle.value || getTitle(selectedTitleKey.value))
const selectedTags = computed(() => [...selectedTagKeys.value.map((key) => getTag(key)), ...customTags.value])
const selectedTimeReason = computed(() => publishTimes.value.find((time) => time.value === selectedTime.value)?.reason ?? publishTimes.value[0].reason)
const reviewIcon = computed(() => reviewStatus.value === 'checking' ? 'eos-icons:bubble-loading' : reviewStatus.value === 'passed' ? 'ph:check-circle-fill' : 'ph:warning-circle-fill')
const reviewTitle = computed(() => reviewStatus.value === 'checking' ? t('creationsPublish.review.checkingTitle') : reviewStatus.value === 'passed' ? t('creationsPublish.review.passed') : t('creationsPublish.review.failed'))
const reviewSubtitle = computed(() => reviewStatus.value === 'checking' ? t('creationsPublish.review.checkingSubtitle') : reviewStatus.value === 'passed' ? t('creationsPublish.review.passedSubtitle') : t('creationsPublish.review.failedSubtitle'))
const reviewScore = computed(() => reviewStatus.value === 'checking' ? '--' : reviewStatus.value === 'passed' ? '98' : '68')
const reviewConclusion = computed(() => reviewStatus.value === 'checking' ? t('creationsPublish.review.conclusionChecking') : reviewStatus.value === 'passed' ? t('creationsPublish.review.conclusionPassed') : t('creationsPublish.review.conclusionFailed'))
const reviewComments = computed(() => reviewStatus.value === 'checking' ? t('creationsPublish.review.commentsChecking') : reviewStatus.value === 'passed' ? t('creationsPublish.review.commentsPassed') : t('creationsPublish.review.commentsFailed'))

onMounted(loadCurrentWork)
watch(() => route.params.id, loadCurrentWork)

function applyCoverOptionsForWork() {
  if (isZenVideoWorkType(currentWork.value.type)) {
    const stylePack = resolveZenVideoStyle(selectedZenStyleKey.value)
    selectedZenStyleKey.value = stylePack.key
    currentWork.value = { ...currentWork.value, image: stylePack.covers[0] }
    coverOptions.value = [...stylePack.covers]
    selectedCover.value = stylePack.covers[0]
    return
  }

  selectedZenStyleKey.value = null
  coverOptions.value = [currentWork.value.image, ...fallbackCovers]
  selectedCover.value = currentWork.value.image
}

async function loadCurrentWork() {
  const workId = String(route.params.id ?? mockCreationWorks[0].id)
  const response = await getCreationPublishDetail({ memory: '2048', userId: CURRENT_USER_ID, workId })
  if (!response.success) return
  currentWork.value = response.data.work
  applyCoverOptionsForWork()
}

function isVideoWork(type: string) {
  return type.includes('视频')
}

function displayType(type: string) {
  if (type === '法语卡片') return t('creations.types.dharmaCard')
  if (type === '佛教海报') return t('creations.types.poster')
  if (type === '禅意视频') return t('creations.types.zenVideo')
  if (type === '短视频切片') return t('creations.types.shortVideoSlice')
  return type
}

function getTitle(key: (typeof titleKeys)[number]) {
  return t(`creationsPublish.titlePool.${key}`)
}

function getTag(key: (typeof tagKeys)[number]) {
  return t(`creationsPublish.tags.${key}`)
}

function toggleChannel(name: string) {
  const index = selectedChannels.value.indexOf(name)
  if (index >= 0) selectedChannels.value.splice(index, 1)
  else selectedChannels.value.push(name)
}

function refreshTitles() {
  visibleTitleKeys.value = [...titleKeys].sort(() => 0.5 - Math.random()).slice(0, 2)
  selectedTitleKey.value = visibleTitleKeys.value[0]
  customTitle.value = ''
}

function toggleTag(tag: (typeof tagKeys)[number]) {
  const index = selectedTagKeys.value.indexOf(tag)
  if (index >= 0) selectedTagKeys.value.splice(index, 1)
  else if (selectedTags.value.length < 10) selectedTagKeys.value.push(tag)
}

function addCustomTag() {
  const value = customTag.value.trim()
  if (!value) return
  const tag = value.startsWith('#') ? value : `#${value}`
  if (!customTags.value.includes(tag) && selectedTags.value.length < 10) customTags.value.push(tag)
  customTag.value = ''
}

function refreshCovers() {
  if (selectedZenStyleKey.value) {
    coverOptions.value = [...getZenVideoStylePack(selectedZenStyleKey.value).covers].sort(() => 0.5 - Math.random())
  } else {
    coverOptions.value = [currentWork.value.image, ...fallbackCovers].sort(() => 0.5 - Math.random())
  }
  selectedCover.value = coverOptions.value[0]
}

function previewUpload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const previewUrl = URL.createObjectURL(file)
  if (!coverOptions.value.includes(previewUrl)) coverOptions.value = [...coverOptions.value, previewUrl]
  selectedCover.value = previewUrl
}

function startReview() {
  reviewVisible.value = true
  reviewStatus.value = 'checking'
  window.setTimeout(() => {
    reviewStatus.value = Math.random() > 0.15 ? 'passed' : 'failed'
  }, 900)
}

function openConfirm() {
  reviewVisible.value = false
  confirmVisible.value = true
}

function completePublish() {
  confirmVisible.value = false
  successVisible.value = true
}
</script>