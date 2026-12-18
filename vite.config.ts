import { fileURLToPath, URL } from 'node:url'
import { resolve } from 'node:path'

import { defineConfig, loadEnv } from 'vite'

import { setupVitePlugins } from './build/plugins/index.ts'
import { createViteProxy } from './build/proxy/index.ts'

export default defineConfig(({ mode }) => {
  const envDir = resolve(process.cwd(), 'env')
  const viteEnv = loadEnv(mode, envDir, '') as unknown as ImportMetaEnv
  return {
    envDir,
    base: viteEnv.VITE_BASE_URL, // 确保 base 配置正确
    server: {
      port: Number(viteEnv.VITE_APP_PORT),
      host: true,
      proxy: createViteProxy(viteEnv),
    },

    plugins: setupVitePlugins(),
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },

    build: {
      chunkSizeWarningLimit: 1500,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'vue',
                test: /node_modules[\\/](vue|vue-router|pinia)/,
              },
              {
                name: 'naive-ui',
                test: /node_modules[\\/]naive-ui/,
              },
            ],
          },
        },
      },
    },
  }
})
