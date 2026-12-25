<script setup lang="ts">
const props = defineProps<{
  repo: string
  name: string
  year: string
  description: string
}>()

const stars = ref<number>()

onMounted(async () => {
  try {
    const response = await fetch(`https://api.github.com/repos/${props.repo}`)
    if (response.ok) stars.value = (await response.json()).stargazers_count
  } catch (error) {
    console.error('Error fetching the star count:', error)
  }
})
</script>

<template>
  <ProjectCard :url="`https://github.com/${repo}`" :name="name" :year="year" :description="description">
    <template #icon>
      <GithubMark class="project-icon" />
    </template>
    <template #tag>
      <span v-if="stars !== undefined" class="project-stars" :title="`${stars} stars on GitHub`">
        <svg width="14" height="14" viewBox="0 0 7 7" shape-rendering="crispEdges" aria-hidden="true">
          <path fill="currentColor" d="M3 0h1v2h3v1H6v1H5v1h1v2H5V6H2v1H1V5h1V4H1V3H0V2h3z" />
        </svg>
        {{ stars }}
      </span>
    </template>
  </ProjectCard>
</template>
