export type ShortVideoSliceAssetKey = 'clip1' | 'clip2' | 'clip3' | 'clip4'

export type ShortVideoSliceAssetPack = {
  key: ShortVideoSliceAssetKey
  label: string
  covers: string[]
  video: string
}

function publicAssetPath(path: string) {
  return encodeURI(path)
}

export const shortVideoSliceAssetPacks: Record<ShortVideoSliceAssetKey, ShortVideoSliceAssetPack> = {
  clip1: {
    key: 'clip1',
    label: '切片1',
    covers: [
      publicAssetPath('/assets/short-video-slice/clip1/切片1-封面1.png'),
      publicAssetPath('/assets/short-video-slice/clip1/切片1-封面2.png'),
      publicAssetPath('/assets/short-video-slice/clip1/切片1-封面3.png')
    ],
    video: publicAssetPath('/assets/short-video-slice/clip1/切片1.mp4')
  },
  clip2: {
    key: 'clip2',
    label: '切片2',
    covers: [
      publicAssetPath('/assets/short-video-slice/clip2/切片2-封面01.png'),
      publicAssetPath('/assets/short-video-slice/clip2/切片2-封面02.png'),
      publicAssetPath('/assets/short-video-slice/clip2/切片2-封面03.png')
    ],
    video: publicAssetPath('/assets/short-video-slice/clip2/切片2.mp4')
  },
  clip3: {
    key: 'clip3',
    label: '切片3',
    covers: [
      publicAssetPath('/assets/short-video-slice/clip3/切片3-封面1.png'),
      publicAssetPath('/assets/short-video-slice/clip3/切片3-封面2.png'),
      publicAssetPath('/assets/short-video-slice/clip3/切片3-封面3.png')
    ],
    video: publicAssetPath('/assets/short-video-slice/clip3/切片3.mp4')
  },
  clip4: {
    key: 'clip4',
    label: '切片4',
    covers: [
      publicAssetPath('/assets/short-video-slice/clip4/切片4-封面01.png'),
      publicAssetPath('/assets/short-video-slice/clip4/切片4-封面02.png'),
      publicAssetPath('/assets/short-video-slice/clip4/切片4-封面03.png')
    ],
    video: publicAssetPath('/assets/short-video-slice/clip4/切片4.mp4')
  }
}

export function getShortVideoSliceAssetPack(key: ShortVideoSliceAssetKey) {
  return shortVideoSliceAssetPacks[key]
}