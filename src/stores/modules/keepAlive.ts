import type { RouteLocationNormalized } from 'vue-router'
import { getPageKey, getPageRecord, hasNoLayout } from '@/router/utils'
import { useTabStore } from './tab'

export const useKeepAliveStore = defineStore('keepAlive', () => {
  const tabStore = useTabStore()
  const router = useRouter()
  const componentNames = reactive(new Map<string, string>())

  const keepAliveList = computed(() => {
    const names = tabStore.tabsList.map((tab) => componentNames.get(tab.name))
    return [...new Set(names.filter((name): name is string => Boolean(name)))]
  })

  function registerPage(route: RouteLocationNormalized) {
    const record = getPageRecord(route)
    if (!record || !record.meta.keepAlive || hasNoLayout(route.meta.layout)) return

    // afterEach 执行时懒加载已完成，KeepAlive 匹配的是实际 Vue 组件名。
    const component = record.components?.default as { name?: string; __name?: string; displayName?: string } | undefined
    const name = component?.displayName || component?.name || component?.__name
    if (name) componentNames.set(getPageKey(record), name)
  }

  function initKeepAliveData() {
    for (const key of componentNames.keys()) {
      const tab = tabStore.tabsList.find((tab) => tab.name === key)
      const record = tab ? getPageRecord(router.resolve(tab.fullPath)) : undefined
      if (!record?.meta.keepAlive || getPageKey(record) !== key) componentNames.delete(key)
    }
  }

  return {
    keepAliveList,
    registerPage,
    initKeepAliveData,
  }
})
