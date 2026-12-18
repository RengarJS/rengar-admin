<template>
  <RouterView />
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores'

defineOptions({
  name: 'App',
})

const appStore = useAppStore()
appStore.compareLayoutConfig()

// 开发环境不引入自动更新
if (!import.meta.env.DEV) {
  import('@/hooks/update').then((module) => {
    module.useUpdateChecker()
  })
}
</script>

<style scoped></style>
