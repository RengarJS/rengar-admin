<template>
  <component :is="layoutComponent" />
</template>

<script setup lang="ts">
import { getLayout } from './base/strategies'
import { useAppStore } from '@/stores'

const appStore = useAppStore()
const layoutComponent = computed(() => getLayout(appStore.userConfig.layoutMode))
</script>

<style scoped></style>
