<template>
  <div v-if="visible" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div class="bg-white w-full max-w-[586px] rounded-[1.7rem] shadow-2xl overflow-hidden">
      <div class="flex items-center justify-between px-8 py-7 border-b border-[#EEE9DF]">
        <div class="flex items-center gap-3 text-[#3D3D3D]">
          <iconify-icon class="text-[#A7865B]" icon="ph:shield-check-light" width="22"></iconify-icon>
          <h3 class="text-[1.1rem] font-semibold tracking-[0.04em]">{{ title }}</h3>
        </div>
        <button class="text-[#A5AEC0] hover:text-[#7E889B] transition-colors" @click="$emit('close')">
          <iconify-icon icon="ph:x-light" width="28"></iconify-icon>
        </button>
      </div>

      <div class="px-8 pt-10 pb-7">
        <div class="text-center">
          <div v-if="status === 'checking'" class="w-28 h-28 mx-auto rounded-full flex items-center justify-center">
            <div class="w-[4.7rem] h-[4.7rem] rounded-full border-[5px] border-[#E7E2D8] border-t-[#A7865B] animate-spin"></div>
          </div>
          <div v-else class="w-28 h-28 mx-auto rounded-full flex items-center justify-center" :class="status === 'passed' ? 'bg-[#ECFAF1]' : 'bg-[#FFF0F0]'">
            <div class="w-[3.3rem] h-[3.3rem] rounded-full flex items-center justify-center text-white" :class="status === 'passed' ? 'bg-[#22C55E]' : 'bg-[#F04444]'">
              <iconify-icon :icon="status === 'passed' ? 'ph:check-bold' : 'ph:warning-bold'" width="28"></iconify-icon>
            </div>
          </div>

          <p class="mt-7 text-[1rem] leading-none" :class="status === 'checking' ? 'text-[#8E95A6]' : status === 'passed' ? 'text-[#16A34A]' : 'text-[#F04444]'">
            {{ headline }}
          </p>
          <h4 v-if="status !== 'checking'" class="mt-4 text-[2.05rem] leading-none font-semibold" :class="status === 'passed' ? 'text-[#16A34A]' : 'text-[#F04444]'">
            {{ conclusion }}
          </h4>
          <p v-else class="sr-only">{{ conclusion }}</p>
          <p class="mt-4 text-[0.95rem] leading-relaxed" :class="status === 'checking' ? 'text-[#9AA3B2]' : status === 'passed' ? 'text-[#22C55E]' : 'text-[#FF6B57]'">
            {{ subtitle }}
          </p>
        </div>

        <div class="mt-10 rounded-[1.2rem] bg-[#FAF8F2] px-6 py-5">
          <p class="text-[0.95rem] text-[#B2B1AE] font-semibold">{{ feedbackLabel }}</p>
          <p class="mt-4 text-[0.98rem] leading-[2] text-[#4A4A4A] whitespace-pre-line">{{ opinion }}</p>
        </div>

        <div class="mt-8 pt-6 border-t border-[#EEE9DF] flex items-center justify-between gap-4 text-[0.9rem] text-[#B0B7C4]">
          <p>{{ timeLabel }}: {{ timestamp }}</p>
          <p class="text-right">
            <iconify-icon class="align-[-2px] mr-1" icon="ph:fingerprint-light" width="15"></iconify-icon>
            {{ idLabel }}: {{ referenceId }}
          </p>
        </div>
      </div>

      <div class="px-8 pt-7 pb-9 border-t border-[#F2EEE6] bg-white">
        <div v-if="status === 'failed'" class="space-y-6">
          <button class="w-full h-14 rounded-[1.1rem] border border-[#B99266] text-[#A37B52] text-[1.02rem] hover:bg-[#FBF7F1] transition-colors" @click="$emit('regenerate')">
            {{ regenerateText }}
          </button>
          <button class="block w-full text-center text-[0.98rem] text-[#9AA3B2] hover:text-[#7E889B] transition-colors" @click="$emit('close')">
            {{ cancelText }}
          </button>
        </div>

        <div v-else-if="status === 'passed'" class="space-y-6">
          <button class="w-full h-14 rounded-[1.1rem] bg-[#2D2D2D] text-white text-[1.02rem] font-semibold hover:bg-black transition-colors" @click="$emit('continue')">
            {{ continueText }}
          </button>
          <button class="block w-full text-center text-[0.98rem] text-[#9AA3B2] hover:text-[#7E889B] transition-colors" @click="$emit('close')">
            {{ cancelText }}
          </button>
        </div>

        <div v-else class="pt-2">
          <button class="block w-full text-center text-[1.02rem] text-[#8E95A6] hover:text-[#6E788B] transition-colors" @click="$emit('close')">
            {{ cancelText }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  visible: boolean
  status: 'checking' | 'passed' | 'failed'
  title: string
  headline: string
  conclusion: string
  subtitle: string
  feedbackLabel: string
  opinion: string
  timeLabel: string
  timestamp: string
  idLabel: string
  referenceId: string
  regenerateText: string
  continueText: string
  cancelText: string
}>()

defineEmits<{
  close: []
  regenerate: []
  continue: []
}>()
</script>