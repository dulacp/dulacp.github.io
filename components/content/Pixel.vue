<script setup lang="ts">
// A 14x14 image from public/pixels, shown inline at twice its size.
// Punctuation given as content stays on the same line: `:pixel[.]{name="guitar"}`
defineProps<{ name: string }>()
</script>

<template>
  <span class="pixel"><img :src="`/pixels/${name}.png`" alt="" width="28" height="28"><slot /></span>
</template>
