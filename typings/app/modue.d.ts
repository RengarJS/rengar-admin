export {}

declare module 'vue' {
  interface ComponentCustomProperties {
    vRole: {
      value: string | string[]
    }
  }
}

declare module 'axios' {
  interface AxiosRequestConfig {
    meta?: {
      routerFullPath?: string
    }
  }
}

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    roles?: string | string[]
    icon?: string
    localIcon?: string
    keepAlive?: boolean
    hideInMenu?: boolean
    hideInTab?: boolean
    activeMenu?: string
    constant?: boolean
    order?: number
    href?: string
    fixedInTab?: boolean
    showBack?: boolean
    multipleTab?: boolean
  }
}
