<template>
  <div class="px-6 py-6 md:px-8 md:py-8">
    <div class="max-w-7xl mx-auto space-y-8">
      <section class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div class="space-y-3">
          <div>
            <h1 class="text-3xl font-bold tracking-tight text-[#2D2D2D]">
              {{ t('templeActivities.pageTitle') }}
            </h1>
          </div>
        </div>

        <div class="zen-card min-w-[220px] rounded-3xl border border-[#E5E1D8] bg-white/85 px-6 py-5">
          <p class="text-[10px] font-bold uppercase tracking-[0.25em] text-gray-600">
            {{ todayCard.label }}
          </p>
          <p class="mt-2 text-base font-semibold text-[#8C7355]">{{ todayCard.value }}</p>
        </div>
      </section>

      <div class="zen-card rounded-2xl border border-[#E5E1D8] bg-white/80 p-2">
        <div class="flex items-center gap-1 overflow-x-auto no-scrollbar">
          <button
            v-for="filter in filters"
            :key="filter.value"
            class="shrink-0 rounded-xl px-5 py-2.5 text-sm transition-all"
            :class="activeFilter === filter.value ? 'bg-[#F0EDE5] text-[#8C7355] font-semibold shadow-sm' : 'text-gray-500 hover:bg-[#F9F8F4] hover:text-[#8C7355]'"
            @click="activeFilter = filter.value"
          >
            {{ filter.label }}
          </button>
        </div>
      </div>

      <div class="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div class="space-y-8">
          <section>
            <div v-if="activities.length" class="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
              <button
                v-for="activity in activities"
                :key="activity.slug"
                class="group text-left"
                @click="openActivity(activity)"
              >
                <article class="zen-card overflow-hidden rounded-[1.75rem] border border-[#E5E1D8] bg-white transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#8C7355]/40 group-hover:shadow-xl group-hover:shadow-[#8C7355]/10">
                  <div class="relative h-[320px] overflow-hidden p-5" :class="activity.imageFrameClass">
                    <img :src="activity.coverImage" :alt="itemCopy(activity.slug).title" class="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105" :class="activity.imageClass ?? 'object-cover object-center'" />
                    <div class="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,20,20,0.14)_0%,rgba(20,20,20,0.38)_58%,rgba(20,20,20,0.72)_100%)]"></div>
                    <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.24),_transparent_40%)]"></div>
                    <div class="relative flex h-full flex-col justify-between gap-8">
                      <div class="flex items-start justify-end gap-3">
                        <div class="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur">
                          <iconify-icon :icon="activity.icon" width="20"></iconify-icon>
                        </div>
                      </div>

                    </div>
                  </div>

                  <div class="space-y-4 px-5 py-4">
                    <p class="text-base font-semibold text-[#2D2D2D]">{{ itemCopy(activity.slug).title }}</p>
                    <div class="flex items-center justify-end gap-4 text-[#8C7355]">
                      <span class="rounded-full bg-[#F4EEE3] px-3 py-1.5 text-[11px] font-semibold">
                        {{ itemCopy(activity.slug).cta }}
                      </span>
                    </div>
                  </div>
                </article>
              </button>
            </div>

            <div v-else class="zen-card rounded-3xl p-16 text-center text-gray-600">
              {{ t('templeActivities.empty') }}
            </div>
          </section>
        </div>

        <aside class="space-y-6">
          <section class="zen-card rounded-3xl border border-[#E5E1D8] bg-white p-6">
            <div class="mb-5 flex items-center justify-between gap-3">
              <h3 class="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#8C7355]">
                <iconify-icon icon="ph:leaf" width="18" class="text-[#B54A20]"></iconify-icon>
                {{ calendar.title }}
              </h3>
              <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-600">{{ calendar.monthLabel }}</span>
            </div>

            <div class="mb-2 grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-gray-600">
              <div v-for="day in calendar.weekDays" :key="day">{{ day }}</div>
            </div>

            <div class="grid grid-cols-7 gap-1 text-center text-sm">
              <div
                v-for="day in calendar.days"
                :key="day.label"
                class="relative rounded-full py-2 font-semibold"
                :class="[
                  day.muted ? 'text-gray-300' : 'text-[#2D2D2D]',
                  day.active ? 'bg-[#F9F8F4] text-[#8C7355] ring-2 ring-[#8C7355] ring-offset-2' : ''
                ]"
              >
                {{ day.label }}
                <span
                  v-if="day.dot"
                  class="absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full"
                  :class="day.dot === 'primary' ? 'bg-[#8C7355]' : 'bg-[#B54A20]'"
                ></span>
              </div>
            </div>

            <p class="mt-5 text-center text-[11px] italic text-gray-600">{{ calendar.moonPhase }}</p>
          </section>

          <section class="zen-card rounded-3xl border border-[#E5E1D8] bg-white p-6">
            <h3 class="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#8C7355]">
              <iconify-icon icon="ph:flower-lotus" width="18"></iconify-icon>
              {{ meritPanel.title }}
            </h3>

            <div class="mt-5 rounded-2xl border border-[#F0EDE5] bg-[#FDFCF9] p-4 text-center">
              <p class="text-[10px] font-bold uppercase tracking-[0.24em] text-gray-600">{{ meritPanel.totalLabel }}</p>
              <p class="mt-2 text-3xl font-bold text-[#B54A20]">{{ meritPanel.totalValue }}</p>
              <div class="mt-3 h-1 rounded-full bg-gray-100">
                <div class="h-1 rounded-full bg-[#8C7355]" :style="{ width: meritPanel.progress }"></div>
              </div>
              <p class="mt-2 text-[10px] text-gray-600">{{ meritPanel.nextLevel }}</p>
            </div>

            <div class="mt-5 space-y-3">
              <article v-for="record in meritPanel.records" :key="`${record.title}-${record.date}`" class="flex items-center gap-3">
                <div class="flex h-8 w-8 items-center justify-center rounded-lg" :class="meritToneClass(record.tone)">
                  <iconify-icon :icon="record.icon" width="18"></iconify-icon>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-[11px] font-semibold text-[#2D2D2D]">{{ record.title }}</p>
                  <p class="text-[10px] text-gray-600">{{ record.date }}</p>
                </div>
                <p class="text-[11px] font-semibold text-green-600">{{ record.value }}</p>
              </article>
            </div>

            <button class="mt-6 w-full rounded-xl border border-[#8C7355]/20 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C7355] transition-colors hover:bg-[#F9F8F4]">
              {{ meritPanel.actionText }}
            </button>
          </section>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { listTempleActivities, type TempleActivity, type TempleActivityCategory } from '@/services/templeActivitiesApi'

type ActivityContent = {
  title: string
  eyebrow: string
  posterTitle: string
  subtitle: string
  meta: string
  cta: string
}

type TodayCard = {
  label: string
  value: string
}

type CalendarDay = {
  label: string
  muted?: boolean
  active?: boolean
  dot?: 'primary' | 'accent'
}

type CalendarPanel = {
  title: string
  monthLabel: string
  weekDays: string[]
  days: CalendarDay[]
  moonPhase: string
}

type MeritRecord = {
  title: string
  date: string
  value: string
  icon: string
  tone: 'orange' | 'blue' | 'gold'
}

type MeritPanel = {
  title: string
  totalLabel: string
  totalValue: string
  progress: string
  nextLevel: string
  actionText: string
  records: MeritRecord[]
}

const router = useRouter()
const { t, tm } = useI18n()
const activeFilter = ref<TempleActivityCategory>('all')
const activities = ref<TempleActivity[]>([])

const localizedItems = computed(() => tm('templeActivities.items') as Record<string, ActivityContent>)
const todayCard = computed(() => tm('templeActivities.todayCard') as TodayCard)
const calendar = computed(() => tm('templeActivities.calendar') as CalendarPanel)
const meritPanel = computed(() => tm('templeActivities.meritPanel') as MeritPanel)
const filters = computed(() => [
  { label: t('templeActivities.filters.all'), value: 'all' as TempleActivityCategory },
  { label: t('templeActivities.filters.navigation'), value: 'navigation' as TempleActivityCategory },
  { label: t('templeActivities.filters.donation'), value: 'donation' as TempleActivityCategory },
  { label: t('templeActivities.filters.puja'), value: 'puja' as TempleActivityCategory },
  { label: t('templeActivities.filters.festival'), value: 'festival' as TempleActivityCategory },
  { label: t('templeActivities.filters.dailyPractice'), value: 'dailyPractice' as TempleActivityCategory }
])

watch(activeFilter, loadActivities, { immediate: true })

async function loadActivities() {
  const response = await listTempleActivities(activeFilter.value)
  if (response.success) activities.value = response.data.items
}

function itemCopy(slug: string) {
  return localizedItems.value[slug]
}

function meritToneClass(tone: MeritRecord['tone']) {
  if (tone === 'orange') return 'bg-orange-50 text-[#B54A20]'
  if (tone === 'blue') return 'bg-blue-50 text-blue-600'
  return 'bg-amber-50 text-amber-600'
}

function openActivity(activity: TempleActivity) {
  if (activity.actionType === 'external' && activity.externalUrl) {
    window.open(activity.externalUrl, '_blank', 'noopener,noreferrer')
    return
  }

  router.push(`/temple-activities/${activity.slug}`)
}
</script>