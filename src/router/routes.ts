import type { RouteRecordRaw } from 'vue-router'
import AppLayout from '@/layout/AppLayout.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: AppLayout,
    redirect: '/studio',
    children: [
      { path: 'studio', component: () => import('@/views/studio/StudioView.vue'), meta: { menuKey: 'studio', title: 'nav.studio' } },
      { path: 'studio/dharma-card', component: () => import('@/views/studio/DharmaCardView.vue'), meta: { menuKey: 'studio', title: 'studioDharmaCard.routeTitle' } },
      { path: 'studio/poster', component: () => import('@/views/studio/PosterView.vue'), meta: { menuKey: 'studio', title: 'studioPoster.routeTitle' } },
      { path: 'studio/zen-video', component: () => import('@/views/studio/ZenVideoView.vue'), meta: { menuKey: 'studio', title: 'studioZenVideo.routeTitle' } },
      { path: 'studio/short-video-slice', component: () => import('@/views/studio/ShortVideoSliceView.vue'), meta: { menuKey: 'studio', title: 'studioShortVideoSlice.routeTitle' } },
      { path: 'inspiration', component: () => import('@/views/inspiration/InspirationView.vue'), meta: { menuKey: 'inspiration', title: 'inspiration.routeTitle' } },
      { path: 'creations', component: () => import('@/views/creations/CreationsView.vue'), meta: { menuKey: 'creations', title: 'creations.routeTitle' } },
      { path: 'publish/:id?', component: () => import('@/views/publish/PublishView.vue'), meta: { menuKey: 'creations', title: 'creationsPublish.routeTitle' } },
      { path: 'audience', component: () => import('@/views/audience/AudienceView.vue'), meta: { menuKey: 'audience', title: 'audience.routeTitle' } },
      { path: 'audience/automation/new', component: () => import('@/views/audience/AutomationConfigView.vue'), meta: { menuKey: 'audience', title: 'audience.automationRouteTitle' } },
      { path: 'analytics', component: () => import('@/views/analytics/AnalyticsView.vue'), meta: { menuKey: 'analytics', title: 'analytics.routeTitle' } },
      { path: 'temple-activities', component: () => import('@/views/templeActivities/TempleActivitiesView.vue'), meta: { menuKey: 'templeActivities', title: 'templeActivities.routeTitle' } },
      { path: 'temple-activities/:slug', component: () => import('@/views/templeActivities/TempleActivityDetailView.vue'), meta: { menuKey: 'templeActivities', title: 'templeActivities.detailRouteTitle' } },
      { path: 'profile', component: () => import('@/views/profile/ProfileView.vue'), meta: { menuKey: 'profile', title: '个人中心' } },
      { path: 'vision', component: () => import('@/views/vision/VisionView.vue'), meta: { menuKey: 'vision', title: 'vision.title' } }
    ]
  }
]

export default routes