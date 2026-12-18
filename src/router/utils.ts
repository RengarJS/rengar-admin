import type { RouteLocationNormalized, RouteMeta, RouteRecordNormalized, RouteRecordRaw } from 'vue-router'

export interface MenuRoute {
  path: string
  meta: RouteMeta & { title: string }
  children?: MenuRoute[]
}

export function normalizeRoutePath(path: string) {
  return path.replace(/\/+$/, '') || '/'
}

export function resolveRoutePath(parentPath: string, path: string) {
  if (path.startsWith('/')) return normalizeRoutePath(path)
  return normalizeRoutePath(`${parentPath.replace(/\/$/, '')}/${path}`)
}

export function traverseRoutes(
  routes: readonly RouteRecordRaw[],
  callback: (route: RouteRecordRaw, path: string) => void,
  parentPath = '',
) {
  routes.forEach((route) => {
    const path = resolveRoutePath(parentPath, route.path)
    callback(route, path)
    if (route.children) traverseRoutes(route.children, callback, path)
  })
}

export function hasRouteRoles(roles: RouteMeta['roles'], roleMap: ReadonlyMap<string, string>) {
  if (typeof roles === 'string') return !roles || roleMap.has(roles)
  if (Array.isArray(roles)) return !roles.length || roles.some((role) => roleMap.has(role))
  return true
}

export function getPageRecord(route: Pick<RouteLocationNormalized, 'matched'>) {
  return route.matched
    .slice()
    .reverse()
    .find((record) => !record.meta.isLayout && record.components?.default)
}

export function getPageKey(record: RouteRecordNormalized) {
  return typeof record.name === 'string' ? record.name : record.path
}

export function hasNoLayout(layout: RouteMeta['layout']) {
  return layout === false || (typeof layout === 'object' && layout?.name === false)
}
