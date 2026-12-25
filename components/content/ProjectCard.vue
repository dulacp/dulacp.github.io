<script setup lang="ts">
withDefaults(defineProps<{
  name: string
  year: string
  description: string
  url?: string
  /** A logo from public/logos, or a 22x22 drawing from public/pixels for a project without one. */
  icon?: string
  /** Puts the logo on a white square, for one that needs a white background. */
  plate?: boolean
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
      <img
        :src="icon"
        alt=""
        width="44"
        height="44"
        class="project-icon"
        :class="{ plate, pixelated: icon.startsWith('/pixels/') }"
      >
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
