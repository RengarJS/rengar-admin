import { routes } from 'vue-router/auto-routes'
import { shallowRef } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { extraRoutesConfig, isExtra } from './config'
import { hasNoLayout, resolveRoutePath } from './utils'

function configureRoutes(routes: readonly RouteRecordRaw[], parentPath = ''): RouteRecordRaw[] {
  return routes.map((route) => {
    const path = resolveRoutePath(parentPath, route.path)
    const result = { ...route, meta: { ...route.meta } }
    if (route.children) result.children = configureRoutes(route.children, path)

    // 同一路径可能对应匿名目录节点与其 index 页面，只扩展有业务元信息的记录。
    const config = route.meta?.title ? extraRoutesConfig[path] : undefined
    if (config?.icon) result.meta.icon = `${isExtra}${path}`

    // _parent.vue 可以通过 definePage 声明分组信息。去掉纯分组的组件，
    // 让 RouterView 跳过该层，菜单、权限及面包屑仍使用完整匹配记录。
    if (result.meta.group) {
      delete result.component
      delete result.components
      result.children ??= []
    }
    return result
  })
}

export const routeTree = shallowRef(configureRoutes(routes))

export function replaceRouteTree(routes: RouteRecordRaw[]) {
  routeTree.value = configureRoutes(routes)
}

function copyRoutes(routes: readonly RouteRecordRaw[]): RouteRecordRaw[] {
  return routes.map((route) => {
    const result: RouteRecordRaw = { ...route, meta: route.meta ? { ...route.meta } : undefined }
    if (route.children) result.children = copyRoutes(route.children)
    return result
  })
}

export function createLayoutRoutes() {
  const routes = copyRoutes(routeTree.value)

  // 文件路由的 index 页面归属于一个匿名父节点。独立的无布局页面需要让插件
  // 同时跳过该父节点，避免默认布局包装在 login/index.vue 等页面外层。
  for (const route of routes) {
    const indexPage = route.children?.[0]
    if (
      !route.component &&
      !route.components &&
      route.children?.length === 1 &&
      indexPage?.path === '' &&
      hasNoLayout(indexPage.meta?.layout)
    ) {
      route.meta = { ...route.meta, layout: false }
    }
  }

  return routes
}
