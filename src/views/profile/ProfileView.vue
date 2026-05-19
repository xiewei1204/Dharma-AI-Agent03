<template>
  <div class="profile-page min-h-full p-8 no-scrollbar transition-colors" :class="themeRootClass">
    <div class="max-w-5xl mx-auto space-y-8">
      <header class="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div>
          <h1 class="text-3xl font-bold tracking-tight text-[#2D2D2D]">{{ t('profile.title') }}</h1>
        </div>
        <div class="flex flex-wrap items-center gap-4">
          <div class="relative">
            <button class="profile-control flex items-center space-x-2 px-4 py-2 rounded-xl border border-[#E5E1D8] bg-white text-sm text-gray-600 hover:text-[#8C7355] transition-all" @click="languageMenuOpen = !languageMenuOpen">
              <iconify-icon :icon="currentLanguage.icon" width="18"></iconify-icon>
              <span>{{ currentLanguage.label }}</span>
              <iconify-icon icon="ph:caret-down-light"></iconify-icon>
            </button>
            <div v-if="languageMenuOpen" class="absolute right-0 mt-2 w-48 bg-white border border-[#E5E1D8] rounded-xl shadow-xl z-30 overflow-hidden">
              <button v-for="language in languages" :key="language.key" class="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-[#F9F8F4] flex items-center space-x-3" @click="changeLanguage(language.key)">
                <iconify-icon :icon="language.icon"></iconify-icon>
                <span>{{ language.nativeLabel }}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <section class="zen-card p-8 rounded-3xl relative overflow-hidden">
        <div class="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
          <div class="relative group">
            <div class="w-32 h-32 rounded-full bg-[#F0EDE5] flex items-center justify-center border-4 border-white shadow-xl overflow-hidden">
              <img v-if="profile.avatar" :alt="profile.name" class="w-full h-full object-cover" :src="profile.avatar" />
              <span v-else class="text-4xl text-[#8C7355] font-bold">J</span>
            </div>
            <button class="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" @click="profileAvatarInput?.click()">
              <iconify-icon class="text-white text-2xl" icon="ph:camera-light"></iconify-icon>
            </button>
            <input ref="profileAvatarInput" accept="image/*" class="hidden" type="file" @change="uploadProfileAvatar" />
          </div>
          <div class="flex-1 text-center md:text-left">
            <div class="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
              <div>
                <h2 class="text-2xl font-light mb-1">{{ profile.name }}</h2>
                <p class="text-gray-600 text-sm">{{ profile.bio }}</p>
                <p class="text-[10px] text-gray-600 mt-2"><iconify-icon class="align-middle mr-1" icon="ph:clock-light"></iconify-icon>Last synced: 2026-04-30</p>
              </div>
              <button class="px-6 py-2 border border-[#8C7355] text-[#8C7355] rounded-full text-sm hover:bg-[#8C7355] hover:text-white transition-all" @click="openEditProfile">{{ t('profile.editProfile') }}</button>
            </div>
            <div class="flex justify-center md:justify-start space-x-12 border-t border-gray-50 pt-6">
              <div><p class="text-lg font-bold">{{ profileStats.works }}</p><p class="text-[10px] text-gray-600 uppercase">{{ t('profile.works') }}</p></div>
              <div><p class="text-lg font-bold">{{ profileStats.likes }}</p><p class="text-[10px] text-gray-600 uppercase">{{ t('profile.likes') }}</p></div>
              <div><p class="text-lg font-bold">{{ profileStats.following }}</p><p class="text-[10px] text-gray-600 uppercase">{{ t('profile.following') }}</p></div>
            </div>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <section class="lg:col-span-2 zen-card rounded-3xl overflow-hidden flex flex-col">
          <div class="p-6 border-b border-gray-50 flex items-center justify-between">
            <h3 class="font-medium flex items-center space-x-2">
              <iconify-icon class="text-[#8C7355]" icon="ph:bell-light"></iconify-icon>
              <span>{{ t('profile.messages') }}</span>
            </h3>
            <div class="flex space-x-4 text-xs">
              <button class="text-gray-600 hover:text-[#8C7355]" @click="markAllRead">{{ t('profile.markAllRead') }}</button>
              <button class="text-gray-600 hover:text-red-400" @click="confirmClearMessages">{{ t('common.clear') }}</button>
            </div>
          </div>
          <div class="max-h-[430px] overflow-y-auto no-scrollbar p-6 space-y-4">
            <div v-if="messages.length === 0" class="flex flex-col items-center justify-center py-20 text-gray-300">
              <iconify-icon class="mb-2" icon="ph:tray-light" width="48"></iconify-icon>
              <p class="text-xs">{{ t('profile.emptyMessages') }}</p>
            </div>
            <article v-for="message in messages" :key="message.id" class="message-item p-4 rounded-2xl border transition-all relative group" :class="message.unread ? 'bg-[#F9F8F4] border-transparent hover:border-[#E5E1D8]' : 'bg-white border-[#E5E1D8]'">
              <div class="flex items-start space-x-4">
                <div class="w-10 h-10 rounded-full flex items-center justify-center shrink-0" :class="message.iconBg">
                  <iconify-icon :class="message.iconColor" :icon="message.icon" width="20"></iconify-icon>
                </div>
                <div class="flex-1">
                  <div class="flex items-center justify-between mb-1">
                    <h4 class="text-sm font-medium">{{ t(message.titleKey) }}</h4>
                    <span class="text-[10px] text-gray-600">{{ t(message.timeKey) }}</span>
                  </div>
                  <p class="text-xs text-gray-700 line-clamp-2">{{ t(message.contentKey) }}</p>
                </div>
                <div v-if="message.unread" class="w-2 h-2 rounded-full bg-[#8C7355]"></div>
              </div>
              <button class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-opacity" @click="removeMessage(message.id)">
                <iconify-icon icon="ph:x-light"></iconify-icon>
              </button>
            </article>
          </div>
        </section>

        <aside class="space-y-8 lg:col-span-1">
          <section class="zen-card p-6 rounded-3xl">
            <h3 class="font-medium mb-6 flex items-center space-x-2">
              <iconify-icon class="text-[#8C7355]" icon="ph:link-light"></iconify-icon>
              <span>{{ t('profile.socialBinding') }}</span>
            </h3>
            <div class="space-y-4">
              <div v-for="account in socialAccounts" :key="account.id" class="flex items-center justify-between group p-2 rounded-2xl hover:bg-[#F9F8F4] transition-all">
                <div class="flex items-center space-x-3">
                  <div class="w-10 h-10 rounded-xl bg-white shadow-sm border border-gray-100 flex items-center justify-center">
                    <iconify-icon class="text-xl" :icon="account.icon" :style="{ color: account.bound ? account.color : '#CBD5E1' }"></iconify-icon>
                  </div>
                  <div class="text-xs">
                    <p class="font-medium" :class="account.bound ? 'text-gray-800' : 'text-gray-600'">{{ account.name }}</p>
                    <p :class="account.bound ? 'text-[#8C7355]' : 'text-gray-300 italic'">{{ accountHandleText(account) }}</p>
                  </div>
                </div>
                <button v-if="account.bound" class="text-[10px] text-gray-600 hover:text-red-500 font-medium px-3 py-1 rounded-full border border-transparent hover:border-red-100 transition-all" @click="openUnbindModal(account)">{{ t('profile.unbind') }}</button>
                <button v-else class="text-[10px] bg-[#8C7355]/10 text-[#8C7355] hover:bg-[#8C7355] hover:text-white font-medium px-4 py-1.5 rounded-full transition-all" @click="openBindModal(account)">{{ t('profile.bindNow') }}</button>
              </div>
            </div>
          </section>

          <section class="zen-card p-6 rounded-3xl">
            <h3 class="font-medium mb-5 flex items-center space-x-2">
              <iconify-icon class="text-[#8C7355]" icon="ph:shield-check-light"></iconify-icon>
              <span>{{ t('profile.accountManagement') }}</span>
            </h3>
            <button class="w-full py-2 bg-white border border-red-200 text-red-600 rounded-xl text-sm hover:bg-red-50 transition-all flex items-center justify-center space-x-2" @click="logoutModalOpen = true">
              <iconify-icon icon="ph:sign-out-light"></iconify-icon>
              <span>{{ t('profile.logoutCurrent') }}</span>
            </button>
          </section>
        </aside>
      </div>
    </div>

    <div v-if="editModalOpen" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div class="modal-panel bg-white rounded-[40px] p-10 max-w-2xl w-full shadow-2xl relative">
        <button class="absolute top-8 right-8 text-gray-600 hover:text-gray-700 transition-colors" @click="editModalOpen = false">
          <iconify-icon icon="ph:x" width="24"></iconify-icon>
        </button>
        <h3 class="text-2xl font-medium mb-8">{{ t('profile.editModalTitle') }}</h3>
        <div class="flex flex-col md:flex-row gap-10">
          <div class="flex flex-col items-center space-y-4">
            <div class="relative group">
              <button class="w-32 h-32 rounded-full overflow-hidden border-2 border-[#E5E1D8] group-hover:border-[#8C7355] transition-all cursor-pointer relative flex items-center justify-center bg-[#F0EDE5]" @click="editAvatarInput?.click()">
                <img v-if="profileDraft.avatar" :alt="profileDraft.name" class="w-full h-full object-cover" :src="profileDraft.avatar" />
                <span v-else class="text-4xl text-[#8C7355] font-bold">J</span>
                <span class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <iconify-icon class="text-white text-2xl" icon="ph:camera-light"></iconify-icon>
                </span>
              </button>
              <input ref="editAvatarInput" accept="image/*" class="hidden" type="file" @change="loadAvatarPreview" />
              <button class="absolute -bottom-1 -right-1 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 transition-all" title="移除头像" @click="resetAvatar">
                <iconify-icon icon="ph:trash-light" width="16"></iconify-icon>
              </button>
            </div>
            <p class="text-[10px] text-gray-600 uppercase tracking-widest text-center whitespace-pre-line">{{ t('profile.avatarHint') }}</p>
            <label class="w-full border-2 border-dashed border-[#E5E1D8] rounded-2xl p-4 text-center hover:bg-[#F9F8F4] transition-all cursor-pointer" @dragover.prevent @drop.prevent="handleAvatarDrop">
              <iconify-icon class="text-gray-300 text-2xl mb-1" icon="ph:upload-simple-light"></iconify-icon>
              <p class="text-[10px] text-gray-600">{{ t('profile.dropHint') }}</p>
              <input accept="image/*" class="hidden" type="file" @change="loadAvatarPreview" />
            </label>
          </div>
          <div class="flex-1 space-y-6">
            <div class="space-y-4">
              <div>
                <label class="block text-xs text-gray-600 mb-1 ml-1 font-medium">{{ t('profile.nickname') }} <span class="text-red-500">*</span></label>
                <input v-model="profileDraft.name" class="w-full px-4 py-3 rounded-xl border border-[#E5E1D8] focus:border-[#8C7355] outline-none transition-all" :placeholder="t('profile.nicknamePlaceholder')" type="text" />
                <p v-if="profileErrors.name" class="text-[10px] text-red-500 mt-1">{{ t('profile.nameError') }}</p>
              </div>
              <div>
                <label class="block text-xs text-gray-600 mb-1 ml-1 font-medium">{{ t('profile.contact') }}</label>
                <input v-model="profileDraft.contact" class="w-full px-4 py-3 rounded-xl border border-[#E5E1D8] focus:border-[#8C7355] outline-none transition-all" :placeholder="t('profile.contactPlaceholder')" type="text" />
                <p v-if="profileErrors.contact" class="text-[10px] text-red-500 mt-1">{{ t('profile.contactError') }}</p>
              </div>
              <div>
                <label class="block text-xs text-gray-600 mb-1 ml-1 font-medium">{{ t('profile.bio') }}</label>
                <textarea v-model="profileDraft.bio" class="w-full px-4 py-3 rounded-xl border border-[#E5E1D8] focus:border-[#8C7355] outline-none transition-all resize-none h-32" :placeholder="t('profile.bioPlaceholder')"></textarea>
              </div>
            </div>
            <div class="flex justify-end space-x-4 pt-4 border-t border-gray-50">
              <button class="px-8 py-3 text-gray-600 hover:text-gray-700 font-medium transition-colors" @click="editModalOpen = false">{{ t('common.cancel') }}</button>
              <button class="px-10 py-3 bg-[#8C7355] text-white rounded-xl hover:bg-[#765F45] transition-all font-medium shadow-lg shadow-[#8C7355]/20" @click="saveProfile">{{ t('profile.saveProfile') }}</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="avatarCropModalOpen" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-[120] flex items-center justify-center p-4">
      <div class="modal-panel bg-white rounded-3xl p-8 max-w-md w-full max-h-[calc(100vh-2rem)] overflow-y-auto no-scrollbar shadow-2xl">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-xl font-medium">{{ t('profile.avatarCropTitle') }}</h3>
          <button class="text-gray-600 hover:text-gray-700" @click="cancelAvatarCrop">
            <iconify-icon icon="ph:x" width="24"></iconify-icon>
          </button>
        </div>
        <div class="relative w-full aspect-square bg-[#F9F8F4] rounded-2xl overflow-hidden mb-6 flex items-center justify-center border-2 border-dashed border-[#E5E1D8]">
          <canvas ref="avatarCropCanvas" class="h-full w-full cursor-grab active:cursor-grabbing" height="420" width="420" @pointerdown="startAvatarDrag" @pointermove="dragAvatarCrop" @pointerup="stopAvatarDrag" @pointercancel="stopAvatarDrag" @pointerleave="stopAvatarDrag"></canvas>
          <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div class="w-64 h-64 rounded-full border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]"></div>
          </div>
        </div>
        <p class="mb-4 text-center text-[10px] text-gray-600">{{ t('profile.avatarCropHint') }}</p>
        <div class="flex items-center justify-center space-x-6 mb-8">
          <button class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200" @click="adjustAvatarScale(-0.1)">
            <iconify-icon icon="ph:minus" width="20"></iconify-icon>
          </button>
          <input v-model.number="avatarScale" class="w-1/2 accent-[#8C7355]" max="2.8" min="1" step="0.01" type="range" @input="redrawAvatarCrop" />
          <button class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200" @click="adjustAvatarScale(0.1)">
            <iconify-icon icon="ph:plus" width="20"></iconify-icon>
          </button>
        </div>
        <div class="flex space-x-4">
          <button class="flex-1 py-3 border border-gray-100 rounded-xl text-gray-700 hover:bg-gray-50" @click="cancelAvatarCrop">{{ t('common.cancel') }}</button>
          <button class="flex-1 py-3 bg-[#8C7355] text-white rounded-xl hover:bg-[#765F45]" @click="applyAvatarCrop">{{ t('profile.saveAvatar') }}</button>
        </div>
      </div>
    </div>

    <div v-if="bindModalOpen && selectedAccount" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
      <div class="modal-panel bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-xl font-medium">{{ t('profile.bindTitle', { platform: selectedAccount.name }) }}</h3>
          <button class="text-gray-600 hover:text-gray-700" @click="closeBindModal"><iconify-icon icon="ph:x" width="24"></iconify-icon></button>
        </div>
        <div class="flex flex-col items-center mb-8">
          <div class="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" :style="{ backgroundColor: selectedAccount.color }">
            <iconify-icon class="text-white" :icon="selectedAccount.icon" width="40"></iconify-icon>
          </div>
          <p class="text-sm text-gray-700">{{ selectedAccount.name }}</p>
        </div>
        <div class="space-y-4 mb-8">
          <div>
            <label class="block text-xs text-gray-600 mb-1 ml-1">{{ t('profile.accountId') }}</label>
            <input v-model="bindAccountId" class="w-full px-4 py-3 rounded-xl border border-[#E5E1D8] focus:border-[#8C7355] outline-none transition-all" :placeholder="t('profile.accountIdPlaceholder')" type="text" />
          </div>
          <div class="bg-[#F9F8F4] p-4 rounded-xl">
            <p class="text-[11px] text-gray-700 leading-relaxed"><iconify-icon class="inline-block mr-1" icon="ph:shield-check-light"></iconify-icon>{{ t('profile.authNote') }}</p>
          </div>
        </div>
        <div class="flex space-x-4">
          <button class="flex-1 py-3 border border-gray-100 rounded-xl text-gray-700 hover:bg-gray-50" @click="closeBindModal">{{ t('common.cancel') }}</button>
          <button class="flex-1 py-3 bg-[#8C7355] text-white rounded-xl hover:bg-[#765F45] flex items-center justify-center space-x-2 disabled:opacity-60" :disabled="authorizing" @click="confirmBind">
            <iconify-icon v-if="authorizing" class="animate-spin" icon="ph:arrows-clockwise-light"></iconify-icon>
            <span>{{ authorizing ? t('profile.authorizing') : t('profile.confirmBind') }}</span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="unbindModalOpen && selectedAccount" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
      <div class="modal-panel bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl">
        <h3 class="text-xl font-medium mb-2 text-red-600">{{ t('profile.unbindTitle') }}</h3>
        <p class="text-gray-600 text-sm mb-8">{{ t('profile.unbindDesc', { platform: selectedAccount.name }) }}</p>
        <div class="flex space-x-4">
          <button class="flex-1 py-3 border border-gray-100 rounded-xl text-gray-700 hover:bg-gray-50" @click="unbindModalOpen = false">{{ t('common.cancel') }}</button>
          <button class="flex-1 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600" @click="confirmUnbind">{{ t('profile.confirmUnbind') }}</button>
        </div>
      </div>
    </div>

    <div v-if="logoutModalOpen" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div class="modal-panel bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl">
        <h3 class="text-xl font-medium mb-2">{{ t('profile.logoutTitle') }}</h3>
        <p class="text-gray-600 text-sm mb-8">{{ t('profile.logoutDesc') }}</p>
        <div class="flex space-x-4">
          <button class="flex-1 py-3 border border-gray-100 rounded-xl text-gray-700 hover:bg-gray-50" @click="logoutModalOpen = false">{{ t('common.cancel') }}</button>
          <button class="flex-1 py-3 bg-[#8C7355] text-white rounded-xl hover:bg-[#765F45]" @click="logout">{{ t('profile.confirmLogout') }}</button>
        </div>
      </div>
    </div>

    <div v-if="toastText" class="fixed bottom-8 left-1/2 -translate-x-1/2 bg-black/80 text-white px-6 py-3 rounded-full text-sm z-[200]">{{ toastText }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useTheme } from '@/composables/useTheme'
import { localeStorageKey, supportedLocales, type SupportedLocale } from '@/i18n/locales'
import { bindProfileSocialAccount, CURRENT_PROFILE_USER_ID, getProfileMessages, getProfileSocialAccounts, getProfileUserInfo, logoutProfileAccount, mockProfileMessages, mockProfileSocialAccounts, mockProfileStats, unbindProfileSocialAccount, updateProfileInfo, type ProfileMessage, type ProfileSocialAccount, type ProfileStats, type ProfileUser } from '@/services/profileApi'

const { t, locale } = useI18n()
const { themeRootClass } = useTheme()
const languages = supportedLocales

const languageMenuOpen = ref(false)
const editModalOpen = ref(false)
const bindModalOpen = ref(false)
const unbindModalOpen = ref(false)
const logoutModalOpen = ref(false)
const authorizing = ref(false)
const toastText = ref('')
const bindAccountId = ref('')
const selectedAccount = ref<ProfileSocialAccount | null>(null)
const profileErrors = ref({ name: false, contact: false })
const profileAvatarInput = ref<HTMLInputElement | null>(null)
const editAvatarInput = ref<HTMLInputElement | null>(null)
const avatarCropCanvas = ref<HTMLCanvasElement | null>(null)
const avatarCropModalOpen = ref(false)
const avatarCropSource = ref('')
const avatarScale = ref(1)
const avatarOffset = ref({ x: 0, y: 0 })
const avatarDrag = ref({ active: false, x: 0, y: 0 })
let avatarImage: HTMLImageElement | null = null

const profile = ref<ProfileUser>({ name: t('user.name'), bio: t('profile.defaultBio'), contact: 'jue-wu@zendream.ai', avatar: '' })
const profileDraft = ref<ProfileUser>({ ...profile.value })
const profileStats = ref<ProfileStats>(mockProfileStats)
const messages = ref<ProfileMessage[]>(mockProfileMessages)
const socialAccounts = ref<ProfileSocialAccount[]>(mockProfileSocialAccounts)

const currentLanguage = computed(() => languages.find((language) => language.key === locale.value) ?? languages[0])

function changeLanguage(language: SupportedLocale) {
  locale.value = language
  window.localStorage.setItem(localeStorageKey, language)
  languageMenuOpen.value = false
  toast(t('profile.toast.languageChanged', { language: currentLanguage.value.nativeLabel }))
}

function openEditProfile() {
  profileDraft.value = { ...profile.value }
  profileErrors.value = { name: false, contact: false }
  avatarCropSource.value = ''
  avatarScale.value = 1
  avatarOffset.value = { x: 0, y: 0 }
  avatarImage = null
  avatarCropModalOpen.value = false
  editModalOpen.value = true
}

async function saveProfile() {
  const draft = profileDraft.value
  profileErrors.value = {
    name: draft.name.trim().length < 2 || draft.name.trim().length > 20,
    contact: Boolean(draft.contact.trim()) && !draft.contact.includes('@') && draft.contact.trim().length < 5
  }
  if (profileErrors.value.name || profileErrors.value.contact) return
  const response = await updateProfileInfo({ profile: { name: draft.name.trim(), bio: draft.bio.trim(), contact: draft.contact.trim(), avatar: draft.avatar }, ...profileRequest() })
  if (response.success) profile.value = response.data.profile
  editModalOpen.value = false
  toast(t('profile.toast.profileSaved'))
}

async function uploadProfileAvatar(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  const avatar = await readImageFile(file)
  const nextProfile = { ...profile.value, avatar }
  const response = await updateProfileInfo({ profile: nextProfile, ...profileRequest() })
  profile.value = response.success ? response.data.profile : nextProfile
  toast(t('profile.toast.avatarUpdated'))
}

function loadAvatarPreview(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  input.value = ''
  openAvatarCrop(file)
}

function handleAvatarDrop(event: DragEvent) {
  const file = event.dataTransfer?.files?.[0]
  if (file) openAvatarCrop(file)
}

function openAvatarCrop(file: File) {
  readImageFile(file).then((source) => {
    avatarCropSource.value = source
    avatarScale.value = 1
    avatarOffset.value = { x: 0, y: 0 }
    avatarCropModalOpen.value = true
    nextTick(() => loadAvatarCropImage(source))
  })
}

function resetAvatar() {
  profileDraft.value.avatar = ''
  avatarCropSource.value = ''
  avatarImage = null
  avatarCropModalOpen.value = false
  toast(t('profile.toast.avatarReset'))
}

function resetAvatarCrop() {
  avatarScale.value = 1
  avatarOffset.value = { x: 0, y: 0 }
  redrawAvatarCrop()
}

function adjustAvatarScale(delta: number) {
  avatarScale.value = Math.max(1, Math.min(2.8, Number((avatarScale.value + delta).toFixed(2))))
  redrawAvatarCrop()
}

function readImageFile(file: File) {
  return new Promise<string>((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.readAsDataURL(file)
  })
}

function loadAvatarCropImage(source: string) {
  const image = new Image()
  image.onload = () => {
    avatarImage = image
    redrawAvatarCrop()
  }
  image.src = source
}

function redrawAvatarCrop() {
  const canvas = avatarCropCanvas.value
  if (!canvas || !avatarImage) return
  const context = canvas.getContext('2d')
  if (!context) return
  const size = canvas.width
  const imageWidth = avatarImage.naturalWidth || avatarImage.width
  const imageHeight = avatarImage.naturalHeight || avatarImage.height
  const fittedScale = Math.max(size / imageWidth, size / imageHeight) * avatarScale.value
  const drawWidth = imageWidth * fittedScale
  const drawHeight = imageHeight * fittedScale
  const maxOffsetX = Math.max(0, (drawWidth - size) / 2)
  const maxOffsetY = Math.max(0, (drawHeight - size) / 2)
  avatarOffset.value = {
    x: Math.max(-maxOffsetX, Math.min(maxOffsetX, avatarOffset.value.x)),
    y: Math.max(-maxOffsetY, Math.min(maxOffsetY, avatarOffset.value.y))
  }
  context.clearRect(0, 0, size, size)
  context.fillStyle = '#F0EDE5'
  context.fillRect(0, 0, size, size)
  context.drawImage(avatarImage, (size - drawWidth) / 2 + avatarOffset.value.x, (size - drawHeight) / 2 + avatarOffset.value.y, drawWidth, drawHeight)
}

function exportAvatarCrop() {
  if (!avatarImage || !avatarCropCanvas.value) return profileDraft.value.avatar
  redrawAvatarCrop()
  return avatarCropCanvas.value.toDataURL('image/png')
}

function applyAvatarCrop() {
  profileDraft.value.avatar = exportAvatarCrop()
  avatarCropModalOpen.value = false
  avatarCropSource.value = ''
  avatarImage = null
  toast(t('profile.toast.avatarLoaded'))
}

function cancelAvatarCrop() {
  avatarCropModalOpen.value = false
  avatarCropSource.value = ''
  avatarImage = null
}

function startAvatarDrag(event: PointerEvent) {
  if (!avatarImage) return
  avatarDrag.value = { active: true, x: event.clientX, y: event.clientY }
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}

function dragAvatarCrop(event: PointerEvent) {
  if (!avatarDrag.value.active || !avatarCropCanvas.value) return
  const rect = avatarCropCanvas.value.getBoundingClientRect()
  const scale = avatarCropCanvas.value.width / rect.width
  avatarOffset.value = {
    x: avatarOffset.value.x + (event.clientX - avatarDrag.value.x) * scale,
    y: avatarOffset.value.y + (event.clientY - avatarDrag.value.y) * scale
  }
  avatarDrag.value = { active: true, x: event.clientX, y: event.clientY }
  redrawAvatarCrop()
}

function stopAvatarDrag() {
  avatarDrag.value.active = false
}

async function markAllRead() {
  const response = await getProfileMessages({ ...profileRequest(), action: 'mark-all-read' })
  if (response.success) messages.value = response.data.messages
  toast(t('profile.toast.allRead'))
}

async function confirmClearMessages() {
  const response = await getProfileMessages({ ...profileRequest(), action: 'clear' })
  if (response.success) messages.value = response.data.messages
  toast(t('profile.toast.messagesCleared'))
}

async function removeMessage(id: number) {
  const response = await getProfileMessages({ ...profileRequest(), action: 'delete', messageId: id })
  if (response.success) messages.value = response.data.messages
  toast(t('profile.toast.messageDeleted'))
}

function openBindModal(account: ProfileSocialAccount) {
  selectedAccount.value = account
  bindAccountId.value = ''
  bindModalOpen.value = true
}

function closeBindModal() {
  bindModalOpen.value = false
  selectedAccount.value = null
  authorizing.value = false
}

async function confirmBind() {
  if (!selectedAccount.value) return
  const accountId = bindAccountId.value.trim()
  if (!accountId) {
    toast(t('profile.toast.accountRequired'))
    return
  }
  authorizing.value = true
  const response = await bindProfileSocialAccount({ ...profileRequest(), accountId: selectedAccount.value.id, handle: accountId })
  if (response.success) socialAccounts.value = response.data.accounts
  toast(t('profile.toast.bindSuccess', { platform: selectedAccount.value.name }))
  closeBindModal()
}

function openUnbindModal(account: ProfileSocialAccount) {
  selectedAccount.value = account
  unbindModalOpen.value = true
}

async function confirmUnbind() {
  if (!selectedAccount.value) return
  const platformName = selectedAccount.value.name
  const response = await unbindProfileSocialAccount({ ...profileRequest(), accountId: selectedAccount.value.id })
  if (response.success) socialAccounts.value = response.data.accounts
  toast(t('profile.toast.unbindSuccess', { platform: platformName }))
  unbindModalOpen.value = false
  selectedAccount.value = null
}

async function logout() {
  await logoutProfileAccount(profileRequest())
  logoutModalOpen.value = false
  toast(t('profile.toast.logout'))
}

function accountHandleText(account: ProfileSocialAccount) {
  if (!account.bound) return t('profile.unbound')
  return account.handle || t('profile.bound')
}

function profileRequest() {
  return { memory: '2048', userId: CURRENT_PROFILE_USER_ID }
}

async function loadProfilePage() {
  const [userResponse, messageResponse, socialAccountResponse] = await Promise.all([
    getProfileUserInfo(profileRequest()),
    getProfileMessages(profileRequest()),
    getProfileSocialAccounts(profileRequest())
  ])
  if (userResponse.success) {
    profile.value = userResponse.data.profile
    profileStats.value = userResponse.data.stats
  }
  if (messageResponse.success) messages.value = messageResponse.data.messages
  if (socialAccountResponse.success) socialAccounts.value = socialAccountResponse.data.accounts
}

onMounted(loadProfilePage)

function toast(message: string) {
  toastText.value = message
  window.setTimeout(() => { toastText.value = '' }, 2200)
}
</script>

<style scoped>
.profile-page.theme-morning {
  background: #F9F8F4;
  color: #2D2D2D;
}
.profile-page.theme-evening {
  background: #1A1A1A;
  color: #E5E1D8;
}
.profile-page.theme-auto {
  background: linear-gradient(135deg, #F9F8F4 0%, #F0EDE5 54%, #E8EDF3 100%);
  color: #2D2D2D;
}
.profile-page.theme-evening .zen-card,
.profile-page.theme-evening .modal-panel,
.profile-page.theme-evening .profile-control {
  background-color: #242424;
  border-color: #333;
  color: #E5E1D8;
}
.profile-page.theme-evening input,
.profile-page.theme-evening textarea {
  background-color: #2D2D2D;
  border-color: #444;
  color: #fff;
}
.profile-page.theme-evening .message-item,
.profile-page.theme-evening .bg-white {
  background-color: #242424;
}
.profile-page.theme-evening .text-gray-800,
.profile-page.theme-evening .text-gray-700,
.profile-page.theme-evening .text-gray-600,
.profile-page.theme-evening .text-gray-500 {
  color: #D4C6A9;
}
</style>