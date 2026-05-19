<template>
  <div class="flex h-full overflow-hidden bg-[#F9F8F4]">
    <div class="w-[380px] shrink-0 border-r border-[#E5E1D8] bg-white overflow-y-auto no-scrollbar">
      <div class="p-8 space-y-8">
        <div class="flex items-center justify-between gap-4"><div class="flex items-center space-x-2 min-w-0"><RouterLink class="text-gray-600 hover:text-[#8C7355] transition-colors" to="/studio"><iconify-icon icon="ph:arrow-left-light" width="24"></iconify-icon></RouterLink><h2 class="text-xl font-bold text-[#2D2D2D] truncate">{{ t('studioPoster.pageTitle') }}</h2></div><button class="text-[#8C7355] text-xs flex items-center space-x-1 hover:opacity-70 shrink-0" @click="prompt = t('studioPoster.smartCompletePrompt')"><iconify-icon icon="ph:magic-wand-light"></iconify-icon><span>{{ t('studioPoster.smartComplete') }}</span></button></div>
        <div class="space-y-4"><div class="flex items-center justify-between"><h3 class="text-sm font-medium text-gray-700">{{ t('studioPoster.promptLabel') }}</h3><button class="text-xs flex items-center space-x-1" :class="isRecordingPrompt ? 'text-red-500' : 'text-[#8C7355]'" @click="startVoiceInput"><iconify-icon :icon="isRecordingPrompt ? 'ph:microphone-fill' : 'ph:microphone-light'"></iconify-icon><span>{{ isRecordingPrompt ? t('studioPoster.listening') : t('studioPoster.voiceInput') }}</span></button></div><textarea v-model="prompt" class="w-full h-32 p-4 bg-[#F9F8F4] border border-transparent focus:border-[#8C7355] rounded-2xl text-sm transition-all outline-none resize-none no-scrollbar" :placeholder="t('studioPoster.promptPlaceholder')"></textarea><div class="flex flex-wrap gap-2"><button v-for="tag in promptSuggestionTags" :key="tag" class="px-3 py-1.5 rounded-full bg-gray-50 text-[11px] text-gray-700 hover:bg-[#F0EDE5] hover:text-[#8C7355]" @click="appendPrompt(tag)">#{{ tag }}</button></div></div>
        <div class="zen-card p-6 rounded-2xl"><h3 class="text-sm font-medium text-gray-700 mb-4">{{ t('studioPoster.aspectRatioLabel') }}</h3><div class="flex space-x-4"><button v-for="ratio in ratios" :key="ratio.value" class="flex flex-col items-center justify-center w-16 h-16 rounded-xl border transition-all" :class="selectedRatio === ratio.value ? 'border-[#8C7355] bg-[#F0EDE5] text-[#8C7355]' : 'border-[#E5E1D8] text-gray-700 hover:border-[#D4C6A9]'" @click="selectedRatio = ratio.value"><div :class="ratio.boxClass" class="border-2 border-current rounded-sm mb-1"></div><span class="text-[10px]">{{ ratio.label }}</span></button></div></div>
        <div class="flex space-x-3"><button class="flex-1 py-4 bg-[#2D2D2D] text-white rounded-2xl hover:bg-black transition-all flex items-center justify-center space-x-2" @click="generate"><iconify-icon icon="ph:sparkle-light"></iconify-icon><span>{{ t('studioPoster.generatePreview') }}</span></button><button class="px-4 py-4 bg-[#F0EDE5] text-[#8C7355] rounded-2xl hover:bg-[#E5E1D8]" :title="t('studioPoster.regenerate')" @click="generate"><iconify-icon icon="ph:arrow-clockwise-light" width="20"></iconify-icon></button></div>
      </div>
    </div>
    <div class="flex-1 bg-[#F9F8F4] p-8 md:p-12 overflow-y-auto no-scrollbar min-w-0">
      <div class="max-w-5xl mx-auto space-y-8">
        <div class="zen-card rounded-3xl overflow-hidden relative bg-white shadow-sm flex flex-col" style="min-height: 500px;"><div class="flex-1 flex items-center justify-center p-8 bg-[#FDFCF9] relative"><div v-if="isGenerating" class="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center"><iconify-icon class="text-[#8C7355]" icon="eos-icons:bubble-loading" width="48"></iconify-icon><p class="mt-4 text-sm text-[#8C7355]">{{ t('studioPoster.generating') }}</p></div><img alt="Buddhist poster preview" class="max-h-full max-w-full object-contain shadow-2xl rounded-lg transition-all" :style="posterStyle" :src="posterImage" /></div><div class="p-6 border-t border-gray-100 flex justify-between items-center bg-white"><div class="flex space-x-6"><button class="flex items-center space-x-2 text-xs text-gray-700 hover:text-[#8C7355]"><iconify-icon icon="ph:download-simple-light" width="18"></iconify-icon><span>{{ t('studioPoster.downloadImage') }}</span></button><button class="flex items-center space-x-2 text-xs text-gray-700 hover:text-[#8C7355]"><iconify-icon icon="ph:share-network-light" width="18"></iconify-icon><span>{{ t('studioPoster.shareToFeed') }}</span></button></div><button class="px-10 py-3 bg-[#2D2D2D] text-white rounded-xl text-sm hover:bg-black transition-all shadow-lg flex items-center space-x-2" @click="startReview"><iconify-icon icon="ph:paper-plane-tilt-light"></iconify-icon><span>{{ t('studioPoster.publishAction') }}</span></button></div></div>
        <div class="zen-card p-6 rounded-2xl bg-white shadow-sm"><h3 class="text-sm font-medium text-gray-700 mb-4 flex items-center space-x-2"><iconify-icon icon="ph:clock-history-light"></iconify-icon><span>{{ t('studioPoster.historyTitle') }}</span></h3><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[400px] overflow-y-auto no-scrollbar pr-2"><button v-for="item in localizedHistory" :key="item.id" class="flex items-center space-x-4 p-3 hover:bg-gray-50 rounded-xl cursor-pointer border border-transparent hover:border-gray-100 transition-all text-left" @click="posterImage = item.image"><div class="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0"><img :src="item.image" alt="poster history" class="w-full h-full object-cover" /></div><div class="flex-1 overflow-hidden"><p class="text-xs font-medium text-gray-800 truncate">{{ item.title }}</p><p class="text-[10px] text-gray-600 mt-1">{{ item.time }}</p></div></button></div></div>
      </div>
    </div>
    <StudioReviewDialog
      :visible="reviewVisible"
      :status="reviewStatus"
      :title="t('studioDharmaCard.review.title')"
      :headline="reviewHeadline"
      :conclusion="reviewConclusion"
      :subtitle="reviewSubtitle"
      :feedback-label="t('studioDharmaCard.review.feedbackLabel')"
      :opinion="reviewOpinion"
      :time-label="t('studioDharmaCard.review.timeLabel')"
      :timestamp="reviewTimestamp"
      :id-label="t('studioDharmaCard.review.idLabel')"
      :reference-id="reviewReferenceId"
      :regenerate-text="t('studioDharmaCard.review.regenerateContent')"
      :continue-text="t('studioDharmaCard.review.continuePublish')"
      :cancel-text="t('common.cancel')"
      @close="reviewVisible = false"
      @regenerate="handleReviewRegenerate"
      @continue="continuePublish"
    />
    <StudioPublishDialog
      :visible="publishVisible"
      :title="t('studioDharmaCard.publish.title')"
      :channel-label="t('studioDharmaCard.publish.channelLabel')"
      :sync-label="t('studioDharmaCard.publish.syncLabel')"
      :sync-to-selected-platforms="syncToSelectedPlatforms"
      :channels="channels"
      :ai-title-label="t('studioDharmaCard.publish.aiTitleLabel')"
      :refresh-batch-text="t('studioDharmaCard.publish.refreshBatch')"
      :custom-title-text="t('studioDharmaCard.publish.customTitle')"
      :custom-title-placeholder="t('studioDharmaCard.publish.customTitlePlaceholder')"
      :recommended-titles="recommendedTitles"
      :selected-title-index="selectedTitleIndex"
      :custom-title="customTitle"
      :best-time-label="t('studioDharmaCard.publish.bestTimeLabel')"
      :publish-time-options="publishTimeOptions"
      :selected-publish-time-index="selectedPublishTimeIndex"
      :cover-label="t('studioDharmaCard.publish.coverLabel')"
      :custom-upload-text="t('studioDharmaCard.publish.customUpload')"
      :best-frame-text="t('studioDharmaCard.publish.bestFrame')"
      :cover-options="coverOptions"
      :selected-cover="selectedCover"
      :tag-label="t('studioDharmaCard.publish.tagLabel')"
      :publish-tags="publishTags"
      :hint-text="displayPublishHint"
      :cancel-text="t('common.cancel')"
      :submit-text="t('studioDharmaCard.publish.submit')"
      @close="publishVisible = false"
      @submit="publish"
      @refresh-titles="rotateRecommendedTitles"
      @enable-custom-title="enableCustomTitle"
      @toggle-channel="(name) => { const channel = channels.find((item) => item.name === name); if (channel) channel.selected = !channel.selected }"
      @select-title="(index) => { selectedTitleIndex = index; customTitle = '' }"
      @update:custom-title="(value) => { customTitle = value }"
      @update:selected-publish-time-index="(value) => { selectedPublishTimeIndex = value }"
      @refresh-covers="rotateCovers"
      @custom-cover-select="handleCustomCoverSelect"
      @select-cover="(index) => { selectedCover = index }"
      @toggle-tag="(index) => { publishTagSelections[index] = !publishTagSelections[index] }"
      @update:sync-to-selected-platforms="(value) => { syncToSelectedPlatforms = value }"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import StudioPublishDialog from '@/components/business/StudioPublishDialog.vue'
import StudioReviewDialog from '@/components/business/StudioReviewDialog.vue'
import { getPosterAsset, getPosterAssetsByRatio, pickRandomPosterAsset, pickRandomPosterStyle, resolvePosterStyle, type PosterRatioKey, type PosterStyleKey } from '@/constants/posterAssets'
import { getStudioApiDetails, isStudioApiSucceeded, publishStudioContent, submitStudioContentReview } from '@/services/studioPublishApi'

type HistoryItem = { id: number; title: string; time: string; image: string }

const { t } = useI18n()
const defaultPosterStyle: PosterStyleKey = 'inkLandscape'
const defaultPosterRatio: PosterRatioKey = '1:1'

const prompt = ref('')
const selectedRatio = ref<PosterRatioKey>(defaultPosterRatio)
const isGenerating = ref(false)
const isRecordingPrompt = ref(false)
const reviewVisible = ref(false)
const reviewStatus = ref<'checking' | 'passed' | 'failed'>('checking')
const apiReviewDetails = ref<string[]>([])
const reviewRequestedAt = ref('')
const reviewReferenceId = ref('')
const publishVisible = ref(false)
const selectedCover = ref(0)
const publishHint = ref('')
const selectedTitleIndex = ref(0)
const customTitle = ref('')
const selectedPublishTimeIndex = ref(0)
const syncToSelectedPlatforms = ref(true)
const customCoverPreview = ref('')
const activePosterStyle = ref<PosterStyleKey>(pickRandomPosterStyle())
const posterImage = ref(pickRandomPosterAsset(defaultPosterRatio))
const ratios: Array<{ value: PosterRatioKey; label: string; boxClass: string }> = [
  { value: '1:1', label: '1:1', boxClass: 'w-6 h-6' },
  { value: '9:16', label: '9:16', boxClass: 'w-4 h-7' },
  { value: '16:9', label: '16:9', boxClass: 'w-8 h-4' }
]
const promptSuggestionKeys = ['tag1', 'tag2', 'tag3'] as const
const titleKeys = ['title1', 'title2', 'title3'] as const
const publishTimeKeys = ['time1', 'time2', 'time3', 'time4'] as const
const publishTagKeys = ['tag1', 'tag2', 'tag3', 'tag4', 'tag5', 'tag6', 'tag7', 'tag8', 'tag9', 'tag10'] as const
const history = ref<HistoryItem[]>([
  { id: 1, title: 'history1', time: '2026-04-30 14:20', image: getPosterAssetsByRatio('1:1')[0] },
  { id: 2, title: 'history2', time: '2026-04-30 11:05', image: getPosterAssetsByRatio('9:16')[1] },
  { id: 3, title: 'history3', time: '2026-04-29 18:30', image: getPosterAssetsByRatio('16:9')[2] }
])
const channels = ref([
  { name: 'YouTube', icon: 'ri:youtube-fill', color: 'bg-[#FF0000]', selected: true },
  { name: 'Facebook', icon: 'ri:facebook-fill', color: 'bg-[#1877F2]', selected: true },
  { name: 'TikTok', icon: 'ri:tiktok-fill', color: 'bg-black', selected: true },
  { name: 'Line', icon: 'ri:line-fill', color: 'bg-[#06C755]', selected: false },
  { name: 'Instagram', icon: 'ri:instagram-fill', color: 'bg-gradient-to-tr from-[#FFDC80] via-[#E1306C] to-[#405DE6]', selected: false }
])
const publishTagSelections = ref(Array.from({ length: publishTagKeys.length }, () => true))
const promptSuggestionTags = computed(() => promptSuggestionKeys.map((key) => t(`studioPoster.promptSuggestions.${key}`)))
const recommendedTitles = computed(() => titleKeys.map((key) => t(`studioPoster.publish.recommendedTitles.${key}`)))
const publishTimeOptions = computed(() => publishTimeKeys.map((key) => t(`studioPoster.publish.times.${key}`)))
const publishTags = computed(() => publishTagKeys.map((key, index) => ({ label: t(`studioPoster.publish.tags.${key}`), selected: publishTagSelections.value[index] })))
const localizedHistory = computed(() => history.value.map((item) => ({ ...item, title: t(`studioPoster.historyItems.${item.title}`, item.title) })))
const coverOptions = computed(() => [posterImage.value, history.value[0]?.image || posterImage.value, history.value[1]?.image || posterImage.value, customCoverPreview.value || posterImage.value])
const displayPublishHint = computed(() => publishHint.value || t('studioPoster.publish.defaultHint'))
const posterStyle = computed(() => ({ aspectRatio: selectedRatio.value === '9:16' ? '9/16' : selectedRatio.value === '16:9' ? '16/9' : '1/1', maxHeight: '560px' }))
const reviewConclusion = computed(() => reviewStatus.value === 'passed' ? t('studioPoster.review.passed') : t('studioPoster.review.failed'))
const reviewDetails = computed(() => apiReviewDetails.value.length ? apiReviewDetails.value : reviewStatus.value === 'failed' ? [t('studioPoster.review.failedDetails.detail1'), t('studioPoster.review.failedDetails.detail2'), t('studioPoster.review.failedDetails.detail3')] : [t('studioPoster.review.passedDetails.detail1'), t('studioPoster.review.passedDetails.detail2'), t('studioPoster.review.passedDetails.detail3')])
const reviewHeadline = computed(() => reviewStatus.value === 'checking' ? `${t('studioDharmaCard.review.checking')}...` : '')
const reviewSubtitle = computed(() => reviewStatus.value === 'checking'
  ? t('studioDharmaCard.review.checkingOpinion')
  : reviewStatus.value === 'passed'
    ? t('studioDharmaCard.review.passedSubtitle')
    : t('studioDharmaCard.review.failedSubtitle'))
const reviewOpinion = computed(() => reviewStatus.value === 'checking' ? t('studioDharmaCard.review.checkingOpinion') : reviewDetails.value.join(' '))
const reviewTimestamp = computed(() => reviewRequestedAt.value || formatReviewTimestamp(new Date()))
const selectedPublishTitle = computed(() => customTitle.value || recommendedTitles.value[selectedTitleIndex.value])
const selectedPublishTags = computed(() => publishTags.value.filter((_, index) => publishTagSelections.value[index]).map((tag) => tag.label))

function formatReviewTimestamp(value: Date) {
  const year = value.getFullYear()
  const month = `${value.getMonth() + 1}`.padStart(2, '0')
  const day = `${value.getDate()}`.padStart(2, '0')
  const hours = `${value.getHours()}`.padStart(2, '0')
  const minutes = `${value.getMinutes()}`.padStart(2, '0')
  const seconds = `${value.getSeconds()}`.padStart(2, '0')
  return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`
}

function createReviewReferenceId() {
  const stamp = Date.now().toString().slice(-8)
  return `REV-${new Date().getFullYear()}${`${new Date().getMonth() + 1}`.padStart(2, '0')}${`${new Date().getDate()}`.padStart(2, '0')}-${stamp}`
}

function appendPrompt(tag: string) {
  prompt.value = prompt.value ? `${prompt.value}，${tag}` : tag
}
function startVoiceInput() {
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  if (!SpeechRecognition) {
    appendPrompt(t('studioPoster.voiceFallback'))
    return
  }
  const recognition = new SpeechRecognition()
  recognition.lang = 'zh-CN'
  recognition.interimResults = false
  isRecordingPrompt.value = true
  recognition.onresult = (event: any) => {
    const transcript = event.results?.[0]?.[0]?.transcript || ''
    if (transcript) appendPrompt(transcript)
  }
  recognition.onend = () => { isRecordingPrompt.value = false }
  recognition.onerror = () => { isRecordingPrompt.value = false }
  recognition.start()
}
function rotateRecommendedTitles() {
  selectedTitleIndex.value = (selectedTitleIndex.value + 1) % recommendedTitles.value.length
  customTitle.value = ''
}
function enableCustomTitle() {
  customTitle.value = selectedPublishTitle.value
}
function rotateCovers() {
  selectedCover.value = (selectedCover.value + 1) % coverOptions.value.length
}
function handleCustomCoverSelect(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  customCoverPreview.value = URL.createObjectURL(file)
  selectedCover.value = coverOptions.value.length - 1
}
function generate() {
  isGenerating.value = true
  window.setTimeout(() => {
    activePosterStyle.value = resolvePosterStyle(prompt.value) ?? pickRandomPosterStyle()
    posterImage.value = getPosterAsset(activePosterStyle.value, selectedRatio.value)
    isGenerating.value = false
    history.value.unshift({ id: Date.now(), title: selectedRatio.value, time: t('studioPoster.justGenerated'), image: posterImage.value })
  }, 800)
}
async function startReview() {
  reviewVisible.value = true
  reviewStatus.value = 'checking'
  apiReviewDetails.value = []
  reviewRequestedAt.value = formatReviewTimestamp(new Date())
  reviewReferenceId.value = createReviewReferenceId()
  const response = await submitStudioContentReview({ module: 'PosterView', contentType: '佛教海报生成', title: '佛教海报', description: prompt.value, assetUrl: posterImage.value, tags: selectedPublishTags.value, payload: { style: activePosterStyle.value || defaultPosterStyle, ratio: selectedRatio.value } })
  reviewStatus.value = isStudioApiSucceeded(response) ? 'passed' : 'failed'
  apiReviewDetails.value = getStudioApiDetails(response, [t('studioPoster.review.apiSuccess')], [t('studioPoster.review.apiFailure')])
  reviewReferenceId.value = response.data.reviewId ? `REV-${response.data.reviewId.slice(0, 8).toUpperCase()}` : reviewReferenceId.value
}
function continuePublish() {
  reviewVisible.value = false
  publishVisible.value = true
}
function handleReviewRegenerate() {
  reviewVisible.value = false
  generate()
}
async function publish() {
  publishHint.value = t('studioPoster.publish.requesting')
  const selectedPlatforms = syncToSelectedPlatforms.value ? channels.value.filter((channel) => channel.selected).map((channel) => channel.name) : []
  const response = await publishStudioContent({ module: 'PosterView', contentType: '佛教海报生成', title: selectedPublishTitle.value, description: prompt.value, assetUrl: posterImage.value, coverUrl: coverOptions.value[selectedCover.value], tags: selectedPublishTags.value, selectedPlatforms, payload: { style: activePosterStyle.value || defaultPosterStyle, ratio: selectedRatio.value, publishTime: publishTimeOptions.value[selectedPublishTimeIndex.value] } })
  const buildId = response.data.buildId
  if (isStudioApiSucceeded(response)) {
    history.value.unshift({ id: Date.now(), title: t('studioPoster.publishedHistoryTitle'), time: t('studioPoster.justPublished'), image: posterImage.value })
    publishHint.value = t('studioPoster.publish.success', { platforms: selectedPlatforms.join(', '), buildId: buildId || '-' })
    publishVisible.value = false
  } else {
    publishHint.value = t('studioPoster.publish.failure', { message: response.data.message || t('studioPoster.publish.retryLater') })
  }
}
</script>