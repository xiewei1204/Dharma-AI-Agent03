export type ProfileUser = {
  name: string
  bio: string
  contact: string
  avatar: string
}

export type ProfileStats = {
  works: string
  likes: string
  following: string
  practiceDays: number
}

export type ProfileMessage = {
  id: number
  titleKey: string
  contentKey: string
  timeKey: string
  icon: string
  iconBg: string
  iconColor: string
  unread: boolean
}

export type ProfileSocialAccount = {
  id: string
  name: string
  icon: string
  color: string
  handle: string
  bound: boolean
}

export type ProfileBaseRequest = {
  memory: string
  userId: string
}

export type UpdateProfileRequest = ProfileBaseRequest & {
  profile: ProfileUser
}

export type ProfileMessageAction = 'list' | 'mark-all-read' | 'clear' | 'delete'

export type ProfileMessagesRequest = ProfileBaseRequest & {
  action?: ProfileMessageAction
  messageId?: number
}

export type BindSocialAccountRequest = ProfileBaseRequest & {
  accountId: string
  handle: string
}

export type UnbindSocialAccountRequest = ProfileBaseRequest & {
  accountId: string
}

export type ProfileApiResponse<TData> = {
  success: boolean
  data: TData
}

type ProfileAction = 'user-info' | 'edit-profile' | 'messages' | 'social-accounts' | 'social-bind' | 'social-unbind' | 'logout'

const DEFAULT_API_BASE_URL = 'http://127.0.0.1'
const API_BASE_STORAGE_KEY = 'zendream_api_base_url'
const API_TIMEOUT_MS = 1200
const DEFAULT_MEMORY = '2048'
export const CURRENT_PROFILE_USER_ID = 'user-001'

export const mockProfileUser: ProfileUser = {
  name: 'Juewu Practitioner',
  bio: 'Using AI as my brush and Zen as my heart, I aspire to cultivate a digital pure land with all beings.',
  contact: 'jue-wu@zendream.ai',
  avatar: ''
}

export const mockProfileStats: ProfileStats = {
  works: '128',
  likes: '3.5k',
  following: '89',
  practiceDays: 524
}

export const mockProfileMessages: ProfileMessage[] = [
  { id: 1, titleKey: 'profile.messagesData.generatedTitle', contentKey: 'profile.messagesData.generatedContent', timeKey: 'profile.messagesData.generatedTime', icon: 'ph:sparkle-light', iconBg: 'bg-blue-50', iconColor: 'text-blue-500', unread: true },
  { id: 2, titleKey: 'profile.messagesData.publishedTitle', contentKey: 'profile.messagesData.publishedContent', timeKey: 'profile.messagesData.publishedTime', icon: 'ph:check-circle-light', iconBg: 'bg-green-50', iconColor: 'text-green-500', unread: false },
  { id: 3, titleKey: 'profile.messagesData.updateTitle', contentKey: 'profile.messagesData.updateContent', timeKey: 'profile.messagesData.updateTime', icon: 'ph:info-light', iconBg: 'bg-orange-50', iconColor: 'text-orange-500', unread: false }
]

export const mockProfileSocialAccounts: ProfileSocialAccount[] = [
  { id: 'youtube', name: 'YouTube', icon: 'ri:youtube-fill', color: '#FF0000', handle: '@Zen_Master_01', bound: true },
  { id: 'tiktok', name: 'TikTok', icon: 'ri:tiktok-fill', color: '#000000', handle: '', bound: true },
  { id: 'facebook', name: 'Facebook', icon: 'ri:facebook-box-fill', color: '#1877F2', handle: '', bound: false },
  { id: 'instagram', name: 'Instagram', icon: 'ri:instagram-fill', color: '#E4405F', handle: '', bound: false }
]

let mockUserState: ProfileUser = { ...mockProfileUser }
let mockMessageState: ProfileMessage[] = mockProfileMessages.map((message) => ({ ...message }))
let mockSocialAccountState: ProfileSocialAccount[] = mockProfileSocialAccounts.map((account) => ({ ...account }))

export function getProfileUserInfo(request: Partial<ProfileBaseRequest> = {}) {
  const payload = normalizeBaseRequest(request)
  return requestProfileApi('user-info', payload, () => ({ success: true, data: { profile: mockUserState, stats: mockProfileStats } }))
}

export function updateProfileInfo(request: Omit<UpdateProfileRequest, 'memory' | 'userId'> & Partial<ProfileBaseRequest>) {
  const payload = { ...normalizeBaseRequest(request), profile: request.profile }
  return requestProfileApi('edit-profile', payload, () => {
    mockUserState = { ...request.profile }
    return { success: true, data: { profile: mockUserState, message: 'profileUpdated' } }
  })
}

export function getProfileMessages(request: Partial<ProfileMessagesRequest> = {}) {
  const payload = { ...normalizeBaseRequest(request), action: request.action ?? 'list', messageId: request.messageId }
  return requestProfileApi('messages', payload, () => {
    if (payload.action === 'mark-all-read') {
      mockMessageState = mockMessageState.map((message) => ({ ...message, unread: false }))
    }
    if (payload.action === 'clear') {
      mockMessageState = []
    }
    if (payload.action === 'delete' && payload.messageId) {
      mockMessageState = mockMessageState.filter((message) => message.id !== payload.messageId)
    }
    return { success: true, data: { messages: mockMessageState } }
  })
}

export function getProfileSocialAccounts(request: Partial<ProfileBaseRequest> = {}) {
  const payload = normalizeBaseRequest(request)
  return requestProfileApi('social-accounts', payload, () => ({ success: true, data: { accounts: mockSocialAccountState } }))
}

export function bindProfileSocialAccount(request: Omit<BindSocialAccountRequest, 'memory' | 'userId'> & Partial<ProfileBaseRequest>) {
  const payload = { ...normalizeBaseRequest(request), accountId: request.accountId, handle: request.handle }
  return requestProfileApi('social-bind', payload, () => {
    mockSocialAccountState = mockSocialAccountState.map((account) => account.id === request.accountId ? { ...account, bound: true, handle: normalizeHandle(request.handle) } : account)
    return { success: true, data: { accounts: mockSocialAccountState, account: mockSocialAccountState.find((account) => account.id === request.accountId) } }
  })
}

export function unbindProfileSocialAccount(request: Omit<UnbindSocialAccountRequest, 'memory' | 'userId'> & Partial<ProfileBaseRequest>) {
  const payload = { ...normalizeBaseRequest(request), accountId: request.accountId }
  return requestProfileApi('social-unbind', payload, () => {
    mockSocialAccountState = mockSocialAccountState.map((account) => account.id === request.accountId ? { ...account, bound: false, handle: '' } : account)
    return { success: true, data: { accounts: mockSocialAccountState, account: mockSocialAccountState.find((account) => account.id === request.accountId) } }
  })
}

export function logoutProfileAccount(request: Partial<ProfileBaseRequest> = {}) {
  const payload = normalizeBaseRequest(request)
  return requestProfileApi('logout', payload, () => ({ success: true, data: { logout: true, message: 'loggedOut' } }))
}

export function buildProfileEndpoint(action: ProfileAction) {
  return `${getApiBaseUrl()}/profile/ProfileView/${action}`
}

function getApiBaseUrl() {
  return window.localStorage.getItem(API_BASE_STORAGE_KEY) || DEFAULT_API_BASE_URL
}

function normalizeBaseRequest(request: Partial<ProfileBaseRequest>): ProfileBaseRequest {
  return {
    memory: request.memory ?? DEFAULT_MEMORY,
    userId: request.userId ?? CURRENT_PROFILE_USER_ID
  }
}

async function requestProfileApi<TRequest, TData>(action: ProfileAction, request: TRequest, mockFactory: () => ProfileApiResponse<TData>): Promise<ProfileApiResponse<TData>> {
  try {
    const response = await fetchWithTimeout(buildProfileEndpoint(action), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json() as ProfileApiResponse<TData>
  } catch {
    return new Promise((resolve) => window.setTimeout(() => resolve(mockFactory()), 500))
  }
}

async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit) {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), API_TIMEOUT_MS)
  try {
    return await fetch(input, { ...init, signal: controller.signal })
  } finally {
    window.clearTimeout(timeout)
  }
}

function normalizeHandle(handle: string) {
  const trimmedHandle = handle.trim()
  return trimmedHandle.startsWith('@') ? trimmedHandle : `@${trimmedHandle}`
}
