import VueRouter from 'vue-router/vite'
import { resolve } from 'node:path'
import { normalizePath, type PluginOption } from 'vite'

const routesFolder = 'src/views'
const groupMeta = {
  '/docs': { title: '文档', order: 3, icon: 'ep:document-copy' },
  '/example': { title: '示例', order: 2, icon: 'iconamoon:cursor' },
  '/setting': { title: '系统设置', order: 1, roles: 'menu0001' },
  '/setting/permission': { title: '权限管理', order: 4, roles: 'menu0005' },
  '/setting/role': { title: '角色管理', order: 2, roles: 'menu0003' },
} as const

export function setupRouter(): PluginOption[] {
  const routesDir = `${normalizePath(resolve(routesFolder))}/`
  return [
    VueRouter({
      routesFolder,
      exclude: ['**/components/**'],
      dts: 'typings/app/typed-router.d.ts',
      beforeWriteFiles(root) {
        for (const route of root) {
          const meta = groupMeta[route.fullPath as keyof typeof groupMeta]
          if (route.isPassThrough && meta) route.addToMeta(meta)
        }
      },
    }),
    {
      name: 'vue-router-page-removal-hmr',
      apply: 'serve',
      hotUpdate: {
        order: 'post',
        handler({ type, file }) {
          if (
            type === 'delete' &&
            file.startsWith(routesDir) &&
            file.endsWith('.vue') &&
            !file.slice(routesDir.length).split('/').includes('components')
          ) {
            // Vue Router 自己监听页面删除并更新 auto-routes。跳过 Vite 提前传播的
            // 删除更新，避免旧虚拟模块仍引用已删除页面的 definePage 模块。
            return []
          }
        },
      },
    },
  ]
}
