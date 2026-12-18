<template>
  <NBreadcrumb>
    <NBreadcrumbItem v-for="item in breadcrumb" :clickable="false" :key="item.name ?? item.path">
      <div class="flex items-center gap-1">
        <NIcon>
          <MenuIcon :options="item.meta"></MenuIcon>
        </NIcon>
        <span> {{ item.meta.title }}</span>
      </div>
    </NBreadcrumbItem>
  </NBreadcrumb>
</template>

<script setup lang="ts">
const route = useRoute()
const breadcrumb = computed(() => {
  return route.matched.filter((record) => !record.meta.isLayout && record.meta.title)
})
</script>

<style scoped></style>
