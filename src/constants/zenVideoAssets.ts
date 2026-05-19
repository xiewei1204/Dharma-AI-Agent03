export type ZenVideoStyleKey = 'style1' | 'style2'

export type ZenVideoStylePack = {
  key: ZenVideoStyleKey
  label: string
  covers: string[]
  video: string
}

const STORAGE_KEY = 'zendream_zen_video_style'

function publicAssetPath(path: string) {
  return encodeURI(path)
}

export const zenVideoStylePacks: Record<ZenVideoStyleKey, ZenVideoStylePack> = {
  style1: {
    key: 'style1',
    label: '风格1',
    covers: [
      publicAssetPath('/assets/zen-video/style1/推荐封面01.png'),
      publicAssetPath('/assets/zen-video/style1/推荐封面02.png'),
      publicAssetPath('/assets/zen-video/style1/推荐封面03.png')
    ],
    video: publicAssetPath('/assets/zen-video/style1/风格01.mp4')
  },
  style2: {
    key: 'style2',
    label: '风格2',
    covers: [
      publicAssetPath('/assets/zen-video/style2/推荐封面01.png'),
      publicAssetPath('/assets/zen-video/style2/推荐封面02.png'),
      publicAssetPath('/assets/zen-video/style2/推荐封面03.png')
    ],
    video: publicAssetPath('/assets/zen-video/style2/风格2.mp4')
  }
}

export function getZenVideoStylePack(styleKey: ZenVideoStyleKey) {
  return zenVideoStylePacks[styleKey]
}

export function pickRandomZenVideoStyle() {
  const styleKeys = Object.keys(zenVideoStylePacks) as ZenVideoStyleKey[]
  const styleKey = styleKeys[Math.floor(Math.random() * styleKeys.length)]
  return zenVideoStylePacks[styleKey]
}

export function saveZenVideoStyle(styleKey: ZenVideoStyleKey) {
  if (typeof window === 'undefined') return
  window.sessionStorage.setItem(STORAGE_KEY, styleKey)
}

export function loadZenVideoStyle() {
  if (typeof window === 'undefined') return null
  const saved = window.sessionStorage.getItem(STORAGE_KEY)
  if (saved === 'style1' || saved === 'style2') return saved
  return null
}

export function resolveZenVideoStyle(preferredStyleKey?: ZenVideoStyleKey | null) {
  const styleKey = preferredStyleKey || loadZenVideoStyle()
  if (styleKey) {
    saveZenVideoStyle(styleKey)
    return zenVideoStylePacks[styleKey]
  }

  const pack = pickRandomZenVideoStyle()
  saveZenVideoStyle(pack.key)
  return pack
}

export function isZenVideoWorkType(type: string) {
  return type.includes('禅意视频')
}