<script setup lang="ts">
const colorMode = useColorMode()
const other = computed(() => (colorMode.value === 'dark' ? 'light' : 'dark'))
</script>

<template>
  <button type="button" class="site-theme" @click="colorMode.preference = other">
    <ColorScheme placeholder="Theme">{{ other === 'dark' ? 'Dark' : 'Light' }}</ColorScheme>
  </button>
</template>
