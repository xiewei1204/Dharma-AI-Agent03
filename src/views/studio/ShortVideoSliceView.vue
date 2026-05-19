<template>
  <div class="flex flex-col xl:flex-row h-full overflow-hidden bg-[#F9F8F4]">
    <div class="w-full xl:w-[400px] xl:h-full max-h-[48vh] xl:max-h-none border-b xl:border-b-0 xl:border-r border-[#E5E1D8] bg-white overflow-y-auto no-scrollbar p-6 xl:p-8 shrink-0">
      <div class="flex items-center space-x-2 mb-6 xl:mb-8">
        <RouterLink class="text-gray-600 hover:text-[#8C7355]" to="/studio">
          <iconify-icon icon="ph:arrow-left-light"></iconify-icon>
        </RouterLink>
        <h2 class="text-xl font-light">{{ t('studioShortVideoSlice.pageTitle') }}</h2>
      </div>

      <div class="space-y-6 xl:space-y-8">
        <div class="space-y-3">
          <label class="text-sm font-medium text-gray-600 block">{{ t('studioShortVideoSlice.uploadLabel') }}</label>
          <label
            class="zen-card p-8 rounded-2xl border-dashed border-2 border-[#E5E1D8] flex flex-col items-center justify-center cursor-pointer hover:bg-[#F9F8F4]/50 transition-all"
            @dragover.prevent
            @drop.prevent="handleDrop"
          >
            <input ref="videoInput" accept="video/*" class="hidden" type="file" @change="handleFileSelect" />

            <div v-if="!videoFileName" class="flex flex-col items-center">
              <iconify-icon class="text-gray-300 mb-3" icon="ph:video-camera-light" width="40"></iconify-icon>
              <p class="text-sm text-gray-700">{{ t('studioShortVideoSlice.uploadHint') }}</p>
              <p class="text-[10px] text-gray-600 mt-2">{{ t('studioShortVideoSlice.uploadFormatHint') }}</p>
            </div>

            <div v-else class="w-full space-y-3">
              <div class="aspect-video bg-black rounded-lg overflow-hidden relative">
                <div class="absolute inset-0 flex items-center justify-center bg-black/40">
                  <iconify-icon class="text-white" icon="ph:play-circle-light" width="48"></iconify-icon>
                </div>
                <img alt="Uploaded Video Thumbnail" class="w-full h-full object-cover opacity-60" src="https://modao.cc/agent-py/media/generated_images/2026-04-30/07e0af77901d44ea87d93bbbefc9e62d.jpg#desc=Uploaded%20Video%20Thumbnail" />
              </div>
              <div class="flex justify-between items-start">
                <div class="flex-1 min-w-0">
                  <p class="text-xs font-medium truncate">{{ videoFileName }}</p>
                  <p class="text-[10px] text-gray-600">10:45 | 128MB | 1080P</p>
                </div>
                <button class="text-red-400 hover:text-red-600" @click.prevent.stop="removeVideo">
                  <iconify-icon icon="ph:trash-light" width="18"></iconify-icon>
                </button>
              </div>
            </div>
          </label>
        </div>

        <div class="space-y-4">
          <h3 class="text-sm font-medium text-gray-600">{{ t('studioShortVideoSlice.platformLabel') }}</h3>
          <div class="grid grid-cols-2 gap-3">
            <button
              v-for="platform in platforms"
              :key="platform.name"
              class="flex items-center justify-center space-x-2 p-3 border rounded-xl cursor-pointer hover:border-[#8C7355] transition-all"
              :class="platform.selected ? 'bg-[#2D2D2D] text-white border-[#2D2D2D]' : 'border-gray-200 bg-white text-[#2D2D2D]'"
              @click="platform.selected = !platform.selected"
            >
              <iconify-icon :icon="platform.icon"></iconify-icon>
              <span class="text-xs">{{ platform.name }}</span>
            </button>
          </div>
        </div>

        <div class="space-y-4">
          <h3 class="text-sm font-medium text-gray-600">{{ t('studioShortVideoSlice.durationLabel') }}</h3>
          <div class="grid grid-cols-4 gap-2">
            <button
              v-for="item in durations"
              :key="item"
              class="py-2 text-xs border rounded-lg hover:border-[#8C7355]"
              :class="selectedDuration === item ? 'bg-[#2D2D2D] text-white border-[#2D2D2D]' : 'border-gray-200'"
              @click="selectedDuration = item"
            >
              {{ item }}s
            </button>
          </div>
          <div class="flex items-center space-x-3 mt-2">
            <span class="text-xs text-gray-600">{{ t('studioShortVideoSlice.customLabel') }}</span>
            <input
              v-model="customDuration"
              class="w-full bg-[#F9F8F4] border-none text-xs p-2 rounded-lg focus:ring-1 focus:ring-[#8C7355] outline-none"
              :placeholder="t('studioShortVideoSlice.secondsPlaceholder')"
              type="number"
              @focus="selectedDuration = 0"
            />
          </div>
        </div>

        <button
          class="w-full py-4 rounded-2xl transition-all flex items-center justify-center space-x-2 shadow-lg shadow-black/10"
          :class="videoFileName ? 'bg-[#2D2D2D] text-white hover:bg-black' : 'bg-gray-200 text-gray-600 cursor-not-allowed shadow-none'"
          @click="generateClips"
        >
          <iconify-icon icon="ph:magic-wand-light" width="20"></iconify-icon>
          <span>{{ t('studioShortVideoSlice.generateAction') }}</span>
        </button>
        <p v-if="clipWarning" class="text-[10px] text-red-500 text-center">{{ clipWarning }}</p>
      </div>
    </div>

    <div class="flex-1 min-w-0 bg-[#F5F5F5] overflow-y-auto no-scrollbar p-5 xl:p-8">
      <div v-if="state === 'empty'" class="min-h-[360px] xl:h-full flex flex-col items-center justify-center text-gray-600">
        <iconify-icon icon="ph:video-camera-slash-light" width="64"></iconify-icon>
        <p class="mt-4 text-sm">{{ t('studioShortVideoSlice.emptyHint') }}</p>
      </div>

      <div v-else-if="state === 'loading'" class="min-h-[420px] xl:h-full flex flex-col items-center justify-center max-w-md mx-auto">
        <div class="relative w-24 h-24 mb-8">
          <div class="absolute inset-0 border-4 border-[#F0EDE5] rounded-full"></div>
          <div class="absolute inset-0 border-4 border-t-[#8C7355] rounded-full animate-spin"></div>
          <div class="absolute inset-0 flex items-center justify-center">
            <iconify-icon class="text-[#8C7355]" icon="ri:robot-line" width="32"></iconify-icon>
          </div>
        </div>
        <p class="text-[#8C7355] font-medium tracking-widest mb-6">{{ t('studioShortVideoSlice.loadingTitle') }}</p>
        <div class="w-full space-y-4">
          <div v-for="step in steps" :key="step" class="flex items-center space-x-3 text-xs">
            <iconify-icon class="text-[#8C7355]" icon="ph:check-circle-fill" width="16"></iconify-icon>
            <span class="text-gray-700">{{ step }}</span>
          </div>
        </div>
        <p class="text-[10px] text-gray-600 mt-8 italic">{{ t('studioShortVideoSlice.loadingTimeHint') }}</p>
      </div>

      <div v-else>
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
          <h3 class="text-sm font-medium text-[#8C7355] flex items-center">
            <iconify-icon class="mr-2" icon="ph:sparkle-light"></iconify-icon>
            {{ t('studioShortVideoSlice.resultTitle') }}
          </h3>
          <button class="text-xs text-gray-700 hover:text-[#8C7355] flex items-center space-x-1 self-start sm:self-auto" @click="generateClips">
            <iconify-icon icon="ph:arrows-clockwise-light"></iconify-icon>
            <span>{{ t('studioShortVideoSlice.regenerate') }}</span>
          </button>
        </div>

        <div class="grid grid-cols-1 2xl:grid-cols-2 gap-8">
          <article
            v-for="(clip, index) in clips"
            :key="clip.id"
            class="slice-card bg-white w-full max-w-[488px] mx-auto overflow-hidden rounded-[2rem] border border-[#B89A74]/70"
            :style="{ animationDelay: `${index * 0.08}s` }"
          >
            <div class="relative overflow-hidden bg-[#A6A6A6]" :class="clip.frameClass ?? 'aspect-[16/9]'">
              <video
                :ref="(element) => setClipVideoRef(clip.id, element)"
                class="w-full h-full"
                :class="clip.mediaClass ?? 'object-cover'"
                :src="clip.video"
                :poster="clip.image"
                controls
                playsinline
                preload="metadata"
                @play="handleClipPlay(clip.id)"
                @pause="handleClipPause(clip.id)"
                @ended="handleClipPause(clip.id)"
              ></video>
              <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
                <button
                  v-if="playingClipId !== clip.id"
                  class="pointer-events-auto w-16 h-16 rounded-full bg-white/90 text-[#5B5B5B] flex items-center justify-center shadow-lg shadow-black/10"
                  @click="toggleClipPlayback(clip.id)"
                >
                  <iconify-icon icon="ph:play-fill" width="28"></iconify-icon>
                </button>
              </div>
              <span class="absolute bottom-4 right-4 bg-black/65 text-white text-xs px-3 py-1 rounded-lg leading-none">{{ clip.duration }}</span>
            </div>

            <div class="px-6 py-7 space-y-5 bg-white">
              <div>
                <p class="text-[1.08rem] leading-tight text-[#5C4C3C] font-medium">{{ clip.title }}</p>
                <p class="text-[0.82rem] text-[#B2ABA2] mt-3">{{ t('studioShortVideoSlice.suitablePlatformsLabel') }}: {{ clip.platforms }}</p>
              </div>

              <div class="h-px bg-[#F4EEE3]"></div>

              <div class="space-y-4">
                <div class="flex items-center justify-between gap-4">
                  <span class="text-[0.92rem] text-[#A49D95]">{{ t('studioShortVideoSlice.highlightScoreLabel') }}</span>
                  <div class="flex items-center gap-4 shrink-0">
                    <div class="w-28 h-1.5 bg-[#E7E0D6] rounded-full overflow-hidden">
                      <div class="h-full bg-[#9A7A52] rounded-full" :style="{ width: `${clip.highlight * 10}%` }"></div>
                    </div>
                    <span class="text-[0.95rem] text-[#6C5A48] w-8 text-right">{{ formatScore(clip.highlight) }}</span>
                  </div>
                </div>

                <div class="flex items-center justify-between gap-4">
                  <span class="text-[0.92rem] text-[#A49D95]">{{ t('studioShortVideoSlice.platformFitLabel') }}</span>
                  <div class="flex items-center gap-4 shrink-0">
                    <div class="w-28 h-1.5 bg-[#E7E0D6] rounded-full overflow-hidden">
                      <div class="h-full bg-[#9A7A52] rounded-full" :style="{ width: `${clip.fit * 10}%` }"></div>
                    </div>
                    <span class="text-[0.95rem] text-[#6C5A48] w-8 text-right">{{ formatScore(clip.fit) }}</span>
                  </div>
                </div>
              </div>

              <div class="pt-3 flex items-end justify-between gap-4">
                <div class="space-y-2">
                  <p class="text-[0.78rem] text-[#B7B1AA] leading-none">{{ t('studioShortVideoSlice.aiScoreLabel') }}</p>
                  <p class="text-[2.2rem] leading-none font-semibold text-[#9A7A52]">{{ formatScore(clip.score) }}</p>
                </div>

                <button class="px-8 py-3 bg-[#2D2D2D] text-white text-sm rounded-full hover:bg-black transition-all shadow-lg shadow-black/10" @click="startReview(clip)">
                  {{ t('studioShortVideoSlice.publishAction') }}
                </button>
              </div>
            </div>
          </article>
        </div>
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
      :channels="platforms"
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
      @toggle-channel="(name) => { const platform = platforms.find((item) => item.name === name); if (platform) platform.selected = !platform.selected }"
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
import { getShortVideoSliceAssetPack, type ShortVideoSliceAssetKey } from '@/constants/shortVideoSliceAssets'
import { getStudioApiDetails, isStudioApiSucceeded, publishStudioContent, submitStudioContentReview } from '@/services/studioPublishApi'

const { t } = useI18n()

type Clip = {
  id: number
  assetKey: ShortVideoSliceAssetKey
  title: string
  range: string
  duration: string
  platforms: string
  highlight: number
  fit: number
  score: number
  summary: string
  image: string
  covers: string[]
  video: string
  frameClass?: string
  mediaClass?: string
}

const videoFileName = ref('')
const videoInput = ref<HTMLInputElement | null>(null)
const clipWarning = ref('')
const selectedDuration = ref(15)
const customDuration = ref('')
const state = ref<'empty' | 'loading' | 'result'>('empty')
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
const clipVideoRefs = new Map<number, HTMLVideoElement>()
const playingClipId = ref<number | null>(null)
const durations = [10, 15, 30, 60]
const steps = computed(() => [t('studioShortVideoSlice.loadingSteps.step1'), t('studioShortVideoSlice.loadingSteps.step2'), t('studioShortVideoSlice.loadingSteps.step3')])
const titleKeys = ['title1', 'title2', 'title3'] as const
const publishTimeKeys = ['time1', 'time2', 'time3', 'time4'] as const
const publishTagKeys = ['tag1', 'tag2', 'tag3', 'tag4', 'tag5', 'tag6', 'tag7', 'tag8', 'tag9', 'tag10'] as const
const recommendedTitles = computed(() => titleKeys.map((key) => t(`studioShortVideoSlice.publish.recommendedTitles.${key}`)))
const publishTimeOptions = computed(() => publishTimeKeys.map((key) => t(`studioShortVideoSlice.publish.times.${key}`)))
const platforms = ref([
  { name: 'TikTok', icon: 'ri:tiktok-fill', color: 'bg-black', selected: true },
  { name: 'YouTube', icon: 'ri:youtube-fill', color: 'bg-[#FF0000]', selected: true },
  { name: 'Facebook', icon: 'ri:facebook-fill', color: 'bg-[#1877F2]', selected: false },
  { name: 'Instagram', icon: 'ri:instagram-fill', color: 'bg-gradient-to-tr from-[#FFDC80] via-[#E1306C] to-[#405DE6]', selected: false },
  { name: 'Line', icon: 'ri:line-fill', color: 'bg-[#06C755]', selected: false }
])
const clip1Assets = getShortVideoSliceAssetPack('clip1')
const clip2Assets = getShortVideoSliceAssetPack('clip2')
const clip3Assets = getShortVideoSliceAssetPack('clip3')
const clip4Assets = getShortVideoSliceAssetPack('clip4')
const clips: Clip[] = [
  { id: 1, assetKey: 'clip1', title: '片段 1: 云上法相开场', range: '00:18 - 00:33', duration: '00:15', platforms: 'TikTok, YouTube', highlight: 9.9, fit: 9.7, score: 9.8, summary: '巨像法相在云海与晚霞中出现，适合作为高冲击力开场片段。', image: clip1Assets.covers[0], covers: clip1Assets.covers, video: clip1Assets.video },
  { id: 2, assetKey: 'clip2', title: '片段 2: 梵城佛国远景', range: '02:05 - 02:20', duration: '00:15', platforms: 'Instagram, TikTok', highlight: 9.6, fit: 9.4, score: 9.5, summary: '宏大建筑与佛像纵深感强，适合做世界观展示与转场过渡。', image: clip2Assets.covers[0], covers: clip2Assets.covers, video: clip2Assets.video, frameClass: 'aspect-[9/16] max-w-[300px] mx-auto', mediaClass: 'object-contain bg-black' },
  { id: 3, assetKey: 'clip3', title: '片段 3: 晨修寺院静境', range: '08:41 - 09:11', duration: '00:30', platforms: 'YouTube, Facebook', highlight: 9, fit: 9.4, score: 9.2, summary: '僧人晨修与寺院环境镜头完整，适合中长时段治愈型内容发布。', image: clip3Assets.covers[0], covers: clip3Assets.covers, video: clip3Assets.video },
  { id: 4, assetKey: 'clip4', title: '片段 4: 古寺朝礼氛围', range: '04:12 - 04:27', duration: '00:15', platforms: 'Instagram, Facebook', highlight: 8.8, fit: 9.2, score: 9, summary: '古寺门前与朝礼人物关系清晰，适合做封面和氛围型短片补充。', image: clip4Assets.covers[0], covers: clip4Assets.covers, video: clip4Assets.video, frameClass: 'aspect-[9/16] max-w-[300px] mx-auto', mediaClass: 'object-contain bg-black' }
]
const selectedClip = ref<Clip | null>(null)
const finalDuration = computed(() => customDuration.value || selectedDuration.value)
const selectedPlatformNames = computed(() => platforms.value.filter((item) => item.selected).map((item) => item.name).join(' / ') || t('studioShortVideoSlice.noPlatformSelected'))
const publishTagSelections = ref(Array.from({ length: publishTagKeys.length }, () => true))
const publishTags = computed(() => publishTagKeys.map((key, index) => ({ label: t(`studioShortVideoSlice.publish.tags.${key}`), selected: publishTagSelections.value[index] })))
const coverOptions = computed(() => {
  const baseCovers = selectedClip.value?.covers || clips[0].covers
  return customCoverPreview.value ? [...baseCovers, customCoverPreview.value] : baseCovers
})
const reviewConclusion = computed(() => reviewStatus.value === 'passed' ? t('studioShortVideoSlice.review.passed') : t('studioShortVideoSlice.review.failed'))
const reviewDetails = computed(() => apiReviewDetails.value.length ? apiReviewDetails.value : reviewStatus.value === 'failed' ? [t('studioShortVideoSlice.review.failedDetails.detail1'), t('studioShortVideoSlice.review.failedDetails.detail2'), t('studioShortVideoSlice.review.failedDetails.detail3')] : [t('studioShortVideoSlice.review.passedDetails.detail1'), t('studioShortVideoSlice.review.passedDetails.detail2'), t('studioShortVideoSlice.review.passedDetails.detail3')])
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
const displayPublishHint = computed(() => publishHint.value || t('studioShortVideoSlice.publish.defaultHint'))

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

function formatScore(score: number) {
  return Number.isInteger(score) ? `${score}` : score.toFixed(1)
}

function setClipVideoRef(id: number, element: unknown) {
  if (element instanceof HTMLVideoElement) {
    clipVideoRefs.set(id, element)
    return
  }

  clipVideoRefs.delete(id)
}

function pauseOtherClips(activeId: number) {
  clipVideoRefs.forEach((video, id) => {
    if (id === activeId) return
    video.pause()
    video.currentTime = 0
  })
}

function toggleClipPlayback(id: number) {
  const video = clipVideoRefs.get(id)
  if (!video) return

  if (video.paused) {
    pauseOtherClips(id)
    void video.play()
    return
  }

  video.pause()
}

function handleClipPlay(id: number) {
  playingClipId.value = id
  pauseOtherClips(id)
}

function handleClipPause(id: number) {
  if (playingClipId.value === id) {
    playingClipId.value = null
  }
}

function setVideo(file?: File) {
  if (!file) return
  videoFileName.value = file.name
  clipWarning.value = ''
}
function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement
  setVideo(input.files?.[0])
  input.value = ''
}
function handleDrop(event: DragEvent) {
  setVideo(event.dataTransfer?.files?.[0])
}
function removeVideo() {
  videoFileName.value = ''
  clipWarning.value = ''
  state.value = 'empty'
  selectedClip.value = null
  selectedCover.value = 0
  customCoverPreview.value = ''
  playingClipId.value = null
  clipVideoRefs.forEach((video) => {
    video.pause()
    video.currentTime = 0
  })
  videoInput.value && (videoInput.value.value = '')
}
function generateClips() {
  if (!videoFileName.value) {
    clipWarning.value = t('studioShortVideoSlice.warningUploadFirst')
    state.value = 'empty'
    return
  }
  clipWarning.value = ''
  state.value = 'loading'
  playingClipId.value = null
  clipVideoRefs.forEach((video) => {
    video.pause()
    video.currentTime = 0
  })
  window.setTimeout(() => {
    selectedClip.value = clips[0]
    selectedCover.value = 0
    customCoverPreview.value = ''
    state.value = 'result'
  }, 1100)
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
async function startReview(clip = clips[0]) {
  selectedClip.value = clip
  selectedCover.value = 0
  customCoverPreview.value = ''
  reviewVisible.value = true
  reviewStatus.value = 'checking'
  apiReviewDetails.value = []
  reviewRequestedAt.value = formatReviewTimestamp(new Date())
  reviewReferenceId.value = createReviewReferenceId()
  const response = await submitStudioContentReview({ module: 'ShortVideoSliceView', contentType: '短视频智能切片', title: clip.title, description: clip.summary, assetUrl: clip.video, tags: selectedPublishTags.value, payload: { range: clip.range, duration: finalDuration.value, fit: clip.fit, score: clip.score, previewFrame: clip.image, assetKey: clip.assetKey } })
  reviewStatus.value = isStudioApiSucceeded(response) ? 'passed' : 'failed'
  apiReviewDetails.value = getStudioApiDetails(response, [t('studioShortVideoSlice.review.apiSuccess')], [t('studioShortVideoSlice.review.apiFailure')])
  reviewReferenceId.value = response.data.reviewId ? `REV-${response.data.reviewId.slice(0, 8).toUpperCase()}` : reviewReferenceId.value
}
function continuePublish() {
  reviewVisible.value = false
  publishVisible.value = true
}
function handleReviewRegenerate() {
  reviewVisible.value = false
  generateClips()
}
async function publish() {
  publishHint.value = t('studioShortVideoSlice.publish.requesting')
  const selectedPlatforms = syncToSelectedPlatforms.value ? platforms.value.filter((platform) => platform.selected).map((platform) => platform.name) : []
  const clip = selectedClip.value || clips[0]
  const response = await publishStudioContent({ module: 'ShortVideoSliceView', contentType: '短视频智能切片', title: selectedPublishTitle.value, description: clip.summary, assetUrl: clip.video, coverUrl: coverOptions.value[selectedCover.value], tags: selectedPublishTags.value, selectedPlatforms, payload: { range: clip.range, duration: finalDuration.value, selectedPlatformNames: selectedPlatformNames.value, publishTime: publishTimeOptions.value[selectedPublishTimeIndex.value], previewFrame: clip.image, assetKey: clip.assetKey } })
  const buildId = response.data.buildId
  if (isStudioApiSucceeded(response)) {
    publishHint.value = t('studioShortVideoSlice.publish.success', { platforms: selectedPlatforms.join(', '), buildId: buildId || '-' })
    publishVisible.value = false
  } else {
    publishHint.value = t('studioShortVideoSlice.publish.failure', { message: response.data.message || t('studioShortVideoSlice.publish.retryLater') })
  }
}
</script>

<style scoped>
.slice-card {
  box-shadow: 0 16px 40px rgba(125, 100, 71, 0.08);
  animation: sliceFadeIn 0.45s ease-out both;
}

.slice-card:hover {
  box-shadow: 0 22px 48px rgba(125, 100, 71, 0.12);
  transform: translateY(-2px);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

@keyframes sliceFadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>