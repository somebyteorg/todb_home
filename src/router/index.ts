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
          name: 'home',
          component: HomeView,
        },
        {
          path: 'video',
          name: 'video-list',
          meta: { keepAlive: true },
          component: () => import('@/views/video/VideoListView.vue'),
        },
        {
          path: 'video/new',
          name: 'video-new',
          component: () => import('@/views/video/VideoEditView.vue'),
        },
        {
          path: 'video/:id',
          name: 'video-detail',
          component: () => import('@/views/video/VideoDetailView.vue'),
        },
        {
          path: 'video/:id/edit',
          name: 'video-edit',
          component: () => import('@/views/video/VideoEditView.vue'),
        },
        {
          path: 'music',
          name: 'music-list',
          meta: { keepAlive: true },
          component: () => import('@/views/music/MusicListView.vue'),
        },
        {
          path: 'music/album/new',
          name: 'music-album-new',
          component: () => import('@/views/music/AlbumEditView.vue'),
        },
        {
          path: 'music/album/:id',
          name: 'music-album-detail',
          component: () => import('@/views/music/AlbumDetailView.vue'),
        },
        {
          path: 'music/album/:id/edit',
          name: 'music-album-edit',
          component: () => import('@/views/music/AlbumEditView.vue'),
        },
        {
          path: 'music/song/new',
          name: 'music-song-new',
          component: () => import('@/views/music/SongEditView.vue'),
        },
        {
          path: 'music/song/:id',
          name: 'music-song-detail',
          component: () => import('@/views/music/SongDetailView.vue'),
        },
        {
          path: 'music/song/:id/edit',
          name: 'music-song-edit',
          component: () => import('@/views/music/SongEditView.vue'),
        },
        {
          path: 'person',
          name: 'person-list',
          meta: { keepAlive: true },
          component: () => import('@/views/person/PersonListView.vue'),
        },
        {
          path: 'person/new',
          name: 'person-new',
          component: () => import('@/views/person/PersonEditView.vue'),
        },
        {
          path: 'person/:id',
          name: 'person-detail',
          component: () => import('@/views/person/PersonDetailView.vue'),
        },
        {
          path: 'person/:id/edit',
          name: 'person-edit',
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
