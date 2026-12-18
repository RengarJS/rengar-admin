<template>
  <Transition name="layout" mode="out-in">
    <component :is="layoutComponent" />
  </Transition>
</template>

<script setup lang="ts">
import { getLayout } from './strategies'
import { useAppStore } from '@/stores'

const appStore = useAppStore()
const layoutComponent = computed(() => getLayout(appStore.userConfig.layoutMode))
</script>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .layout-enter-active,
  .layout-leave-active {
    transition: transform 0.25s ease;
  }

  .layout-enter-active :deep(.n-layout-sider),
  .layout-leave-active :deep(.n-layout-sider) {
    overflow: hidden;
    transition:
      width 0.25s ease,
      max-width 0.25s ease;
  }

  .layout-enter-from :deep(.n-layout-sider),
  .layout-leave-to :deep(.n-layout-sider) {
    width: 0 !important;
    max-width: 0 !important;
  }
}
</style>
