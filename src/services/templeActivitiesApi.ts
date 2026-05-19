export type TempleActivityCategory = 'all' | 'navigation' | 'donation' | 'puja' | 'festival' | 'dailyPractice'

export type TempleActivityAction = 'external' | 'detail'

export type TempleActivityTheme =
  | 'sunrise'
  | 'cosmic'
  | 'peach'
  | 'midnight'
  | 'sky'
  | 'sea'
  | 'rose'
  | 'ember'
  | 'blush'
  | 'gold'

export type TempleActivity = {
  id: number
  slug: string
  category: Exclude<TempleActivityCategory, 'all'>
  actionType: TempleActivityAction
  externalUrl?: string
  theme: TempleActivityTheme
  icon: string
  coverImage: string
  imageClass?: string
  imageFrameClass?: string
}

type TempleActivitiesResponse = {
  success: boolean
  data: {
    items: TempleActivity[]
  }
}

type TempleActivityDetailResponse = {
  success: boolean
  data?: TempleActivity
}

function coverPath(fileName: string) {
  return encodeURI(`/assets/temple-activities/${fileName}`)
}

const mockTempleActivities: TempleActivity[] = [
  { id: 1, slug: 'digital-watprayoon', category: 'navigation', actionType: 'external', externalUrl: 'https://www.thaidigitaltemple.com/digital/map/buddhism/newTemp/', theme: 'sunrise', icon: 'ph:compass', coverImage: coverPath('1数字帕荣寺.png') },
  { id: 2, slug: 'rejoice-in-merit', category: 'donation', actionType: 'external', externalUrl: 'https://www.thaidigitaltemple.com/digital/lamp/buddhism/newTemp/', theme: 'cosmic', icon: 'ph:lamp', coverImage: coverPath('8随喜功德.png'), imageClass: 'object-cover object-center' },
  { id: 4, slug: 'online-puja', category: 'puja', actionType: 'external', externalUrl: 'https://light.nantien.org.au/light/home', theme: 'cosmic', icon: 'ph:broadcast', coverImage: coverPath('2线上点灯.jpg') },
  { id: 5, slug: 'cloud-worship', category: 'festival', actionType: 'external', externalUrl: 'https://online2.fgs.org.tw/buddhasbirthday/', theme: 'peach', icon: 'ph:flower-lotus', coverImage: coverPath('4云端浴佛.png'), imageClass: 'object-cover object-center' },
  { id: 6, slug: 'mindfulness-companion', category: 'dailyPractice', actionType: 'external', externalUrl: 'https://093.101.com/rxys/', theme: 'midnight', icon: 'ph:leaf', coverImage: coverPath('5日行一善.jpg') },
  { id: 7, slug: 'sacred-festivals', category: 'donation', actionType: 'external', externalUrl: 'https://093.101.com/', theme: 'sky', icon: 'ph:hands-praying', coverImage: coverPath('3祈福供养.jpg') },
  { id: 8, slug: 'dharma-support-fund', category: 'dailyPractice', actionType: 'external', externalUrl: 'https://pinganchan.com/pac/', theme: 'gold', icon: 'ph:leaf', coverImage: coverPath('6禅修.png'), imageClass: 'object-cover object-center' },
  { id: 9, slug: 'online-memorial-shrine', category: 'donation', actionType: 'external', externalUrl: 'https://jiniantang.qishansi.com/', theme: 'rose', icon: 'ph:lamp', coverImage: coverPath('7线上纪念堂.png'), imageClass: 'object-cover object-center', imageFrameClass: 'bg-[#F7E6BE]' },
  { id: 10, slug: 'digital-temple', category: 'navigation', actionType: 'external', externalUrl: 'https://093.101.com/digital-temple/', theme: 'sky', icon: 'ph:buildings', coverImage: coverPath('9数字寺庙图片.png'), imageClass: 'object-cover object-center' }
]

export function listTempleActivities(category: TempleActivityCategory = 'all'): Promise<TempleActivitiesResponse> {
  const items = category === 'all'
    ? mockTempleActivities
    : mockTempleActivities.filter((item) => item.category === category)

  return new Promise((resolve) => {
    window.setTimeout(() => resolve({ success: true, data: { items } }), 180)
  })
}

export function getTempleActivityBySlug(slug: string): Promise<TempleActivityDetailResponse> {
  const item = mockTempleActivities.find((activity) => activity.slug === slug && activity.actionType === 'detail')
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(item ? { success: true, data: item } : { success: false }), 120)
  })
}
