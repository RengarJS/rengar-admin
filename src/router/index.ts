import { createRouter, createWebHistory } from 'vue-router'
import { handleHotUpdate } from 'vue-router/auto-routes'
import { setupGlobalRouterGuard } from './guard'
import { createLayoutRoutes, replaceRouteTree } from './route-tree'
import { setupLayouts } from 'virtual:generated-layouts'
import type { RouteRecordRaw } from 'vue-router'
import type { App } from 'vue'

function createRuntimeRoutes(): RouteRecordRaw[] {
  return [
    { path: '/', redirect: '/home' },
    ...setupLayouts(createLayoutRoutes()),
    { path: '/:pathMatch(.*)*', redirect: '/404' },
  ]
}

const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_BASE_URL),
  routes: createRuntimeRoutes(),
})

export default router

export async function setupRouter(app: App) {
  app.use(router)
  const refreshRouteData = setupGlobalRouterGuard(router)

  if (import.meta.hot) {
    handleHotUpdate(router, (routes) => {
      replaceRouteTree(routes)
      router.clearRoutes()
      createRuntimeRoutes().forEach((route) => router.addRoute(route))
      refreshRouteData()
    })
  }

  await router.isReady()
}
