import { routeTree } from '@/router/route-tree'
import { hasRouteRoles, normalizeRoutePath, resolveRoutePath, type MenuRoute } from '@/router/utils'
import { useAuthStore } from './auth'
import type { RouteRecordRaw } from 'vue-router'

export function getMenuLeaves(menus: MenuRoute[]): MenuRoute[] {
  return menus.flatMap((menu) => (menu.children?.length ? getMenuLeaves(menu.children) : [menu]))
}

function containsMenu(menus: MenuRoute[], path: string): boolean {
  return menus.some((menu) => menu.path === path || (menu.children && containsMenu(menu.children, path)))
}

export const useMenuStore = defineStore(
  'menu',
  () => {
    const authStore = useAuthStore()
    const router = useRouter()
    const menuRoutes = ref<MenuRoute[]>([])
    const activeMenu = ref<string>()
    const topActiveName = ref<string>()
    const searchHistoryMenus = ref<MenuRoute[]>([])

    function buildMenus(routes: readonly RouteRecordRaw[], parentPath = ''): MenuRoute[] {
      return routes
        .flatMap((route): MenuRoute[] => {
          const meta = route.meta
          if (meta?.hideInMenu || !hasRouteRoles(meta?.roles, authStore.roleMap)) return []

          const path = resolveRoutePath(parentPath, route.path)
          const children = route.children ? buildMenus(route.children, path) : []

          // 无业务元信息的目录节点只用于组成 URL，将其中可见的页面提升到实际菜单层级。
          if (!meta?.title) return children
          if (!children.length && !route.component && !route.components && !route.redirect) return []

          const menu: MenuRoute = { path, meta: { ...meta, title: meta.title } }
          if (children.length) menu.children = children
          return [menu]
        })
        .sort((a, b) => (a.meta.order ?? 0) - (b.meta.order ?? 0))
    }

    function generateMenus() {
      menuRoutes.value = buildMenus(routeTree.value)

      // 从已经授权的菜单重建历史，兼容旧插件持久化的相对子路径和连字符名称。
      const leaves = getMenuLeaves(menuRoutes.value)
      const history: MenuRoute[] = []
      for (const item of searchHistoryMenus.value) {
        const legacyName = (item as MenuRoute & { name?: string }).name
        const menu = leaves.find(
          (menu) => menu.path === item.path || (legacyName && menu.path.slice(1).replace(/\//g, '-') === legacyName),
        )
        if (menu && !history.some((entry) => entry.path === menu.path)) history.push(menu)
      }
      searchHistoryMenus.value = history
    }

    const subMenuRoutes = computed(
      () => menuRoutes.value.find((menu) => menu.path === topActiveName.value)?.children ?? [],
    )

    watch(
      [router.currentRoute, menuRoutes],
      ([route, menus]) => {
        const requested = route.meta.activeMenu && normalizeRoutePath(route.meta.activeMenu)
        const matched = route.matched
          .slice()
          .reverse()
          .find((record) => !record.meta.isLayout && containsMenu(menus, normalizeRoutePath(record.path)))
        const path =
          requested && containsMenu(menus, requested) ? requested : matched && normalizeRoutePath(matched.path)

        activeMenu.value = path || undefined
        topActiveName.value = path ? menus.find((menu) => containsMenu([menu], path))?.path : undefined
      },
      { immediate: true },
    )

    function addSearchHistoryMenu(route: MenuRoute) {
      removeSearchHistoryMenu(route)
      searchHistoryMenus.value.unshift(route)
      if (searchHistoryMenus.value.length > 10) searchHistoryMenus.value.pop()
    }

    function clearSearchHistoryMenus() {
      searchHistoryMenus.value = []
    }

    function removeSearchHistoryMenu(route: MenuRoute) {
      const index = searchHistoryMenus.value.findIndex((item) => item.path === route.path)
      if (index !== -1) searchHistoryMenus.value.splice(index, 1)
    }

    return {
      menuRoutes,
      topActiveName,
      subMenuRoutes,
      activeMenu,
      generateMenus,
      searchHistoryMenus,
      addSearchHistoryMenu,
      clearSearchHistoryMenus,
      removeSearchHistoryMenu,
    }
  },
  {
    persist: {
      storage: localStorage,
      pick: ['searchHistoryMenus'],
    },
  },
)
