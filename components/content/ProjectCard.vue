<script setup lang="ts">
withDefaults(defineProps<{
  name: string
  year: string
  description: string
  url?: string
  /** A 22x22 image from public/pixels, shown at twice its size. */
  icon?: string
  tag?: string
  highlight?: boolean
}>(), { url: '', icon: '', tag: '' })
</script>

<template>
  <component
    :is="url ? 'a' : 'div'"
    class="project"
    :href="url || undefined"
    :target="url ? '_blank' : undefined"
  >
    <slot name="icon">
      <img :src="`/pixels/${icon}.png`" alt="" width="44" height="44" class="project-icon">
    </slot>
    <h2 class="project-name">
      <span class="project-title">{{ name }}</span>
      <span v-if="tag" class="project-tag" :class="{ highlight }">{{ tag }}</span>
      <slot name="tag" />
    </h2>
    <p class="project-description">{{ description }}</p>
    <span class="project-year">{{ year }}</span>
  </component>
</template>
