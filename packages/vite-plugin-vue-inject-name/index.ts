import { parse } from 'vue/compiler-sfc'
import type { Plugin } from 'vite'

import path from 'node:path'

export function injectFolderNamePlugin(entry = 'src/views'): Plugin {
  const entryPath = path.resolve(process.cwd(), entry).replace(/\\/g, '/')
  return {
    name: 'vite-plugin-vue-inject-name',
    enforce: 'pre',
    transform(code, id) {
      if (!id.startsWith(`${entryPath}/`) || !id.endsWith('.vue')) return
      const relativePath = path.relative(entryPath, id).replace(/\\/g, '/')
      if (relativePath.split('/').includes('components')) return

      const { descriptor } = parse(code, {
        ignoreEmpty: false,
      })
      if (!descriptor.scriptSetup) return

      // 保留页面文件的完整相对路径，避免不同文件拥有相同的缓存组件名。
      const name = `Page-${relativePath.slice(0, -4)}`

      // 处理 <script setup> 的内容
      const { content } = descriptor.scriptSetup

      // 检查是否已经定义了 defineOptions
      const hasDefineOptions = content.includes('defineOptions')

      if (hasDefineOptions) {
        // 如果已经存在 defineOptions，修改或新增 name 属性
        const updatedCode = content.replace(/defineOptions\((\{[\s\S]*?\})\)/, (_, options) => {
          // 解析 options 对象
          const updatedOptions = options.replace(/(name\s*:\s*)(['"][^'"]*['"]|[\w\.]+)/, `$1${JSON.stringify(name)}`)

          // 如果 name 属性不存在，则新增
          if (!updatedOptions.includes('name:')) {
            return `defineOptions({
              ${options.trim().slice(1, -1)},
              name: ${JSON.stringify(name)},
            })`
          }

          return `defineOptions(${updatedOptions})`
        })

        return {
          code: code.replace(content, updatedCode),
          map: null,
        }
      } else {
        // 如果没有 defineOptions，直接注入
        const scripSartTagtStr = code.match(/<script[\s\S]*?setup[\s\S]*?>/g)

        if (!scripSartTagtStr) {
          throw new Error('script setup 标签匹配错误')
        }
        return {
          code: code.replace(
            /<script[\s\S]*?setup[\s\S]*?>([\s\S]*?)<\/script>/,
            `${scripSartTagtStr[0]}
          ${content}
defineOptions({
  name: ${JSON.stringify(name)},
});
</script>`,
          ),
          map: null,
        }
      }
    },
  }
}
