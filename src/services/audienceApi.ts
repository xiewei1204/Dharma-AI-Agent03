export type AudienceUser = { id: string; name: string; age: number; gender: string; contact: string; channel: string; time: string; tag: string; tags: string[]; note: string; history: { text: string; time: string }[] }
export type AudienceMetric = { label: string; value: string; hint?: string }
export type AutoTagGroup = { title: string; tags: { name: string; count: number; color: string }[] }
export type AutoRule = { title: string; desc: string }
export type ManualTag = { name: string; count: number; dot: string; icon: string; type: string }
export type PushTask = { title: string; type: string; time: string; people: string; read: string; click: string; status: string }
export type ConfigMetric = { label: string; value: string; text: string; border: string }
export type PushConfig = { id: number; name: string; desc: string; trigger: string; triggerColor: string; action: string; actionIcon: string; enabled: boolean; createdAt: string }
export type BotConfig = { running: boolean; autoLike: boolean; autoFollow: boolean; likeMin: number; likeMax: number; followCondition: string }
export type BotMetric = { label: string; value: string; color: string }
export type ReplyRule = { id: number; keywords: string; match: string; reply: string; enabled: boolean }

type ApiResponse<TData> = { success: boolean; data: TData }
type AudienceAction = 'users' | 'batch-tags' | 'private-message' | 'tag-rule' | 'tag' | 'tag-users' | 'push-data' | 'push-history' | 'push-task' | 'bot-status' | 'bot-config'

const DEFAULT_API_BASE_URL = 'http://127.0.0.1'
const API_BASE_STORAGE_KEY = 'zendream_api_base_url'
const API_TIMEOUT_MS = 1200
const DEFAULT_MEMORY = '2048'
export const CURRENT_AUDIENCE_USER_ID = 'user-001'

export const mockAudienceUsers: AudienceUser[] = [
  { id: 'YT_98213', name: '妙音同修', age: 32, gender: '女', contact: 'my***@gmail.com', channel: 'YouTube', time: '2026-04-30 09:12', tag: '禅修爱好者', tags: ['禅修爱好者', '法会常客', '义工意向'], note: '该同修对《金刚经》解析系列视频互动频繁，曾多次询问线下禅修班详情。', history: [{ text: '评论了视频《禅意生活：如何保持内心平静》', time: '2026-04-28 15:30' }, { text: '在 Facebook 咨询“五月禅修营”报名流程', time: '2026-04-25 10:12' }] },
  { id: 'FB_11204', name: '清净行者', age: 45, gender: '男', contact: '+886 912***456', channel: 'Facebook', time: '2026-04-30 08:45', tag: '捐献者', tags: ['捐献者', '资深居士'], note: '长期关注法会直播，对供灯和公益项目响应积极。', history: [{ text: '完成一次线上供灯', time: '2026-04-29 20:20' }, { text: '分享了佛教海报作品', time: '2026-04-26 09:12' }] },
  { id: 'TK_55620', name: '悟道小沙弥', age: 21, gender: '男', contact: 'tk_user_***', channel: 'TikTok', time: '2026-04-29 23:10', tag: '佛教初学者', tags: ['佛教初学者', '年轻受众'], note: '短视频互动高，适合推送入门课程和每日禅语。', history: [{ text: '收藏短视频《心经片段切片》', time: '2026-04-29 22:00' }, { text: '发送私信询问基础佛学课程', time: '2026-04-27 16:30' }] }
]

export const mockSyncMetrics: AudienceMetric[] = [{ label: '全平台信众', value: '12,405', hint: '较昨日 +246' }, { label: '今日新增同步', value: '1,245', hint: '5 个渠道' }, { label: '待标签分类', value: '318', hint: 'AI 建议可用' }, { label: '可批量触达', value: '8,920', hint: '活跃信众' }]
export const mockAutoTagGroups: AutoTagGroup[] = [{ title: '活跃度标签', tags: [{ name: '法会常客', count: 421, color: 'bg-green-50 text-green-600' }, { name: '每日打卡', count: 156, color: 'bg-blue-50 text-blue-600' }, { name: '潜水用户', count: 320, color: 'bg-gray-50 text-gray-600' }] }, { title: '兴趣标签', tags: [{ name: '禅修爱好', count: 678, color: 'bg-orange-50 text-orange-600' }, { name: '佛经研习', count: 234, color: 'bg-purple-50 text-purple-600' }, { name: '义工意向', count: 89, color: 'bg-red-50 text-red-600' }] }, { title: '身份标签', tags: [{ name: '捐献者', count: 210, color: 'bg-indigo-50 text-indigo-600' }, { name: '资深志愿者', count: 45, color: 'bg-teal-50 text-teal-600' }, { name: '初学者', count: 890, color: 'bg-amber-50 text-amber-600' }] }]
export const mockAutoRules: AutoRule[] = [{ title: '活跃度规则', desc: '根据近 30 天观看、评论、私信和法会参与频次自动分层。' }, { title: '兴趣规则', desc: '根据内容偏好和关键词行为识别禅修、佛经、义工等倾向。' }, { title: '身份规则', desc: '结合供奉、捐献、志愿报名和历史参与记录自动归类。' }]
export const mockManualTags: ManualTag[] = [{ name: '重点关注用户', count: 12, dot: 'bg-red-400', icon: 'ri:lotus-fill', type: '手动标签' }, { name: '线下法会预报名', count: 85, dot: 'bg-blue-400', icon: 'ph:hands-praying-light', type: '活动标签' }]
export const mockPushMetrics: AudienceMetric[] = [{ label: '今日发送', value: '1,245' }, { label: '待发送任务', value: '3' }, { label: '平均点击率', value: '24.2%' }, { label: '转化订阅数', value: '1,204' }]
export const mockPushTasks: PushTask[] = [{ title: '清晨禅修提醒', type: '即时推送', time: '2026-04-30 06:00', people: '1,245', read: '850', click: '320', status: '发送完毕' }, { title: '周末共修活动预告', type: '定时推送', time: '2026-04-29 18:00', people: '3,500', read: '2,100', click: '950', status: '发送完毕' }]
export const mockConfigMetrics: ConfigMetric[] = [{ label: '总配置数', value: '12', text: 'text-[#2D2D2D]', border: '' }, { label: '启用中', value: '8', text: 'text-green-600', border: 'border-l-4 border-green-500' }, { label: '已禁用', value: '4', text: 'text-gray-500', border: 'border-l-4 border-gray-300' }, { label: '最近运行', value: '156', text: 'text-[#8C7355]', border: '' }, { label: '预计影响人数', value: '12,405', text: 'text-[#8C7355]', border: '' }]
export const mockPushConfigs: PushConfig[] = [{ id: 1, name: '生日祝福推送', desc: '为生日信众发送温暖祝福', trigger: '生日当天 09:00', triggerColor: 'bg-pink-50 text-pink-600', action: '多渠道模板消息', actionIcon: 'ph:chat-text-light', enabled: true, createdAt: '2026-03-12' }, { id: 2, name: '节日法讯推送', desc: '基于佛教历法自动发送', trigger: '特定节气/节日', triggerColor: 'bg-orange-50 text-orange-600', action: 'AI 生成法句海报', actionIcon: 'ph:image-light', enabled: true, createdAt: '2026-03-15' }, { id: 3, name: '新关注欢迎礼包', desc: '引导新信众开启修行之旅', trigger: '初次关注', triggerColor: 'bg-blue-50 text-blue-600', action: '资源下载链接推送', actionIcon: 'ph:link-light', enabled: false, createdAt: '2026-04-01' }]
export const mockBotConfig: BotConfig = { running: true, autoLike: true, autoFollow: true, likeMin: 10, likeMax: 30, followCondition: '互动频率 > 5 次/周' }
export const mockBotMetrics: BotMetric[] = [{ label: '今日响应次数', value: '452', color: '' }, { label: '平均响应时间', value: '1.2s', color: '' }, { label: '解决问题率', value: '92%', color: 'text-green-600' }]
export const mockReplyRules: ReplyRule[] = [{ id: 1, keywords: '阿弥陀佛, 你好, 早上好', match: '精确匹配', reply: '阿弥陀佛，同修，愿你今日法喜充满。', enabled: true }, { id: 2, keywords: '地址, 法会, 怎么去', match: '模糊匹配', reply: '本寺院地址位于... 您可以乘坐... [发送地址位置卡片]', enabled: true }]

export function buildAudienceEndpoint(action: AudienceAction) {
  return `${getApiBaseUrl()}/audience/AudienceView/${action}`
}

export function searchAudienceUsers(request: Record<string, unknown> = {}) {
  return requestAudienceApi('users', 'POST', baseRequest(request), mockUsersResponse)
}
export function manageAudienceTags(request: Record<string, unknown>) {
  return requestAudienceApi('batch-tags', 'POST', baseRequest(request), (payload) => ({ success: true, data: { ...payload, updated: true } }))
}
export function sendAudiencePrivateMessage(request: Record<string, unknown>) {
  return requestAudienceApi('private-message', 'POST', baseRequest(request), (payload) => ({ success: true, data: { ...payload, sent: true, messageId: createId('msg') } }))
}
export function saveAudienceTagRule(request: Record<string, unknown>) {
  return requestAudienceApi('tag-rule', 'POST', baseRequest(request), (payload) => ({ success: true, data: { ...payload, saved: true, ruleId: createId('rule') } }))
}
export function saveAudienceTag(request: Record<string, unknown>) {
  return requestAudienceApi('tag', 'POST', baseRequest(request), (payload) => ({ success: true, data: { ...payload, saved: true, tagId: createId('tag') } }))
}
export function linkAudienceTagUsers(request: Record<string, unknown>) {
  return requestAudienceApi('tag-users', 'POST', baseRequest(request), (payload) => ({ success: true, data: { ...payload, linked: true } }))
}
export function getPushData(request: Record<string, unknown> = {}) {
  return requestAudienceApi('push-data', 'POST', baseRequest(request), () => ({ success: true, data: { metrics: mockPushMetrics, configMetrics: mockConfigMetrics } }))
}
export function getPushHistory(request: Record<string, unknown> = {}) {
  return requestAudienceApi('push-history', 'POST', baseRequest(request), () => ({ success: true, data: { items: mockPushTasks } }))
}
export function submitPushTask(request: Record<string, unknown>) {
  return requestAudienceApi('push-task', 'POST', baseRequest(request), (payload) => ({ success: true, data: { ...payload, taskId: createId('push'), status: '待发送' } }))
}
export function toggleAudienceBot(request: Record<string, unknown>) {
  return requestAudienceApi('bot-status', 'POST', baseRequest(request), (payload) => ({ success: true, data: { ...payload, updated: true } }))
}
export function saveAudienceBotConfig(request: Record<string, unknown>) {
  return requestAudienceApi('bot-config', 'POST', baseRequest(request), (payload) => ({ success: true, data: { ...payload, saved: true, metrics: mockBotMetrics, replyRules: mockReplyRules } }))
}
export function getAudienceBotConfig(request: Record<string, unknown> = {}) {
  return requestAudienceApi('bot-config', 'POST', baseRequest(request), () => ({ success: true, data: { config: mockBotConfig, metrics: mockBotMetrics, replyRules: mockReplyRules } }))
}

function getApiBaseUrl() {
  return window.localStorage.getItem(API_BASE_STORAGE_KEY) || DEFAULT_API_BASE_URL
}

function baseRequest(request: Record<string, unknown>) {
  return { memory: DEFAULT_MEMORY, userId: CURRENT_AUDIENCE_USER_ID, ...request }
}

async function requestAudienceApi<TData>(action: AudienceAction, method: 'POST' | 'DELETE', request: Record<string, unknown>, mockFactory: (request: Record<string, unknown>) => ApiResponse<TData>): Promise<ApiResponse<TData>> {
  try {
    const response = await fetchWithTimeout(buildAudienceEndpoint(action), {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json() as ApiResponse<TData>
  } catch {
    return new Promise((resolve) => window.setTimeout(() => resolve(mockFactory(request)), 500))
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

function mockUsersResponse(request: Record<string, unknown>) {
  const channel = request.channel as string | undefined
  const gender = request.gender as string | undefined
  const date = request.date as string | undefined
  const users = mockAudienceUsers.filter((user) => {
    const channelMatched = !channel || channel === '全部渠道' || user.channel === channel
    const genderMatched = !gender || gender === '全部' || user.gender === gender
    const dateMatched = !date || user.time.startsWith(date)
    return channelMatched && genderMatched && dateMatched
  })
  return { success: true, data: { items: users, total: 1245, metrics: mockSyncMetrics } }
}

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`
}