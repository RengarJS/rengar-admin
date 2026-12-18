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
    /** 纯路由分组。根据匹配记录自身的 meta.group 跳过对应父级组件渲染。 */
    group?: boolean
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
