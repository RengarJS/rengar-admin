import type { Component } from 'vue'

import HomeIcon from '~icons/mingcute/home-2-line'

interface ExtraConfig {
  icon?: Component
}

export const isExtra = 'isExtra_'

export const extraRoutesConfig: Record<string, ExtraConfig> = {
  '/': {
    icon: HomeIcon,
  },
}
