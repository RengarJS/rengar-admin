import type { Component } from 'vue'
import asideLayout from './asideLayout/index.vue'
import topAside from './topLayout/index.vue'
import asideTopLayout from './asideTopLayout/index.vue'
import asideDoubleLayout from './asideDoubleLayout/index.vue'

export function getLayout(mode: App.LayoutMode): Component {
  const layouts: Record<App.LayoutMode, Component> = {
    aside: asideLayout,
    top: topAside,
    'top-aside': asideTopLayout,
    'aside-double': asideDoubleLayout,
  }
  return layouts[mode]
}
