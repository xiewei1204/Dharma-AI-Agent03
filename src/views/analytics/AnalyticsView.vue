<template>
  <div class="p-8 max-w-7xl mx-auto">
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
      <div>
        <h1 class="text-3xl font-bold tracking-tight text-[#2D2D2D]">{{ t('analytics.pageTitle') }}</h1>
      </div>
      <button class="flex items-center space-x-2 bg-[#8C7355] text-white px-5 py-2.5 rounded-xl text-sm hover:bg-[#766046] transition-all shadow-lg shadow-[#8C7355]/20" @click="exportData">
        <iconify-icon icon="ph:download-simple-light" width="20"></iconify-icon>
        <span>{{ t('analytics.exportReport') }}</span>
      </button>
    </div>

    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
      <div class="bg-[#EDEBE5] p-1 rounded-lg flex flex-wrap gap-1 w-fit">
        <button v-for="range in ranges" :key="range.key" class="px-4 py-1.5 text-sm transition-all rounded-md" :class="selectedRange === range.key ? 'bg-white shadow-sm font-medium text-[#8C7355]' : 'text-gray-700 hover:text-[#8C7355]'" @click="selectRange(range.key)">{{ t(range.labelKey) }}</button>
      </div>
      <div v-if="selectedRange === 'custom'" class="flex items-center space-x-3 bg-white border border-[#E5E1D8] px-4 py-1.5 rounded-lg text-sm text-gray-700">
        <input v-model="customRange.start" class="bg-transparent focus:outline-none" type="date" />
        <span class="text-gray-300">{{ t('analytics.rangeTo') }}</span>
        <input v-model="customRange.end" class="bg-transparent focus:outline-none" type="date" />
      </div>
      <div class="text-[10px] text-gray-600 lg:ml-auto">{{ t('analytics.currentPeriod') }}{{ rangeSummary }}</div>
    </div>

    <section class="mb-10">
      <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-4">
        <h2 class="text-sm font-medium tracking-widest flex items-center text-gray-700 uppercase">
          <iconify-icon class="mr-2 text-amber-500" icon="ph:sparkle-light"></iconify-icon>
          {{ t('analytics.aiTitle') }}
        </h2>
        <div class="flex flex-wrap items-center gap-3">
          <div class="flex bg-[#EDEBE5] p-1 rounded-lg overflow-x-auto no-scrollbar">
            <button v-for="channel in channels" :key="channel.key" class="px-3 py-1 text-[10px] rounded-md transition-all whitespace-nowrap" :class="selectedChannel === channel.key ? 'bg-white shadow-sm font-medium text-[#8C7355]' : 'text-gray-700 hover:text-[#8C7355]'" @click="switchChannel(channel.key)">{{ t(channel.labelKey) }}</button>
          </div>
          <button class="text-[10px] text-[#8C7355] flex items-center hover:bg-[#F0EDE5] px-2 py-1 rounded transition-all" @click="refreshSuggestions">
            <iconify-icon class="mr-1" :class="refreshing ? 'animate-spin' : ''" icon="ph:arrows-clockwise"></iconify-icon>
            {{ refreshing ? t('analytics.refreshing') : t('analytics.refreshSuggestion') }}
          </button>
        </div>
      </div>
      <div v-if="loadingRest" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div v-for="i in 3" :key="i" class="zen-card p-5 rounded-2xl border-l-4 animate-pulse bg-gray-50 h-32"></div>
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6 transition-opacity" :class="refreshing ? 'opacity-50' : 'opacity-100'">
        <div v-for="tip in displaySuggestions" :key="tip.title" class="zen-card p-5 rounded-2xl border-l-4" :class="tip.border">
          <div class="flex items-start justify-between mb-3">
            <span class="text-xs font-bold" :class="tip.text">{{ tip.title }}</span>
            <iconify-icon :class="tip.iconText" icon="ph:sparkle-fill" width="18"></iconify-icon>
          </div>
          <div class="mb-3">
            <p class="text-[10px] text-gray-600 mb-1">{{ t('analytics.currentPerformance') }}</p>
            <p class="text-xs font-medium">{{ tip.analysis }}</p>
          </div>
          <div class="mb-3">
            <p class="text-[10px] text-gray-600 mb-1">{{ t('analytics.aiSuggestion') }}</p>
            <p class="text-sm text-gray-700 leading-relaxed">{{ tip.suggestion }}</p>
          </div>
          <div class="pt-3 border-t border-gray-100 flex justify-between items-center">
            <span class="text-[10px] text-gray-600">{{ t('analytics.expectedLift') }}</span>
            <span class="text-xs font-bold text-[#8C7355]">{{ tip.expectation }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="mb-10">
      <h2 class="text-sm font-medium tracking-widest mb-4 flex items-center text-gray-700 uppercase">
        <iconify-icon class="mr-2" icon="ph:globe-hemisphere-west-light"></iconify-icon>
        {{ t('analytics.summaryTitle') }}
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
        <template v-if="loadingMain">
          <div v-for="i in 6" :key="i" class="zen-card p-6 rounded-2xl animate-pulse bg-gray-50 h-32"></div>
        </template>
        <template v-else>
          <button v-for="card in summaryCards" :key="card.label" class="zen-card p-6 rounded-2xl text-left" :class="selectedMetricKey === getSummaryCardKey(card.label) ? 'border-[#8C7355] bg-gradient-to-br from-white to-[#F9F8F4]' : ''" @click="selectedMetricKey = getSummaryCardKey(card.label)">
            <div class="flex items-center justify-between mb-4">
              <iconify-icon :class="card.accent" :icon="card.icon" width="24"></iconify-icon>
              <span class="text-[10px] px-2 py-0.5 rounded-full" :class="deltaClass(card.delta)">{{ translateDelta(card.delta) }}</span>
            </div>
            <p class="text-2xl font-bold mb-1">{{ card.value }}</p>
            <p class="text-[10px] text-gray-600">{{ translateSummaryCardLabel(card.label) }}</p>
            <div class="mt-4 pt-4 border-t border-gray-50 grid grid-cols-2 gap-2 text-[10px]">
              <div><span class="text-gray-600">{{ translateSummaryMetaLabel(card.metaA.label) }}:</span> {{ card.metaA.value }}</div>
              <div><span class="text-gray-600">{{ translateSummaryMetaLabel(card.metaB.label) }}:</span> {{ card.metaB.value }}</div>
            </div>
          </button>
        </template>
      </div>
    </section>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
      <div class="zen-card p-8 rounded-3xl lg:col-span-2">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-sm font-medium">{{ t('analytics.publishSectionTitle') }}</h3>
          <div class="flex bg-[#EDEBE5] p-1 rounded-lg">
            <button class="px-3 py-1 text-[10px] rounded-md transition-all" :class="publishView === 'composition' ? 'bg-white shadow-sm font-medium text-[#8C7355]' : 'text-gray-700 hover:text-[#8C7355]'" @click="publishView = 'composition'">{{ t('analytics.compositionRatio') }}</button>
            <button class="px-3 py-1 text-[10px] rounded-md transition-all" :class="publishView === 'trend' ? 'bg-white shadow-sm font-medium text-[#8C7355]' : 'text-gray-700 hover:text-[#8C7355]'" @click="publishView = 'trend'">{{ t('analytics.publishTrend') }}</button>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-5 gap-8">
          <div class="md:col-span-2 flex flex-col items-center">
            <div ref="publishPieRef" class="chart-box h-[220px] w-full max-w-[240px]" :aria-label="t('analytics.aria.publishCompositionChart')"></div>
            <div class="mt-4 text-center">
              <p class="text-2xl font-bold text-[#8C7355]">{{ publishTotal }}</p>
              <p class="text-[10px] text-gray-600">{{ t('analytics.totalPublished') }} ({{ rangeLabel }})</p>
            </div>
          </div>
          <div class="md:col-span-3">
            <div v-if="publishView === 'composition'" class="space-y-4">
              <h4 class="text-[10px] text-gray-600 uppercase tracking-widest mb-2">{{ t('analytics.workTypeBreakdown') }}</h4>
              <div class="space-y-3">
                <div v-for="item in composition" :key="item.name" class="flex items-center justify-between">
                  <div class="flex items-center"><span class="w-2 h-2 rounded-full mr-2" :class="item.dot"></span><span class="text-xs">{{ translateCompositionName(item.name) }}</span></div>
                  <span class="text-xs font-medium">{{ item.value }} {{ t('analytics.itemUnit') }} ({{ item.percent }})</span>
                </div>
              </div>
              <div class="mt-6 p-3 bg-[#F9F8F4] rounded-xl border border-[#E5E1D8]">
                <p class="text-[10px] text-[#8C7355] leading-relaxed"><iconify-icon class="align-middle mr-1" icon="ph:info-light"></iconify-icon>{{ publishNote }}</p>
              </div>
            </div>
            <div v-else class="h-[250px] pt-2">
              <div v-if="loadingMain" class="chart-box h-full w-full flex items-center justify-center bg-gray-50 animate-pulse rounded-xl">{{ t('analytics.loading') }}</div>
              <div v-else-if="!publishTrend.length" class="chart-box h-full w-full flex items-center justify-center text-gray-600">{{ t('analytics.noData') }}</div>
              <div v-else ref="publishTrendRef" class="chart-box h-full w-full" :aria-label="t('analytics.aria.publishTrendChart')"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="zen-card p-8 rounded-3xl">
        <h3 class="text-sm font-medium mb-6 flex items-center"><iconify-icon class="mr-2 text-[#8C7355]" icon="ph:map-pin-light"></iconify-icon>{{ t('analytics.regionDistribution') }}</h3>
        <div class="flex flex-col items-center">
          <div ref="regionChartRef" class="chart-box h-[230px] w-full mb-4" :aria-label="t('analytics.aria.regionDistributionChart')"></div>
          <div class="grid grid-cols-1 gap-3 w-full">
            <button v-for="region in regions" :key="region.name" class="flex items-center justify-between text-xs rounded-lg px-3 py-2 transition-all hover:bg-[#F9F8F4]" :class="selectedRegion === region.name ? 'bg-[#F9F8F4] text-[#8C7355] font-bold' : 'text-gray-600'" @click="selectedRegion = region.name">
              <span class="flex items-center"><span class="w-2 h-2 rounded-full mr-2" :style="{ backgroundColor: region.color }"></span>{{ translateRegionName(region.name) }}</span>
              <span>{{ region.value }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
      <div class="zen-card p-8 rounded-3xl lg:col-span-2">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-sm font-medium">{{ t('analytics.fansGrowthTrend') }}</h3>
          <div class="flex space-x-4 text-[10px] text-gray-600"><span class="flex items-center"><span class="w-2 h-2 rounded-full bg-[#8C7355] mr-1.5"></span>{{ t('analytics.newFollowers') }}</span><span class="flex items-center"><span class="w-2 h-2 rounded-full bg-[#D4C6A9] mr-1.5"></span>{{ t('analytics.netGrowth') }}</span></div>
        </div>
        <div class="h-[320px]">
          <div ref="growthChartRef" class="chart-box h-full w-full" :aria-label="t('analytics.aria.growthTrendChart')"></div>
        </div>
      </div>
      <div class="zen-card p-8 rounded-3xl">
        <h3 class="text-sm font-medium mb-6 flex items-center"><iconify-icon class="mr-2 text-[#8C7355]" icon="ph:clock-afternoon-light"></iconify-icon>{{ t('analytics.active24Hours') }}</h3>
        <div class="h-[320px]">
          <div ref="activeHourChartRef" class="chart-box h-full w-full" :aria-label="t('analytics.aria.activeHourChart')"></div>
        </div>
        <p class="text-[10px] text-gray-600 mt-4">{{ t('analytics.currentSelectedHour', { hour: formatHour(selectedHour) }) }}{{ t('analytics.bestPublishWindow', { hour: formatHour(bestHour) }) }}</p>
      </div>
    </div>

    <section class="zen-card rounded-3xl overflow-hidden mb-12">
      <div class="p-8 border-b border-[#E5E1D8] flex justify-between items-center">
        <h3 class="text-lg font-light tracking-wider">{{ t('analytics.topWorksTitle') }}</h3>
        <RouterLink class="text-xs text-[#8C7355] hover:underline" to="/creations">{{ t('analytics.viewAllCreations') }}</RouterLink>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left min-w-[900px]">
          <thead><tr class="text-[10px] uppercase tracking-widest text-gray-600 bg-[#FBFBF9]"><th class="px-8 py-4 font-normal">{{ t('analytics.table.workInfo') }}</th><th class="px-6 py-4 font-normal">{{ t('analytics.table.type') }}</th><th class="px-6 py-4 font-normal">{{ t('analytics.table.traffic') }}</th><th class="px-6 py-4 font-normal">{{ t('analytics.table.interaction') }}</th><th class="px-6 py-4 font-normal">{{ t('analytics.table.primaryChannel') }}</th><th class="px-8 py-4 font-normal text-right">{{ t('analytics.table.actions') }}</th></tr></thead>
          <tbody class="divide-y divide-gray-50">
            <tr v-for="work in topWorks" :key="work.id" class="table-row">
              <td class="px-8 py-4"><div class="flex items-center space-x-4"><div class="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0"><img :alt="work.title" class="w-full h-full object-cover" :src="work.cover" /></div><div><p class="text-sm font-medium">{{ work.title }}</p><p class="text-[10px] text-gray-600">{{ t('analytics.publishedAtShort') }} {{ work.date }}</p></div></div></td>
              <td class="px-6 py-4"><span class="text-[10px] px-2 py-1 rounded" :class="work.badge">{{ translateWorkType(work.type) }}</span></td>
              <td class="px-6 py-4 font-medium text-sm">{{ work.views }}</td>
              <td class="px-6 py-4"><div class="flex space-x-3 text-[10px]"><span class="flex items-center"><iconify-icon class="mr-1 text-red-400" icon="ph:heart-fill"></iconify-icon>{{ work.likes }}</span><span class="flex items-center"><iconify-icon class="mr-1 text-blue-400" icon="ph:chat-circle-fill"></iconify-icon>{{ work.comments }}</span></div></td>
              <td class="px-6 py-4"><div class="flex -space-x-2"><iconify-icon v-for="icon in work.channels" :key="icon" class="border border-white rounded-full" :icon="icon" width="18"></iconify-icon></div></td>
              <td class="px-8 py-4 text-right"><button class="text-[#8C7355] text-xs font-medium hover:text-[#766046]" @click="openWork(work)">{{ t('analytics.detail') }}</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <footer class="mt-8 mb-12 text-center">
      <iconify-icon class="text-gray-200 mb-4" icon="ri:shrine-line" width="48"></iconify-icon>
      <p class="text-[10px] text-gray-300 tracking-[0.5em] uppercase">{{ t('analytics.footer') }}</p>
    </footer>

    <div v-if="selectedWork" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="selectedWork = null"></div>
      <div class="relative zen-card w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl no-scrollbar">
        <div class="p-8 border-b border-gray-100 flex justify-between items-start sticky top-0 bg-white z-10">
          <div class="flex items-center space-x-6"><div class="w-20 h-20 rounded-2xl bg-gray-100 overflow-hidden shadow-inner"><img :alt="selectedWork.title" class="w-full h-full object-cover" :src="selectedWork.cover" /></div><div><h2 class="text-2xl font-bold text-[#2D2D2D] mb-1">{{ selectedWork.title }}</h2><div class="flex items-center space-x-4 text-xs text-gray-600"><span>{{ t('analytics.detailPublishedAt') }} {{ selectedWork.date }} 20:30</span><span class="px-2 py-0.5 bg-green-50 text-green-600 rounded">{{ t('analytics.adoptedSuggestion') }}</span></div></div></div>
          <button class="p-2 hover:bg-gray-100 rounded-full transition-all text-gray-600" @click="selectedWork = null"><iconify-icon icon="ph:x" width="24"></iconify-icon></button>
        </div>
        <div class="p-8">
          <div class="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8"><div v-for="item in displayModalChannels" :key="item.name" class="bg-[#FBFBF9] p-4 rounded-2xl border border-gray-100"><div class="flex items-center space-x-2 mb-3"><iconify-icon :icon="item.icon" width="16"></iconify-icon><span class="text-[10px] font-medium">{{ item.name }}</span></div><div class="space-y-1"><div v-for="row in item.rows" :key="row.metricKey" class="flex justify-between text-[10px]"><span class="text-gray-600">{{ row.label }}</span><span class="font-bold">{{ row.value }}</span></div></div></div></div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-8"><div class="zen-card p-6 rounded-2xl border-gray-100"><h3 class="text-xs font-medium mb-6">{{ t('analytics.channelInteractionTrend') }}</h3><div class="h-[250px]"><div ref="modalTrendRef" class="chart-box h-full w-full" :aria-label="t('analytics.aria.channelInteractionTrendChart')"></div></div></div><div class="zen-card p-6 rounded-2xl border-gray-100"><h3 class="text-xs font-medium mb-6">{{ t('analytics.channelTrafficShare') }}</h3><div class="h-[250px]"><div ref="modalShareRef" class="chart-box h-full w-full" :aria-label="t('analytics.aria.channelTrafficShareChart')"></div></div></div></div>
        </div>
      </div>
    </div>

    <div v-if="toastText" class="fixed right-8 bottom-8 z-[80] bg-[#2D2D2D] text-white px-5 py-3 rounded-xl text-xs shadow-2xl">{{ toastText }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import type { EChartsOption } from 'echarts'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import { GridComponent, LegendComponent, TitleComponent, TooltipComponent } from 'echarts/components'
import { graphic, init, use, type EChartsType } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
// Chart container refs must stay aligned with the template declarations.
const publishPieRef = ref<HTMLDivElement | null>(null)
const publishTrendRef = ref<HTMLDivElement | null>(null)
const regionChartRef = ref<HTMLDivElement | null>(null)
const growthChartRef = ref<HTMLDivElement | null>(null)
const activeHourChartRef = ref<HTMLDivElement | null>(null)
const modalTrendRef = ref<HTMLDivElement | null>(null)
const modalShareRef = ref<HTMLDivElement | null>(null)
import { exportAnalyticsReport, getAnalyticsActiveHours, getAnalyticsGrowth, getAnalyticsPublishStats, getAnalyticsRegions, getAnalyticsSuggestions, getAnalyticsSummary, getAnalyticsTopWorks, mockActiveHours, mockComposition, mockGrowthTrend, mockPublishTrend, mockRegions, mockSuggestions, mockSummaryCards, mockTopWorks, type AnalyticsActiveHour, type AnalyticsChannelKey, type AnalyticsCompositionItem, type AnalyticsGrowthPoint, type AnalyticsRegion, type AnalyticsSuggestion, type AnalyticsSummaryCard, type AnalyticsTopWork, type AnalyticsTrendPoint } from '@/services/analyticsApi'

use([BarChart, LineChart, PieChart, GridComponent, LegendComponent, TitleComponent, TooltipComponent, CanvasRenderer])

const { t, te, locale } = useI18n()
const modalTrend = ref([
  { name: 'YouTube', color: '#FF0000', data: [120, 132, 101, 134, 90, 230, 210] },
  { name: 'TikTok', color: '#000000', data: [220, 182, 191, 234, 290, 330, 310] },
  { name: 'FB', color: '#1877F2', data: [150, 232, 201, 154, 190, 330, 410] }
])
const modalTrendLabels = computed(() => [t('analytics.weekdays.mon'), t('analytics.weekdays.tue'), t('analytics.weekdays.wed'), t('analytics.weekdays.thu'), t('analytics.weekdays.fri'), t('analytics.weekdays.sat'), t('analytics.weekdays.sun')])
const channelShare = ref([
  { name: 'TikTok', value: 52, color: '#000000' },
  { name: 'YouTube', value: 18, color: '#FF0000' },
  { name: 'Instagram', value: 12, color: '#E4405F' },
  { name: 'Facebook', value: 10, color: '#1877F2' },
  { name: 'Line', value: 8, color: '#00C300' }
])

type RangeKey = '7d' | '28d' | '60d' | 'custom'
type TooltipDatum = { marker?: string; seriesName?: string; name?: string; value?: unknown; data?: { value?: unknown; name?: string } }

const ranges: { key: RangeKey; labelKey: string }[] = [{ key: '7d', labelKey: 'analytics.ranges.7d' }, { key: '28d', labelKey: 'analytics.ranges.28d' }, { key: '60d', labelKey: 'analytics.ranges.60d' }, { key: 'custom', labelKey: 'analytics.ranges.custom' }]
const selectedRange = ref<RangeKey>('28d')
const customRange = ref({ start: '2026-04-01', end: '2026-04-30' })
const rangeLabel = computed(() => t(ranges.find((range) => range.key === selectedRange.value)?.labelKey ?? 'analytics.ranges.28d'))
const rangeSummary = computed(() => selectedRange.value === 'custom' ? `${customRange.value.start} ${t('analytics.rangeTo')} ${customRange.value.end}` : rangeLabel.value)
const channels: { key: AnalyticsChannelKey; labelKey: string }[] = [{ key: 'all', labelKey: 'analytics.channels.all' }, { key: 'YouTube', labelKey: 'analytics.channels.youtube' }, { key: 'TikTok', labelKey: 'analytics.channels.tiktok' }, { key: 'FB', labelKey: 'analytics.channels.facebook' }, { key: 'Ins', labelKey: 'analytics.channels.instagram' }, { key: 'Line', labelKey: 'analytics.channels.line' }]
const selectedChannel = ref<AnalyticsChannelKey>('all')
const refreshing = ref(false)
const toastText = ref('')
const selectedMetricKey = ref('totalFollowers')
const publishView = ref<'composition' | 'trend'>('composition')
const selectedRegion = ref(mockRegions[0]?.name ?? '')
const selectedHour = ref(20)
const selectedWork = ref<AnalyticsTopWork | null>(null)
const activeSuggestions = ref<AnalyticsSuggestion[]>(mockSuggestions.all)
const displaySuggestions = computed(() => activeSuggestions.value.map((tip) => {
  const suggestionKey = getSuggestionKey(tip.title)
  if (!suggestionKey) return tip
  return {
    ...tip,
    title: t(`analytics.suggestions.${suggestionKey}.title`),
    analysis: t(`analytics.suggestions.${suggestionKey}.analysis`),
    suggestion: t(`analytics.suggestions.${suggestionKey}.suggestion`),
    expectation: t(`analytics.suggestions.${suggestionKey}.expectation`)
  }
}))
const summaryCards = ref<AnalyticsSummaryCard[]>(mockSummaryCards)
const composition = ref<AnalyticsCompositionItem[]>(mockComposition)
const publishTrend = ref<AnalyticsTrendPoint[]>(mockPublishTrend)
const publishTotal = ref(142)
const publishNote = ref(t('analytics.publishNote'))
const regions = ref<AnalyticsRegion[]>(mockRegions)
const growthTrend = ref<AnalyticsGrowthPoint[]>(mockGrowthTrend)
const activeHours = ref<AnalyticsActiveHour[]>(mockActiveHours)
const bestHour = computed(() => activeHours.value.reduce((best, hour) => hour.value > best.value ? hour : best).hour)
const topWorks = ref<AnalyticsTopWork[]>(mockTopWorks)
const modalChannels = [{ name: 'YouTube', icon: 'logos:youtube-icon', rows: [{ metricKey: 'views', value: '128.4K' }, { metricKey: 'likes', value: '12K' }, { metricKey: 'newFollowers', value: '240' }] }, { name: 'TikTok', icon: 'logos:tiktok-icon', rows: [{ metricKey: 'plays', value: '452.1K' }, { metricKey: 'likes', value: '45K' }, { metricKey: 'newFollowers', value: '3.2K' }] }, { name: 'Facebook', icon: 'logos:facebook', rows: [{ metricKey: 'views', value: '84.5K' }, { metricKey: 'likes', value: '5.1K' }, { metricKey: 'newFollowers', value: '120' }] }, { name: 'Instagram', icon: 'skill-icons:instagram', rows: [{ metricKey: 'views', value: '96.2K' }, { metricKey: 'likes', value: '8.4K' }, { metricKey: 'newFollowers', value: '450' }] }, { name: 'Line', icon: 'logos:line', rows: [{ metricKey: 'clicks', value: '32.1K' }, { metricKey: 'forwards', value: '5.6K' }, { metricKey: 'newFollowers', value: '85' }] }]
const displayModalChannels = computed(() => modalChannels.map((item) => ({
  ...item,
  rows: item.rows.map((row) => ({ ...row, label: translateModalMetricLabel(row.metricKey) }))
})))
const modalChartLoading = ref(false)

let publishPieChart: EChartsType | null = null
let publishTrendChart: EChartsType | null = null
let regionChart: EChartsType | null = null
let growthChart: EChartsType | null = null
let activeHourChart: EChartsType | null = null
let modalTrendChart: EChartsType | null = null
let modalShareChart: EChartsType | null = null
let chartResizeObserver: ResizeObserver | null = null

function translateOrFallback(key: string, fallback: string, params?: Record<string, string | number>) {
  return te(key) ? t(key, params ?? {}) : fallback
}

function getSuggestionKey(title: string) {
  const keyMap: Record<string, string> = {
    '最佳发布时间': 'bestPublishTime',
    '内容类型推荐': 'contentTypeRecommendation',
    '互动转化策略': 'engagementConversionStrategy',
    '长视频优化': 'longVideoOptimization',
    'SEO 关键词': 'seoKeywords',
    '社区互动': 'communityInteraction',
    '热门音频': 'trendingAudio',
    '快节奏剪辑': 'fastPacedEditing',
    '合拍挑战': 'duetChallenge',
    '社群运营': 'communityOps',
    '文字力量': 'writtenImpact',
    '活动预约': 'eventBooking',
    '视觉美学': 'visualAesthetics',
    'Reels 爆发': 'reelsBoost',
    '快拍互动': 'storyInteraction',
    '精准推送': 'precisionPush',
    '图文卡片': 'imageTextCards',
    '签到活动': 'checkInCampaign'
  }
  return keyMap[title] ?? ''
}

function getSummaryCardKey(label: string) {
  switch (label) {
    case '总粉丝数': return 'totalFollowers'
    case 'YouTube 浏览量': return 'youtubeViews'
    case 'TikTok 浏览量': return 'tiktokViews'
    case 'Facebook 浏览量': return 'facebookViews'
    case 'Instagram 浏览量': return 'instagramViews'
    case 'Line 点击量': return 'lineClicks'
    default: return label
  }
}

function translateSummaryCardLabel(label: string) {
  const keyMap: Record<string, string> = {
    '总粉丝数': 'analytics.metrics.totalFollowers',
    'YouTube 浏览量': 'analytics.metrics.youtubeViews',
    'TikTok 浏览量': 'analytics.metrics.tiktokViews',
    'Facebook 浏览量': 'analytics.metrics.facebookViews',
    'Instagram 浏览量': 'analytics.metrics.instagramViews',
    'Line 点击量': 'analytics.metrics.lineClicks'
  }
  return keyMap[label] ? t(keyMap[label]) : label
}

function translateSummaryMetaLabel(label: string) {
  const keyMap: Record<string, string> = {
    '新增粉': 'analytics.metrics.newFollowersMetric',
    '活跃率': 'analytics.metrics.activeRate',
    '点赞': 'analytics.metrics.likes',
    '评论': 'analytics.metrics.comments',
    '分享': 'analytics.metrics.shares',
    '互动': 'analytics.metrics.interactions',
    '收藏': 'analytics.metrics.favorites',
    '转发': 'analytics.metrics.forwards',
    '群聊转发': 'analytics.metrics.groupForwards',
    '社群数': 'analytics.metrics.communities'
  }
  return keyMap[label] ? t(keyMap[label]) : label
}

function translateCompositionName(name: string) {
  const keyMap: Record<string, string> = {
    '禅意视频': 'analytics.workTypes.zenVideo',
    '佛系海报': 'analytics.workTypes.poster',
    '法句卡片': 'analytics.workTypes.dharmaCard',
    '其它': 'analytics.workTypes.other'
  }
  return keyMap[name] ? t(keyMap[name]) : name
}

function translateRegionName(name: string) {
  const keyMap: Record<string, string> = {
    '中国': 'analytics.regions.china',
    '马来西亚': 'analytics.regions.malaysia',
    '新加坡': 'analytics.regions.singapore',
    '美国': 'analytics.regions.unitedStates',
    '台湾': 'analytics.regions.taiwan'
  }
  return keyMap[name] ? t(keyMap[name]) : name
}

function translateWorkType(type: string) {
  return translateCompositionName(type)
}

function translateModalMetricLabel(metricKey: string) {
  const keyMap: Record<string, string> = {
    views: 'analytics.modalMetrics.views',
    likes: 'analytics.modalMetrics.likes',
    newFollowers: 'analytics.modalMetrics.newFollowers',
    plays: 'analytics.modalMetrics.plays',
    clicks: 'analytics.modalMetrics.clicks',
    forwards: 'analytics.modalMetrics.forwards'
  }
  return keyMap[metricKey] ? t(keyMap[metricKey]) : metricKey
}

function translatePublishNote(note: string) {
  const keyMap: Record<string, string> = {
    '本月长视频产出增加 15%，带动全渠道播放量增长 22%。': 'analytics.publishNote'
  }
  return keyMap[note] ? t(keyMap[note]) : note
}

function translateDelta(delta: string) {
  return delta === '持平' ? t('analytics.metrics.flat') : delta
}

function resolveRegionSelection(label: string) {
  return regions.value.find((region) => translateRegionName(region.name) === label)?.name ?? label
}

function formatHour(hour: number) {
  return `${String(hour).padStart(2, '0')}:00`
}

function selectRange(range: RangeKey) {
  selectedRange.value = range
  toast(range === 'custom' ? t('analytics.toasts.selectCustomRange') : t('analytics.toasts.switchedRange', { range: translateOrFallback(ranges.find((item) => item.key === range)?.labelKey ?? 'analytics.ranges.28d', rangeLabel.value) }))
}
function switchChannel(channel: AnalyticsChannelKey) { selectedChannel.value = channel }
async function refreshSuggestions() {
  refreshing.value = true
  const response = await getAnalyticsSuggestions(analyticsFilters())
  if (response.success) activeSuggestions.value = response.data.items
  refreshing.value = false
  toast(t('analytics.toasts.refreshedSuggestions'))
}
function deltaClass(delta: string) { if (delta.startsWith('-')) return 'text-red-500 bg-red-50'; if (delta === '持平') return 'text-gray-600 bg-gray-100'; return 'text-green-500 bg-green-50' }
function openWork(work: AnalyticsTopWork) { selectedWork.value = work }
async function exportData() {
  const response = await exportAnalyticsReport(analyticsFilters())
  toast(response.success ? t('analytics.toasts.reportExported', { fileName: response.data.fileName }) : t('analytics.toasts.reportExportFailed'))
}
function toast(message: string) { toastText.value = message; window.setTimeout(() => { toastText.value = '' }, 1800) }

function analyticsFilters() {
  return { memory: '2048', range: selectedRange.value, channel: selectedChannel.value, customRange: customRange.value }
}


// 加载状态
const loadingMain = ref(true)
const loadingRest = ref(true)

// 首屏主数据加载（卡片、主图表）
async function loadMainAnalyticsData() {
  loadingMain.value = true
  const filters = analyticsFilters()
  const [summaryResponse, publishResponse] = await Promise.all([
    getAnalyticsSummary(filters),
    getAnalyticsPublishStats(filters)
  ])
  if (summaryResponse.success) summaryCards.value = summaryResponse.data.cards
  if (publishResponse.success) {
    composition.value = publishResponse.data.composition
    publishTrend.value = publishResponse.data.trend
    publishTotal.value = publishResponse.data.total
    publishNote.value = translatePublishNote(publishResponse.data.note)
  }
  loadingMain.value = false
}

// 其余数据异步加载
async function loadRestAnalyticsData() {
  loadingRest.value = true
  const filters = analyticsFilters()
  const [suggestionResponse, regionResponse, growthResponse, activeHourResponse, topWorkResponse] = await Promise.all([
    getAnalyticsSuggestions(filters),
    getAnalyticsRegions(filters),
    getAnalyticsGrowth(filters),
    getAnalyticsActiveHours(filters),
    getAnalyticsTopWorks(filters)
  ])
  if (suggestionResponse.success) activeSuggestions.value = suggestionResponse.data.items
  if (regionResponse.success) regions.value = regionResponse.data.regions
  if (growthResponse.success) growthTrend.value = growthResponse.data.points
  if (activeHourResponse.success) activeHours.value = activeHourResponse.data.hours
  if (topWorkResponse.success) topWorks.value = topWorkResponse.data.items
  loadingRest.value = false
}

// 总加载入口
async function loadAnalyticsData() {
  await loadMainAnalyticsData()
  await nextTick()
  observeChartContainers()
  withStableChartLayout(updateMainCharts)
  // 其余数据异步加载，不阻塞首屏
  loadRestAnalyticsData()
}

function baseTooltip() {
  return {
    backgroundColor: 'rgba(45, 45, 45, 0.92)',
    borderWidth: 0,
    borderRadius: 12,
    padding: [10, 12],
    textStyle: { color: '#fff', fontSize: 11, fontFamily: 'Noto Serif SC, Microsoft YaHei, serif' },
    extraCssText: 'box-shadow: 0 12px 30px rgba(45,45,45,.16);'
  }
}

function axisTooltipFormatter(params: unknown) {
  const rows = normalizeTooltipParams(params)
  const title = rows[0]?.name ?? ''
  const lines = rows.map((item) => `${item.marker ?? ''}${item.seriesName ?? ''}: <strong>${formatTooltipValue(item.value)}</strong>`)
  return `<div style="min-width:120px"><div style="margin-bottom:6px;color:#D4C6A9">${title}</div>${lines.join('<br/>')}</div>`
}

function itemTooltipFormatter(params: unknown) {
  const [item] = normalizeTooltipParams(params)
  return `<div style="min-width:120px"><div style="margin-bottom:6px;color:#D4C6A9">${item.name ?? item.data?.name ?? ''}</div>${item.marker ?? ''}<strong>${formatTooltipValue(item.value ?? item.data?.value)}</strong></div>`
}

function normalizeTooltipParams(params: unknown): TooltipDatum[] {
  return Array.isArray(params) ? params as TooltipDatum[] : [params as TooltipDatum]
}

function formatTooltipValue(value: unknown) {
  if (Array.isArray(value)) return value.join(' / ')
  if (typeof value === 'number') return value.toLocaleString(locale.value)
  return `${value ?? '-'}`
}

function getChart(instance: EChartsType | null, element: HTMLDivElement | null) {
  if (!element) return null
  if (!instance || instance.getDom() !== element) {
    instance?.dispose()
    return init(element)
  }
  return instance
}

function withStableChartLayout(update: () => void) {
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      update()
      resizeAllCharts()
    })
  })
}

function observeChartContainers() {
  if (typeof ResizeObserver === 'undefined') return
  chartResizeObserver?.disconnect()
  chartResizeObserver = new ResizeObserver(() => {
    window.requestAnimationFrame(() => resizeAllCharts())
  })
  ;[
    publishPieRef.value,
    publishTrendRef.value,
    regionChartRef.value,
    growthChartRef.value,
    activeHourChartRef.value,
    modalTrendRef.value,
    modalShareRef.value
  ].forEach((element) => {
    if (element) chartResizeObserver?.observe(element)
  })
}

function updateMainCharts() {
  updatePublishPieChart()
  updatePublishTrendChart()
  updateRegionChart()
  updateGrowthChart()
  updateActiveHourChart()
}

function updatePublishPieChart() {
  publishPieChart = getChart(publishPieChart, publishPieRef.value)
  if (!publishPieChart) return
  publishPieChart.setOption({
    tooltip: { ...baseTooltip(), trigger: 'item', formatter: itemTooltipFormatter },
    animationDuration: 700,
    series: [{
      name: t('analytics.chartSeries.publishComposition'),
      type: 'pie',
      radius: ['50%', '80%'],
      center: ['50%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      emphasis: { scale: true, scaleSize: 8, itemStyle: { shadowBlur: 16, shadowColor: 'rgba(140, 115, 85, 0.18)' } },
      data: composition.value.map((item) => ({ value: item.value, name: translateCompositionName(item.name), itemStyle: { color: item.color } }))
    }]
  } satisfies EChartsOption, true)
}

function updatePublishTrendChart() {
  publishTrendChart = getChart(publishTrendChart, publishTrendRef.value)
  if (!publishTrendChart) return
  if (!publishTrend.value.length) {
    publishTrendChart.setOption({
      title: { text: t('analytics.noData'), left: 'center', top: 'middle', textStyle: { color: '#ccc', fontSize: 16 } },
      xAxis: { show: false },
      yAxis: { show: false },
      series: []
    }, true)
    return
  }
  publishTrendChart.setOption({
    tooltip: { ...baseTooltip(), trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: '#D4C6A9', type: 'dashed' } }, formatter: axisTooltipFormatter },
    grid: { top: 28, left: 8, right: 16, bottom: 12, containLabel: true },
    xAxis: commonCategoryAxis(publishTrend.value.map((item) => item.label), false),
    yAxis: commonValueAxis(),
    series: [{
      name: t('analytics.chartSeries.publishCount'),
      type: 'line',
      smooth: true,
      showSymbol: false,
      symbolSize: 8,
      data: publishTrend.value.map((item) => item.value),
      lineStyle: { width: 3, color: '#8C7355' },
      itemStyle: { color: '#8C7355' },
      areaStyle: { color: new graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(140, 115, 85, 0.22)' }, { offset: 1, color: 'rgba(140, 115, 85, 0)' }]) }
    }]
  } satisfies EChartsOption, true)
}

function updateRegionChart() {
  regionChart = getChart(regionChart, regionChartRef.value)
  if (!regionChart) return
  regionChart.setOption({
    tooltip: { ...baseTooltip(), trigger: 'item', formatter: itemTooltipFormatter },
    animationDuration: 700,
    series: [{
      name: t('analytics.chartSeries.audienceRegion'),
      type: 'pie',
      radius: ['42%', '72%'],
      center: ['50%', '48%'],
      avoidLabelOverlap: true,
      itemStyle: { borderRadius: 5, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, color: '#666', fontSize: 10, formatter: '{b}\n{d}%' },
      labelLine: { length: 10, length2: 8, lineStyle: { color: '#D4C6A9' } },
      emphasis: { scale: true, scaleSize: 7 },
      data: regions.value.map((region) => ({ name: translateRegionName(region.name), value: region.count, itemStyle: { color: region.color } }))
    }]
  } satisfies EChartsOption, true)
  regionChart.off('click')
  regionChart.on('click', (params) => { selectedRegion.value = resolveRegionSelection(`${params.name}`) })
}

function updateGrowthChart() {
  growthChart = getChart(growthChart, growthChartRef.value)
  if (!growthChart) return
  growthChart.setOption({
    tooltip: { ...baseTooltip(), trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: '#D4C6A9', type: 'dashed' } }, formatter: axisTooltipFormatter },
    legend: { top: 0, right: 0, itemWidth: 8, itemHeight: 8, textStyle: { color: '#9ca3af', fontSize: 10 } },
    grid: { top: 34, left: 8, right: 12, bottom: 8, containLabel: true },
    xAxis: commonCategoryAxis(growthTrend.value.map((point) => point.date), false),
    yAxis: commonValueAxis(),
    series: [{
      name: t('analytics.newFollowers'),
      type: 'line',
      smooth: true,
      data: growthTrend.value.map((point) => point.newFans),
      lineStyle: { color: '#8C7355', width: 3 },
      itemStyle: { color: '#8C7355' },
      areaStyle: { color: new graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(140, 115, 85, 0.2)' }, { offset: 1, color: 'rgba(140, 115, 85, 0)' }]) }
    }, {
      name: t('analytics.netGrowth'),
      type: 'line',
      smooth: true,
      data: growthTrend.value.map((point) => point.net),
      lineStyle: { color: '#D4C6A9', width: 2 },
      itemStyle: { color: '#D4C6A9' }
    }]
  } satisfies EChartsOption, true)
}

function updateActiveHourChart() {
  activeHourChart = getChart(activeHourChart, activeHourChartRef.value)
  if (!activeHourChart) return
  activeHourChart.setOption({
    tooltip: { ...baseTooltip(), trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(140, 115, 85, 0.08)' } }, formatter: axisTooltipFormatter },
    grid: { top: 24, left: 8, right: 8, bottom: 8, containLabel: true },
    xAxis: commonCategoryAxis(activeHours.value.map((hour) => `${hour.hour}h`), true),
    yAxis: { type: 'value', show: false, max: 100 },
    series: [{
      name: t('analytics.chartSeries.activity'),
      type: 'bar',
      data: activeHours.value.map((hour) => ({ value: hour.value, itemStyle: { color: hour.hour === selectedHour.value ? '#8C7355' : '#EDEBE5' } })),
      barWidth: '58%',
      itemStyle: { borderRadius: [6, 6, 0, 0] },
      emphasis: { itemStyle: { color: '#8C7355' } }
    }]
  } satisfies EChartsOption, true)
  activeHourChart.off('click')
  activeHourChart.on('click', (params) => {
    const hour = Number.parseInt(`${params.name}`, 10)
    if (!Number.isNaN(hour)) {
      selectedHour.value = hour
      updateActiveHourChart()
    }
  })
}

function updateModalCharts() {
  updateModalTrendChart()
  updateModalShareChart()
}

function updateModalTrendChart() {
  modalTrendChart = getChart(modalTrendChart, modalTrendRef.value)
  if (!modalTrendChart) return
  if (!modalTrend.value.length) {
    modalTrendChart.setOption({
      title: { text: t('analytics.noData'), left: 'center', top: 'middle', textStyle: { color: '#ccc', fontSize: 16 } },
      xAxis: { show: false },
      yAxis: { show: false },
      series: []
    }, true)
    return
  }
  modalTrendChart.setOption({
    tooltip: { ...baseTooltip(), trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: '#D4C6A9', type: 'dashed' } }, formatter: axisTooltipFormatter },
    legend: { bottom: 0, selectedMode: true, itemWidth: 8, itemHeight: 8, textStyle: { color: '#6b7280', fontSize: 10 } },
    grid: { top: 18, left: 8, right: 8, bottom: 42, containLabel: true },
    xAxis: commonCategoryAxis(modalTrendLabels.value, false),
    yAxis: commonValueAxis(),
    animationDuration: 700,
    series: modalTrend.value.map((series) => ({
      name: series.name,
      type: 'line',
      smooth: true,
      showSymbol: false,
      data: series.data,
      lineStyle: { color: series.color, width: 3 },
      itemStyle: { color: series.color }
    }))
  } satisfies EChartsOption, true)
}

function updateModalShareChart() {
  modalShareChart = getChart(modalShareChart, modalShareRef.value)
  if (!modalShareChart) return
  if (!channelShare.value.length) {
    modalShareChart.setOption({
      title: { text: t('analytics.noData'), left: 'center', top: 'middle', textStyle: { color: '#ccc', fontSize: 16 } },
      series: []
    }, true)
    return
  }
  modalShareChart.setOption({
    tooltip: { ...baseTooltip(), trigger: 'item', formatter: itemTooltipFormatter },
    animationDuration: 700,
    series: [{
      name: t('analytics.chartSeries.trafficShare'),
      type: 'pie',
      radius: '62%',
      center: ['46%', '50%'],
      label: { show: true, color: '#4b5563', fontSize: 10, formatter: (params) => `${params.name}\n▲ ${formatTooltipValue(params.value)}% (${params.percent ?? 0}%)` },
      labelLine: { show: true, length: 14, length2: 14, lineStyle: { color: '#D4C6A9' } },
      itemStyle: { borderColor: '#fff', borderWidth: 2 },
      emphasis: { scale: true, scaleSize: 7 },
      data: channelShare.value.map((share) => ({ name: share.name, value: share.value, itemStyle: { color: share.color } }))
    }]
  } satisfies EChartsOption, true)
}

function commonCategoryAxis(data: string[], showEveryLabel: boolean) {
  return {
    type: 'category' as const,
    boundaryGap: true,
    data,
    axisTick: { show: false },
    axisLine: { lineStyle: { color: '#E5E1D8' } },
    axisLabel: { color: '#9ca3af', fontSize: 10, interval: showEveryLabel ? 0 : 'auto' as const }
  }
}

function commonValueAxis() {
  return { type: 'value' as const, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: '#9ca3af', fontSize: 10 }, splitLine: { lineStyle: { type: 'dashed' as const, color: '#F0EDE5' } } }
}

function resizeAllCharts() {
  [publishPieChart, publishTrendChart, regionChart, growthChart, activeHourChart, modalTrendChart, modalShareChart].forEach((chart) => chart?.resize())
}

function disposeModalCharts() {
  modalTrendChart?.dispose()
  modalShareChart?.dispose()
  modalTrendChart = null
  modalShareChart = null
}

function disposeAllCharts() {
  [publishPieChart, publishTrendChart, regionChart, growthChart, activeHourChart, modalTrendChart, modalShareChart].forEach((chart) => chart?.dispose())
  publishPieChart = null
  publishTrendChart = null
  regionChart = null
  growthChart = null
  activeHourChart = null
  modalTrendChart = null
  modalShareChart = null
  chartResizeObserver?.disconnect()
  chartResizeObserver = null
}


onMounted(async () => {
  loadingMain.value = true
  loadingRest.value = true
  await loadAnalyticsData()
  window.addEventListener('resize', resizeAllCharts)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeAllCharts)
  disposeAllCharts()
})

watch([selectedRange, selectedChannel, customRange], async () => {
  loadingMain.value = true
  loadingRest.value = true
  await loadAnalyticsData()
}, { deep: true })
watch([composition, publishTrend, regions, growthTrend, activeHours], async () => {
  await nextTick()
  observeChartContainers()
  withStableChartLayout(updateMainCharts)
}, { deep: true })
watch(publishView, async (view) => {
  await nextTick()
  observeChartContainers()
  withStableChartLayout(() => {
    if (view === 'trend') {
      updatePublishTrendChart()
      return
    }
    updatePublishPieChart()
  })
})
watch(selectedWork, async (work) => {
  if (!work) {
    disposeModalCharts()
    modalChartLoading.value = false
    return
  }
  modalChartLoading.value = true
  await nextTick()
  observeChartContainers()
  withStableChartLayout(() => {
    updateModalCharts()
    modalChartLoading.value = false
  })
})
watch(selectedHour, updateActiveHourChart)
watch(locale, async () => {
  await nextTick()
  observeChartContainers()
  withStableChartLayout(() => {
    updateMainCharts()
    if (selectedWork.value) updateModalCharts()
  })
})
</script>

<style scoped>
.table-row:hover { background-color: #FBFBF9; }
.donut-chart {
  border-radius: 9999px;
  position: relative;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.72);
}
.donut-chart::after {
  content: '';
  position: absolute;
  inset: 22%;
  border-radius: inherit;
  background: #fff;
  border: 1px solid #E5E1D8;
}
.solid-pie {
  border-radius: 9999px;
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.82);
}
.chart-svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}
.chart-grid {
  stroke: #F0EDE5;
  stroke-dasharray: 4 6;
  stroke-width: 1;
}
.chart-area {
  fill: rgba(140, 115, 85, 0.12);
}
.chart-line-primary,
.chart-line-secondary,
.modal-line {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.chart-line-primary {
  stroke: #8C7355;
  stroke-width: 4;
}
.chart-line-secondary {
  stroke: #D4C6A9;
  stroke-width: 3;
}
.modal-line {
  stroke-width: 3;
}
.chart-dot-primary {
  fill: #8C7355;
  stroke: #fff;
  stroke-width: 2;
}
.chart-dot-secondary {
  fill: #D4C6A9;
  stroke: #fff;
  stroke-width: 2;
}
.chart-label {
  fill: #9ca3af;
  font-size: 11px;
}
.chart-value {
  fill: #8C7355;
  font-size: 11px;
  font-weight: 700;
}
</style>