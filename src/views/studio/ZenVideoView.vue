<template>
  <div class="flex flex-col h-full bg-[#F9F8F4] overflow-hidden">
    <header class="h-16 border-b border-[#E5E1D8] bg-white flex items-center justify-between px-8 z-10"><div class="flex items-center space-x-4"><RouterLink class="text-gray-700 hover:text-[#8C7355]" to="/studio"><iconify-icon icon="ph:arrow-left-light" width="24"></iconify-icon></RouterLink><h1 class="text-lg font-bold">{{ t('studioZenVideo.pageTitle') }}</h1><span class="px-2 py-0.5 bg-[#F0EDE5] text-[#8C7355] text-[10px] rounded uppercase tracking-wider">Beta 2.0</span></div><div class="flex items-center space-x-6"><div class="flex items-center space-x-2 text-sm text-gray-700"><iconify-icon icon="ph:clock-light"></iconify-icon><span>{{ t('studioZenVideo.headerDate') }}</span></div><div class="flex items-center space-x-3"><div class="w-8 h-8 rounded-full bg-[#8C7355] flex items-center justify-center text-white text-xs font-bold">{{ t('studioZenVideo.headerAvatar') }}</div><span class="text-sm font-medium">{{ t('studioZenVideo.headerAuthor') }}</span></div></div></header>
    <div class="flex-1 flex overflow-hidden">
      <div class="w-[400px] border-r border-[#E5E1D8] bg-white flex flex-col overflow-y-auto no-scrollbar"><div class="p-6 space-y-8">
        <section class="space-y-4"><div class="flex items-center justify-between"><label class="text-sm font-bold flex items-center space-x-2"><iconify-icon class="text-[#8C7355]" icon="ph:text-t-light"></iconify-icon><span>{{ t('studioZenVideo.descriptionLabel') }}</span></label><span class="text-[10px] text-gray-600">{{ t('studioZenVideo.descriptionLimit') }}</span></div><textarea v-model="description" class="w-full h-32 p-4 rounded-xl border border-[#E5E1D8] bg-[#F9F8F4] text-sm focus:outline-none focus:border-[#8C7355] transition-all resize-none" :placeholder="t('studioZenVideo.descriptionPlaceholder')"></textarea><div class="space-y-3"><label class="text-xs text-gray-600 flex items-center space-x-1"><iconify-icon icon="ph:paperclip-light"></iconify-icon><span>{{ t('studioZenVideo.referenceLabel') }}</span></label><label class="w-full h-24 border-2 border-dashed border-[#E5E1D8] rounded-xl flex flex-col items-center justify-center hover:border-[#8C7355] hover:bg-[#FDFCF9] cursor-pointer transition-all relative overflow-hidden group" @dragover.prevent @drop.prevent="handleDrop"><template v-if="uploadPreview"><img v-if="uploadKind === 'image'" alt="Reference Preview" class="absolute inset-0 w-full h-full object-cover" :src="uploadPreview" /><div v-else class="absolute inset-0 bg-black text-white flex items-center justify-center text-xs"><iconify-icon icon="ph:video-camera-light" width="24"></iconify-icon><span class="ml-2 max-w-[260px] truncate">{{ uploadName }}</span></div><div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"><button class="p-1 bg-white/20 rounded-full text-white hover:bg-white/40" @click.prevent.stop="removeUpload"><iconify-icon icon="ph:x-light"></iconify-icon></button></div></template><template v-else><iconify-icon class="text-gray-500" icon="ph:cloud-arrow-up-light" width="24"></iconify-icon><span class="text-[10px] text-gray-600 mt-2">{{ t('studioZenVideo.uploadHint') }}</span></template><input ref="uploadInput" accept="image/*,video/*" class="hidden" type="file" @change="handleFileSelect" /></label></div></section>
        <section class="space-y-4"><label class="text-sm font-bold flex items-center space-x-2"><iconify-icon class="text-[#8C7355]" icon="ph:aspect-ratio-light"></iconify-icon><span>{{ t('studioZenVideo.aspectRatioLabel') }}</span></label><div class="flex space-x-3"><button v-for="ratio in ratios" :key="ratio.value" class="flex-1 p-3 border rounded-xl flex flex-col items-center space-y-1 transition-all" :class="selectedRatio === ratio.value ? 'border-[#8C7355] bg-[#F0EDE5] text-[#8C7355]' : 'border-[#E5E1D8] text-gray-600 hover:border-[#D4C6A9]'" @click="selectedRatio = ratio.value"><div :class="ratio.boxClass" class="border-2 border-current rounded-sm"></div><span class="text-[10px] font-medium">{{ ratio.label }}</span></button></div></section>
        <button class="w-full py-4 bg-[#2D2D2D] text-white rounded-2xl font-bold tracking-[0.4em] hover:bg-black transition-all shadow-lg active:scale-95" @click="startGeneration">{{ t('studioZenVideo.generateAction') }}</button>
        <div class="mt-4 text-center"><RouterLink class="text-xs text-gray-600 hover:text-[#8C7355] transition-all flex items-center justify-center space-x-1" to="/vision"><iconify-icon icon="ph:info-light"></iconify-icon><span>{{ t('studioZenVideo.visionLink') }}</span></RouterLink></div>
      </div></div>
      <div class="flex-1 flex flex-col overflow-y-auto no-scrollbar"><div class="min-h-[520px] p-8 flex items-center justify-center"><div class="zen-card rounded-2xl overflow-hidden relative shadow-2xl bg-black transition-all" :class="ratioClass" id="preview-box"><div v-if="!generated && !isGenerating" class="absolute inset-0 flex flex-col items-center justify-center text-gray-300 bg-white"><iconify-icon icon="ph:video-camera-slash-light" width="64"></iconify-icon><p class="mt-4 text-sm tracking-widest">{{ t('studioZenVideo.previewHint') }}</p></div><div v-if="isGenerating" class="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-20"><div class="relative"><div class="w-16 h-16 border-4 border-[#F0EDE5] border-t-[#8C7355] rounded-full animate-spin"></div><iconify-icon class="absolute inset-0 flex items-center justify-center text-[#8C7355]" icon="ri:lotus-fill" width="24"></iconify-icon></div><p class="mt-6 text-sm font-medium text-[#8C7355] tracking-widest">{{ t('studioZenVideo.generating') }}</p></div><div v-if="generated" class="w-full h-full relative group"><video ref="previewVideo" class="w-full h-full object-cover" :src="selectedStylePack.video" :poster="videoFrame" playsinline preload="metadata" @play="isVideoPlaying = true" @pause="isVideoPlaying = false" @ended="isVideoPlaying = false"></video><div class="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-all pointer-events-none"><button class="pointer-events-auto w-16 h-16 bg-white/30 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-white/50 transition-all transform hover:scale-110" @click="togglePreviewPlayback"><iconify-icon :icon="isVideoPlaying ? 'ph:pause-fill' : 'ph:play-fill'" width="32"></iconify-icon></button></div><div class="absolute top-4 left-4 rounded-full bg-black/45 px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-white">{{ selectedStylePack.label }}</div><div class="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 to-transparent flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"><div class="flex items-center space-x-3 text-white"><iconify-icon :icon="isVideoPlaying ? 'ph:pause-light' : 'ph:play-light'" width="20"></iconify-icon><div class="flex-1 h-1 bg-white/30 rounded-full relative"><div class="absolute inset-y-0 left-0 w-1/3 bg-[#8C7355] rounded-full"></div></div><span class="text-[10px] font-mono">{{ isVideoPlaying ? '播放中' : '点击播放' }}</span></div></div></div></div></div><div v-if="generated" class="px-8 pb-8 flex items-center justify-center space-x-4 animate-fade-in"><button class="px-8 py-3 border border-[#E5E1D8] bg-white rounded-xl text-sm text-[#8C7355] font-medium hover:bg-gray-50 flex items-center space-x-2 transition-all" @click="startGeneration"><iconify-icon icon="ph:arrow-counter-clockwise-bold"></iconify-icon><span>{{ t('studioZenVideo.regenerate') }}</span></button><button class="px-8 py-3 border border-[#E5E1D8] bg-white rounded-xl text-sm text-[#8C7355] font-medium hover:bg-gray-50 flex items-center space-x-2 transition-all" @click="scrollToHistory"><iconify-icon icon="ph:clock-counter-clockwise-bold"></iconify-icon><span>{{ t('studioZenVideo.viewHistory') }}</span></button><button class="px-12 py-3 bg-[#2D2D2D] text-white rounded-xl text-sm font-bold tracking-widest hover:bg-black transition-all flex items-center space-x-2" @click="startReview"><iconify-icon icon="ph:paper-plane-tilt-bold"></iconify-icon><span>{{ t('studioZenVideo.publishAction') }}</span></button><button class="w-10 h-10 border border-[#E5E1D8] bg-white rounded-xl flex items-center justify-center text-gray-500 hover:text-[#8C7355] transition-all"><iconify-icon icon="ph:download-simple-light" width="20"></iconify-icon></button></div><div ref="historySection" class="min-h-48 border-t border-[#E5E1D8] bg-white p-6 overflow-y-auto no-scrollbar"><div class="flex items-center justify-between mb-4"><div class="flex items-center space-x-2 text-[#8C7355]"><iconify-icon icon="ph:clock-counter-clockwise-light" width="18"></iconify-icon><h3 class="text-xs font-bold uppercase tracking-widest">{{ t('studioZenVideo.historyTitle') }}</h3></div><span class="text-[10px] text-gray-600">{{ historyCountLabel }}</span></div><div class="flex space-x-4 overflow-x-auto no-scrollbar pb-2"><button v-for="item in history" :key="item.id" class="w-36 shrink-0 text-left" @click="restoreHistory(item)"><img :src="item.image" alt="history" class="w-36 h-20 object-cover rounded-xl" /><p class="mt-2 text-[10px] truncate">{{ item.title }}</p></button></div></div></div>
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
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import StudioPublishDialog from '@/components/business/StudioPublishDialog.vue'
import StudioReviewDialog from '@/components/business/StudioReviewDialog.vue'
import { getZenVideoStylePack, pickRandomZenVideoStyle, resolveZenVideoStyle, saveZenVideoStyle, type ZenVideoStyleKey } from '@/constants/zenVideoAssets'
import { getStudioApiDetails, isStudioApiSucceeded, publishStudioContent, submitStudioContentReview } from '@/services/studioPublishApi'

type HistoryItem = { id: number; title: string; image: string; styleKey: ZenVideoStyleKey }

const { t } = useI18n()
const initialStylePack = resolveZenVideoStyle()

const description = ref('')
const uploadPreview = ref('')
const uploadName = ref('')
const uploadKind = ref<'image' | 'video'>('image')
const selectedRatio = ref('1-1')
const generated = ref(false)
const isGenerating = ref(false)
const reviewVisible = ref(false)
const reviewStatus = ref<'checking' | 'passed' | 'failed'>('checking')
const apiReviewDetails = ref<string[]>([])
const reviewRequestedAt = ref('')
const reviewReferenceId = ref('')
const publishVisible = ref(false)
const selectedCover = ref(0)
const publishHint = ref('')
const uploadInput = ref<HTMLInputElement | null>(null)
const historySection = ref<HTMLElement | null>(null)
const previewVideo = ref<HTMLVideoElement | null>(null)
const selectedTitleIndex = ref(0)
const customTitle = ref('')
const selectedPublishTimeIndex = ref(0)
const syncToSelectedPlatforms = ref(true)
const customCoverPreview = ref('')
const selectedStyleKey = ref<ZenVideoStyleKey>(initialStylePack.key)
const videoFrame = ref(initialStylePack.covers[0])
const isVideoPlaying = ref(false)
const history = ref<HistoryItem[]>([])
const titleKeys = ['title1', 'title2', 'title3'] as const
const publishTimeKeys = ['time1', 'time2', 'time3', 'time4'] as const
const publishTagKeys = ['tag1', 'tag2', 'tag3', 'tag4', 'tag5', 'tag6', 'tag7', 'tag8', 'tag9', 'tag10'] as const
const publishTagSelections = ref(Array.from({ length: publishTagKeys.length }, () => true))
const recommendedTitles = computed(() => titleKeys.map((key) => t(`studioZenVideo.publish.recommendedTitles.${key}`)))
const publishTimeOptions = computed(() => publishTimeKeys.map((key) => t(`studioZenVideo.publish.times.${key}`)))
const ratios = [
  { value: '1-1', label: '1:1', boxClass: 'w-4 h-4' },
  { value: '9-16', label: '9:16', boxClass: 'w-3 h-5' },
  { value: '16-9', label: '16:9', boxClass: 'w-5 h-3' }
]
const channels = ref([
  { name: 'YouTube', icon: 'ri:youtube-fill', color: 'bg-[#FF0000]', selected: true },
  { name: 'Facebook', icon: 'ri:facebook-fill', color: 'bg-[#1877F2]', selected: true },
  { name: 'TikTok', icon: 'ri:tiktok-fill', color: 'bg-black', selected: true },
  { name: 'Line', icon: 'ri:line-fill', color: 'bg-[#06C755]', selected: false },
  { name: 'Instagram', icon: 'ri:instagram-fill', color: 'bg-gradient-to-tr from-[#FFDC80] via-[#E1306C] to-[#405DE6]', selected: false }
])
const publishTags = computed(() => publishTagKeys.map((key, index) => ({ label: t(`studioZenVideo.publish.tags.${key}`), selected: publishTagSelections.value[index] })))
const selectedStylePack = computed(() => getZenVideoStylePack(selectedStyleKey.value))
const coverOptions = computed(() => customCoverPreview.value ? [...selectedStylePack.value.covers, customCoverPreview.value] : selectedStylePack.value.covers)
const ratioClass = computed(() => selectedRatio.value === '9-16' ? 'aspect-[9/16] h-full max-h-[500px] w-auto' : selectedRatio.value === '16-9' ? 'aspect-video w-full max-w-[600px]' : 'aspect-square w-full max-w-[450px]')
const reviewConclusion = computed(() => reviewStatus.value === 'passed' ? t('studioZenVideo.review.passed') : t('studioZenVideo.review.failed'))
const reviewDetails = computed(() => apiReviewDetails.value.length ? apiReviewDetails.value : reviewStatus.value === 'failed' ? [t('studioZenVideo.review.failedDetails.detail1'), t('studioZenVideo.review.failedDetails.detail2'), t('studioZenVideo.review.failedDetails.detail3')] : [t('studioZenVideo.review.passedDetails.detail1'), t('studioZenVideo.review.passedDetails.detail2'), t('studioZenVideo.review.passedDetails.detail3')])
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
const displayPublishHint = computed(() => publishHint.value || t('studioZenVideo.publish.defaultHint'))
const historyCountLabel = computed(() => history.value.length ? t('studioZenVideo.historyCount', { count: history.value.length }) : t('studioZenVideo.emptyHistory'))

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

function setUpload(file?: File) {
  if (!file) return
  uploadName.value = file.name
  uploadKind.value = file.type.startsWith('video') ? 'video' : 'image'
  uploadPreview.value = URL.createObjectURL(file)
}
function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement
  setUpload(input.files?.[0])
  input.value = ''
}
function handleDrop(event: DragEvent) {
  setUpload(event.dataTransfer?.files?.[0])
}
function removeUpload() {
  uploadPreview.value = ''
  uploadName.value = ''
  uploadInput.value && (uploadInput.value.value = '')
}
async function scrollToHistory() {
  await nextTick()
  historySection.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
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
function randomCover(covers: string[]) {
  return covers[Math.floor(Math.random() * covers.length)]
}
function resetPreviewPlayback() {
  const video = previewVideo.value
  if (!video) return
  video.pause()
  video.currentTime = 0
  video.load()
  isVideoPlaying.value = false
}
function togglePreviewPlayback() {
  const video = previewVideo.value
  if (!video) return
  if (video.paused) {
    void video.play()
    return
  }
  video.pause()
}
function restoreHistory(item: HistoryItem) {
  selectedStyleKey.value = item.styleKey
  saveZenVideoStyle(item.styleKey)
  videoFrame.value = item.image
  selectedCover.value = 0
  generated.value = true
  nextTick(resetPreviewPlayback)
}
function startGeneration() {
  const pack = pickRandomZenVideoStyle()
  const frame = randomCover(pack.covers)
  selectedStyleKey.value = pack.key
  saveZenVideoStyle(pack.key)
  selectedCover.value = 0
  isGenerating.value = true
  generated.value = false
  window.setTimeout(() => {
    videoFrame.value = frame
    isGenerating.value = false
    generated.value = true
    history.value.unshift({ id: Date.now(), title: `${pack.label} · ${selectedRatio.value}`, image: frame, styleKey: pack.key })
    nextTick(resetPreviewPlayback)
  }, 1000)
}
async function startReview() {
  reviewVisible.value = true
  reviewStatus.value = 'checking'
  apiReviewDetails.value = []
  reviewRequestedAt.value = formatReviewTimestamp(new Date())
  reviewReferenceId.value = createReviewReferenceId()
  const response = await submitStudioContentReview({ module: 'ZenVideoView', contentType: '禅意视频生成', title: '禅意视频', description: description.value, assetUrl: selectedStylePack.value.video, tags: selectedPublishTags.value, payload: { style: selectedStyleKey.value, ratio: selectedRatio.value, uploadName: uploadName.value, previewFrame: videoFrame.value } })
  reviewStatus.value = isStudioApiSucceeded(response) ? 'passed' : 'failed'
  apiReviewDetails.value = getStudioApiDetails(response, [t('studioZenVideo.review.apiSuccess')], [t('studioZenVideo.review.apiFailure')])
  reviewReferenceId.value = response.data.reviewId ? `REV-${response.data.reviewId.slice(0, 8).toUpperCase()}` : reviewReferenceId.value
}
function continuePublish() {
  reviewVisible.value = false
  publishVisible.value = true
}
function handleReviewRegenerate() {
  reviewVisible.value = false
  startGeneration()
}
async function publish() {
  publishHint.value = t('studioZenVideo.publish.requesting')
  const selectedPlatforms = syncToSelectedPlatforms.value ? channels.value.filter((channel) => channel.selected).map((channel) => channel.name) : []
  const response = await publishStudioContent({ module: 'ZenVideoView', contentType: '禅意视频生成', title: selectedPublishTitle.value, description: description.value, assetUrl: selectedStylePack.value.video, coverUrl: coverOptions.value[selectedCover.value], tags: selectedPublishTags.value, selectedPlatforms, payload: { style: selectedStyleKey.value, ratio: selectedRatio.value, publishTime: publishTimeOptions.value[selectedPublishTimeIndex.value], previewFrame: videoFrame.value } })
  const buildId = response.data.buildId
  if (isStudioApiSucceeded(response)) {
    history.value.unshift({ id: Date.now(), title: t('studioZenVideo.publishedHistoryTitle'), image: videoFrame.value, styleKey: selectedStyleKey.value })
    publishHint.value = t('studioZenVideo.publish.success', { platforms: selectedPlatforms.join(', '), buildId: buildId || '-' })
    publishVisible.value = false
  } else {
    publishHint.value = t('studioZenVideo.publish.failure', { message: response.data.message || t('studioZenVideo.publish.retryLater') })
  }
}
</script>