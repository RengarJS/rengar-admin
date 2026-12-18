<template>
  <div>
    <div class="flex flex-col gap-2 p-2">
      <template v-if="!appStore.systemConfig.asideCollapse">
        <div
          v-for="item in data"
          :key="item.path"
          class="aspect-ratio-square flex flex-col cursor-pointer items-center justify-center gap-2 rounded"
          :class="getClass(item)"
          @click="handleClick(item)"
        >
          <MenuIcon :options="item.meta" class="text-2xl"></MenuIcon>

          <div class="truncate">{{ item.meta?.title }}</div>
        </div>
      </template>

      <template v-else>
        <NTooltip v-for="item in data" :key="item.path" placement="right">
          <template #trigger>
            <div
              class="aspect-ratio-square flex flex-col cursor-pointer items-center justify-center gap-2 rounded"
              :class="[item.path === menuStore.topActiveName ? 'text-primary bg-primary-100' : 'hover:bg-zinc-100']"
              @click="handleClick(item)"
            >
              <MenuIcon :options="item.meta" class="text-2xl"></MenuIcon>
            </div>
          </template>
          {{ item.meta?.title }}
        </NTooltip>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMenuStore, useAppStore } from '@/stores'
import type { MenuRoute } from '@/router/utils'
const menuStore = useMenuStore()
const value = defineModel<string>('active')

const appStore = useAppStore()

const { data } = defineProps<{
  data: MenuRoute[]
}>()

const emit = defineEmits<{
  change: [show: boolean]
}>()

const router = useRouter()

function getClass(item: MenuRoute) {
  if (appStore.userConfig.invertedAside) {
    return item.path === menuStore.topActiveName ? 'text-white bg-primary' : 'hover:text-white text-zinc-300'
  } else {
    return item.path === menuStore.topActiveName
      ? 'text-primary bg-primary-100 dark:bg-primary-800'
      : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
  }
}
function handleClick(item: MenuRoute) {
  value.value = item.path
  if (!item.children) {
    if (item.meta.href) window.open(item.meta.href, '_blank', 'noopener,noreferrer')
    else router.push(item.path)
    emit('change', false)
    return
  }
  emit('change', true)
}
</script>

<style scoped></style>
