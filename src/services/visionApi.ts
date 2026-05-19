export type VisionRoadmap = {
  time: string
  title: string
  desc: string
  detail: string
  progress: number
  icon: string
}

export type VisionRoadmapRequest = {
  memory: string
}

export type VisionApiResponse<TData> = {
  success: boolean
  data: TData
}

type VisionAction = 'roadmap'

const DEFAULT_API_BASE_URL = 'http://127.0.0.1'
const API_BASE_STORAGE_KEY = 'zendream_api_base_url'
const API_TIMEOUT_MS = 1200
const DEFAULT_MEMORY = '2048'

export const mockVisionRoadmap: VisionRoadmap[] = [
  { time: '2026 Q4', title: 'VR 禅修空间上线', desc: '支持全景沉浸式虚拟打坐与经幡转动模拟。', detail: '以 3D 场景、空间音频和 AI 引导师构建线上禅修空间，帮助信众跨地域参与共修。', progress: 42, icon: 'ph:virtual-reality-light' },
  { time: '2027 H1', title: '全球数字僧团社区', desc: '建立基于区块链的内容共创与确权体系。', detail: '连接寺院、创作者与信众，形成可追溯的数字法布施内容协作网络。', progress: 24, icon: 'ph:users-three-light' },
  { time: '2028', title: '通用禅意人工智能', desc: 'AI 将能够进行深度经文辩论与个性化修行指导。', detail: '面向个人修行路径提供长期陪伴式建议，支持经文问答、功课提醒和阶段性洞察。', progress: 12, icon: 'ph:sparkle-light' }
]

export function getVisionRoadmap(request: Partial<VisionRoadmapRequest> = {}) {
  const payload = normalizeRequest(request)
  return requestVisionApi('roadmap', payload, () => ({ success: true, data: { roadmap: mockVisionRoadmap } }))
}

export function buildVisionEndpoint(action: VisionAction) {
  return `${getApiBaseUrl()}/vision/visionView/${action}`
}

function getApiBaseUrl() {
  return window.localStorage.getItem(API_BASE_STORAGE_KEY) || DEFAULT_API_BASE_URL
}

function normalizeRequest(request: Partial<VisionRoadmapRequest>): VisionRoadmapRequest {
  return { memory: request.memory ?? DEFAULT_MEMORY }
}

async function requestVisionApi<TData>(action: VisionAction, request: VisionRoadmapRequest, mockFactory: () => VisionApiResponse<TData>): Promise<VisionApiResponse<TData>> {
  try {
    const response = await fetchWithTimeout(buildVisionEndpoint(action), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json() as VisionApiResponse<TData>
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
