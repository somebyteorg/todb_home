import { createRouter, createWebHistory } from 'vue-router'

import LoginCallbackView from '@/views/system/LoginCallbackView.vue'
import AppShell from '@/layouts/AppShell.vue'
import HomeView from '@/views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/in',
      component: LoginCallbackView,
    },
    {
      path: '/',
      component: AppShell,
      children: [
        {
          path: '',
          component: HomeView,
        },
        {
          path: 'video',
          component: () => import('@/views/video/VideoListView.vue'),
        },
        {
          path: 'video/new',
          component: () => import('@/views/video/VideoEditView.vue'),
        },
        {
          path: 'video/:id',
          component: () => import('@/views/video/VideoDetailView.vue'),
        },
        {
          path: 'video/:id/edit',
          component: () => import('@/views/video/VideoEditView.vue'),
        },
        {
          path: 'music',
          component: () => import('@/views/music/MusicListView.vue'),
        },
        {
          path: 'music/album/new',
          component: () => import('@/views/music/AlbumEditView.vue'),
        },
        {
          path: 'music/album/:id',
          component: () => import('@/views/music/AlbumDetailView.vue'),
        },
        {
          path: 'music/album/:id/edit',
          component: () => import('@/views/music/AlbumEditView.vue'),
        },
        {
          path: 'music/song/new',
          component: () => import('@/views/music/SongEditView.vue'),
        },
        {
          path: 'music/song/:id',
          component: () => import('@/views/music/SongDetailView.vue'),
        },
        {
          path: 'music/song/:id/edit',
          component: () => import('@/views/music/SongEditView.vue'),
        },
        {
          path: 'person',
          component: () => import('@/views/person/PersonListView.vue'),
        },
        {
          path: 'person/new',
          component: () => import('@/views/person/PersonEditView.vue'),
        },
        {
          path: 'person/:id',
          component: () => import('@/views/person/PersonDetailView.vue'),
        },
        {
          path: 'person/:id/edit',
          component: () => import('@/views/person/PersonEditView.vue'),
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

router.beforeEach(() => {
  return true
})

export default router
