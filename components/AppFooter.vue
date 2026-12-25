<script lang="ts" setup>
const { socials } = useAppConfig()
</script>

<template>
  <!-- The top border is the ground the crane stands on. -->
  <footer class="site-footer">
    <a v-if="socials?.twitter" :href="`https://twitter.com/${socials.twitter}`">Twitter</a>
    <a v-if="socials?.github" :href="`https://github.com/${socials.github}`">GitHub</a>
    <a v-if="socials?.linkedin" :href="`https://linkedin.com/in/${socials.linkedin}`">LinkedIn</a>
    <ColorModeSwitch />
  </footer>
</template>
