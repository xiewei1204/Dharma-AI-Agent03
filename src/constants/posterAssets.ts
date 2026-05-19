export type PosterRatioKey = '1:1' | '9:16' | '16:9'
export type PosterStyleKey = 'rulai' | 'inkLandscape' | 'fineColor'

const assetBasePath = '/assets/poster'

function assetPath(fileName: string) {
  return encodeURI(`${assetBasePath}/${fileName}`)
}

const posterAssets: Record<PosterStyleKey, Record<PosterRatioKey, string>> = {
  rulai: {
    '1:1': assetPath('海报1-1：1.png'),
    '9:16': assetPath('海报1-9：16.png'),
    '16:9': assetPath('海报1-16：9.png')
  },
  inkLandscape: {
    '1:1': assetPath('海报2-1：1.png'),
    '9:16': assetPath('海报2-9：16.png'),
    '16:9': assetPath('海报2-16：9.png')
  },
  fineColor: {
    '1:1': assetPath('海报3-1：1.png'),
    '9:16': assetPath('海报3-9：16.png'),
    '16:9': assetPath('海报3-16：9.png')
  }
}

const posterStyleKeywords: Array<{ keyword: string; style: PosterStyleKey }> = [
  { keyword: '如来法相', style: 'rulai' },
  { keyword: '水墨山水', style: 'inkLandscape' },
  { keyword: '工笔重彩', style: 'fineColor' }
]

const posterStyleOrder: PosterStyleKey[] = ['rulai', 'inkLandscape', 'fineColor']

export function getPosterAssetsByRatio(ratio: PosterRatioKey) {
  return posterStyleOrder.map((style) => posterAssets[style][ratio])
}

export function pickRandomPosterAsset(ratio: PosterRatioKey) {
  return getPosterAsset(pickRandomPosterStyle(), ratio)
}

export function getPosterAsset(style: PosterStyleKey, ratio: PosterRatioKey) {
  return posterAssets[style][ratio]
}

export function pickRandomPosterStyle() {
  return posterStyleOrder[Math.floor(Math.random() * posterStyleOrder.length)]
}

export function resolvePosterStyle(prompt: string) {
  const match = posterStyleKeywords.find(({ keyword }) => prompt.includes(keyword))
  return match?.style ?? null
}