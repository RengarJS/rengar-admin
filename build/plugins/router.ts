import VueRouter from 'vue-router/vite'
import { resolve } from 'node:path'
import { normalizePath, type PluginOption } from 'vite'

const routesFolder = 'src/views'

export function setupRouter(): PluginOption[] {
  const routesDir = `${normalizePath(resolve(routesFolder))}/`
  return [
    VueRouter({
      routesFolder,
      exclude: ['**/components/**'],
      dts: 'typings/app/typed-router.d.ts',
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
