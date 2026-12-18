<template>
  <NMenu
    v-model:value="value"
    :mode
    :options="menus"
    :collapsed
    :collapsed-width="appStore.systemConfig.asideCollapseWidth"
    :children-field="childrenField"
    :indent="20"
    responsive
    @update:value="handleValueChange"
  ></NMenu>
</template>

<script setup lang="tsx">
import { type MenuOption } from 'naive-ui'
import { RouterLink } from 'vue-router'
import type { MenuRoute } from '@/router/utils'
import MenuIcon from '@/components/MenuIcon/index.vue'
import { useAppStore } from '@/stores'

const appStore = useAppStore()

const emit = defineEmits<{
  change: [val: string]
}>()

const {
  childrenField = 'children',
  mode = 'vertical',
  data,
  collapsed,
} = defineProps<{
  mode?: 'horizontal' | 'vertical'
  data: MenuRoute[]
  collapsed?: boolean
  childrenField?: string
}>()

const value = defineModel<string>('active')

const menus = computed(() => {
  return generateMenus(data)
})

function renderLabel(route: MenuRoute) {
  if (route.meta?.href) {
    return (
      <a href={route.meta.href} target="_blank">
        {route.meta?.title}
      </a>
    )
  }

  return !route.children ? (
    <RouterLink to={route.path}>{route.meta?.title}</RouterLink>
  ) : (
    <span>{route.meta?.title}</span>
  )
}

function generateMenus(routes: MenuRoute[]): MenuOption[] {
  return routes.map((route) => {
    const menuOption: MenuOption = {
      label: () => renderLabel(route),
      key: route.path,
      icon: () => {
        return <MenuIcon options={route.meta}></MenuIcon>
      },
      meta: route.meta,
    }

    if (route.children && route.children.length > 0) {
      menuOption.children = generateMenus(route.children)
    }

    return menuOption
  })
}

function handleValueChange(val: string) {
  emit('change', val)
}
</script>

<style scoped></style>
