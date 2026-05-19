export type StudioTarget = 'dharma-card' | 'poster' | 'zen-video' | 'short-video-slice'

export type InspirationItem = {
  id: number
  title: string
  author: string
  avatar: string
  likes: string
  ratio: string
  image: string
  prompt: string
  time: string
  style: string
  aspect: string
  category: string
  target: StudioTarget
  moduleLabel: string
  mediaClass?: string
}

export type InspirationSearchRequest = {
  memory: string
  category?: string
  keyword?: string
}

export type InspirationSearchResponse = {
  success: boolean
  data: {
    items: InspirationItem[]
    total: number
    memory: string
    category?: string
    keyword?: string
  }
}

const DEFAULT_API_BASE_URL = 'http://127.0.0.1'
const API_BASE_STORAGE_KEY = 'zendream_api_base_url'
const API_TIMEOUT_MS = 1200
const DEFAULT_MEMORY = '2048'

export const mockInspirationItems: InspirationItem[] = [
  { id: 1, title: '夕阳下的清迈素贴寺', author: '禅境大师', avatar: '禅', likes: '2.5k', ratio: 'aspect-[9/16]', image: '/assets/inspiration/01.png', prompt: '夕阳下的清迈素贴寺金色佛塔，橙色与深蓝渐变天空，飞翔的孔明灯点缀，底部有莲花池倒影。', time: '2026年05月05日 10:00', style: '禅意风景', aspect: '9:16', category: 'featured', target: 'poster', moduleLabel: '佛教海报生成' },
  { id: 2, title: '僧人祈福老人', author: '妙音小筑', avatar: '妙', likes: '1.8k', ratio: 'aspect-square', image: '/assets/inspiration/02.png', prompt: '一个南传佛教僧人给一个当地老人祈福，一旁有棵椰子树，人很小，空间大量留白，冷色调，泰国佛教的异域风情兼具一种空的意境，油画。', time: '2026年05月05日 11:00', style: '油画', aspect: '1:1', category: 'realistic', target: 'dharma-card', moduleLabel: '佛语金句卡片' },
  { id: 3, title: '年轻如来佛祖', author: '清心馆', avatar: '清', likes: '3.2k', ratio: 'aspect-[9/16]', image: '/assets/inspiration/03.png', prompt: '3D渲染，一位额间有蓝色水滴形装饰的年轻如来佛祖，眼睛正常睁开，表情庄严神圣，中国人肌理，双手合十，卷曲发型，身体富态，佩戴多层精美珠串与华丽金饰项链，身着带有精致花纹的金色传统服饰，背景为泰国佛教圣地，经文，光线柔和营造神圣氛围，背景高级。', time: '2026年05月05日 12:00', style: '3D渲染', aspect: '9:16', category: 'featured', target: 'poster', moduleLabel: '佛教海报生成', mediaClass: 'object-contain object-center bg-[#F0EDE5]' },
  { id: 4, title: '泰国幸福生活', author: '法喜居士', avatar: '法', likes: '2.1k', ratio: 'aspect-[9/16]', image: '/assets/inspiration/04.png', prompt: '泰国的自然风光，民族特色，颜色亮丽，人民生活很幸福。', time: '2026年05月05日 13:00', style: '民族风光', aspect: '9:16', category: 'featured', target: 'poster', moduleLabel: '佛教海报生成' },
  { id: 5, title: '超现实佛祖山水', author: '步步生莲', avatar: '步', likes: '4.0k', ratio: 'aspect-square', image: '/assets/inspiration/05.png', prompt: '水墨山水、夜景灯光与手托腮半躺着的白衣黑头发佛祖融合；采用纱布材质；呈现山水之景；具有立体感空灵感；运用发光面料和丝绸；尽显超现实主义风格。', time: '2026年05月05日 14:00', style: '超现实主义', aspect: '1:1', category: 'ink', target: 'dharma-card', moduleLabel: '佛语金句卡片' },
  { id: 6, title: '南传寺院线稿', author: '闻钟社', avatar: '闻', likes: '1.5k', ratio: 'aspect-video', image: '/assets/inspiration/06.png', prompt: '凹版印刷线稿，0.5mm粗线勾勒外轮廓，0.2mm细线刻画细节，保留铜版雕刻痕迹，青花瓷色调，主体是南传小乘佛教寺院建筑，适当搭配椰树、游客等元素。采用清明上河图散点透视法构图。', time: '2026年05月05日 15:00', style: '线稿艺术', aspect: '16:9', category: 'ink', target: 'poster', moduleLabel: '佛教海报生成' },
  { id: 7, title: '赛博朋克佛陀', author: '云山居士', avatar: '云', likes: '5.0k', ratio: 'aspect-[9/16]', image: '/assets/inspiration/视频01.mp4', prompt: '赛博朋克佛陀，佛说：一念放下，万般自在！', time: '2026年05月05日 16:00', style: '赛博朋克', aspect: '9:16', category: 'video', target: 'zen-video', moduleLabel: '禅意视频生成' },
  { id: 8, title: '电音氛围短片', author: '禅心社', avatar: '禅', likes: '3.5k', ratio: 'aspect-square', image: '/assets/inspiration/视频02.mp4', prompt: '尝试多款 M 系炸裂光效打造情绪氛围感小短片，配乐选用电音大神 Anti-General 经典神曲；最早从《即刻电音》认识 Anti-General，初印象感觉风格超狂，听完他的 mixture 曲目直接被震撼到，妥妥电音界天花板级扛把子。', time: '2026年05月05日 17:00', style: '光效氛围', aspect: '1:1', category: 'video', target: 'short-video-slice', moduleLabel: '短视频智能切片' },
  { id: 9, title: '灵魂五蕴投射', author: '妙音小筑', avatar: '妙', likes: '2.8k', ratio: 'aspect-video', image: '/assets/inspiration/视频03.mp4', prompt: '作品叙述了一个灵魂在中阴身朦胧的意识下，接受超现实的五蕴投射，最终乘上前往“般若”的帆船，前往光明的远方。', time: '2026年05月05日 18:00', style: '超现实叙事', aspect: '16:9', category: 'video', target: 'zen-video', moduleLabel: '禅意视频生成' },
  { id: 10, title: '小和尚悟善', author: '清心馆', avatar: '清', likes: '4.2k', ratio: 'aspect-[9/16]', image: '/assets/inspiration/视频04.mp4', prompt: '本作品围绕着小和尚下山历练悟道何为“善”，由下山救助流浪的小狗，到小狗跟随一起小和尚帮助迷路的孩子、帮助受伤的小鹿、搁浅的鲤鱼、冬天帮老奶奶拉车等很多小善事最终参禅悟道，见到自己心中的佛。', time: '2026年05月05日 19:00', style: '故事动画', aspect: '9:16', category: 'video', target: 'zen-video', moduleLabel: '禅意视频生成' },
  { id: 11, title: '一花一世界', author: '法喜居士', avatar: '法', likes: '3.9k', ratio: 'aspect-square', image: '/assets/inspiration/视频05.mp4', prompt: '一花一世界，一叶一菩提！', time: '2026年05月05日 20:00', style: '禅意微观', aspect: '1:1', category: 'video', target: 'zen-video', moduleLabel: '禅意视频生成' },
  { id: 12, title: '纳米孔雀翎', author: '步步生莲', avatar: '步', likes: '6.1k', ratio: 'aspect-[9/16]', image: '/assets/inspiration/视频06.mp4', prompt: '你的孔雀翎是纳米光钎， 抖落的每根羽尖都串着赛博文明的业力代码。 云城佛塔悬浮在量子云层上时， 你正用视网膜扫描元宇宙里的宕机灵魂，那些被算法困在轮回里的数字意识， 会顺着袈裟的数据流，滑入孔雀尾屏的极乐缓存区。', time: '2026年05月05日 21:00', style: '赛博禅意', aspect: '9:16', category: 'video', target: 'zen-video', moduleLabel: '禅意视频生成' }
]

export function buildInspirationEndpoint() {
  return `${getApiBaseUrl()}/inspiration/InspirationView`
}

export async function searchInspirationCards(request: Partial<InspirationSearchRequest> = {}) {
  return requestInspirationSearch({ memory: DEFAULT_MEMORY, ...request })
}

function getApiBaseUrl() {
  return window.localStorage.getItem(API_BASE_STORAGE_KEY) || DEFAULT_API_BASE_URL
}

async function requestInspirationSearch(request: InspirationSearchRequest): Promise<InspirationSearchResponse> {
  try {
    const response = await fetchWithTimeout(buildInspirationEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json() as InspirationSearchResponse
  } catch {
    return mockInspirationSearchResponse(request)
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

function mockInspirationSearchResponse(request: InspirationSearchRequest): Promise<InspirationSearchResponse> {
  const keyword = request.keyword?.trim().toLowerCase()
  const category = request.category === 'featured' ? undefined : request.category
  const items = mockInspirationItems.filter((item) => {
    const categoryMatched = !category || item.category === category
    const keywordMatched = !keyword || `${item.title} ${item.author} ${item.prompt} ${item.moduleLabel}`.toLowerCase().includes(keyword)
    return categoryMatched && keywordMatched
  })

  return new Promise((resolve) => window.setTimeout(() => resolve({
    success: true,
    data: {
      items,
      total: items.length,
      memory: request.memory,
      category: request.category,
      keyword: request.keyword
    }
  }), 500))
}
