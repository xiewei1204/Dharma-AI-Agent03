<template>
  <div class="flex h-full overflow-hidden bg-[#F9F8F4]">
    <div class="w-[400px] border-r border-[#E5E1D8] bg-white overflow-y-auto no-scrollbar p-8 shrink-0">
      <div class="flex items-center space-x-2 mb-8">
        <RouterLink class="text-gray-600 hover:text-[#8C7355] transition-colors" to="/studio"><iconify-icon icon="ph:arrow-left-light" width="24"></iconify-icon></RouterLink>
        <h2 class="text-xl font-light tracking-widest">{{ t('studioDharmaCard.pageTitle') }}</h2>
      </div>
      <div class="space-y-8">
        <div class="space-y-4">
          <label class="text-sm font-medium text-gray-700">{{ t('studioDharmaCard.contentLabel') }}</label>
          <div class="zen-card p-4 rounded-2xl">
            <textarea v-model="text" class="w-full h-32 bg-transparent border-none focus:ring-0 text-sm placeholder-gray-300 resize-none no-scrollbar mb-4 outline-none" :placeholder="inputPlaceholder"></textarea>
            <div v-if="uploadPreview" class="mb-4 relative group rounded-xl border border-dashed border-[#E5E1D8] overflow-hidden">
              <img :src="uploadPreview" alt="Upload Preview" class="w-full aspect-video object-cover rounded-xl border border-gray-100" />
              <button class="absolute top-2 right-2 w-6 h-6 bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" @click="uploadPreview = ''"><iconify-icon icon="ph:x" width="14"></iconify-icon></button>
              <p class="absolute left-3 bottom-3 text-[10px] text-white bg-black/40 px-2 py-1 rounded-full">{{ t('studioDharmaCard.uploadedHint') }}</p>
            </div>
            <label v-else class="rounded-xl p-6 text-center cursor-pointer border border-dashed border-[#E5E1D8] hover:border-[#8C7355] hover:bg-[#FDFCF9] transition-all block" @dragover.prevent @drop.prevent="handleDrop">
              <iconify-icon class="text-gray-300" icon="ph:image-light" width="24"></iconify-icon>
              <p class="text-[10px] text-gray-600 mt-2">{{ t('studioDharmaCard.uploadHint') }}</p>
              <input class="hidden" type="file" accept="image/*" @change="handleFileSelect" />
            </label>
          </div>
        </div>
        <div class="space-y-4">
          <label class="text-sm font-medium text-gray-700">{{ t('studioDharmaCard.styleLabel') }}</label>
          <div class="grid grid-cols-2 gap-3">
            <button v-for="style in styles" :key="style.value" class="px-4 py-3 rounded-xl text-xs flex items-center justify-center space-x-2 border transition-all" :class="selectedStyle === style.value ? 'border-[#8C7355] bg-[#FDFCF9] text-[#8C7355]' : 'border-[#E5E1D8] hover:border-[#D4C6A9]'" @click="selectedStyle = style.value">
              <iconify-icon :icon="style.icon"></iconify-icon><span>{{ style.label }}</span>
            </button>
          </div>
        </div>
        <div class="space-y-4">
          <label class="text-sm font-medium text-gray-700">{{ t('studioDharmaCard.aspectRatioLabel') }}</label>
          <div class="flex space-x-3">
            <button v-for="ratio in ratios" :key="ratio.value" class="flex-1 aspect-square rounded-xl flex flex-col items-center justify-center p-2 border transition-all" :class="selectedRatio === ratio.value ? 'border-[#8C7355] bg-[#F0EDE5] text-[#8C7355]' : 'border-[#E5E1D8] text-gray-700 hover:border-[#D4C6A9]'" @click="selectedRatio = ratio.value">
              <div :class="ratio.boxClass" class="border-2 border-current rounded-sm mb-1 opacity-60"></div><span class="text-[10px]">{{ ratio.label }}</span>
            </button>
          </div>
        </div>
        <button class="w-full py-4 bg-[#8C7355] text-white rounded-2xl font-medium tracking-[0.2em] shadow-lg shadow-[#8C7355]/20 hover:bg-[#745F45] transition-all flex items-center justify-center space-x-2" @click="generate">
          <iconify-icon icon="ph:sparkle-light" width="20"></iconify-icon><span>{{ generated ? t('studioDharmaCard.regenerate') : t('studioDharmaCard.generate') }}</span>
        </button>
        <div class="space-y-4 pt-4 border-t border-gray-100">
          <div class="flex justify-between items-center"><label class="text-sm font-medium text-gray-700">{{ t('studioDharmaCard.historyTitle') }}</label><button class="text-[10px] text-gray-600 hover:text-[#8C7355]" @click="history = []">{{ t('common.clear') }}</button></div>
          <div v-if="history.length" class="space-y-3">
            <button v-for="item in history" :key="item.id" class="w-full flex items-center space-x-3 p-2 rounded-xl hover:bg-[#F9F8F4] text-left" @click="restoreHistory(item)"><img :src="item.image" alt="history" class="w-12 h-12 object-cover rounded-lg" /><div class="min-w-0"><p class="text-xs truncate">{{ item.title }}</p><p class="text-[10px] text-gray-600">{{ item.time }}</p></div></button>
          </div>
          <div v-else class="text-center py-8 opacity-20"><iconify-icon icon="ph:clock-counter-clockwise-light" width="32"></iconify-icon><p class="text-[10px] mt-2">{{ t('studioDharmaCard.emptyHistory') }}</p></div>
        </div>
      </div>
    </div>
    <div class="flex-1 bg-[#F9F8F4] p-12 flex flex-col overflow-hidden">
      <div class="flex-1 flex items-center justify-center relative overflow-hidden">
        <div class="absolute inset-0 flex items-center justify-center opacity-50 pointer-events-none"><div class="w-[120%] h-[120%] bg-gradient-to-tr from-[#E5E1D8] via-transparent to-transparent rounded-full blur-3xl"></div></div>
        <div class="zen-card relative shadow-2xl transition-all duration-500 flex items-center justify-center bg-white" :style="previewStyle">
          <div v-if="isGenerating" class="absolute inset-0 bg-white/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center"><iconify-icon class="text-[#8C7355] animate-spin" icon="ph:spinner-gap-light" width="48"></iconify-icon><p class="mt-4 text-sm text-[#8C7355] tracking-widest">{{ t('studioDharmaCard.generating') }}</p></div>
          <div v-if="!generated" class="text-center space-y-4"><div class="w-20 h-20 mx-auto border border-dashed border-gray-200 rounded-full flex items-center justify-center text-gray-200"><iconify-icon icon="ph:paint-brush-broad-light" width="32"></iconify-icon></div><p class="text-xs text-gray-300 tracking-widest">{{ t('studioDharmaCard.previewHint') }}</p></div>
          <div v-else class="w-full h-full relative overflow-hidden flex flex-col items-center justify-center">
            <img alt="Dharma Card Preview" class="absolute inset-0 w-full h-full object-cover" :src="currentImage" />
            <div v-if="displayCardText" class="absolute inset-0 flex items-center justify-center p-12 text-center text-white bg-black/35 backdrop-blur-[1px] border-[20px] border-white/10 m-6">
              <div class="w-full h-full border border-white/30 p-8 flex items-center justify-center">
                <p class="text-base md:text-lg font-light leading-relaxed tracking-widest max-w-[82%] whitespace-pre-line">{{ displayCardText }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-if="generated" class="pt-8 flex items-center justify-center space-x-4"><button class="px-8 py-3 border border-[#E5E1D8] bg-white rounded-xl text-sm text-[#8C7355] font-medium hover:bg-gray-50 flex items-center space-x-2 transition-all" @click="generate"><iconify-icon icon="ph:arrow-counter-clockwise-bold"></iconify-icon><span>{{ t('studioDharmaCard.regenerate') }}</span></button><button class="px-12 py-3 bg-[#2D2D2D] text-white rounded-xl text-sm font-bold tracking-widest hover:bg-black transition-all flex items-center space-x-2" @click="startReview"><iconify-icon icon="ph:paper-plane-tilt-bold"></iconify-icon><span>{{ t('studioDharmaCard.publishAction') }}</span></button></div>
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
      :selected-publish-time-index="selectedPublishTime"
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
      @update:selected-publish-time-index="(value) => { selectedPublishTime = value }"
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
import { getDharmaCardAsset, type DharmaCardRatioKey, type DharmaCardStyleKey } from '@/constants/dharmaCardAssets'
import { getStudioApiDetails, isStudioApiSucceeded, publishStudioContent, submitStudioContentReview } from '@/services/studioPublishApi'

type HistoryItem = { id: number; title: string; time: string; image: string }

const { t, te } = useI18n()

const defaultStyle: DharmaCardStyleKey = 'han'
const defaultRatio: DharmaCardRatioKey = '1:1'

const text = ref('')
const uploadPreview = ref('')
const selectedStyle = ref<DharmaCardStyleKey>(defaultStyle)
const selectedRatio = ref<DharmaCardRatioKey>(defaultRatio)
const generated = ref(false)
const isGenerating = ref(false)
const currentImage = ref(getDharmaCardAsset(defaultStyle, defaultRatio))
const history = ref<HistoryItem[]>([])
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
const selectedPublishTime = ref(0)
const syncToSelectedPlatforms = ref(true)
const customCoverPreview = ref('')

const styles = computed<Array<{ value: DharmaCardStyleKey; label: string; icon: string }>>(() => [
  { value: 'han', label: t('studioDharmaCard.styles.han'), icon: 'ri:building-2-line' },
  { value: 'nan', label: t('studioDharmaCard.styles.nan'), icon: 'ri:ancient-pavilion-line' },
  { value: 'zang', label: t('studioDharmaCard.styles.zang'), icon: 'ri:landscape-line' },
  { value: 'other', label: t('studioDharmaCard.styles.other'), icon: 'ri:sparkles-line' }
])
const ratios: Array<{ value: DharmaCardRatioKey; label: string; boxClass: string }> = [
  { value: '1:1', label: '1:1', boxClass: 'w-6 h-6' },
  { value: '9:16', label: '9:16', boxClass: 'w-4 h-7' },
  { value: '16:9', label: '16:9', boxClass: 'w-8 h-4' }
]
const channels = ref([
  { name: 'YouTube', icon: 'ri:youtube-fill', color: 'bg-[#FF0000]', selected: true },
  { name: 'Facebook', icon: 'ri:facebook-fill', color: 'bg-[#1877F2]', selected: true },
  { name: 'TikTok', icon: 'ri:tiktok-fill', color: 'bg-black', selected: true },
  { name: 'Line', icon: 'ri:line-fill', color: 'bg-[#06C755]', selected: false },
  { name: 'Instagram', icon: 'ri:instagram-fill', color: 'bg-gradient-to-tr from-[#FFDC80] via-[#E1306C] to-[#405DE6]', selected: false }
])
const tagKeys = ['tag1', 'tag2', 'tag3', 'tag4', 'tag5', 'tag6', 'tag7', 'tag8', 'tag9', 'tag10'] as const
const titleKeys = ['title1', 'title2', 'title3'] as const
const publishTimeKeys = ['time1', 'time2', 'time3', 'time4'] as const
const publishTags = computed(() => tagKeys.map((key, index) => ({ label: t(`studioDharmaCard.publish.tags.${key}`), selected: publishTagSelections.value[index] ?? true })))
const coverOptions = computed(() => [currentImage.value, uploadPreview.value || currentImage.value, 'https://modao.cc/agent-py/media/generated_images/2026-04-30/03ab720e3cea497f90d6a4c35235667d.jpg#desc=Dharma%20Card%20Preview', customCoverPreview.value || currentImage.value])
const recommendedTitles = computed(() => titleKeys.map((key) => t(`studioDharmaCard.publish.recommendedTitles.${key}`)))
const publishTimeOptions = computed(() => publishTimeKeys.map((key) => t(`studioDharmaCard.publish.times.${key}`)))
const publishTagSelections = ref(Array.from({ length: tagKeys.length }, () => true))
const inputPlaceholder = computed(() => `${t('studioDharmaCard.inputPlaceholder')}
${t('studioDharmaCard.inputHint')}`)
const displayPublishHint = computed(() => publishHint.value || t('studioDharmaCard.publish.publishHintDefault'))

const previewStyle = computed(() => {
  const ratio = selectedRatio.value === '9:16' ? '9/16' : selectedRatio.value === '16:9' ? '16/9' : '1/1'
  const width = selectedRatio.value === '9:16' ? '330px' : selectedRatio.value === '16:9' ? '650px' : '500px'
  return { aspectRatio: ratio, width, maxHeight: '80vh' }
})
const cardTitle = computed(() => text.value.trim().split('\n')[0] || t('studioDharmaCard.defaults.cardTitle'))
const displayCardText = computed(() => text.value.trim())
const reviewIcon = computed(() => reviewStatus.value === 'checking' ? 'ph:shield-check-light' : reviewStatus.value === 'passed' ? 'ph:check-circle-fill' : 'ph:x-circle-fill')
const reviewMessage = computed(() => reviewStatus.value === 'checking' ? t('studioDharmaCard.review.checking') : reviewStatus.value === 'passed' ? t('studioDharmaCard.review.passedWithFeedback') : t('studioDharmaCard.review.failedWithFeedback'))
const reviewConclusion = computed(() => reviewStatus.value === 'passed' ? t('studioDharmaCard.review.passed') : t('studioDharmaCard.review.failed'))
const reviewDetails = computed(() => apiReviewDetails.value.length ? apiReviewDetails.value : reviewStatus.value === 'failed' ? [t('studioDharmaCard.review.failedDetails.detail1'), t('studioDharmaCard.review.failedDetails.detail2'), t('studioDharmaCard.review.failedDetails.detail3')] : [t('studioDharmaCard.review.passedDetails.detail1'), t('studioDharmaCard.review.passedDetails.detail2'), t('studioDharmaCard.review.passedDetails.detail3')])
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

function setUpload(file?: File) {
  if (!file) return
  uploadPreview.value = URL.createObjectURL(file)
}
function handleFileSelect(event: Event) {
  setUpload((event.target as HTMLInputElement).files?.[0])
}
function handleDrop(event: DragEvent) {
  setUpload(event.dataTransfer?.files?.[0])
}
function resolveSelectedCardImage() {
  return getDharmaCardAsset(selectedStyle.value, selectedRatio.value)
}
function generate() {
  isGenerating.value = true
  generated.value = false
  window.setTimeout(() => {
    currentImage.value = resolveSelectedCardImage()
    generated.value = true
    isGenerating.value = false
    history.value.unshift({ id: Date.now(), title: `${styles.value.find((item) => item.value === selectedStyle.value)?.label} · ${selectedRatio.value}`, time: t('studioDharmaCard.justGenerated'), image: currentImage.value })
  }, 800)
}
function restoreHistory(item: HistoryItem) {
  currentImage.value = item.image
  generated.value = true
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
async function startReview() {
  reviewVisible.value = true
  reviewStatus.value = 'checking'
  apiReviewDetails.value = []
  reviewRequestedAt.value = formatReviewTimestamp(new Date())
  reviewReferenceId.value = createReviewReferenceId()
  const response = await submitStudioContentReview({ module: 'DharmaCardView', contentType: '佛语金句卡片', title: cardTitle.value, description: text.value, assetUrl: currentImage.value, tags: selectedPublishTags.value, payload: { style: selectedStyle.value, ratio: selectedRatio.value } })
  reviewStatus.value = isStudioApiSucceeded(response) ? 'passed' : 'failed'
  apiReviewDetails.value = getStudioApiDetails(response, [t('studioDharmaCard.review.apiSuccess')], [t('studioDharmaCard.review.apiFailure')])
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
  publishHint.value = t('studioDharmaCard.publish.requesting')
  const selectedPlatforms = syncToSelectedPlatforms.value ? channels.value.filter((channel) => channel.selected).map((channel) => channel.name) : []
  const response = await publishStudioContent({ module: 'DharmaCardView', contentType: '佛语金句卡片', title: selectedPublishTitle.value, description: text.value, assetUrl: currentImage.value, coverUrl: coverOptions.value[selectedCover.value], tags: selectedPublishTags.value, selectedPlatforms, payload: { style: selectedStyle.value, ratio: selectedRatio.value, publishTime: publishTimeOptions.value[selectedPublishTime.value] } })
  const buildId = response.data.buildId
  if (isStudioApiSucceeded(response)) {
    history.value.unshift({ id: Date.now(), title: t('studioDharmaCard.publishedHistoryTitle'), time: t('studioDharmaCard.justPublished'), image: currentImage.value })
    publishHint.value = t('studioDharmaCard.publish.success', { platforms: selectedPlatforms.join(', '), buildId: buildId || '-' })
    publishVisible.value = false
  } else {
    publishHint.value = t('studioDharmaCard.publish.failure', { message: response.data.message || t('studioDharmaCard.publish.retryLater') })
  }
}
</script>