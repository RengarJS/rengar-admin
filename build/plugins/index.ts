import type { PluginOption } from 'vite'

import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'

import { setupUnocssPlugin } from './unocss.ts'
import { setupRouter } from './router.ts'
import { setupLayout } from './layout.ts'
import { setupAutoImportPlugin } from './auto-import.ts'
import { setupInject } from './inject.ts'
import { setupVersion } from './version.ts'
import { setupIcon } from './icon.ts'
export function setupVitePlugins() {
  const plugins: PluginOption[] = [
    setupIcon(),
    setupInject(),
    setupRouter(),
    vue(),
    vueJsx(),
    vueDevTools(),
    setupLayout(),
    setupUnocssPlugin(),
    ...setupAutoImportPlugin(),
    setupVersion(),
  ]
  return plugins
}
