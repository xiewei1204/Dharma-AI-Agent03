<template>
  <div v-if="visible" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div class="bg-white w-full max-w-4xl rounded-3xl overflow-hidden flex flex-col max-h-[90vh] shadow-2xl">
      <div class="p-6 border-b border-gray-100 flex items-center justify-between">
        <div class="flex items-center space-x-2">
          <div class="w-8 h-8 bg-[#8C7355]/10 rounded-lg flex items-center justify-center">
            <iconify-icon class="text-[#8C7355]" icon="ph:paper-plane-tilt-light" width="20"></iconify-icon>
          </div>
          <h3 class="text-lg font-medium">{{ title }}</h3>
        </div>
        <button class="text-gray-600 hover:text-gray-600" @click="$emit('close')">
          <iconify-icon icon="ph:x-light" width="24"></iconify-icon>
        </button>
      </div>

      <div class="p-8 space-y-8 overflow-y-auto no-scrollbar">
        <div class="space-y-4">
          <div class="flex justify-between items-end">
            <label class="text-sm font-medium text-gray-700">{{ channelLabel }}</label>
            <label class="flex items-center space-x-2 text-[10px] text-gray-500">
              <input :checked="syncToSelectedPlatforms" class="text-[#8C7355]" type="checkbox" @change="$emit('update:syncToSelectedPlatforms', ($event.target as HTMLInputElement).checked)" />
              <span>{{ syncLabel }}</span>
            </label>
          </div>
          <div class="flex flex-wrap gap-5">
            <button v-for="channel in channels" :key="channel.name" class="flex flex-col items-center space-y-2" :class="channel.selected ? '' : 'opacity-40'" @click="$emit('toggleChannel', channel.name)">
              <div class="w-14 h-14 rounded-2xl text-white flex items-center justify-center shadow-lg" :class="channel.color">
                <iconify-icon :icon="channel.icon" width="28"></iconify-icon>
              </div>
              <span class="text-[11px] font-medium">{{ channel.name }}</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <label class="text-sm font-medium text-gray-700">{{ aiTitleLabel }}</label>
              <div class="flex gap-2">
                <button class="text-[10px] text-[#8C7355]" @click="$emit('refreshTitles')">{{ refreshBatchText }}</button>
                <button class="text-[10px] text-[#8C7355]" @click="$emit('enableCustomTitle')">{{ customTitleText }}</button>
              </div>
            </div>
            <div class="space-y-2">
              <button v-for="(titleOption, index) in recommendedTitles" :key="titleOption" class="w-full p-3 bg-[#F9F8F4] border rounded-xl text-xs text-left" :class="selectedTitleIndex === index && !customTitle ? 'border-[#8C7355]/60 text-[#8C7355]' : 'border-[#8C7355]/20'" @click="$emit('selectTitle', index)">
                {{ titleOption }}
              </button>
              <input v-if="customTitle !== ''" :value="customTitle" class="w-full p-3 bg-white border border-[#8C7355]/30 rounded-xl text-xs outline-none" :placeholder="customTitlePlaceholder" @input="$emit('update:customTitle', ($event.target as HTMLInputElement).value)" />
            </div>
          </div>

          <div class="space-y-3">
            <label class="text-sm font-medium text-gray-700">{{ bestTimeLabel }}</label>
            <select :value="selectedPublishTimeIndex" class="w-full p-3 bg-[#F9F8F4] border border-[#8C7355]/20 rounded-xl text-xs text-[#8C7355] outline-none" @change="$emit('update:selectedPublishTimeIndex', Number(($event.target as HTMLSelectElement).value))">
              <option v-for="(time, index) in publishTimeOptions" :key="time" :value="index">{{ time }}</option>
            </select>
          </div>
        </div>

        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <label class="text-sm font-medium text-gray-700">{{ coverLabel }}</label>
            <div class="flex gap-2">
              <button class="text-[10px] text-[#8C7355]" @click="$emit('refreshCovers')">{{ refreshBatchText }}</button>
              <label class="text-[10px] text-[#8C7355] cursor-pointer">{{ customUploadText }}<input class="hidden" type="file" accept="image/*" @change="$emit('customCoverSelect', $event)" /></label>
            </div>
          </div>
          <div class="grid grid-cols-4 gap-3">
            <button v-for="(cover, index) in coverOptions" :key="`${cover}-${index}`" class="relative rounded-xl overflow-hidden border-2 transition-all" :class="selectedCover === index ? 'border-[#8C7355]' : 'border-transparent opacity-70 hover:opacity-100'" @click="$emit('selectCover', index)">
              <img :src="cover" alt="cover" class="w-full aspect-video object-cover" />
              <span v-if="index === 0" class="absolute top-2 left-2 text-[10px] bg-[#8C7355] text-white px-2 py-1 rounded-full">{{ bestFrameText }}</span>
            </button>
          </div>
        </div>

        <div class="space-y-3">
          <label class="text-sm font-medium text-gray-700">{{ tagLabel }}</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="(tag, index) in publishTags" :key="tag.label" class="px-3 py-1 text-[10px] rounded-full border transition-all" :class="tag.selected ? 'bg-[#F0EDE5] text-[#8C7355] border-[#D4C6A9]' : 'bg-white text-gray-600 border-gray-100'" @click="$emit('toggleTag', index)">
              {{ tag.label }}
            </button>
          </div>
        </div>
      </div>

      <div class="p-6 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
        <span class="text-xs text-gray-500">{{ hintText }}</span>
        <div class="flex space-x-3">
          <button class="px-8 py-3 border border-[#E5E1D8] bg-white rounded-xl text-sm text-gray-600 hover:bg-gray-50" @click="$emit('close')">{{ cancelText }}</button>
          <button class="px-10 py-3 bg-[#2D2D2D] text-white rounded-xl text-sm hover:bg-black" @click="$emit('submit')">{{ submitText }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
type ChannelOption = {
  name: string
  icon: string
  color: string
  selected: boolean
}

type TagOption = {
  label: string
  selected: boolean
}

defineProps<{
  visible: boolean
  title: string
  channelLabel: string
  syncLabel: string
  syncToSelectedPlatforms: boolean
  channels: ChannelOption[]
  aiTitleLabel: string
  refreshBatchText: string
  customTitleText: string
  customTitlePlaceholder: string
  recommendedTitles: string[]
  selectedTitleIndex: number
  customTitle: string
  bestTimeLabel: string
  publishTimeOptions: string[]
  selectedPublishTimeIndex: number
  coverLabel: string
  customUploadText: string
  bestFrameText: string
  coverOptions: string[]
  selectedCover: number
  tagLabel: string
  publishTags: TagOption[]
  hintText: string
  cancelText: string
  submitText: string
}>()

defineEmits<{
  close: []
  submit: []
  refreshTitles: []
  enableCustomTitle: []
  toggleChannel: [name: string]
  selectTitle: [index: number]
  'update:customTitle': [value: string]
  'update:selectedPublishTimeIndex': [value: number]
  refreshCovers: []
  customCoverSelect: [event: Event]
  selectCover: [index: number]
  toggleTag: [index: number]
  'update:syncToSelectedPlatforms': [value: boolean]
}>()
</script>