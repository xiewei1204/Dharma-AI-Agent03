export type StudioModuleKey = 'DharmaCardView' | 'PosterView' | 'ZenVideoView' | 'ShortVideoSliceView'
export type StudioApiAction = 'review' | 'publish'

export type StudioApiRequest = {
  requestId: string
  module: StudioModuleKey
  action: StudioApiAction
  contentType: string
  title: string
  description?: string
  assetUrl?: string
  selectedPlatforms?: string[]
  coverUrl?: string
  tags?: string[]
  payload?: Record<string, unknown>
}

export type StudioApiResponse = {
  success: boolean
  data: {
    buildId?: string
    reviewId?: string
    publishId?: string
    appName?: string
    score?: number
    conclusion?: string
    details?: string[]
    platforms?: string[]
    message?: string
  }
}

const DEFAULT_API_BASE_URL = 'http://127.0.0.1'
const API_BASE_STORAGE_KEY = 'zendream_api_base_url'
const API_TIMEOUT_MS = 1200

const moduleAppName: Record<StudioModuleKey, string> = {
  DharmaCardView: 'dharma-card',
  PosterView: 'buddhist-poster',
  ZenVideoView: 'zen-video',
  ShortVideoSliceView: 'short-video-slice'
}

export function getStudioApiBaseUrl() {
  return window.localStorage.getItem(API_BASE_STORAGE_KEY) || DEFAULT_API_BASE_URL
}

export function setStudioApiBaseUrl(baseUrl: string) {
  window.localStorage.setItem(API_BASE_STORAGE_KEY, baseUrl.replace(/\/$/, ''))
}

export function buildStudioEndpoint(module: StudioModuleKey, action: StudioApiAction) {
  return `${getStudioApiBaseUrl()}/studio/${module}/${action}`
}

export async function submitStudioContentReview(request: Omit<StudioApiRequest, 'action' | 'requestId'>) {
  return requestStudioApi({ ...request, action: 'review', requestId: createRequestId('review') })
}

export async function publishStudioContent(request: Omit<StudioApiRequest, 'action' | 'requestId'>) {
  return requestStudioApi({ ...request, action: 'publish', requestId: createRequestId('publish') })
}

export function isStudioApiSucceeded(response: StudioApiResponse) {
  return response.success
}

export function getStudioApiDetails(response: StudioApiResponse, successFallback: string[], failureFallback: string[]) {
  const details = response.data.details
  if (details?.length) return details
  return isStudioApiSucceeded(response) ? successFallback : failureFallback
}

async function requestStudioApi(request: StudioApiRequest): Promise<StudioApiResponse> {
  const endpoint = buildStudioEndpoint(request.module, request.action)
  try {
    const response = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json() as StudioApiResponse
  } catch {
    return mockStudioApiResponse(request)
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

function mockStudioApiResponse(request: StudioApiRequest): Promise<StudioApiResponse> {
  const failed = shouldMockFail(request)
  const buildId = crypto.randomUUID()
  const instanceId = crypto.randomUUID()
  const platformText = request.selectedPlatforms?.length ? request.selectedPlatforms.join('、') : '未选择平台'
  const details = request.action === 'review'
    ? failed
      ? ['REST Mock：服务端未就绪，已返回审核失败结构。', '检测到内容可能存在平台规范风险，建议回退修改后重新审核。', `请求模块：${request.module}，请求 ID：${request.requestId}`]
      : ['REST Mock：服务端未就绪，已返回审核成功结构。', '内容合规、版权与平台敏感词检查通过。', `审核任务 buildId：${buildId}`]
    : failed
      ? ['REST Mock：服务端未就绪，已返回发布失败结构。', `失败平台：${request.selectedPlatforms?.[0] || 'Unknown'}`, '可保留当前发布配置，稍后重新提交。']
      : ['REST Mock：服务端未就绪，已返回发布成功结构。', `已模拟同步发布到：${platformText}`, `发布任务 buildId：${buildId}`]

  const response: StudioApiResponse = {
    success: !failed,
    data: {
      buildId,
      reviewId: request.action === 'review' ? instanceId : undefined,
      publishId: request.action === 'publish' ? instanceId : undefined,
      appName: moduleAppName[request.module],
      score: failed ? 68 : 96,
      conclusion: failed ? (request.action === 'review' ? '审核失败' : '发布失败') : (request.action === 'review' ? '审核成功' : '发布成功'),
      details,
      platforms: request.selectedPlatforms,
      message: failed ? (request.action === 'review' ? '审核失败' : '发布失败') : '成功'
    }
  }

  return new Promise((resolve) => window.setTimeout(() => resolve(response), 650))
}

function shouldMockFail(request: StudioApiRequest) {
  const text = `${request.title} ${request.description ?? ''}`.toLowerCase()
  if (text.includes('fail') || text.includes('失败')) return true
  if (request.action === 'publish' && (!request.selectedPlatforms || request.selectedPlatforms.length === 0)) return true
  return false
}

function createRequestId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`
}
