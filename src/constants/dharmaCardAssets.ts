export type DharmaCardStyleKey = 'han' | 'nan' | 'zang' | 'other'
export type DharmaCardRatioKey = '1:1' | '9:16' | '16:9'

const assetBasePath = '/assets/dharma-card'

function assetPath(fileName: string) {
  return encodeURI(`${assetBasePath}/${fileName}`)
}

const dharmaCardAssets: Record<DharmaCardStyleKey, Record<DharmaCardRatioKey, string>> = {
  han: {
    '1:1': assetPath('卡片-汉传-1：1.png'),
    '9:16': assetPath('卡片-汉传-9：16.png'),
    '16:9': assetPath('卡片-汉传-16：9.png')
  },
  nan: {
    '1:1': assetPath('卡片-南传-1：1.png'),
    '9:16': assetPath('卡片-南传-9：16.png'),
    '16:9': assetPath('卡片-南传-16：9.png')
  },
  zang: {
    '1:1': assetPath('卡片-藏传-1：1.png'),
    '9:16': assetPath('卡片-藏传-9：16.png'),
    '16:9': assetPath('卡片-藏传-16：9.png')
  },
  other: {
    '1:1': assetPath('其他1：1.png'),
    '9:16': assetPath('其他-9：16.png'),
    '16:9': assetPath('其他-16：9.png')
  }
}

export function getDharmaCardAsset(style: DharmaCardStyleKey, ratio: DharmaCardRatioKey) {
  return dharmaCardAssets[style][ratio]
}