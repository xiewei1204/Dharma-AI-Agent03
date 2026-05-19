export type WorkStatus = '已发布' | '未发布'

export type CreationWork = {
  id: number
  title: string
  type: string
  status: WorkStatus
  time: string
  image: string
  ratio: string
  views: string
  prompt: string
  channels: string[]
}

export type CreationStats = {
  totalWorks: string
  totalViews: string
  totalLikes: string
  publishedCount: string
  totalWorksTrend: string
  totalViewsTrend: string
  totalLikesTrend: string
  publishedTrend: string
}

export type CreationBaseRequest = {
  memory: string
  userId: string
}

export type CreationListRequest = CreationBaseRequest & {
  keyword?: string
  types?: string[]
  statuses?: WorkStatus[]
}

export type CreationDetailRequest = CreationBaseRequest & {
  workId: number | string
}

export type CreationStatsResponse = {
  success: boolean
  data: CreationStats
}

export type CreationListResponse = {
  success: boolean
  data: {
    items: CreationWork[]
    total: number
    memory: string
    userId: string
    keyword?: string
    types?: string[]
    statuses?: WorkStatus[]
  }
}

export type CreationDetailResponse = {
  success: boolean
  data: {
    work: CreationWork
  }
}

export type CreationDeleteResponse = {
  success: boolean
  data: {
    workId: number | string
    deleted: boolean
    message: string
  }
}

const DEFAULT_API_BASE_URL = 'http://127.0.0.1'
const API_BASE_STORAGE_KEY = 'zendream_api_base_url'
const API_TIMEOUT_MS = 1200
const DEFAULT_MEMORY = '2048'
export const CURRENT_USER_ID = 'user-001'

export const mockCreationWorks: CreationWork[] = [
  { id: 0, title: '晨钟偈语卡', type: '法语卡片', status: '已发布', time: '2026-05-05 09:30', image: '/assets/dharma-card/卡片-南传-1：1.png', ratio: '1:1', views: '1.2k', channels: ['Line', 'Facebook'], prompt: '以清晨钟声与金色佛塔为背景，生成一句适合日签传播的简洁法语卡片。' },
  { id: 1, title: '泰式禅意油画', type: '佛教海报', status: '未发布', time: '2026-05-05 10:00', image: '/assets/creations/01.png', ratio: '3:4', views: '0', channels: [], prompt: '钢笔手绘风格，油画上色，厚涂笔触，一座泰国佛教风格的寺院，有一棵椰子树，一个南传小乘佛教的僧人再打扫，人和寺庙和树都很小，空间大量留白，泰国佛教的异域风情兼具一种空的意境，油画 细节逼真，极繁主义，空灵感，禅意，背景故意留白。' },
  { id: 2, title: '排队化缘禅院', type: '佛教海报', status: '未发布', time: '2026-05-05 11:00', image: '/assets/creations/02.png', ratio: '3:4', views: '0', channels: [], prompt: '一座南传小乘佛教风格的寺院，有一棵椰子树，几个南传小乘佛教的僧人排队出行化缘，人和寺庙和树都很小，空间大量留白，泰国佛教的异域风情兼具一种空的意境，油画。' },
  { id: 3, title: '曼谷水上市场', type: '佛教海报', status: '已发布', time: '2026-05-05 12:00', image: '/assets/creations/03.png', ratio: '3:4', views: '1.8k', channels: ['YouTube', 'Facebook'], prompt: '繁华的泰国曼谷水上市场 高品质细节，超高清分辨率，最佳品质，笔触清晰，高饱和度，光影对比，电影质感。' },
  { id: 4, title: '赛博禅心', type: '禅意视频', status: '已发布', time: '2026-05-05 13:00', image: '/assets/creations/04.mp4', ratio: '3:4', views: '2.2k', channels: ['TikTok', 'YouTube'], prompt: '赛博禅心|解构时空的量子诗学，身在赛博喧嚣里心向清净与温柔，一念安然。' },
  { id: 5, title: '数字佛国', type: '禅意视频', status: '已发布', time: '2026-05-05 14:00', image: '/assets/creations/05.mp4', ratio: '3:4', views: '3.0k', channels: ['YouTube', 'Instagram'], prompt: '禅境·数字佛国，佛若不渡我，我自渡自生！赛博风格佛祖，不断变换角度，科技感十足！' }
]

export function buildCreationsEndpoint(action: 'info' | 'list' | 'detail' | 'delete') {
  return `${getApiBaseUrl()}/creations/CreationsView/${action}`
}

export async function getCreationStats(request: Partial<CreationBaseRequest> = {}) {
  return requestCreationApi<CreationStatsResponse>('info', 'POST', { memory: DEFAULT_MEMORY, userId: CURRENT_USER_ID, ...request }, mockCreationStatsResponse)
}

export async function searchCreationWorks(request: Partial<CreationListRequest> = {}) {
  return requestCreationApi<CreationListResponse>('list', 'POST', { memory: DEFAULT_MEMORY, userId: CURRENT_USER_ID, ...request }, mockCreationListResponse)
}

export async function getCreationPublishDetail(request: Partial<CreationDetailRequest> & Pick<CreationDetailRequest, 'workId'>) {
  return requestCreationApi<CreationDetailResponse>('detail', 'POST', { memory: DEFAULT_MEMORY, userId: CURRENT_USER_ID, ...request }, mockCreationDetailResponse)
}

export async function deleteCreationWork(request: Partial<CreationDetailRequest> & Pick<CreationDetailRequest, 'workId'>) {
  return requestCreationApi<CreationDeleteResponse>('delete', 'DELETE', { memory: DEFAULT_MEMORY, userId: CURRENT_USER_ID, ...request }, mockCreationDeleteResponse)
}

function getApiBaseUrl() {
  return window.localStorage.getItem(API_BASE_STORAGE_KEY) || DEFAULT_API_BASE_URL
}

async function requestCreationApi<TResponse>(action: 'info' | 'list' | 'detail' | 'delete', method: 'POST' | 'DELETE', request: object, mockFactory: (request: any) => TResponse): Promise<TResponse> {
  try {
    const response = await fetchWithTimeout(buildCreationsEndpoint(action), {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json() as TResponse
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

function mockCreationStatsResponse(): CreationStatsResponse {
  return {
    success: true,
    data: {
      totalWorks: '128',
      totalViews: '45.2k',
      totalLikes: '3,842',
      publishedCount: '85',
      totalWorksTrend: '+12 本周',
      totalViewsTrend: '+5.4% 环比',
      totalLikesTrend: '互动率 8.5%',
      publishedTrend: '发布率 66%'
    }
  }
}

function mockCreationListResponse(request: CreationListRequest): CreationListResponse {
  const keyword = request.keyword?.trim().toLowerCase()
  const types = request.types ?? []
  const statuses = request.statuses ?? []
  const items = mockCreationWorks.filter((work) => {
    const searchMatched = !keyword || `${work.title} ${work.prompt} ${work.type}`.toLowerCase().includes(keyword)
    const typeMatched = types.length === 0 || types.includes(work.type)
    const statusMatched = statuses.length === 0 || statuses.includes(work.status)
    return searchMatched && typeMatched && statusMatched
  })

  return {
    success: true,
    data: {
      items,
      total: items.length,
      memory: request.memory,
      userId: request.userId,
      keyword: request.keyword,
      types: request.types,
      statuses: request.statuses
    }
  }
}

function mockCreationDetailResponse(request: CreationDetailRequest): CreationDetailResponse {
  const work = mockCreationWorks.find((item) => String(item.id) === String(request.workId)) ?? mockCreationWorks[0]
  return {
    success: true,
    data: { work }
  }
}

function mockCreationDeleteResponse(request: CreationDetailRequest): CreationDeleteResponse {
  return {
    success: true,
    data: {
      workId: request.workId,
      deleted: true,
      message: '删除成功'
    }
  }
}
