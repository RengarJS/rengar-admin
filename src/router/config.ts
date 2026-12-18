import type { Component } from 'vue'

import HomeIcon from '~icons/mingcute/home-2-line'
import SettingIcon from '~icons/mingcute/settings-5-line'

interface ExtraConfig {
  icon?: Component
  redirect?: string
}

export const isExtra = 'isExtra_'

export const extraRoutesConfig: Record<string, ExtraConfig> = {
  '/home': {
    icon: HomeIcon,
  },
  '/setting': {
    icon: SettingIcon,
  },
  '/setting/permission': {
    redirect: '/setting/permission/list',
  },
  '/setting/role': {
    redirect: '/setting/role/list',
  },
}
