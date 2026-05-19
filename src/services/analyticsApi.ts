export type AnalyticsRangeKey = '7d' | '28d' | '60d' | 'custom'
export type AnalyticsChannelKey = 'all' | 'YouTube' | 'TikTok' | 'FB' | 'Ins' | 'Line'
export type AnalyticsFilterRequest = {
  memory: string
  range: AnalyticsRangeKey
  channel: AnalyticsChannelKey
  customRange?: { start: string; end: string }
}
export type AnalyticsSuggestion = { title: string; analysis: string; suggestion: string; expectation: string; border: string; text: string; iconText: string }
export type AnalyticsSummaryCard = { icon: string; value: string; label: string; delta: string; accent: string; metaA: { label: string; value: string }; metaB: { label: string; value: string } }
export type AnalyticsCompositionItem = { name: string; value: number; percent: string; dot: string; color: string }
export type AnalyticsTrendPoint = { label: string; value: number }
export type AnalyticsRegion = { name: string; value: string; count: number; color: string }
export type AnalyticsGrowthPoint = { date: string; newFans: number; net: number }
export type AnalyticsActiveHour = { hour: number; value: number }
export type AnalyticsTopWork = { id: string; title: string; date: string; type: string; views: string; likes: string; comments: string; cover: string; badge: string; channels: string[] }

export type AnalyticsResponse<TData> = {
  success: boolean
  data: TData
}

type AnalyticsAction = 'suggestions' | 'summary' | 'publish' | 'regions' | 'growth' | 'active-hours' | 'top-works' | 'export'

const DEFAULT_API_BASE_URL = 'http://127.0.0.1'
const API_BASE_STORAGE_KEY = 'zendream_api_base_url'
const API_TIMEOUT_MS = 1200
const DEFAULT_MEMORY = '2048'

export const mockSuggestions: Record<AnalyticsChannelKey, AnalyticsSuggestion[]> = {
  all: [{ title: '最佳发布时间', analysis: '20:00 - 21:30 为流量巅峰', suggestion: '建议在该时段发布长视频作品', expectation: '互动率提升 32%', border: 'border-l-amber-400 bg-amber-50/10', text: 'text-amber-800', iconText: 'text-amber-500' }, { title: '内容类型推荐', analysis: '短视频完播率达 68%', suggestion: '增加“禅茶一味”系列产出', expectation: '粉丝转化提升 2.5倍', border: 'border-l-blue-400 bg-blue-50/10', text: 'text-blue-800', iconText: 'text-blue-500' }, { title: '互动转化策略', analysis: '评论区高频疑问增加', suggestion: '针对日常修行题材开启直播', expectation: '核心信众留存提升 15%', border: 'border-l-emerald-400 bg-emerald-50/10', text: 'text-emerald-800', iconText: 'text-emerald-500' }],
  YouTube: [{ title: '长视频优化', analysis: '4K 画质视频完播率更高', suggestion: '提升后期剪辑质量，加入中英双语字幕', expectation: '全球点击率提升 20%', border: 'border-l-red-400 bg-red-50/10', text: 'text-red-800', iconText: 'text-red-500' }, { title: 'SEO 关键词', analysis: 'Mindfulness 搜索量上升', suggestion: '标题和描述中增加英文禅修关键词', expectation: '搜索推荐位占比提升 15%', border: 'border-l-red-400 bg-red-50/10', text: 'text-red-800', iconText: 'text-red-500' }, { title: '社区互动', analysis: '投票帖参与度极高', suggestion: '每周发布 2 次社区投票', expectation: '频道活跃度提升 10%', border: 'border-l-red-400 bg-red-50/10', text: 'text-red-800', iconText: 'text-red-500' }],
  TikTok: [{ title: '热门音频', analysis: '空灵系音乐近期流行', suggestion: '使用热门禅意音频作为背景乐', expectation: '推荐流曝光量提升 45%', border: 'border-l-zinc-400 bg-zinc-50/10', text: 'text-zinc-800', iconText: 'text-zinc-500' }, { title: '快节奏剪辑', analysis: '前 3 秒跳出率较高', suggestion: '将视觉冲击力强的佛像画面放在开头', expectation: '完播率提升 18%', border: 'border-l-zinc-400 bg-zinc-50/10', text: 'text-zinc-800', iconText: 'text-zinc-500' }, { title: '合拍挑战', analysis: '粉丝喜欢参与互动', suggestion: '发起 #一分钟禅定 挑战赛', expectation: '裂变增长率提升 30%', border: 'border-l-zinc-400 bg-zinc-50/10', text: 'text-zinc-800', iconText: 'text-zinc-500' }],
  FB: [{ title: '社群运营', analysis: '小组内分享转化率最高', suggestion: '将作品转发至相关小组', expectation: '主页访问量提升 25%', border: 'border-l-blue-400 bg-blue-50/10', text: 'text-blue-800', iconText: 'text-blue-500' }, { title: '文字力量', analysis: '深读类文字长帖受众稳定', suggestion: '视频配合 300 字以上感悟文字发布', expectation: '分享次数提升 12%', border: 'border-l-blue-400 bg-blue-50/10', text: 'text-blue-800', iconText: 'text-blue-500' }, { title: '活动预约', analysis: 'Events 功能使用率低', suggestion: '利用 Event 预告线上共修活动', expectation: '活动参与人数提升 40%', border: 'border-l-blue-400 bg-blue-50/10', text: 'text-blue-800', iconText: 'text-blue-500' }],
  Ins: [{ title: '视觉美学', analysis: '九宫格布局影响关注率', suggestion: '保持色调一致，采用极简主义排版', expectation: '主页关注转化提升 15%', border: 'border-l-pink-400 bg-pink-50/10', text: 'text-pink-800', iconText: 'text-pink-500' }, { title: 'Reels 爆发', analysis: 'Reels 权重目前处于高位', suggestion: '将 15s 以内精选片段发布至 Reels', expectation: '触达量增长 50%', border: 'border-l-pink-400 bg-pink-50/10', text: 'text-pink-800', iconText: 'text-pink-500' }, { title: '快拍互动', analysis: 'Stories 贴纸点击率高', suggestion: '使用提问贴纸收集信众困惑', expectation: '私域流量导向提升 20%', border: 'border-l-pink-400 bg-pink-50/10', text: 'text-pink-800', iconText: 'text-pink-500' }],
  Line: [{ title: '精准推送', analysis: '一对一回复最能建立信任', suggestion: '利用官方号群发功能推送每日法语', expectation: '用户黏性提升 35%', border: 'border-l-green-400 bg-green-50/10', text: 'text-green-800', iconText: 'text-green-500' }, { title: '图文卡片', analysis: 'Rich Message 点击率优于纯文本', suggestion: '定制专属禅意图文消息按钮', expectation: '官网导流提升 25%', border: 'border-l-green-400 bg-green-50/10', text: 'text-green-800', iconText: 'text-green-500' }, { title: '签到活动', analysis: '粉丝喜欢福利反馈', suggestion: '设置每日签到领取禅意壁纸活动', expectation: '每日开启率提升 18%', border: 'border-l-green-400 bg-green-50/10', text: 'text-green-800', iconText: 'text-green-500' }]
}

export const mockSummaryCards: AnalyticsSummaryCard[] = [{ icon: 'ph:users-four-light', value: '842.5K', label: '总粉丝数', delta: '+15.2%', accent: 'text-[#8C7355]', metaA: { label: '新增粉', value: '42.1K' }, metaB: { label: '活跃率', value: '68%' } }, { icon: 'logos:youtube-icon', value: '128.4K', label: 'YouTube 浏览量', delta: '+12.4%', accent: '', metaA: { label: '点赞', value: '12K' }, metaB: { label: '评论', value: '842' } }, { icon: 'logos:tiktok-icon', value: '452.1K', label: 'TikTok 浏览量', delta: '+24.8%', accent: '', metaA: { label: '分享', value: '45K' }, metaB: { label: '新增粉', value: '3.2K' } }, { icon: 'logos:facebook', value: '84.5K', label: 'Facebook 浏览量', delta: '-2.1%', accent: '', metaA: { label: '点赞', value: '5.1K' }, metaB: { label: '互动', value: '1.2K' } }, { icon: 'skill-icons:instagram', value: '96.2K', label: 'Instagram 浏览量', delta: '+8.7%', accent: '', metaA: { label: '收藏', value: '3.4K' }, metaB: { label: '转发', value: '890' } }, { icon: 'logos:line', value: '32.1K', label: 'Line 点击量', delta: '持平', accent: '', metaA: { label: '群聊转发', value: '5.6K' }, metaB: { label: '社群数', value: '124' } }]
export const mockComposition: AnalyticsCompositionItem[] = [{ name: '禅意视频', value: 58, percent: '40.8%', dot: 'bg-[#8C7355]', color: '#8C7355' }, { name: '佛系海报', value: 42, percent: '29.6%', dot: 'bg-[#D4C6A9]', color: '#D4C6A9' }, { name: '法句卡片', value: 28, percent: '19.7%', dot: 'bg-[#E5E1D8]', color: '#E5E1D8' }, { name: '其它', value: 14, percent: '9.9%', dot: 'bg-[#F0EDE5]', color: '#F0EDE5' }]
export const mockPublishTrend: AnalyticsTrendPoint[] = [{ label: 'W1', value: 28 }, { label: 'W2', value: 35 }, { label: 'W3', value: 32 }, { label: 'W4', value: 47 }]
export const mockRegions: AnalyticsRegion[] = [{ name: '中国', value: '8,500', count: 8500, color: '#8C7355' }, { name: '马来西亚', value: '3,200', count: 3200, color: '#A68D6F' }, { name: '新加坡', value: '2,100', count: 2100, color: '#C0A789' }, { name: '美国', value: '1,500', count: 1500, color: '#DAC1A3' }, { name: '台湾', value: '1,200', count: 1200, color: '#F4DBBD' }]
export const mockGrowthTrend: AnalyticsGrowthPoint[] = [{ date: '04-24', newFans: 820, net: 650 }, { date: '04-25', newFans: 932, net: 780 }, { date: '04-26', newFans: 1201, net: 980 }, { date: '04-27', newFans: 934, net: 810 }, { date: '04-28', newFans: 1590, net: 1200 }, { date: '04-29', newFans: 1330, net: 1100 }, { date: '04-30', newFans: 1620, net: 1400 }]
export const mockActiveHours: AnalyticsActiveHour[] = [12, 8, 5, 3, 2, 4, 15, 35, 45, 52, 60, 55, 62, 68, 72, 75, 82, 88, 95, 100, 92, 80, 65, 40].map((value, hour) => ({ hour, value }))
export const mockTopWorks: AnalyticsTopWork[] = [{ id: '1', title: '《心经》动画视听', date: '2026-04-12', type: '禅意视频', views: '245,800', likes: '12K', comments: '542', cover: 'https://modao.cc/agent-py/media/generated_images/2026-04-30/5b8cd536ed95491099faa842eac4637d.jpg#desc=Zen%20video%20cover', badge: 'bg-amber-50 text-amber-700', channels: ['logos:youtube-icon', 'logos:tiktok-icon'] }, { id: '2', title: '晨间佛语日签', date: '2026-04-25', type: '法语卡片', views: '182,100', likes: '8.4K', comments: '2.1K', cover: 'https://modao.cc/agent-py/media/generated_images/2026-04-30/61fb9ee78d2d4487a3922df3ca57fc9b.jpg#desc=Buddha%20poster%20cover', badge: 'bg-blue-50 text-blue-700', channels: ['logos:line', 'skill-icons:instagram'] }, { id: '3', title: '短视频智能切片', date: '2026-04-18', type: '禅意视频', views: '156,400', likes: '6.8K', comments: '418', cover: 'https://modao.cc/agent-py/media/generated_images/2026-04-30/d6fd847e9a164f9cad58dfe5d613761a.jpg#desc=Short%20video%20slice%20cover', badge: 'bg-amber-50 text-amber-700', channels: ['logos:tiktok-icon', 'skill-icons:instagram'] }]

export function buildAnalyticsEndpoint(action: AnalyticsAction) {
  return `${getApiBaseUrl()}/analytics/AnalyticsView/${action}`
}

export function getAnalyticsSuggestions(request: Partial<AnalyticsFilterRequest>) {
  return requestAnalyticsApi('suggestions', normalizeRequest(request), (payload) => ({ success: true, data: { items: mockSuggestions[payload.channel] } }))
}
export function getAnalyticsSummary(request: Partial<AnalyticsFilterRequest>) {
  return requestAnalyticsApi('summary', normalizeRequest(request), () => ({ success: true, data: { cards: mockSummaryCards } }))
}
export function getAnalyticsPublishStats(request: Partial<AnalyticsFilterRequest>) {
  return requestAnalyticsApi('publish', normalizeRequest(request), () => ({ success: true, data: { composition: mockComposition, trend: mockPublishTrend, total: 142, note: '本月长视频产出增加 15%，带动全渠道播放量增长 22%。' } }))
}
export function getAnalyticsRegions(request: Partial<AnalyticsFilterRequest>) {
  return requestAnalyticsApi('regions', normalizeRequest(request), () => ({ success: true, data: { regions: mockRegions } }))
}
export function getAnalyticsGrowth(request: Partial<AnalyticsFilterRequest>) {
  return requestAnalyticsApi('growth', normalizeRequest(request), () => ({ success: true, data: { points: mockGrowthTrend } }))
}
export function getAnalyticsActiveHours(request: Partial<AnalyticsFilterRequest>) {
  return requestAnalyticsApi('active-hours', normalizeRequest(request), () => ({ success: true, data: { hours: mockActiveHours } }))
}
export function getAnalyticsTopWorks(request: Partial<AnalyticsFilterRequest>) {
  return requestAnalyticsApi('top-works', normalizeRequest(request), () => ({ success: true, data: { items: mockTopWorks } }))
}
export function exportAnalyticsReport(request: Partial<AnalyticsFilterRequest>) {
  return requestAnalyticsApi('export', normalizeRequest(request), (payload) => ({ success: true, data: { exportId: createId('export'), fileName: `zendream-analytics-${payload.range}-${payload.channel}.csv`, status: 'ready' } }))
}

function getApiBaseUrl() {
  return window.localStorage.getItem(API_BASE_STORAGE_KEY) || DEFAULT_API_BASE_URL
}

function shouldUseLocalMockData() {
  return !window.localStorage.getItem(API_BASE_STORAGE_KEY)
}

function normalizeRequest(request: Partial<AnalyticsFilterRequest>): AnalyticsFilterRequest {
  return { memory: DEFAULT_MEMORY, range: '28d', channel: 'all', ...request }
}

async function requestAnalyticsApi<TData>(action: AnalyticsAction, request: AnalyticsFilterRequest, mockFactory: (request: AnalyticsFilterRequest) => AnalyticsResponse<TData>): Promise<AnalyticsResponse<TData>> {
  if (shouldUseLocalMockData()) {
    return mockFactory(request)
  }
  try {
    const response = await fetchWithTimeout(buildAnalyticsEndpoint(action), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json() as AnalyticsResponse<TData>
  } catch {
    return mockFactory(request)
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

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`
}
