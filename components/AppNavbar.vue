<script lang="ts" setup>
const { navigation } = useContent()
const route = useRoute()

// GitHub Pages serves /projects as /projects/
const isCurrent = (path: string) => (route.path.replace(/\/+$/, '') || '/') === path
</script>

<template>
  <header class="site-header">
    <NuxtLink to="/" class="site-mark" aria-label="Pierre Dulac, home">
      <svg width="34" height="18" viewBox="0 0 17 9" shape-rendering="crispEdges" aria-hidden="true">
        <path fill="#17191c" d="M0 0h17v9H0z" />
        <path fill="#ffc60a" d="M1 1h15v7H1z" />
        <path fill="#b98a00" d="M3 2h1v5H3zM6 2h1v5H6zM9 2h1v5H9zM12 2h1v5h-1z" />
      </svg>
    </NuxtLink>
    <nav>
      <NuxtLink v-for="link of navigation" :key="link._path" :to="link._path" :class="{ current: isCurrent(link._path) }">
        {{ link.title }}
      </NuxtLink>
    </nav>
  </header>
</template>
