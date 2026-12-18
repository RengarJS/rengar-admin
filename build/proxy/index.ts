import { createServiceConfig } from '../../src/utils/service.ts'
import type { ProxyOptions } from 'vite'
export function createViteProxy(env: ImportMetaEnv): Record<string, ProxyOptions> | undefined {
  if (process.env.NODE_ENV !== 'development' || env.VITE_HTTP_PROXY !== 'Y') return undefined
  const serivceConfigs = createServiceConfig(env)

  const proxy: Record<string, ProxyOptions> = {}

  for (const service of serivceConfigs) {
    proxy[service.proxyPattern] = {
      target: service.url,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(new RegExp(`^${service.proxyPattern}`), ''),
    }
  }

  return proxy
}
