import { getPageKey, getPageRecord, hasNoLayout, hasRouteRoles, traverseRoutes } from '@/router/utils'
import { routeTree } from '@/router/route-tree'
import type { RouteLocationNormalized } from 'vue-router'
import { useAuthStore } from './auth'

export const useTabStore = defineStore(
  'tab',
  () => {
    const authStore = useAuthStore()
    const tabsList = ref<App.Tab[]>([])
    let fixedTabList: App.Tab[] = []
    const router = useRouter()
    function createTab(route: Pick<RouteLocationNormalized, 'matched' | 'meta' | 'fullPath'>): App.Tab | undefined {
      const record = getPageRecord(route)
      const meta = record?.meta
      if (!record || !meta?.title || meta.hideInTab || hasNoLayout(route.meta.layout)) return
      if (!hasRouteRoles(route.meta.roles, authStore.roleMap)) return

      return {
        title: meta.title,
        name: getPageKey(record),
        fullPath: route.fullPath,
        icon: meta.icon,
        localIcon: meta.localIcon,
        fixedInTab: meta.fixedInTab,
      }
    }

    watch(
      router.currentRoute,
      (route) => {
        const tab = createTab(route)
        if (!tab) return

        const multipleTab = getPageRecord(route)?.meta.multipleTab
        const index = tabsList.value.findIndex((item) =>
          multipleTab ? item.fullPath === tab.fullPath : item.name === tab.name,
        )
        if (index !== -1) tabsList.value[index] = tab
        else tabsList.value.push(tab)
      },
      { immediate: true },
    )

    function removeTabsAction(tab: App.Tab) {
      if (tab.fixedInTab) return
      const index = tabsList.value.findIndex((item) => item.fullPath === tab.fullPath)
      if (index === -1) return
      tabsList.value.splice(index, 1)

      if (router.currentRoute.value.fullPath === tab.fullPath) {
        const nextTab = tabsList.value[index - 1] ?? tabsList.value[index]
        if (nextTab) router.push(nextTab.fullPath)
        else router.replace('/home')
      }
    }

    function closeOtherTabsAction(tab: App.Tab) {
      // 统一使用fullPath进行匹配
      tabsList.value = tabsList.value.filter((item) => item.fixedInTab || item.fullPath === tab.fullPath)
      router.replace(tab.fullPath)
    }

    function closeLeftTabsAction(tab: App.Tab) {
      // 统一使用fullPath进行匹配
      const index = tabsList.value.findIndex((item) => item.fullPath === tab.fullPath)
      const activeIndex = tabsList.value.findIndex((item) => item.fullPath === router.currentRoute.value.fullPath)
      if (index === -1) return
      tabsList.value = tabsList.value.filter((item, i) => item.fixedInTab || i >= index)
      if (index > activeIndex) {
        router.replace(tab.fullPath)
      }
    }

    function closeRightTabsAction(tab: App.Tab) {
      // 统一使用fullPath进行匹配
      const index = tabsList.value.findIndex((item) => item.fullPath === tab.fullPath)
      const activeIndex = tabsList.value.findIndex((item) => item.fullPath === router.currentRoute.value.fullPath)
      if (index === -1) return
      tabsList.value = tabsList.value.filter((item, i) => item.fixedInTab || i <= index)
      if (index < activeIndex) {
        router.replace(tab.fullPath)
      }
    }

    function closeAllTabsAction() {
      tabsList.value = fixedTabList.map((tab) => ({ ...tab }))
      router.replace('/home')
    }

    function initTabs() {
      const fixedTabs: App.Tab[] = []
      traverseRoutes(routeTree.value, (route, path) => {
        if (!route.meta?.fixedInTab) return
        const resolved = router.resolve(path)
        const tab = createTab(resolved)
        if (tab?.fixedInTab) fixedTabs.push(tab)
      })
      fixedTabList = fixedTabs

      // 标签页的 fullPath 是跨版本稳定的定位信息，重新解析即可获得官方路由名称。
      const tabs = fixedTabs.map((tab) => ({ ...tab }))
      for (const oldTab of tabsList.value) {
        const resolved = router.resolve(oldTab.fullPath)
        const tab = createTab(resolved)
        if (!tab) continue
        const multipleTab = getPageRecord(resolved)?.meta.multipleTab
        const index = tabs.findIndex((item) => (multipleTab ? item.fullPath === tab.fullPath : item.name === tab.name))
        if (index !== -1) tabs[index] = tab
        else tabs.push(tab)
      }
      tabsList.value = tabs
    }

    return {
      tabsList,
      removeTabsAction,
      initTabs,
      closeOtherTabsAction,
      closeLeftTabsAction,
      closeRightTabsAction,
      closeAllTabsAction,
    }
  },
  {
    persist: {
      storage: sessionStorage,
      pick: ['tabsList'],
    },
  },
)
