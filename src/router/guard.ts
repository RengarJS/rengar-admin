import { useAuthStore, useMenuStore, useTabStore, useKeepAliveStore } from '@/stores'
import { to as awaitTo } from 'await-to-js'
import type { Router } from 'vue-router'
import { getPageRecord, hasRouteRoles } from './utils'

export function setupGlobalRouterGuard(router: Router) {
  const authStore = useAuthStore()
  const menuStore = useMenuStore()
  const tabStore = useTabStore()
  const keepAliveStore = useKeepAliveStore()

  function refreshRouteData() {
    if (!authStore.user.id) return
    menuStore.generateMenus()
    tabStore.initTabs()
    keepAliveStore.initKeepAliveData()
  }

  router.beforeEach(async (to) => {
    window.$loadingBar?.start()

    // Layout 包装器本身不是业务页面，直接访问没有页面的目录应进入 404。
    if (!getPageRecord(to)) return '/404'
    if (to.meta.constant) return true

    const isLogin = Boolean(authStore.user.token)
    if (to.path === '/login') return isLogin ? '/' : true
    if (!isLogin) return '/login'

    if (!authStore.user.id) {
      const [err] = await awaitTo(authStore.authDetailAction())
      if (err) {
        authStore.reset()
        return '/login'
      }
      refreshRouteData()
    }

    // 重定向来源与最终目标分别校验，避免经过重定向绕过页面权限。
    if (
      !hasRouteRoles(to.redirectedFrom?.meta.roles, authStore.roleMap) ||
      !hasRouteRoles(to.meta.roles, authStore.roleMap)
    ) {
      return '/404'
    }
    return true
  })

  router.afterEach((to, _from, failure) => {
    if (!failure) keepAliveStore.registerPage(to)
    window.$loadingBar?.finish()
  })

  router.onError(() => {
    window.$loadingBar?.error()
  })

  return refreshRouteData
}
