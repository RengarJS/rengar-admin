import path from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import { NaiveUiResolver } from 'unplugin-vue-components/resolvers'
import Components from 'unplugin-vue-components/vite'
import IconsResolver from 'unplugin-icons/resolver'
import { VueRouterAutoImports } from 'vue-router/unplugin'

import type { PluginOption } from 'vite'
export function setupAutoImportPlugin(): PluginOption[] {
  const plugins: PluginOption[] = [
    AutoImport({
      imports: [
        'vue',
        VueRouterAutoImports,
        'pinia',
        {
          'naive-ui': ['useDialog', 'useMessage', 'useNotification', 'useLoadingBar'],
        },
      ],
      dts: path.resolve(process.cwd(), 'typings/app/auto-imports.d.ts'),
    }),
    Components({
      resolvers: [IconsResolver(), NaiveUiResolver()],
      dts: path.resolve(process.cwd(), 'typings/app/components.d.ts'),
      directoryAsNamespace: true,
    }),
  ]
  return plugins
}
